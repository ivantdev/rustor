//! Comprobaciones léxicas previas al parser, compartidas con el adaptador web: tamaño, shebang,
//! anidamiento, operadores prefijos encadenados y comentarios de documentación.

use std::ops::Range;

use proc_macro2::{Delimiter, TokenStream, TokenTree};
use rustor_contracts::limits::{LimitExceeded, LimitKind, MAX_NESTING_DEPTH, MAX_SOURCE_BYTES};

pub(crate) const BYTE_ORDER_MARK: char = '\u{feff}';

/// Rango en bytes de una línea shebang al inicio de la fuente (después de un BOM opcional).
pub(crate) fn shebang_range(source: &str) -> Option<Range<usize>> {
    let start = if source.starts_with(BYTE_ORDER_MARK) {
        BYTE_ORDER_MARK.len_utf8()
    } else {
        0
    };
    let body = source.get(start..)?;
    let after_marker = body.strip_prefix("#!")?;
    let next_significant = after_marker
        .chars()
        .find(|character| !matches!(character, ' ' | '\t' | '\r' | '\n'));
    if next_significant == Some('[') {
        return None;
    }
    let length = body.find(['\r', '\n']).unwrap_or(body.len());
    Some(start..start + length)
}

pub(crate) fn check_source_size(source: &str) -> Result<(), LimitExceeded> {
    let within = u32::try_from(source.len()).is_ok_and(|bytes| bytes <= MAX_SOURCE_BYTES);
    if within {
        Ok(())
    } else {
        Err(LimitExceeded {
            limit: LimitKind::SourceBytes,
            maximum: MAX_SOURCE_BYTES,
        })
    }
}

#[derive(Debug, Default)]
pub(crate) struct LexicalScan {
    pub(crate) doc_comments: Vec<Range<usize>>,
}

const NESTING_LIMIT: LimitExceeded = LimitExceeded {
    limit: LimitKind::NestingDepth,
    maximum: MAX_NESTING_DEPTH,
};

/// Recorre los tokens sin recursión: mide delimitadores anidados y cadenas de operadores prefijos,
/// y localiza los comentarios de documentación por el texto original de su span.
pub(crate) fn scan_tokens(stream: TokenStream, source: &str) -> Result<LexicalScan, LimitExceeded> {
    let mut scan = LexicalScan::default();
    let mut stack = vec![stream.into_iter()];
    let mut prefix_run: u32 = 0;
    while let Some(iterator) = stack.last_mut() {
        let Some(token) = iterator.next() else {
            stack.pop();
            prefix_run = 0;
            continue;
        };
        let range = token.span().byte_range();
        if scan
            .doc_comments
            .iter()
            .any(|doc| doc.start <= range.start && range.start < doc.end)
        {
            continue;
        }
        match token {
            TokenTree::Group(group) => {
                prefix_run = 0;
                if group.delimiter() == Delimiter::None {
                    stack.push(group.stream().into_iter());
                    continue;
                }
                let depth = u32::try_from(stack.len()).unwrap_or(u32::MAX);
                if depth > MAX_NESTING_DEPTH {
                    return Err(NESTING_LIMIT);
                }
                stack.push(group.stream().into_iter());
            }
            TokenTree::Punct(punct) => {
                let character = punct.as_char();
                if character == '#' {
                    if let Some(doc) = doc_comment_range(source, range) {
                        scan.doc_comments.push(doc);
                        prefix_run = 0;
                        continue;
                    }
                }
                if matches!(character, '-' | '!' | '*' | '&') {
                    prefix_run += 1;
                    if prefix_run > MAX_NESTING_DEPTH {
                        return Err(NESTING_LIMIT);
                    }
                } else {
                    prefix_run = 0;
                }
            }
            TokenTree::Ident(_) | TokenTree::Literal(_) => prefix_run = 0,
        }
    }
    Ok(scan)
}

fn doc_comment_range(source: &str, range: Range<usize>) -> Option<Range<usize>> {
    let text = source.get(range.clone())?;
    if !(text.starts_with("//") || text.starts_with("/*")) {
        return None;
    }
    let trimmed = text.trim_end_matches(['\r', '\n']).len();
    Some(range.start..range.start + trimmed)
}

/// Copia de la fuente con los comentarios de documentación sustituidos por espacios del mismo tamaño en bytes.
pub(crate) fn blank_ranges(source: &str, ranges: &[Range<usize>]) -> String {
    let mut bytes = source.as_bytes().to_vec();
    for range in ranges {
        if let Some(slice) = bytes.get_mut(range.clone()) {
            slice.fill(b' ');
        }
    }
    String::from_utf8(bytes).unwrap_or_else(|_| source.to_owned())
}

#[cfg(test)]
mod tests {
    use super::*;

    fn scan(source: &str) -> Result<LexicalScan, LimitExceeded> {
        scan_tokens(source.parse().unwrap(), source)
    }

    #[test]
    fn shebang_is_detected_but_inner_attributes_are_not() {
        assert_eq!(
            shebang_range("#!/usr/bin/env rust\nfn main() {}"),
            Some(0..19)
        );
        assert_eq!(shebang_range("\u{feff}#!x\r\n"), Some(3..6));
        assert_eq!(shebang_range("#![allow(unused)]\nfn main() {}"), None);
        assert_eq!(shebang_range("#!  \n [x]"), None);
        assert_eq!(shebang_range("fn main() {}"), None);
    }

    #[test]
    fn nesting_up_to_the_limit_is_accepted() {
        let depth = usize::try_from(MAX_NESTING_DEPTH).unwrap();
        let accepted = format!("{}{}", "(".repeat(depth), ")".repeat(depth));
        assert!(scan(&accepted).is_ok());
        let rejected = format!("{}{}", "(".repeat(depth + 1), ")".repeat(depth + 1));
        assert_eq!(scan(&rejected).unwrap_err().limit, LimitKind::NestingDepth);
    }

    #[test]
    fn long_prefix_runs_are_limited() {
        let depth = usize::try_from(MAX_NESTING_DEPTH).unwrap();
        assert!(scan(&format!("{}x", "-".repeat(depth))).is_ok());
        assert!(scan(&format!("{}x", "*".repeat(depth + 1))).is_err());
        assert!(scan(&format!("{}x", "- ".repeat(depth + 1))).is_err());
    }

    #[test]
    fn doc_comments_are_found_with_their_exact_range() {
        let source = "/// a\r\nfn main() { //! b\n let x = 1; /** c */ }";
        let found = scan(source).unwrap().doc_comments;
        let texts: Vec<&str> = found.iter().map(|range| &source[range.clone()]).collect();
        assert_eq!(texts, vec!["/// a", "//! b", "/** c */"]);
        let blanked = blank_ranges(source, &found);
        assert_eq!(blanked.len(), source.len());
        assert!(!blanked.contains("///"));
    }

    #[test]
    fn ordinary_comments_are_not_doc_comments() {
        let source = "//// a\n/**/ /***/ // b\nfn main() {}";
        assert!(scan(source).unwrap().doc_comments.is_empty());
    }
}
