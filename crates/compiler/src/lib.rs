//! Validación real con `rustc` para Rustor.
//!
//! La invocación usa una receta fija: edición 2021, solo metadata, diagnósticos JSON, sin shell, sin
//! Cargo y con un entorno vacío salvo lo que configure el servicio. El cliente solo aporta el texto
//! fuente; las rutas, banderas y el ejecutable pertenecen a la configuración del servidor. El binario
//! del programa nunca se genera ni se ejecuta.

pub mod diagnostics;
pub mod process;

use std::ffi::OsString;
use std::path::{Path, PathBuf};
use std::process::Command;
use std::time::{Duration, Instant};

use rustor_contracts::diagnostic::sort_diagnostics;
use rustor_contracts::limits::MAX_SOURCE_BYTES;
use rustor_contracts::{Diagnostic, SourceIndex};
use sha2::{Digest, Sha256};

use crate::diagnostics::Normalizer;
use crate::process::{run_bounded, ProcessError, ProcessLimits};

pub const EDITION: &str = "2021";
pub const SOURCE_FILE_NAME: &str = "main.rs";
pub const METADATA_FILE_NAME: &str = "libmain.rmeta";
pub const DEFAULT_COMPILE_TIMEOUT: Duration = Duration::from_secs(10);
pub const DEFAULT_OUTPUT_LIMIT: usize = 256 * 1024;
const VERSION_TIMEOUT: Duration = Duration::from_secs(10);
const VERSION_OUTPUT_LIMIT: usize = 4 * 1024;

/// Configuración del servidor. Ningún campo proviene de la petición del cliente.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct CompilerConfig {
    pub rustc: PathBuf,
    pub work_dir: PathBuf,
    pub timeout: Duration,
    pub output_limit: usize,
    pub environment: Vec<(OsString, OsString)>,
}

impl CompilerConfig {
    pub fn new(rustc: impl Into<PathBuf>, work_dir: impl Into<PathBuf>) -> Self {
        Self {
            rustc: rustc.into(),
            work_dir: work_dir.into(),
            timeout: DEFAULT_COMPILE_TIMEOUT,
            output_limit: DEFAULT_OUTPUT_LIMIT,
            environment: Vec::new(),
        }
    }
}

