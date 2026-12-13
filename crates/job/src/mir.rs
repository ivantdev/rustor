//! Compiler MIR execution within the existing isolated job, with bounded protocol and virtual I/O.
use rustor_compiler::{
    diagnostics::Normalizer,
    process::{run_bounded_with_stderr_limit, ProcessError, ProcessLimits},
};
use rustor_contracts::{
    api::AnalysisStage,
    diagnostic::{Diagnostic, DiagnosticOrigin, Severity},
    limits,
    source::{source_sha256, stdin_sha256},
    trace::{
        Compiler, CompilerStatus, ExecutionKind, Frame, RuntimeState, Snapshot, Trace, TraceEvent,
    },
    Edition, SourceIndex, Span, CONTRACT_VERSION,
};
use rustor_runner_protocol::{WorkerFailure, WorkerRequest, WorkerResult};
use serde::Deserialize;
use std::{path::PathBuf, process::Command, time::Instant};
use syn::visit::{self, Visit};

pub const MODEL: &str = "rustor-mir-0.1/aquascope-f2d0a06/miri-e88582a";
pub fn configured() -> bool {
    std::env::var_os("RUSTOR_MIR").is_some()
}

// Macro arguments are token streams, so syn's normal AST visitor does not visit
// nested calls such as println!("{}", include_str!(...)). Inspect token kinds,
// never string/comment contents, before the compiler can expand them.
fn safe_tokens(tokens: proc_macro2::TokenStream) -> bool {
    use proc_macro2::{Delimiter, TokenTree};
    let tokens = tokens.into_iter().collect::<Vec<_>>();
    for (index, token) in tokens.iter().enumerate() {
        if let TokenTree::Group(group) = token {
            let inner = group.stream().into_iter().collect::<Vec<_>>();
            if group.delimiter() == Delimiter::Bracket
                && matches!(inner.first(),Some(TokenTree::Ident(name)) if matches!(name.to_string().as_str(),"path"|"feature"|"cfg_attr"))
            {
                return false;
            }
            if !safe_tokens(group.stream()) {
                return false;
            }
        }
        if let TokenTree::Ident(name) = token {
            if name == "mod"
                && matches!(tokens.get(index + 1), Some(TokenTree::Ident(_)))
                && matches!(tokens.get(index+2),Some(TokenTree::Punct(p)) if p.as_char()==';')
            {
                return false;
            }
            if matches!(tokens.get(index+1),Some(TokenTree::Punct(p)) if p.as_char()=='!')
                && !matches!(
                    name.to_string().as_str(),
                    "println"
                        | "print"
                        | "eprintln"
                        | "eprint"
                        | "format"
                        | "format_args"
                        | "vec"
                        | "assert"
                        | "assert_eq"
                        | "assert_ne"
                        | "debug_assert"
                        | "debug_assert_eq"
                        | "debug_assert_ne"
                        | "panic"
                        | "unreachable"
                        | "todo"
                        | "unimplemented"
                        | "matches"
                        | "write"
                        | "writeln"
                        | "concat"
                        | "stringify"
                        | "dbg"
                        | "line"
                        | "column"
                        | "file"
                        | "cfg"
                )
            {
                return false;
            }
        }
    }
    true
}

