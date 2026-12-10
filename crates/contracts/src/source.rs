use schemars::JsonSchema;
use serde::{Deserialize, Serialize};
use sha2::{Digest, Sha256};

#[derive(Clone, Copy, Debug, Eq, PartialEq, Deserialize, Serialize, JsonSchema)]
#[serde(deny_unknown_fields)]
pub struct Span {
    pub start: u32,
    pub end: u32,
}

pub fn source_sha256(source: &str) -> String {
    format!("{:x}", Sha256::digest(source.as_bytes()))
}

pub fn span_from_utf8(source: &str, start: usize, end: usize) -> Option<Span> {
    if start > end {
        return None;
    }
    Some(Span {
        start: source
            .get(..start)?
            .encode_utf16()
            .count()
            .try_into()
            .ok()?,
        end: source.get(..end)?.encode_utf16().count().try_into().ok()?,
    })
}

pub struct SourceOffsets(Vec<bool>);

impl SourceOffsets {
    pub fn new(source: &str) -> Self {
        let mut boundaries = vec![true];
        for character in source.chars() {
            if character.len_utf16() == 2 {
                boundaries.push(false);
            }
            boundaries.push(true);
        }
        Self(boundaries)
    }

    pub fn contains(&self, span: Span) -> bool {
        span.start <= span.end
            && self.0.get(span.start as usize) == Some(&true)
            && self.0.get(span.end as usize) == Some(&true)
    }
}
