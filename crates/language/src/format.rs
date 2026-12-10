use rustor_contracts::ast::PrintPiece;

/// Separa el formato de `println!` en texto y marcadores `{}`; `None` si usa otra sintaxis de formato.
pub(crate) fn parse_print_format(content: &str) -> Option<Vec<PrintPiece>> {
    let mut pieces = Vec::new();
    let mut text = String::new();
    let mut characters = content.chars().peekable();
    while let Some(character) = characters.next() {
        match character {
            '{' => match characters.next()? {
                '{' => text.push('{'),
                '}' => {
                    if !text.is_empty() {
                        pieces.push(PrintPiece::Text {
                            value: std::mem::take(&mut text),
                        });
                    }
                    pieces.push(PrintPiece::Argument);
                }
                _ => return None,
            },
            '}' => {
                if characters.next()? != '}' {
                    return None;
                }
                text.push('}');
            }
            other => text.push(other),
        }
    }
    if !text.is_empty() {
        pieces.push(PrintPiece::Text { value: text });
    }
    Some(pieces)
}

pub(crate) fn placeholder_count(pieces: &[PrintPiece]) -> usize {
    pieces
        .iter()
        .filter(|piece| matches!(piece, PrintPiece::Argument))
        .count()
}

#[cfg(test)]
mod tests {
    use super::*;

    fn text(value: &str) -> PrintPiece {
        PrintPiece::Text {
            value: value.to_owned(),
        }
    }

    #[test]
    fn plain_text_and_single_placeholder() {
        assert_eq!(parse_print_format("hola"), Some(vec![text("hola")]));
        assert_eq!(
            parse_print_format("x = {}!"),
            Some(vec![text("x = "), PrintPiece::Argument, text("!")])
        );
        assert_eq!(parse_print_format(""), Some(vec![]));
    }

    #[test]
    fn escaped_braces_become_text() {
        assert_eq!(parse_print_format("{{}}"), Some(vec![text("{}")]));
        assert_eq!(
            parse_print_format("{{{}}}"),
            Some(vec![text("{"), PrintPiece::Argument, text("}")])
        );
    }

    #[test]
    fn other_format_syntax_is_rejected() {
        for format in ["{:?}", "{0}", "{x}", "{", "}", "a}b", "{:>5}"] {
            assert_eq!(parse_print_format(format), None, "{format}");
        }
    }
}
