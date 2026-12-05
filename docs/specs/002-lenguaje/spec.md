# S02 — Análisis sintáctico y subconjunto

Responsable: A. Revisión: C para posiciones y B para AST/semántica. Tareas: A1, A2-MOVE, A2-CORE. Estado: [tablero](../tareas.md).

## Resultado y contexto

ANTLR analiza código en el navegador y el backend construye su propio AST autoritativo. Ambos adaptadores coinciden para el subconjunto admitido y explican las exclusiones.

Fuentes: [alcance](../../proyecto/contexto-y-alcance.md), [ADR-006](../../arquitectura/decisiones-tecnicas.md#adr-006-parser-autoritativo-propuesta-por-validar), [contratos](../../arquitectura/contratos.md) y [corpus](../../calidad/requisitos-y-validacion.md). Requisitos: R01, R02, R03, R19, R22. Casos: T09, T12, T13, T14, T19, T22.

## Alcance y rutas

Rutas: `packages/language-web/`, `crates/language/` y fixtures de lenguaje en `examples/`. Incluir `.g4`, bases TypeScript, licencias, generación reproducible, Visitor, resolución de nombres y allowlist. Exportar datos del contrato, no clases ANTLR/syn.

`syn` sigue siendo propuesta hasta A1. Cambiar el parser Rust exige registrar la decisión y su coste en ADR-006; no añadir un runtime o destino comunitario por conveniencia sin verificarlo. La gramática completa puede reconocer más Rust que el modelo: solo la allowlist habilita semántica.

Fuera de alcance: borrow checker propio, expansión general de macros, compilación y ejecución del motor. No editar contratos generados; cambios del AST vuelven al editor de G1.

## Entradas y salidas

Entrada: fuente exacta y revisión del editor. Salida conceptual: AST normalizado con IDs/rangos UTF-16 y diagnósticos de sintaxis/soporte. Un error sintáctico deja AST null para ejecución. `println!` solo se acepta con los formatos y argumentos del alcance, analizando sus tokens explícitamente; reconocer una macro no la autoriza.

Los programas válidos sintácticamente pero no soportados se distinguen de errores de compilador. La fuente no cambia de Unicode o saltos de línea al atravesar adaptadores.

## Reglas EARS

- Cuando el navegador analice una revisión, el lexer/parser ANTLR y Visitor deberán devolver un resultado asociado a ella sin bloquear el hilo de interfaz.
- Si un nodo o combinación no pertenece a la allowlist, el adaptador deberá emitir origen `subset` e impedir su interpretación.
- Cuando se comparen fixtures del subconjunto, los dos adaptadores deberán producir AST, bindings y rangos equivalentes según el contrato común.

## Criterios de aceptación

| ID | Dado / Cuando | Entonces y evidencia |
| --- | --- | --- |
| S02-AC01 | Dado el checkout y las versiones fijadas, al generar ANTLR e importar la gramática | Lexer/parser/Visitor TypeScript funcionan en un Web Worker real; se registran commit, licencia y versiones iguales de herramienta/runtime. No hay descarga de `master` por build. |
| S02-AC02 | Dados move y un caso con tildes, emoji en literal y CRLF, al ejecutar el spike de A1 | ANTLR y el candidato Rust producen un AST comparable y offsets correctos sobre fuente exacta; ADR-006 registra resultado y decisión. Si no se demuestra, la elección sigue pendiente y no se cierra A1. |
| S02-AC03 | Dado `fn main() { let s1 = String::from("hola"); let s2 = s1; }`, al analizarlo en ambos adaptadores | Las declaraciones y el uso de s1 tienen rangos válidos; cada uso resuelve al binding correcto; el AST normalizado coincide con el fixture de G1. No hay evaluación ni copia de clases del parser en JSON. |
| S02-AC04 | Dado `let x = ;` dentro de main, al analizarlo | Hay diagnóstico sintáctico con rango o null justificado y AST null para ejecución; la recuperación de ANTLR no se presenta como programa válido. Cubre T14. |
| S02-AC05 | Dados `let r;`, `for`, `use`, atributos, includes, macros desconocidas o nombres repetidos, al analizar cada fixture | Se rechaza la construcción con origen `subset` y sin simular ni llegar a rustc en el pipeline; `println!` admitido conserva su excepción acotada. Casos T09/T13/T19 documentan cada entrada y resultado. |
| S02-AC06 | Dado el catálogo completo del núcleo, al procesar los fixtures T01–T14/T22 pertinentes | Los adaptadores aceptan su sintaxis/soporte o la rechazan según alcance, incluyendo operadores, paréntesis, referencias directas y escritura por referencia; AST/rangos se comparan sin exigir igualdad de mensajes de parsers diferentes. La validez de préstamos se reserva a rustc. |

## Trabajo y dependencias

- A1: depende de G1; generación mínima, spike y registro de decisión, AC01–AC02.
- A2-MOVE: depende de A1; declaraciones/String/move y rechazo sintáctico básico, AC03–AC04.
- A2-CORE: depende de A2-MOVE; resto de allowlist y corpus/paridad, AC05–AC06. Reutiliza el mismo adaptador, sin una segunda implementación especial para demo.

## Verificación y revisión

Comparar contra fixtures AST esperados revisados con B, no solo un adaptador contra el otro. Añadir la prueba de importación/worker real con C. Registrar comandos, cobertura por construcción, rangos Unicode/CRLF y exclusiones. Una prueba que solo genera el parser no demuestra el Visitor ni la allowlist.
