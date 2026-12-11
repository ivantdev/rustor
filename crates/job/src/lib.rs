mod adapters;
mod mir;
mod profile;

use std::io::{self, Read, Write};
use std::time::{Duration, Instant};

use rustor_contracts::api::{AnalysisStage, AnalyzeRequest};
use rustor_contracts::ast::Program;
use rustor_contracts::diagnostic::{Diagnostic, DiagnosticOrigin, Severity};
use rustor_contracts::{json_len_within, limits, ContractError, CONTRACT_VERSION};
use rustor_engine::{interpret, ModelError, TraceMetadata, MODEL_VERSION};
use rustor_runner_protocol::{
    remaining, unix_millis, ProfileProbe, Versions, WorkerFailure, WorkerRequest, WorkerResult,
    REQUEST_BYTES,
};

pub use adapters::SynLanguage;
pub use rustor_contracts::analysis::GRAMMAR_REVISION;

pub enum ParseResult {
    Supported(Box<Program>),
    Syntax(Vec<Diagnostic>),
    OutsideSubset(Vec<Diagnostic>),
}

pub enum CompileResult {
    Accepted(Vec<Diagnostic>),
    Rejected(Vec<Diagnostic>),
}

/// Implemented by the role A parser and allowlist adapter.
pub trait Language {
    fn revision(&self) -> &str;
    fn parse(&self, source: &str, deadline: Instant) -> Result<ParseResult, WorkerFailure>;
}

/// Implemented by the role A rustc adapter using the fixed compiler recipe.
pub trait Compiler {
    fn version(&self) -> &str;
    fn compile(&self, source: &str, deadline: Instant) -> Result<CompileResult, WorkerFailure>;
}

pub struct Job<L, C> {
    pub grammar_revision: String,
    pub language: L,
    pub compiler: C,
}

impl<L: Language, C: Compiler> Job<L, C> {
    /// Entry point for the image binary that links the real adapters.
    pub fn serve(&self, mode: &str) -> io::Result<()> {
        let output = io::stdout().lock();
        match mode {
            "probe" => {
                let probe = self.profile()?;
                let input = WorkerRequest {
                    request: AnalyzeRequest {
                        contract_version: CONTRACT_VERSION,
                        client_revision: 0,
                        source: if mir::configured() {
                            "struct RuntimeReady; fn main() { let _ready = RuntimeReady; }\n"
                        } else {
                            "fn main() {}\n"
                        }
                        .into(),
                        stdin: String::new(),
                    },
                    job_id: uuid::Uuid::nil(),
                    deadline_unix_ms: unix_millis() + limits::JOB_TIME.as_millis() as u64,
                };
                if !matches!(self.execute(&input), Ok(WorkerResult::Trace { .. })) {
                    return Err(io::Error::other("falló el análisis de prueba del perfil"));
                }
                write_result(output, &probe, REQUEST_BYTES)
            }
            "analyze" => {
                if self.profile().is_err() {
                    return write_result(
                        output,
                        &WorkerResult::Failed {
                            failure: WorkerFailure::Unavailable,
                        },
                        REQUEST_BYTES,
                    );
                }
                let input = read_request(io::stdin().lock())?;
                let result = self.analyze(input);
                if json_len_within(&result, limits::WORKER_OUTPUT_BYTES).is_err() {
                    return write_result(
                        output,
                        &WorkerResult::Failed {
                            failure: WorkerFailure::Limit,
                        },
                        REQUEST_BYTES,
                    );
                }
                write_result(output, &result, limits::WORKER_OUTPUT_BYTES)
            }
            _ => Err(io::Error::new(
                io::ErrorKind::InvalidInput,
                "operación de worker inválida",
            )),
        }
    }

    pub fn analyze(&self, input: WorkerRequest) -> WorkerResult {
        self.execute(&input)
            .unwrap_or_else(|failure| WorkerResult::Failed { failure })
    }

