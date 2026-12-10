//! Decodificación de literales a partir del texto exacto del token, idéntica en el adaptador web.

#[derive(Debug, Clone, PartialEq, Eq)]
pub(crate) enum IntegerError {
    Malformed,
    Suffix(String),
    OutOfRange,
}

pub(crate) fn decode_integer(text: &str) -> Result<i32, IntegerError> {
    let (radix, rest) = if let Some(rest) = text.strip_prefix("0x") {
        (16, rest)
    } else if let Some(rest) = text.strip_prefix("0o") {
        (8, rest)
    } else if let Some(rest) = text.strip_prefix("0b") {
        (2, rest)
    } else {
        (10, text)
    };
    let body_length = rest
        .char_indices()
        .find(|(_, character)| {
            let accepted = if radix == 16 {
                character.is_ascii_hexdigit()
            } else {
                character.is_ascii_digit()
            };
            !(accepted || *character == '_')
        })
        .map_or(rest.len(), |(position, _)| position);
    let (body, suffix) = rest.split_at(body_length);
    if !suffix.is_empty() && suffix != "i32" {
        return Err(IntegerError::Suffix(suffix.to_owned()));
    }
    let mut value: u64 = 0;
    let mut digits = 0_u32;
    for character in body.chars().filter(|character| *character != '_') {
        let digit = character.to_digit(radix).ok_or(IntegerError::Malformed)?;
        value = value
            .saturating_mul(u64::from(radix))
            .saturating_add(u64::from(digit));
        digits += 1;
    }
    if digits == 0 {
        return Err(IntegerError::Malformed);
    }
    i32::try_from(value).map_err(|_| IntegerError::OutOfRange)
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub(crate) struct InvalidString;

/// Decodifica un literal de cadena (normal o crudo) tal como lo haría `rustc`, que normaliza CRLF a LF.
pub(crate) fn decode_string(text: &str) -> Result<String, InvalidString> {
    let normalized = text.replace("\r\n", "\n");
    if normalized.contains('\r') {
        return Err(InvalidString);
    }
    if let Some(raw) = normalized.strip_prefix('r') {
        let hashes = raw
            .chars()
            .take_while(|character| *character == '#')
            .count();
        let fence = "#".repeat(hashes);
        let inner = raw
            .strip_prefix(fence.as_str())
            .and_then(|rest| rest.strip_prefix('"'))
            .and_then(|rest| rest.strip_suffix(fence.as_str()))
            .and_then(|rest| rest.strip_suffix('"'))
            .ok_or(InvalidString)?;
        return Ok(inner.to_owned());
    }
    let inner = normalized
        .strip_prefix('"')
        .and_then(|rest| rest.strip_suffix('"'))
        .ok_or(InvalidString)?;
    decode_escapes(inner)
}

fn decode_escapes(inner: &str) -> Result<String, InvalidString> {
    let mut output = String::with_capacity(inner.len());
    let mut characters = inner.chars().peekable();
    while let Some(character) = characters.next() {
        if character != '\\' {
            output.push(character);
            continue;
        }
        match characters.next().ok_or(InvalidString)? {
            'n' => output.push('\n'),
            'r' => output.push('\r'),
            't' => output.push('\t'),
            '\\' => output.push('\\'),
            '0' => output.push('\0'),
            '\'' => output.push('\''),
            '"' => output.push('"'),
            'x' => {
                let high = characters
                    .next()
                    .and_then(|digit| digit.to_digit(8))
                    .ok_or(InvalidString)?;
                let low = characters
                    .next()
                    .and_then(|digit| digit.to_digit(16))
                    .ok_or(InvalidString)?;
                output.push(char::from_u32(high * 16 + low).ok_or(InvalidString)?);
            }
            'u' => {
                if characters.next() != Some('{') {
                    return Err(InvalidString);
                }
                let mut value: u32 = 0;
                let mut digits = 0;
                loop {
                    match characters.next().ok_or(InvalidString)? {
                        '}' => break,
                        '_' if digits > 0 => {}
                        digit => {
                            let digit = digit.to_digit(16).ok_or(InvalidString)?;
                            digits += 1;
                            if digits > 6 {
                                return Err(InvalidString);
                            }
                            value = value * 16 + digit;
                        }
                    }
                }
                if digits == 0 {
                    return Err(InvalidString);
                }
                output.push(char::from_u32(value).ok_or(InvalidString)?);
            }
            '\n' => {
                while characters
                    .peek()
                    .is_some_and(|next| matches!(next, ' ' | '\t' | '\n' | '\r'))
                {
                    characters.next();
                }
            }
            _ => return Err(InvalidString),
        }
    }
    Ok(output)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn integers_accept_radix_underscores_and_i32_suffix() {
        assert_eq!(decode_integer("42"), Ok(42));
        assert_eq!(decode_integer("1_000i32"), Ok(1000));
        assert_eq!(decode_integer("0x7FFF_FFFF"), Ok(i32::MAX));
        assert_eq!(decode_integer("0o17"), Ok(15));
        assert_eq!(decode_integer("0b1010"), Ok(10));
        assert_eq!(decode_integer("007"), Ok(7));
    }

    #[test]
    fn integers_reject_other_suffixes_and_overflow() {
        assert_eq!(
            decode_integer("5u8"),
            Err(IntegerError::Suffix("u8".to_owned()))
        );
        assert_eq!(decode_integer("2147483648"), Err(IntegerError::OutOfRange));
        assert_eq!(
            decode_integer("99999999999999999999999"),
            Err(IntegerError::OutOfRange)
        );
        assert_eq!(decode_integer("0x_"), Err(IntegerError::Malformed));
        assert_eq!(decode_integer("0b102"), Err(IntegerError::Malformed));
    }

    #[test]
    fn strings_decode_escapes_and_unicode() {
        assert_eq!(decode_string(r#""hola""#), Ok("hola".to_owned()));
        assert_eq!(
            decode_string(r#""a\nb\t\"\\\0""#),
            Ok("a\nb\t\"\\\0".to_owned())
        );
        assert_eq!(
            decode_string(r#""\x41\u{e9}\u{1F600}""#),
            Ok("Aé😀".to_owned())
        );
        assert_eq!(decode_string("\"é😀\""), Ok("é😀".to_owned()));
    }

    #[test]
    fn crlf_is_normalized_and_line_continuations_skip_whitespace() {
        assert_eq!(decode_string("\"a\r\nb\""), Ok("a\nb".to_owned()));
        assert_eq!(decode_string("\"a\\\r\n   b\""), Ok("ab".to_owned()));
        assert_eq!(decode_string("\"a\rb\""), Err(InvalidString));
    }

    #[test]
    fn raw_strings_keep_their_content() {
        assert_eq!(
            decode_string(r##"r#"a "b" \n"#"##),
            Ok(r#"a "b" \n"#.to_owned())
        );
        assert_eq!(decode_string(r#"r"{}""#), Ok("{}".to_owned()));
    }

    #[test]
    fn invalid_escapes_are_rejected() {
        for text in [
            r#""\q""#,
            r#""\x80""#,
            r#""\u{D800}""#,
            r#""\u{}""#,
            r#""\u{1234567}""#,
        ] {
            assert_eq!(decode_string(text), Err(InvalidString), "{text}");
        }
    }
}
