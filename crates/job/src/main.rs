use std::io;
use std::path::PathBuf;

use rustor_compiler::{Compiler, CompilerConfig};
use rustor_job::{Job, SynLanguage, GRAMMAR_REVISION};

fn main() -> Result<(), Box<dyn std::error::Error>> {
    let mut arguments = std::env::args().skip(1);
    let mode = arguments
        .next()
        .filter(|arg| matches!(arg.as_str(), "probe" | "analyze"))
        .ok_or_else(|| {
            io::Error::new(io::ErrorKind::InvalidInput, "se requiere probe o analyze")
        })?;
    if arguments.next().is_some() {
        return Err(io::Error::new(
            io::ErrorKind::InvalidInput,
            "argumentos adicionales del job",
        )
        .into());
    }
    let rustc = std::env::var_os("RUSTOR_RUSTC")
        .map(PathBuf::from)
        .unwrap_or_else(|| "/usr/local/bin/rustc".into());
    if !rustc.is_absolute() {
        return Err(io::Error::new(
            io::ErrorKind::InvalidInput,
            "RUSTOR_RUSTC requiere una ruta absoluta",
        )
        .into());
    }
    let work = std::env::current_dir()?;
    use rustix::process::{setrlimit, Resource, Rlimit};
    for (resource, maximum) in [
        (Resource::Core, 0),
        (Resource::Cpu, rustor_contracts::limits::JOB_TIME.as_secs()),
        (Resource::Fsize, rustor_contracts::limits::JOB_FILE_BYTES),
        (
            Resource::Nofile,
            rustor_contracts::limits::JOB_FILE_DESCRIPTORS,
        ),
    ] {
        setrlimit(
            resource,
            Rlimit {
                current: Some(maximum),
                maximum: Some(maximum),
            },
        )?;
    }
    let mut config = CompilerConfig::new(rustc, &work);
    config
        .environment
        .push(("TMPDIR".into(), work.into_os_string()));
    let job = Job {
        grammar_revision: GRAMMAR_REVISION.into(),
        language: SynLanguage,
        compiler: Compiler::new(config)?,
    };
    job.serve(&mode)?;
    Ok(())
}
