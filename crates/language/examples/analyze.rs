use std::io::{Read, Write};
use std::process::ExitCode;

fn main() -> ExitCode {
    let mut source = String::new();
    if let Err(error) = std::io::stdin().read_to_string(&mut source) {
        eprintln!("no se pudo leer stdin: {error}");
        return ExitCode::FAILURE;
    }
    let result = rustor_language::parse_source(&source);
    let json = match serde_json::to_string_pretty(&result) {
        Ok(json) => json,
        Err(error) => {
            eprintln!("no se pudo serializar: {error}");
            return ExitCode::FAILURE;
        }
    };
    if let Err(error) = writeln!(std::io::stdout().lock(), "{json}") {
        eprintln!("no se pudo escribir stdout: {error}");
        return ExitCode::FAILURE;
    }
    ExitCode::SUCCESS
}
