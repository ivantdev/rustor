use sha2::{Digest, Sha256};

use crate::positions::SourceIndex;
pub use crate::span::Span;

pub fn source_sha256(source: &str) -> String {
    format!("{:x}", Sha256::digest(source.as_bytes()))
}

pub fn stdin_sha256(stdin: &str) -> String {
    format!("{:x}", Sha256::digest(stdin.as_bytes()))
}

pub fn span_from_utf8(source: &str, start: usize, end: usize) -> Option<Span> {
    SourceIndex::new(source)
        .ok()?
        .byte_range_to_span(start..end)
}
