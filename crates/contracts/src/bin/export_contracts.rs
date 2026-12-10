use std::path::PathBuf;
use std::process::ExitCode;

use rustor_contracts::export::generated_files;

const USAGE: &str = "uso: export-contracts <directorio-destino> [--check]";

fn main() -> ExitCode {
    let mut arguments = std::env::args_os().skip(1);
    let Some(directory) = arguments.next().map(PathBuf::from) else {
        eprintln!("{USAGE}");
        return ExitCode::from(2);
    };
    let check = match arguments.next() {
        None => false,
        Some(flag) if flag == "--check" => true,
        Some(_) => {
            eprintln!("{USAGE}");
            return ExitCode::from(2);
        }
    };
    if arguments.next().is_some() {
        eprintln!("{USAGE}");
        return ExitCode::from(2);
    }
    let files = match generated_files() {
        Ok(files) => files,
        Err(error) => {
            eprintln!("no se pudo serializar el contrato: {error}");
            return ExitCode::FAILURE;
        }
    };
    let mut stale = Vec::new();
    for file in &files {
        let path = directory.join(file.name);
        if check {
            match std::fs::read_to_string(&path) {
                Ok(current) if current == file.contents => {}
                _ => stale.push(path),
            }
        } else if let Err(error) =
            std::fs::create_dir_all(&directory).and_then(|()| std::fs::write(&path, &file.contents))
        {
            eprintln!("no se pudo escribir {}: {error}", path.display());
            return ExitCode::FAILURE;
        }
    }
    if stale.is_empty() {
        ExitCode::SUCCESS
    } else {
        for path in stale {
            eprintln!("contrato desactualizado: {}", path.display());
        }
        eprintln!("ejecuta `cargo run -p rustor-contracts --bin export-contracts -- packages/contracts-web/generated`");
        ExitCode::FAILURE
    }
}