/// Argumentos fijos de `rustc`, relativos al directorio de trabajo.
pub fn rustc_arguments() -> Vec<OsString> {
    [
        "--edition=2021",
        "--crate-type=bin",
        "--crate-name=main",
        "--emit=metadata",
        "--error-format=json",
        "--color=never",
        "--out-dir",
        ".",
        SOURCE_FILE_NAME,
    ]
    .into_iter()
    .map(OsString::from)
    .collect()
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum CompileStatus {
    Accepted,
    Rejected,
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct CompileOutcome {
    pub status: CompileStatus,
    pub diagnostics: Vec<Diagnostic>,
    pub compiler_version: String,
    pub edition: &'static str,
    pub source_sha256: String,
}

/// Fallos que no son diagnósticos del programa. `CleanupUnconfirmed` obliga al supervisor a terminar el trabajo completo.
#[derive(Debug, thiserror::Error)]
pub enum CompileError {
    #[error("la fuente supera {MAX_SOURCE_BYTES} bytes")]
    SourceTooLarge,
    #[error("se agotó el presupuesto de compilación")]
    Timeout,
    #[error("la salida de rustc superó el límite de {0} bytes")]
    OutputLimitExceeded(usize),
    #[error("no se pudo preparar el directorio de trabajo: {0}")]
    WorkDir(#[source] std::io::Error),
    #[error("no se pudo iniciar rustc: {0}")]
    Spawn(#[source] std::io::Error),
    #[error("rustc terminó sin diagnósticos interpretables (código {exit_code:?})")]
    CompilerFailure { exit_code: Option<i32> },
    #[error("no se pudo confirmar la terminación de rustc")]
    CleanupUnconfirmed,
}

impl From<ProcessError> for CompileError {
    fn from(error: ProcessError) -> Self {
        match error {
            ProcessError::Spawn(error) => Self::Spawn(error),
            ProcessError::Timeout(_) => Self::Timeout,
            ProcessError::OutputLimitExceeded(limit) => Self::OutputLimitExceeded(limit),
            ProcessError::Wait(_) | ProcessError::CleanupUnconfirmed => Self::CleanupUnconfirmed,
        }
    }
}

#[derive(Debug, Clone)]
pub struct Compiler {
    config: CompilerConfig,
    version: String,
}

impl Compiler {
    /// Comprueba que el compilador configurado responde y registra su versión exacta.
    pub fn new(config: CompilerConfig) -> Result<Self, CompileError> {
        let mut command = Command::new(&config.rustc);
        command
            .arg("--version")
            .env_clear()
            .envs(config.environment.iter().cloned());
        let output = run_bounded(
            command,
            ProcessLimits {
                deadline: Instant::now() + VERSION_TIMEOUT,
                output_limit: VERSION_OUTPUT_LIMIT,
            },
        )?;
        let version = String::from_utf8_lossy(&output.stdout).trim().to_owned();
        if !output.status.success() || !version.starts_with("rustc ") {
            return Err(CompileError::CompilerFailure {
                exit_code: output.status.code(),
            });
        }
        Ok(Self { config, version })
    }

    pub fn version(&self) -> &str {
        &self.version
    }

    pub fn config(&self) -> &CompilerConfig {
        &self.config
    }

    /// Compila la fuente exacta. `deadline` es el plazo del trabajo; se usa el menor entre él y el presupuesto propio.
    pub fn compile(
        &self,
        source: &str,
        deadline: Option<Instant>,
    ) -> Result<CompileOutcome, CompileError> {
        let within_size = u32::try_from(source.len()).is_ok_and(|bytes| bytes <= MAX_SOURCE_BYTES);
        if !within_size {
            return Err(CompileError::SourceTooLarge);
        }
        let index = SourceIndex::new(source).map_err(|_| CompileError::SourceTooLarge)?;
        let work_dir = &self.config.work_dir;
        std::fs::create_dir_all(work_dir).map_err(CompileError::WorkDir)?;
        let source_path = work_dir.join(SOURCE_FILE_NAME);
        std::fs::write(&source_path, source.as_bytes()).map_err(CompileError::WorkDir)?;
        let own_deadline = Instant::now() + self.config.timeout;
        let limits = ProcessLimits {
            deadline: deadline.map_or(own_deadline, |deadline| deadline.min(own_deadline)),
            output_limit: self.config.output_limit,
        };
        let result = run_bounded(self.command(), limits);
        remove_artifacts(work_dir);
        let output = result?;
        let stderr = String::from_utf8_lossy(&output.stderr);
        let mut diagnostics = Normalizer::new(SOURCE_FILE_NAME, &index)
            .parse(&stderr)
            .diagnostics;
        sort_diagnostics(&mut diagnostics);
        let has_errors = diagnostics.iter().any(Diagnostic::is_error);
        let status = match (output.status.code(), has_errors) {
            (Some(0), false) => CompileStatus::Accepted,
            (Some(1), true) => CompileStatus::Rejected,
            (exit_code, _) => return Err(CompileError::CompilerFailure { exit_code }),
        };
        Ok(CompileOutcome {
            status,
            diagnostics,
            compiler_version: self.version.clone(),
            edition: EDITION,
            source_sha256: sha256_hex(source),
        })
    }

    fn command(&self) -> Command {
        let mut command = Command::new(&self.config.rustc);
        command
            .args(rustc_arguments())
            .current_dir(&self.config.work_dir)
            .env_clear()
            .envs(self.config.environment.iter().cloned());
        command
    }
}

fn remove_artifacts(work_dir: &Path) {
    for name in [SOURCE_FILE_NAME, METADATA_FILE_NAME] {
        let _best_effort = std::fs::remove_file(work_dir.join(name));
    }
}

/// SHA-256 en hexadecimal de los bytes UTF-8 exactos de la fuente.
pub fn sha256_hex(source: &str) -> String {
    const HEX: &[u8; 16] = b"0123456789abcdef";
    let digest = Sha256::digest(source.as_bytes());
    let mut text = String::with_capacity(digest.len() * 2);
    for byte in digest {
        text.push(char::from(HEX[usize::from(byte >> 4)]));
        text.push(char::from(HEX[usize::from(byte & 0x0f)]));
    }
    text
}
