#![feature(
    rustc_private,
    min_specialization,
    unboxed_closures,
    type_changing_struct_update,
    yeet_expr
)]
extern crate either;
extern crate rustc_abi;
extern crate rustc_apfloat;
extern crate rustc_const_eval;
extern crate rustc_driver;
extern crate rustc_hir;
extern crate rustc_interface;
extern crate rustc_middle;
extern crate rustc_session;
extern crate rustc_span;
extern crate rustc_type_ir;
mod miri_utils;
mod mvalue;
mod step;

use anyhow::{Result, bail};
use either::Either;
use rustc_hir::def_id::DefId;
use rustc_hir::{
    Arm, Block, Expr, ExprKind, Stmt,
    intravisit::{Visitor, walk_arm, walk_block, walk_expr, walk_stmt},
};
use rustc_middle::ty::TyCtxt;
use rustc_span::Span;
use serde_json::{Value, json};

#[derive(Clone)]
struct SourceScope {
    span: Span,
    name: &'static str,
    parent: Option<usize>,
}
#[derive(Default)]
struct SourceSteps {
    spans: Vec<Span>,
    scopes: Vec<SourceScope>,
    parents: Vec<usize>,
    root_block: Option<Span>,
}
impl<'v> Visitor<'v> for SourceSteps {
    fn visit_stmt(&mut self, statement: &'v Stmt<'v>) {
        self.spans.push(statement.span);
        walk_stmt(self, statement);
    }
    fn visit_block(&mut self, block: &'v Block<'v>) {
        if let Some(expr) = block.expr {
            self.spans.push(expr.span);
        }
        walk_block(self, block);
    }
    fn visit_arm(&mut self, arm: &'v Arm<'v>) {
        self.spans.push(arm.body.span);
        walk_arm(self, arm);
    }
    fn visit_expr(&mut self, expr: &'v Expr<'v>) {
        if let ExprKind::If(condition, _, _) = expr.kind {
            self.spans.push(condition.span);
        }
        if matches!(expr.kind, ExprKind::Block(..)) && self.root_block.is_none() {
            self.root_block = Some(expr.span.source_callsite());
        }
        let name = match expr.kind {
            ExprKind::Loop(_, _, source, _) => {
                let source = format!("{source:?}");
                Some(if source.starts_with("ForLoop") {
                    "for"
                } else if source.starts_with("While") {
                    "while"
                } else {
                    "loop"
                })
            }
            ExprKind::If(..) => Some("if"),
            ExprKind::Block(..)
                if !expr.span.from_expansion()
                    && self.root_block != Some(expr.span.source_callsite())
                    && !self.parents.last().is_some_and(|index| {
                        self.scopes[*index].span.hi() == expr.span.source_callsite().hi()
                    }) =>
            {
                Some("bloque")
            }
            _ => None,
        };
        if let Some(name) = name {
            let index = self.scopes.len();
            self.scopes.push(SourceScope {
                span: expr.span.source_callsite(),
                name,
                parent: self.parents.last().copied(),
            });
            self.parents.push(index);
        }
        walk_expr(self, expr);
        if name.is_some() {
            self.parents.pop();
        }
    }
}

fn source_step(
    tcx: TyCtxt<'_>,
    def: DefId,
    span: Span,
    cache: &mut std::collections::HashMap<DefId, SourceSteps>,
) -> Span {
    let spans = cache.entry(def).or_insert_with(|| {
        let mut visitor = SourceSteps::default();
        if let Some(body) = def
            .as_local()
            .and_then(|id| tcx.hir_maybe_body_owned_by(id))
        {
            visitor.visit_body(body);
        }
        visitor.spans.sort_by_key(|span| (span.hi() - span.lo()).0);
        visitor
    });
    let span = span.source_callsite();
    spans
        .spans
        .iter()
        .copied()
        .find(|candidate| candidate.lo() <= span.lo() && span.hi() <= candidate.hi())
        .unwrap_or(span)
}
use std::time::{Duration, Instant};

fn span_json(tcx: TyCtxt<'_>, span: Span, original: &str) -> Value {
    let span = span.source_callsite();
    let sm = tcx.sess.source_map();
    let Some(file) = sm
        .files()
        .iter()
        .find(|f| f.start_pos <= span.lo() && span.hi() <= f.end_position())
        .cloned()
    else {
        return Value::Null;
    };
    let source = original;
    let start = file.original_relative_byte_pos(span.lo()).0 as usize;
    let end = file.original_relative_byte_pos(span.hi()).0 as usize;
    if !source.is_char_boundary(start) || !source.is_char_boundary(end) {
        return Value::Null;
    }
    json!({"start":source[..start].encode_utf16().count(),"end":source[..end].encode_utf16().count()})
}

