# @rustor/language-web

Adaptador del navegador de Rustor (S02): lexer y parser ANTLR más un Visitor TypeScript que devuelve el **mismo AST normalizado y los mismos diagnósticos** que `crates/language` (syn), según el contrato `0.1` de `@rustor/contracts-web`.

## Uso desde la web (C)

```ts
import { LanguageClient, createLanguageWorker } from "@rustor/language-web";

const client = new LanguageClient(createLanguageWorker(), (response) => {
  if (response.type === "result") {
    // response.revision, response.grammarRevision y response.result (LanguageResult)
  } else {
    // response.message: fallo interno del adaptador, no un diagnóstico del programa
  }
});
const revision = client.analyze(sourceExacta);
```

- El análisis corre en un Web Worker de módulo, así que el hilo de la UI no se bloquea.
- Solo se entrega la respuesta de la última revisión enviada; las superadas se descartan (R14).
- `result.ast === null` siempre que haya un diagnóstico de error. Los errores de sintaxis tienen `origin: "antlr"` y `code: "syntax_error"`; los de la allowlist, `origin: "subset"` con mensajes del catálogo generado desde Rust.
- Los rangos son UTF-16, semiabiertos, sobre la fuente original (BOM y CRLF incluidos): se usan directamente con CodeMirror.
- `parseSource(source)` es síncrona y está disponible para pruebas o para Node.

## Comandos

| Comando | Qué hace |
| --- | --- |
| `pnpm --filter @rustor/language-web test` | Unidades, protocolo del Worker y paridad con los goldens Rust de `examples/language/` (188 casos) |
| `pnpm --filter @rustor/language-web typecheck` | `tsc` estricto |
| `pnpm --filter @rustor/language-web fetch:antlr` | Descarga `antlr4-4.13.2-complete.jar` de Maven Central y verifica su SHA-256 en `tools/` (ignorado por git) |
| `pnpm --filter @rustor/language-web generate` / `check:generated` | Regenera `src/generated/` con Java 17+, o comprueba que esté al día |

El código generado se versiona: la aplicación no descarga nada ni necesita Java para compilar.

## Divergencias conocidas con el adaptador Rust

Son todas entradas fuera del subconjunto o Rust no válido; ninguna afecta a programas aceptados.

- Los errores de sintaxis solo se comparan por su existencia: mensaje y posición dependen de cada parser.
- U+00A0 entre tokens: proc-macro2 lo acepta como espacio, mientras que ANTLR (como rustc) lo rechaza (caso `t22-espacio-no-separable`).
- Sufijos de literal no estándar (`1abc`, `"x"sufijo`): syn los lee como literal con sufijo y ANTLR da error de sintaxis.
- Una instrucción que empieza con una expresión de bloque seguida de un operador (`{} - 1;`): syn separa las instrucciones y ANTLR las une en una sola expresión. El código de diagnóstico difiere.
- Atributo delante del destino de una asignación (`#[a] x.y = 1;`): el rango del diagnóstico del destino incluye el atributo en ANTLR.
