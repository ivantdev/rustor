use std::io::ErrorKind;
use std::time::Instant;

use rustor_compiler::{CompileError, CompileStatus};
use rustor_contracts::source::source_sha256;
use rustor_contracts::{LanguageResult, LanguageStage};
use rustor_runner_protocol::WorkerFailure;

use crate::{CompileResult, Compiler, Language, ParseResult};

pub struct SynLanguage;

impl Language for SynLanguage {
    fn revision(&self) -> &str {
        rustor_language::PARSER_REVISION
    }

    fn parse(&self, source: &str, deadline: Instant) -> Result<ParseResult, WorkerFailure> {
        if Instant::now() >= deadline {
            return Err(WorkerFailure::Timeout);
        }
        let LanguageResult::Analysis(analysis) = rustor_language::parse_source(source) else {
            return Err(WorkerFailure::Limit);
        };
        match analysis.stage() {
            LanguageStage::Syntax => Ok(ParseResult::Syntax(analysis.diagnostics)),
            LanguageStage::Support => Ok(ParseResult::OutsideSubset(analysis.diagnostics)),
            LanguageStage::Accepted => analysis
                .ast
                .map(Box::new)
                .map(ParseResult::Supported)
                .ok_or(WorkerFailure::Internal),
        }
    }
}

impl Compiler for rustor_compiler::Compiler {
    fn version(&self) -> &str {
        self.version()
    }

    fn compile(&self, source: &str, deadline: Instant) -> Result<CompileResult, WorkerFailure> {
        let outcome = self
            .compile(source, Some(deadline))
            .map_err(compiler_failure)?;
        if outcome.source_sha256 != source_sha256(source) || outcome.edition != "2021" {
            return Err(WorkerFailure::Internal);
        }
        match outcome.status {
            CompileStatus::Accepted => Ok(CompileResult::Accepted(outcome.diagnostics)),
            CompileStatus::Rejected => Ok(CompileResult::Rejected(outcome.diagnostics)),
        }
    }
}

fn compiler_failure(error: CompileError) -> WorkerFailure {
    match error {
        CompileError::SourceTooLarge | CompileError::OutputLimitExceeded(_) => WorkerFailure::Limit,
        CompileError::Timeout => WorkerFailure::Timeout,
        CompileError::WorkDir(error) | CompileError::Spawn(error) => match error.kind() {
            ErrorKind::StorageFull | ErrorKind::OutOfMemory | ErrorKind::WouldBlock => {
                WorkerFailure::Limit
            }
            _ => WorkerFailure::Unavailable,
        },
        // Every worker outcome is cleaned up by the supervisor before it is published.
        CompileError::CleanupUnconfirmed | CompileError::CompilerFailure { .. } => {
            WorkerFailure::Internal
        }
    }
}