struct Callbacks {
    result: Option<Result<Value>>,
    input: Vec<u8>,
}
impl rustc_driver::Callbacks for Callbacks {
    fn after_analysis(
        &mut self,
        _: &rustc_interface::interface::Compiler,
        tcx: TyCtxt<'_>,
    ) -> rustc_driver::Compilation {
        // MIR queries can leave deny-by-default lints stashed. Honor the same
        // compilation boundary as upstream Miri before starting interpretation.
        tcx.dcx().emit_stashed_diagnostics();
        tcx.dcx().abort_if_errors();
        tcx.dcx().flush_delayed();
        self.result = Some(
            std::panic::catch_unwind(std::panic::AssertUnwindSafe(|| {
                evaluate(tcx, std::mem::take(&mut self.input))
            }))
            .unwrap_or_else(|_| {
                Err(anyhow::anyhow!(
                    "El observador no representa todavía esta construcción de memoria."
                ))
            }),
        );
        // Lazy MIR queries during setup/stepping can also emit compiler errors.
        // They must never be exposed as an accepted, interrupted execution.
        tcx.dcx().emit_stashed_diagnostics();
        tcx.dcx().abort_if_errors();
        rustc_driver::Compilation::Stop
    }
}

fn evaluate(tcx: TyCtxt<'_>, input: Vec<u8>) -> Result<Value> {
    let started = Instant::now();
    let original_source = std::fs::read_to_string("main.rs")?;
    miri::rustor_io::reset(input);
    let mut evaluator = step::VisEvaluator::new(tcx)?;
    evaluator.deadline = started + Duration::from_secs(2);
    let mut steps: Vec<Value> = Vec::new();
    let mut total_bytes = 0usize;
    let mut previous_size = 0usize;
    let mut previous_key = Value::Null;
    let mut source_points = std::collections::HashMap::new();
    let mut failure_span = Value::Null;
    // Keep completed observations outside the fallible execution. A failed
    // instruction must not discard its prefix or trigger any further execution.
    let execution = std::panic::catch_unwind(std::panic::AssertUnwindSafe(|| -> Result<()> {
        loop {
            let (state, more) = evaluator.step().report_err().map_err(|e| {
                if let Some((def, span)) = evaluator.current_source_location() {
                    let span = source_step(tcx, def, span, &mut source_points);
                    failure_span = span_json(tcx, span, &original_source);
                }
                let message = e.into_kind().to_string();
                // The pinned sysroot reaches this foreign boundary when Rust
                // panics. Report program termination, not an observer pointer error.
                if message.contains("rust_begin_unwind") {
                    anyhow::anyhow!(
                        "El programa terminó con panic. Revisa unwrap/expect y los datos de entrada."
                    )
                } else {
                    anyhow::anyhow!(message)
                }
            })?;
            if let Some(state) = state {
                let mut frames = Vec::new();
                for frame in state.stack.frames {
                    let span = match frame.location.1 {
                        Either::Left(loc) => {
                            let body = evaluator
                                .ecx
                                .load_mir(frame.location.0.def, None)
                                .report_err()
                                .map_err(|e| anyhow::anyhow!("{}", e.into_kind()))?;
                            body.source_info(loc).span
                        }
                        Either::Right(span) => span,
                    };
                    let span = source_step(tcx, frame.location.0.def_id(), span, &mut source_points);
                    let scopes = &source_points[&frame.location.0.def_id()].scopes;
                    let declarations = frame
                        .locals
                        .iter()
                        .map(|local| {
                            let declaration = local.declaration.source_callsite();
                            scopes
                                .iter()
                                .enumerate()
                                .filter(|(_, scope)| {
                                    scope.span.lo() <= declaration.lo()
                                        && declaration.hi() <= scope.span.hi()
                                })
                                .min_by_key(|(_, scope)| (scope.span.hi() - scope.span.lo()).0)
                                .map(|(index, _)| index)
                        })
                        .collect::<Vec<_>>();
                    let mut active = std::collections::HashSet::new();
                    for (index, scope) in scopes.iter().enumerate() {
                        if declarations.contains(&Some(index))
                            || scope.span.lo() <= span.lo() && span.hi() <= scope.span.hi()
                        {
                            let mut parent = Some(index);
                            while let Some(index) = parent {
                                active.insert(index);
                                parent = scopes[index].parent;
                            }
                        }
                    }
                    let scope_id = |index| format!("{}:scope:{index}", frame.id);
                    let scopes_json = scopes.iter().enumerate().filter(|(index, _)| active.contains(index))
                        .filter_map(|(index, scope)| {
                            let span = span_json(tcx, scope.span, &original_source);
                            (!span.is_null()).then(|| json!({"id":scope_id(index),"name":scope.name,"parentId":scope.parent.map(scope_id),"span":span}))
                        }).collect::<Vec<_>>();
                    let locals = frame
                        .locals
                        .iter()
                        .zip(declarations)
                        .map(|(local, scope)| {
                            let mut value = serde_json::to_value(local)?;
                            if let Some(scope) = scope {
                                value["scopeId"] = json!(scope_id(scope));
                            }
                            Ok(value)
                        })
                        .collect::<Result<Vec<_>>>()?;
                    frames.push(json!({"threadId":frame.thread_id,"id":frame.id,"name":frame.name,"location":span_json(tcx,span,&original_source),"locals":locals,"scopes":scopes_json}));
                }
                let (consumed, stdout, stderr) = miri::rustor_io::state();
                let key = json!(
                    frames
                        .iter()
                        .map(|f| json!([f["id"], f["location"]]))
                        .collect::<Vec<_>>()
                );
                let state = json!({"stack":{"frames":frames},"heap":state.heap,"stdinOffset":consumed,"stdout":stdout,"stderr":stderr});
                let size = serde_json::to_vec(&state)?.len();
                if key == previous_key && !steps.is_empty() {
                    total_bytes -= previous_size;
                    *steps.last_mut().unwrap() = state;
                } else {
                    if steps.len() >= 498 {
                        bail!("RUSTOR_LIMIT: snapshots");
                    }
                    steps.push(state);
                    previous_key = key;
                }
                total_bytes += size;
                previous_size = size;
                if total_bytes > 63 * 1024 * 1024 {
                    bail!("RUSTOR_LIMIT: trace size");
                }
            }
            if !more {
                break;
            }
        }
        evaluator
            .finish_output()
            .report_err()
            .map_err(|e| anyhow::anyhow!("{}", e.into_kind()))?;
        Ok(())
    })).unwrap_or_else(|_| Err(anyhow::anyhow!(
        "El observador no representa todavía esta construcción de memoria."
    )));
    let failure = match execution {
        Ok(()) => Value::Null,
        Err(error) => {
            let message = error.to_string();
            if message.contains("RUSTOR_LIMIT") {
                return Err(error);
            }
            json!({"message":message,"span":failure_span})
        }
    };
    let (consumed, stdout, stderr) = miri::rustor_io::state();
    if Instant::now() > evaluator.deadline {
        bail!("RUSTOR_LIMIT: model time");
    }
    let peak = std::fs::read_to_string("/proc/self/status")
        .ok()
        .and_then(|s| {
            s.lines().find_map(|line| {
                line.strip_prefix("VmHWM:")
                    .map(str::trim)
                    .and_then(|text| text.split_whitespace().next())
                    .and_then(|text| text.parse::<u64>().ok())
            })
        });
    Ok(
        json!({"steps":steps,"stdout":stdout,"stderr":stderr,"stdinOffset":consumed,"failure":failure,"metrics":{"modelMilliseconds":started.elapsed().as_millis(),"mirInstructions":evaluator.instructions,"peakResidentKiB":peak}}),
    )
}