struct Policy {
    denied: bool,
}
impl<'ast> Visit<'ast> for Policy {
    fn visit_macro(&mut self, item: &'ast syn::Macro) {
        let name = item
            .path
            .segments
            .last()
            .map(|s| s.ident.to_string())
            .unwrap_or_default();
        if !matches!(
            name.as_str(),
            "println"
                | "print"
                | "eprintln"
                | "eprint"
                | "format"
                | "format_args"
                | "vec"
                | "assert"
                | "assert_eq"
                | "assert_ne"
                | "debug_assert"
                | "debug_assert_eq"
                | "debug_assert_ne"
                | "panic"
                | "unreachable"
                | "todo"
                | "unimplemented"
                | "matches"
                | "write"
                | "writeln"
                | "concat"
                | "stringify"
                | "dbg"
                | "line"
                | "column"
                | "file"
                | "cfg"
        ) {
            self.denied = true;
        }
        visit::visit_macro(self, item);
    }
    fn visit_attribute(&mut self, item: &'ast syn::Attribute) {
        if item.path().is_ident("path")
            || item.path().is_ident("feature")
            || item.path().is_ident("cfg_attr")
        {
            self.denied = true;
        }
        visit::visit_attribute(self, item);
    }
    fn visit_item_mod(&mut self, item: &'ast syn::ItemMod) {
        if item.content.is_none() {
            self.denied = true;
        }
        visit::visit_item_mod(self, item);
    }
    fn visit_item_foreign_mod(&mut self, _: &'ast syn::ItemForeignMod) {
        self.denied = true;
    }
    fn visit_expr_unsafe(&mut self, _: &'ast syn::ExprUnsafe) {
        self.denied = true;
    }
    fn visit_item_extern_crate(&mut self, item: &'ast syn::ItemExternCrate) {
        if !matches!(item.ident.to_string().as_str(), "std" | "core" | "alloc") {
            self.denied = true;
        }
    }
    fn visit_use_tree(&mut self, tree: &'ast syn::UseTree) {
        let name = match tree {
            syn::UseTree::Name(n) => Some(&n.ident),
            syn::UseTree::Rename(n) => Some(&n.ident),
            _ => None,
        };
        if name.is_some_and(|id| {
            matches!(
                id.to_string().as_str(),
                "include" | "include_str" | "include_bytes" | "env" | "option_env"
            )
        }) {
            self.denied = true;
        }
        visit::visit_use_tree(self, tree);
    }
}

fn diagnostic(
    input: &WorkerRequest,
    stage: AnalysisStage,
    code: &str,
    message: String,
) -> WorkerResult {
    let _ = input;
    WorkerResult::Diagnostics {
        stage,
        diagnostics: vec![Diagnostic {
            origin: if stage == AnalysisStage::Syntax {
                DiagnosticOrigin::Syn
            } else if stage == AnalysisStage::Support {
                DiagnosticOrigin::Subset
            } else {
                DiagnosticOrigin::Model
            },
            severity: Severity::Error,
            code: Some(code.into()),
            message,
            explanation: None,
            span: None,
            related: vec![],
        }],
    }
}

#[derive(Deserialize)]
struct Output {
    outcome: String,
    trace: Option<Run>,
    message: Option<String>,
}
#[derive(Deserialize)]
struct Run {
    steps: Vec<serde_json::Value>,
    stdout: String,
    stderr: String,
    #[serde(rename = "stdinOffset")]
    stdin_offset: usize,
    #[serde(default)]
    failure: Option<ExecutionFailure>,
}
#[derive(Deserialize)]
struct ExecutionFailure {
    message: String,
    span: Option<Span>,
}

