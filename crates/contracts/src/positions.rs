use std::ops::Range;

use crate::span::Span;

#[derive(Debug, Clone, Copy, PartialEq, Eq, thiserror::Error)]
#[error("la fuente supera el máximo direccionable de {max} bytes")]
pub struct SourceTooLarge {
    pub max: u64,
}

/// Tabla de conversión entre offsets UTF-8 (bytes) y offsets UTF-16 sobre una fuente inmutable.
#[derive(Debug, Clone)]
pub struct SourceIndex {
    byte_starts: Vec<u32>,
    utf16_starts: Vec<u32>,
    byte_len: u32,
    utf16_len: u32,
}

impl SourceIndex {
    pub fn new(source: &str) -> Result<Self, SourceTooLarge> {
        let too_large = SourceTooLarge {
            max: u64::from(u32::MAX),
        };
        let byte_len = u32::try_from(source.len()).map_err(|_| too_large)?;
        let mut byte_starts = Vec::with_capacity(source.len());
        let mut utf16_starts = Vec::with_capacity(source.len());
        let mut utf16_offset: u32 = 0;
        for (byte_offset, character) in source.char_indices() {
            let byte_offset = u32::try_from(byte_offset).map_err(|_| too_large)?;
            byte_starts.push(byte_offset);
            utf16_starts.push(utf16_offset);
            let width = u32::try_from(character.len_utf16()).map_err(|_| too_large)?;
            utf16_offset = utf16_offset.checked_add(width).ok_or(too_large)?;
        }
        Ok(Self {
            byte_starts,
            utf16_starts,
            byte_len,
            utf16_len: utf16_offset,
        })
    }

    pub const fn byte_len(&self) -> u32 {
        self.byte_len
    }

    pub const fn utf16_len(&self) -> u32 {
        self.utf16_len
    }

    /// Devuelve el offset UTF-16 de un límite de carácter UTF-8; `None` si el byte cae dentro de un carácter o fuera de la fuente.
    pub fn byte_to_utf16(&self, byte_offset: usize) -> Option<u32> {
        let byte_offset = u32::try_from(byte_offset).ok()?;
        if byte_offset == self.byte_len {
            return Some(self.utf16_len);
        }
        let position = self.byte_starts.binary_search(&byte_offset).ok()?;
        self.utf16_starts.get(position).copied()
    }

    pub fn utf16_to_byte(&self, utf16_offset: u32) -> Option<usize> {
        if utf16_offset == self.utf16_len {
            return usize::try_from(self.byte_len).ok();
        }
        let position = self.utf16_starts.binary_search(&utf16_offset).ok()?;
        self.byte_starts
            .get(position)
            .and_then(|byte| usize::try_from(*byte).ok())
    }

    /// Indica si el offset UTF-16 es un límite válido: dentro de la fuente y fuera de un par sustituto.
    pub fn is_utf16_boundary(&self, utf16_offset: u32) -> bool {
        utf16_offset == self.utf16_len || self.utf16_starts.binary_search(&utf16_offset).is_ok()
    }

    pub fn byte_range_to_span(&self, range: Range<usize>) -> Option<Span> {
        if range.start > range.end {
            return None;
        }
        let start = self.byte_to_utf16(range.start)?;
        let end = self.byte_to_utf16(range.end)?;
        Some(Span::new(start, end))
    }

    pub fn span_to_byte_range(&self, span: Span) -> Option<Range<usize>> {
        if !self.is_valid_span(span) {
            return None;
        }
        Some(self.utf16_to_byte(span.start)?..self.utf16_to_byte(span.end)?)
    }

    pub fn is_valid_span(&self, span: Span) -> bool {
        span.start <= span.end
            && span.end <= self.utf16_len
            && self.is_utf16_boundary(span.start)
            && self.is_utf16_boundary(span.end)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn ascii_offsets_are_identical() {
        let index = SourceIndex::new("let x = 5;").unwrap();
        assert_eq!(index.byte_to_utf16(4), Some(4));
        assert_eq!(index.utf16_len(), 10);
        assert_eq!(index.byte_range_to_span(0..3), Some(Span::new(0, 3)));
    }

    #[test]
    fn multibyte_characters_are_counted_in_utf16_units() {
        let source = "é😀x";
        let index = SourceIndex::new(source).unwrap();
        assert_eq!(index.byte_to_utf16(0), Some(0));
        assert_eq!(index.byte_to_utf16(2), Some(1));
        assert_eq!(index.byte_to_utf16(6), Some(3));
        assert_eq!(index.byte_to_utf16(7), Some(4));
        assert_eq!(index.utf16_len(), 4);
    }

    #[test]
    fn offsets_inside_a_character_are_rejected() {
        let index = SourceIndex::new("é😀").unwrap();
        assert_eq!(index.byte_to_utf16(1), None);
        assert_eq!(index.byte_to_utf16(3), None);
        assert_eq!(index.byte_to_utf16(99), None);
        assert!(!index.is_utf16_boundary(2));
        assert!(index.is_utf16_boundary(3));
    }

    #[test]
    fn inverted_or_out_of_range_spans_are_invalid() {
        let index = SourceIndex::new("abc").unwrap();
        assert!(!index.is_valid_span(Span::new(2, 1)));
        assert!(!index.is_valid_span(Span::new(0, 4)));
        assert!(index.is_valid_span(Span::new(3, 3)));
        let inverted = Range { start: 2, end: 1 };
        assert_eq!(index.byte_range_to_span(inverted), None);
    }

    #[test]
    fn span_round_trips_to_bytes() {
        let source = "a😀b";
        let index = SourceIndex::new(source).unwrap();
        let span = index.byte_range_to_span(1..6);
        assert_eq!(span, Some(Span::new(1, 4)));
        assert_eq!(index.span_to_byte_range(Span::new(1, 4)), Some(1..6));
        assert_eq!(index.span_to_byte_range(Span::new(1, 2)), None);
    }
}