fn main() -> Result<()> {
    let input = std::fs::read_to_string("stdin.json")?;
    let input: Value = serde_json::from_str(&input)?;
    let stdin = input["stdin"].as_str().unwrap_or("");
    if stdin.len() > 16384 {
        bail!("RUSTOR_LIMIT: stdin");
    }
    let sysroot = std::env::var("RUSTOR_MIRI_SYSROOT")?;
    let args = vec![
        "rustor-mir".into(),
        "--sysroot".into(),
        sysroot,
        "--edition=2021".into(),
        "--crate-name=main".into(),
        "--crate-type=bin".into(),
        "--emit=metadata".into(),
        "--error-format=json".into(),
        "-Funsafe-code".into(),
        "-Zmir-opt-level=0".into(),
        "main.rs".into(),
    ];
    let mut callbacks = Callbacks {
        result: None,
        input: stdin.as_bytes().to_vec(),
    };
    let compiler =
        rustc_driver::catch_fatal_errors(|| rustc_driver::run_compiler(&args, &mut callbacks));
    let result = match callbacks.result {
        _ if compiler.is_err() => json!({"outcome":"compile","failed":true}),
        Some(Ok(trace)) => json!({"outcome":"trace","trace":trace}),
        Some(Err(error)) => json!({"outcome":"failed","message":error.to_string()}),
        None => json!({"outcome":"compile","failed":compiler.is_err()}),
    };
    println!("{}", serde_json::to_string(&result)?);
    Ok(())
}