    fn execute(&self, input: &WorkerRequest) -> Result<WorkerResult, WorkerFailure> {
        let request = &input.request;
        request.validate().map_err(contract_failure)?;
        if !request.stdin.is_empty() {
            if mir::configured()
                && request.contract_version == rustor_contracts::ContractVersion::V0_2
            {
                return mir::analyze(
                    input,
                    Instant::now() + remaining(input.deadline_unix_ms).min(limits::JOB_TIME),
                    self.compiler.version(),
                    &self.grammar_revision,
                );
            }
            return diagnostics_result(
                input,
                AnalysisStage::Support,
                vec![Diagnostic {
                    origin: DiagnosticOrigin::Subset,
                    severity: Severity::Error,
                    code: Some("stdin_not_supported_by_model".into()),
                    message: "La entrada estándar está registrada, pero el motor activo todavía no puede consumirla.".into(),
                    explanation: Some("El motor MIR con stdin virtual aún no está integrado.".into()),
                    span: None,
                    related: Vec::new(),
                }],
            );
        }
        let deadline = Instant::now() + remaining(input.deadline_unix_ms).min(limits::JOB_TIME);
        let parse_deadline = phase_deadline(deadline, limits::PARSE_TIME);
        ensure_time(parse_deadline)?;
        let parsed = self.language.parse(&request.source, parse_deadline);
        ensure_time(parse_deadline)?;
        let program = match parsed? {
            ParseResult::Supported(program) => program,
            ParseResult::Syntax(diagnostics) => {
                return diagnostics_result(input, AnalysisStage::Syntax, diagnostics)
            }
            ParseResult::OutsideSubset(diagnostics) => {
                if mir::configured()
                    && request.contract_version == rustor_contracts::ContractVersion::V0_2
                {
                    return mir::analyze(
                        input,
                        deadline,
                        self.compiler.version(),
                        &self.grammar_revision,
                    );
                }
                return diagnostics_result(input, AnalysisStage::Support, diagnostics);
            }
        };
        program
            .validate(&request.source)
            .map_err(contract_failure)?;
        ensure_time(parse_deadline)?;
        let compile_deadline = phase_deadline(deadline, limits::COMPILE_TIME);
        ensure_time(compile_deadline)?;
        let compiled = self.compiler.compile(&request.source, compile_deadline);
        ensure_time(compile_deadline)?;
        let diagnostics = match compiled? {
            CompileResult::Accepted(diagnostics) => diagnostics,
            CompileResult::Rejected(diagnostics) => {
                return diagnostics_result(input, AnalysisStage::Compile, diagnostics)
            }
        };
        let model_deadline = phase_deadline(deadline, limits::MODEL_TIME);
        let versions = self.versions();
        if !versions.valid() {
            return Err(WorkerFailure::Unavailable);
        }
        let metadata = TraceMetadata {
            trace_id: format!("trace:{}", input.job_id),
            grammar_revision: versions.grammar_revision,
            backend_parser_revision: versions.backend_parser_revision,
            compiler_version: versions.compiler_version,
            diagnostics,
        };
        match interpret(&program, request, metadata, model_deadline) {
            Ok(trace) => Ok(WorkerResult::Trace {
                trace: Box::new(trace),
            }),
            Err(ModelError::Limit(_)) => Err(WorkerFailure::Limit),
            Err(ModelError::Timeout) => Err(WorkerFailure::Timeout),
            Err(ModelError::Discrepancy { message, span }) => diagnostics_result(
                input,
                AnalysisStage::Model,
                vec![Diagnostic {
                    origin: DiagnosticOrigin::Model,
                    severity: Severity::Error,
                    code: Some("model_error".into()),
                    message: message.into(),
                    explanation: None,
                    span,
                    related: Vec::new(),
                }],
            ),
        }
    }

    fn versions(&self) -> Versions {
        Versions {
            grammar_revision: self.grammar_revision.clone(),
            backend_parser_revision: self.language.revision().into(),
            model_version: if mir::configured() {
                mir::MODEL
            } else {
                MODEL_VERSION
            }
            .into(),
            compiler_version: self.compiler.version().into(),
        }
    }

    fn profile(&self) -> io::Result<ProfileProbe> {
        let versions = self.versions();
        if !versions.valid()
            || versions.grammar_revision.starts_with("PENDING_")
            || versions.backend_parser_revision.starts_with("PENDING_")
        {
            return Err(io::Error::other(
                "faltan las versiones efectivas del worker",
            ));
        }
        let (selinux_confined, apparmor_confined) = profile::verify()?;
        Ok(ProfileProbe {
            versions,
            selinux_confined,
            apparmor_confined,
        })
    }
}

fn phase_deadline(job: Instant, limit: Duration) -> Instant {
    job.min(Instant::now() + limit)
}

fn ensure_time(deadline: Instant) -> Result<(), WorkerFailure> {
    if Instant::now() >= deadline {
        return Err(WorkerFailure::Timeout);
    }
    Ok(())
}

fn contract_failure(error: ContractError) -> WorkerFailure {
    match error {
        ContractError::Limit(_) => WorkerFailure::Limit,
        ContractError::Invalid(_) => WorkerFailure::Internal,
    }
}

fn diagnostics_result(
    input: &WorkerRequest,
    stage: AnalysisStage,
    diagnostics: Vec<Diagnostic>,
) -> Result<WorkerResult, WorkerFailure> {
    let result = WorkerResult::Diagnostics { stage, diagnostics };
    if !result.valid_for(&input.request) {
        return Err(WorkerFailure::Internal);
    }
    Ok(result)
}

fn read_request(mut input: impl Read) -> io::Result<WorkerRequest> {
    let mut prefix = [0; 4];
    input.read_exact(&mut prefix)?;
    let length = u32::from_be_bytes(prefix) as usize;
    if length == 0 || length > REQUEST_BYTES {
        return Err(io::Error::new(
            io::ErrorKind::InvalidData,
            "longitud de entrada del worker inválida",
        ));
    }
    let mut bytes = vec![0; length];
    input.read_exact(&mut bytes)?;
    serde_json::from_slice(&bytes)
        .map_err(|_| io::Error::new(io::ErrorKind::InvalidData, "entrada del worker inválida"))
}

fn write_result(output: impl Write, value: &impl serde::Serialize, max: usize) -> io::Result<()> {
    json_len_within(value, max).map_err(io::Error::other)?;
    serde_json::to_writer(output, value).map_err(io::Error::other)
}