pub fn analyze(
    input: &WorkerRequest,
    deadline: Instant,
    compiler_version: &str,
    grammar: &str,
) -> Result<WorkerResult, WorkerFailure> {
    let source = &input.request.source;
    if !matches!(
        rustor_language::parse_source(source),
        rustor_contracts::LanguageResult::Analysis(_)
    ) {
        return Err(WorkerFailure::Limit);
    }
    let file = match syn::parse_file(source.strip_prefix('\u{feff}').unwrap_or(source)) {
        Ok(file) => file,
        Err(error) => {
            return Ok(diagnostic(
                input,
                AnalysisStage::Syntax,
                "syntax_error",
                error.to_string(),
            ))
        }
    };
    let mut policy = Policy { denied: false };
    policy.visit_file(&file);
    if let Ok(tokens) = source.strip_prefix('\u{feff}').unwrap_or(source).parse() {
        policy.denied |= !safe_tokens(tokens);
    }
    if policy.denied {
        return Ok(diagnostic(input, AnalysisStage::Support, "capability_denied", "El programa solicita una capacidad no admitida: archivos externos, entorno, FFI, unsafe o macros de usuario.".into()));
    }
    let binary = PathBuf::from(std::env::var_os("RUSTOR_MIR").ok_or(WorkerFailure::Unavailable)?);
    if !binary.is_absolute() {
        return Err(WorkerFailure::Unavailable);
    }
    let work = std::env::current_dir().map_err(|_| WorkerFailure::Unavailable)?;
    std::fs::write(work.join("main.rs"), source).map_err(|_| WorkerFailure::Limit)?;
    let data = serde_json::to_vec(&serde_json::json!({"stdin":input.request.stdin}))
        .map_err(|_| WorkerFailure::Internal)?;
    std::fs::write(work.join("stdin.json"), data).map_err(|_| WorkerFailure::Limit)?;
    let mut command = Command::new(binary);
    command.current_dir(&work).env_clear().env("TMPDIR", &work);
    for key in ["LD_LIBRARY_PATH", "RUSTOR_MIRI_SYSROOT"] {
        if let Some(value) = std::env::var_os(key) {
            command.env(key, value);
        }
    }
    let output = run_bounded_with_stderr_limit(
        command,
        ProcessLimits {
            deadline: deadline.min(Instant::now() + limits::COMPILE_TIME),
            output_limit: limits::WORKER_OUTPUT_BYTES,
        },
        limits::COMPILER_OUTPUT_BYTES,
    )
    .map_err(|error| match error {
        ProcessError::Timeout(_) => WorkerFailure::Timeout,
        ProcessError::OutputLimitExceeded(_) => WorkerFailure::Limit,
        ProcessError::Spawn(_) => WorkerFailure::Unavailable,
        _ => WorkerFailure::Internal,
    })?;
    let _ = std::fs::remove_file(work.join("main.rs"));
    let _ = std::fs::remove_file(work.join("stdin.json"));
    let index = SourceIndex::new(source).map_err(|_| WorkerFailure::Limit)?;
    let mut diagnostics = Normalizer::new("main.rs", &index)
        .parse(&String::from_utf8_lossy(&output.stderr))
        .diagnostics;
    // Some deny-by-default MIR lints are emitted lazily. Real rustc errors
    // always take precedence over an interpreter payload, including a failed
    // or incomplete one; a rejected program cannot yield an accepted trace.
    if diagnostics.iter().any(Diagnostic::is_error) {
        return Ok(WorkerResult::Diagnostics {
            stage: AnalysisStage::Compile,
            diagnostics,
        });
    }
    let result: Output =
        serde_json::from_slice(&output.stdout).map_err(|_| WorkerFailure::Internal)?;
    if result.outcome == "compile" {
        return Err(WorkerFailure::Internal);
    }
    if result.outcome != "trace" {
        let message = result.message.unwrap_or_default();
        if message.contains("RUSTOR_LIMIT") {
            return Err(WorkerFailure::Limit);
        }
        return Ok(diagnostic(
            input,
            AnalysisStage::Model,
            "mir_execution_error",
            format!("No se pudo completar la interpretación: {message}"),
        ));
    }
    let run = result.trace.ok_or(WorkerFailure::Internal)?;
    if let Some(failure) = &run.failure {
        diagnostics.insert(0, Diagnostic {
            origin: DiagnosticOrigin::Model,
            severity: Severity::Error,
            code: Some("mir_execution_error".into()),
            message: format!("La interpretación se interrumpió: {}", failure.message),
            explanation: Some("Los pasos anteriores siguen disponibles. El estado final conserva la última memoria observada; no representa ejecución posterior al fallo.".into()),
            span: failure.span,
            related: vec![],
        });
    }
    let mut trace = Trace {
        contract_version: CONTRACT_VERSION,
        trace_id: format!("trace:{}", input.job_id),
        client_revision: input.request.client_revision,
        source: source.clone(),
        source_sha256: source_sha256(source),
        stdin: input.request.stdin.clone(),
        stdin_sha256: stdin_sha256(&input.request.stdin),
        execution_kind: ExecutionKind::Didactic,
        grammar_revision: grammar.into(),
        backend_parser_revision: "rustc-mir-nightly-2026-05-01".into(),
        model_version: MODEL.into(),
        compiler: Compiler {
            version: compiler_version.into(),
            edition: Edition::Rust2021,
            status: CompilerStatus::Accepted,
        },
        diagnostics,
        snapshots: vec![Snapshot {
            index: 0,
            span: None,
            events: vec![TraceEvent::Start {
                message: "Inicio de interpretación MIR.".into(),
            }],
            frames: vec![],
            scopes: vec![],
            bindings: vec![],
            heap: vec![],
            loans: vec![],
            stdout: String::new(),
            runtime: Some(RuntimeState {
                stack: rustor_contracts::trace::RuntimeStack { frames: vec![] },
                heap: Default::default(),
                stdin_offset: 0,
                stderr: String::new(),
            }),
        }],
    };
    for mut raw in run.steps {
        let stdout = raw
            .as_object_mut()
            .and_then(|m| m.remove("stdout"))
            .and_then(|v| v.as_str().map(str::to_owned))
            .ok_or(WorkerFailure::Internal)?;
        let runtime: RuntimeState =
            serde_json::from_value(raw).map_err(|_| WorkerFailure::Internal)?;
        let span = runtime.stack.frames.last().and_then(|frame| frame.location);
        let frames = runtime
            .stack
            .frames
            .iter()
            .map(|f| Frame {
                id: f.id.clone(),
                name: f.name.clone(),
            })
            .collect();
        trace.snapshots.push(Snapshot {
            index: trace.snapshots.len() as u32,
            span,
            events: vec![],
            frames,
            scopes: vec![],
            bindings: vec![],
            heap: vec![],
            loans: vec![],
            stdout,
            runtime: Some(runtime),
        });
    }
    let terminal = if run.failure.is_some() {
        // Do not manufacture stack unwinding, drops, or a successful empty heap.
        // Only replay the last state actually captured before the interruption.
        let mut terminal = trace.snapshots.last().unwrap().clone();
        terminal.index = trace.snapshots.len() as u32;
        terminal.span = run
            .failure
            .as_ref()
            .and_then(|failure| failure.span)
            .or(terminal.span);
        terminal.events = vec![TraceEvent::End {
            message: "Ejecución interrumpida. Último estado de memoria registrado antes del fallo."
                .into(),
        }];
        terminal.stdout = run.stdout;
        if let Some(runtime) = &mut terminal.runtime {
            runtime.stdin_offset = run.stdin_offset;
            runtime.stderr = run.stderr;
        }
        terminal
    } else {
        Snapshot {
            index: trace.snapshots.len() as u32,
            span: None,
            events: vec![TraceEvent::End {
                message: "La ejecución terminó; la navegación usa snapshots locales.".into(),
            }],
            frames: vec![],
            scopes: vec![],
            bindings: vec![],
            heap: vec![],
            loans: vec![],
            stdout: run.stdout,
            runtime: Some(RuntimeState {
                stack: rustor_contracts::trace::RuntimeStack { frames: vec![] },
                heap: Default::default(),
                stdin_offset: run.stdin_offset,
                stderr: run.stderr,
            }),
        }
    };
    trace.snapshots.push(terminal);
    trace.validate().map_err(|error| match error {
        rustor_contracts::ContractError::Limit(_) => WorkerFailure::Limit,
        _ => WorkerFailure::Internal,
    })?;
    Ok(WorkerResult::Trace {
        trace: Box::new(trace),
    })
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn compiler_capabilities_are_denied_inside_macro_arguments_but_not_strings() {
        for source in [
            r#"fn main(){ println!("{}", include_str!("/etc/passwd")); }"#,
            r#"fn main(){ println!("{}", env!("HOME")); }"#,
            r#"fn main(){ println!("{}", { #[path="/tmp/secret.rs"] mod x; 1 }); }"#,
            r#"fn main(){ println!("{}", { mod outside; 1 }); }"#,
        ] {
            assert!(!safe_tokens(source.parse().unwrap()), "{source}");
        }
        assert!(safe_tokens(
            r#"// include_str!("ignored")
            fn main(){ println!("include_str! env! mod outside;"); }"#
                .parse()
                .unwrap()
        ));
        let source: syn::File =
            syn::parse_str("use std::include_str as print; fn main() { print!(\"/etc/passwd\"); }")
                .unwrap();
        let mut policy = Policy { denied: false };
        policy.visit_file(&source);
        assert!(policy.denied);
    }
}
