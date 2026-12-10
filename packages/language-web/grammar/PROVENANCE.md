# Procedencia de la gramática

- Origen: https://github.com/antlr/grammars-v4, directorio `rust/`, commit `390540080ace0921b04cb51532f9c1e9aec7ebb9`.
- Licencia: MIT. El texto completo está en la cabecera de `RustLexer.g4` y `RustParser.g4` (Copyright 2010 The Rust Project Developers; 2020-2022 Student Main). `UPSTREAM-README.md` es el README original.
- Herramienta: ANTLR `4.13.2` (`antlr4-4.13.2-complete.jar` de Maven Central, SHA-256 `eae2dfa119a64327444672aff63e9ec35a20180dc5b8090b7a6ab85125df4d76`). Runtime npm `antlr4@4.13.2`: la misma versión que la herramienta.
- Bases TypeScript: `src/antlr/RustLexerBase.ts` y `RustParserBase.ts` se adaptaron de `rust/TypeScript/` del mismo commit (imports ESM, conjunto de tokens perezoso para evitar el ciclo de módulos y se quitó `SOF()`, que ya no se usa).

## Cambios sobre el original

| Archivo | Cambio | Motivo |
| --- | --- | --- |
| `RustLexer.g4` | Se quitó la regla `SHEBANG` | Con `{SOF()}?` absorbía `#![...]` al inicio del archivo como comentario. El shebang lo detecta el análisis previo con la misma regla que el adaptador Rust. |
| `RustLexer.g4` | `WHITESPACE` usa `Pattern_White_Space` (`\t \u000B \u000C espacio \u0085 \u200E \u200F \u2028 \u2029`) | `[\p{Zs}]` no aceptaba tabuladores y sí aceptaba U+00A0, al revés que Rust. |
| `RustLexer.g4` | El predicado de `FLOAT_LITERAL` se evalúa después de los dígitos | Al estar en el borde izquierdo impedía cachear el estado inicial del DFA del lexer y el análisis era unas 100 veces más lento. La semántica es la misma. |
| `RustLexer.g4` | `STRING_LITERAL` y `BYTE_STRING_LITERAL` excluyen la barra inversa de los caracteres ordinarios | Obliga a consumir cada escape completo y evita que un literal terminado en `\\` absorba código posterior. Se conservan las continuaciones LF/CRLF y los separadores `_` de escapes Unicode válidos. |
| `RustLexer.g4` | `LINE_COMMENT` y `OUTER_LINE_DOC` excluyen CR/LF del primer carácter del comentario | Un comentario vacío no puede consumir la siguiente línea de código; conserva también el rango correcto del comentario. |
| `RustParser.g4` | `letStatement` admite `else` + bloque | Para informar `let ... else` como construcción no soportada, igual que syn. |
| `RustParser.g4` | `expressionWithBlock` admite `loopLabel blockExpression` | Bloques etiquetados `'a: { }`, como syn. |
| `RustParser.g4` | `referenceType` admite `&&` | `&&T` es válido en Rust; se rechaza por la allowlist, no como error de sintaxis. |
| `RustParser.g4` | `closureParam` usa `patternNoTopAlt` | Con `pattern`, `\|x\| x` se leía como el patrón `x \| x` y fallaba. |

La gramática reconoce más Rust que el subconjunto: solo el Visitor (`src/lower.ts`) decide qué se admite.
