# Tablero de tareas

Fuente única de estado de implementación. Inicio: **todas pendientes**, sin agente asignado ni evidencia de aceptación ejecutada. Las specs existen como diseño; no son entregas ya implementadas.

Las dependencias son condiciones para **cerrar** la fila. Se puede adelantar trabajo con los fixtures permitidos en cada spec; registrar ese modo en la evidencia y no presentarlo como integración real. Para iniciar desarrollo se conserva G0, el requisito académico previo. Las fases MOVE/CORE están explicadas en el [índice](README.md).

En `Agente y evidencia`, registrar nombre del editor, revisión/commit probado, comando real, resultado y enlace a fixture/log/prueba por AC. Al pasar a revisión, identificar al revisor cruzado. Si una comprobación no se ejecutó, no marcar el criterio como cumplido.

| Tarea | Responsable | Spec | Depende de | Criterios de aceptación | Estado | Agente y evidencia |
| --- | --- | --- | --- | --- | --- | --- |
| G0 | A+B+C | [S01: Base y contratos](001-base-y-contratos/spec.md) | Ninguna | S01-AC01 | pendiente | — |
| G1 | B; revisión A+C | [S01: Base y contratos](001-base-y-contratos/spec.md) | G0 | S01-AC02, S01-AC03, S01-AC04, S01-AC05 | pendiente | — |
| A1 | A | [S02: Lenguaje](002-lenguaje/spec.md) | G1 | S02-AC01, S02-AC02 | pendiente | — |
| A2-MOVE | A | [S02: Lenguaje](002-lenguaje/spec.md) | A1 | S02-AC03, S02-AC04 | pendiente | — |
| A2-CORE | A | [S02: Lenguaje](002-lenguaje/spec.md) | A2-MOVE | S02-AC05, S02-AC06 | pendiente | — |
| A3-MOVE | A | [S03: Compilación](003-compilacion/spec.md) | G1 | S03-AC01, S03-AC02 | pendiente | — |
| A3-CORE | A | [S03: Compilación](003-compilacion/spec.md) | A3-MOVE, A2-CORE, B1-CORE, C4-CORE | S03-AC03, S03-AC04, S03-AC05 | pendiente | — |
| B1-MOVE | B | [S04: API y aislamiento](004-api-y-aislamiento/spec.md) | G1 | S04-AC01, S04-AC02 | pendiente | — |
| B1-CORE | B | [S04: API y aislamiento](004-api-y-aislamiento/spec.md) | B1-MOVE, C4-MOVE | S04-AC03, S04-AC07, S04-AC08 | pendiente | — |
| B2-MOVE | B | [S05: Motor](005-motor-didactico/spec.md) | G1 | S05-AC01, S05-AC02 | pendiente | — |
| B2-CORE | B | [S05: Motor](005-motor-didactico/spec.md) | B2-MOVE, A2-CORE | S05-AC03, S05-AC04, S05-AC07 | pendiente | — |
| B3 | B | [S05: Motor](005-motor-didactico/spec.md) | B2-CORE, A2-CORE, A3-CORE | S05-AC05, S05-AC06 | pendiente | — |
| C1 | C | [S06: Web](006-web-y-reproduccion/spec.md) | G1 | S06-AC01, S06-AC02, S06-AC03 | pendiente | — |
| C2 | C | [S06: Web](006-web-y-reproduccion/spec.md) | C1 | S06-AC04, S06-AC08, S06-AC09 | pendiente | — |
| C3 | C | [S06: Web](006-web-y-reproduccion/spec.md) | C1, A2-CORE, B1-CORE | S06-AC05, S06-AC06, S06-AC07 | pendiente | — |
| C4-MOVE | C; revisión A+B | [S04: API y aislamiento](004-api-y-aislamiento/spec.md) | G1, A2-MOVE, A3-MOVE, B1-MOVE, B2-MOVE | S04-AC04 | pendiente | — |
| C4-CORE | C; revisión A+B | [S04: API y aislamiento](004-api-y-aislamiento/spec.md) | C4-MOVE | S04-AC05, S04-AC06, S04-AC08 | pendiente | — |
| I1 | A+B+C | [S07: Integración y entrega](007-integracion-y-entrega/spec.md) | G1, A1, A2-MOVE, A3-MOVE, B1-MOVE, B2-MOVE, C1, C4-MOVE | S07-AC01, S07-AC02 | pendiente | — |
| I2 | A+B+C | [S07: Integración y entrega](007-integracion-y-entrega/spec.md) | I1, A2-CORE, A3-CORE, B1-CORE, B2-CORE, B3, C2, C3, C4-CORE | S07-AC03, S07-AC04 | pendiente | — |
| E1 | A+B+C | [S07: Integración y entrega](007-integracion-y-entrega/spec.md) | I2 | S07-AC05, S07-AC06 | pendiente | — |

## Fronteras de integración

- A3-CORE puede desarrollar diagnósticos antes, pero su cierre de limpieza usa evidencia real de B1-CORE/C4-CORE; no depende de que I2 ya esté terminado.
- B2-MOVE usa AST fixture de G1; la verificación contra el parser real ocurre en I1. C1/C2 usan trazas manuales declaradas.
- C3 puede empezar con A2-MOVE/B1-MOVE; los estados, negativos y paridad completos requieren sus fases CORE para cerrarlo.
- B1-MOVE verifica interfaces y receta fija con dobles declarados; C4-MOVE aporta la imagen/perfil real. I1 demuestra la unión y no sustituye I2.
- B1-CORE y C4-CORE comparten S04-AC08: B verifica logs de aplicación/runner y C los del runtime. Su integración final se verifica en I2.

## Registro de evidencia por tarea

Añadir bajo este encabezado una entrada cuando haya trabajo real, usando el formato siguiente. No crear una entrada que afirme ejecución durante esta preparación documental.

```text
Tarea: <ID>
Agente/editor: <nombre>
Estado probado: <commit o descripción exacta del working tree>
AC: <ID> — <comando/acción ejecutados> — <resultado y evidencia>
No ejecutado: <comprobación y motivo, si existe>
Revisión cruzada: <persona/rol, resultado y observaciones resueltas>
Bloqueo o cambio de alcance: <causa y referencia, si existe>
```

## Corrección del review de A — 10 de diciembre de 2026

Codex reserva `packages/language-web/grammar/`, sus salidas generadas, pruebas y fixtures de `examples/language/` para corregir los dos hallazgos del PR #1 sobre `9820d71`: delimitación de escapes en strings/byte strings y comentarios de línea vacíos. Tareas afectadas: A1 y A2-MOVE/CORE; S02-AC01/03/04/06. Se comprobará la generación reproducible y la paridad con el adaptador Rust, sin cambiar contratos ni ampliar el subconjunto. La corrección no cierra por sí sola las tareas A ni sus revisiones cruzadas.

Evidencia de la corrección (editor: Codex; working tree de `codex/a-lenguaje` sobre `9820d71`):

- **S02-AC01, generación:** `pnpm --filter @rustor/language-web generate` y `check:generated` pasan con ANTLR 4.13.2. Se regeneraron los tres archivos; parser y Visitor solo cambian su cabecera de hashes. Los parches locales están registrados en `grammar/PROVENANCE.md`.
- **S02-AC03/06, tokens y AST:** antes del ajuste fallaban 6 de las 20 pruebas nuevas del lexer y 5 de los 8 fixtures nuevos de paridad. Después pasan todos. Los casos comprueban el string terminado en barra inversa, byte strings, comentarios vacíos antes de `main` y de un `let`, rangos LF/CRLF y escapes Unicode con separadores. Los goldens nuevos se obtuvieron con `cargo build --locked -p rustor-language --example analyze` y se revisaron sus bindings, valores y diagnósticos.
- **S02-AC04/05, rechazos:** la suite conserva los rechazos sintácticos y de allowlist. Los byte strings y comentarios de documentación de los nuevos casos se reconocen sin absorber código y se rechazan con origen `subset`; no se amplía el subconjunto.
- **Validación completa:** `pnpm check` pasa los typechecks y 225 pruebas (6 de contratos y 219 de lenguaje); se mantiene únicamente la omisión preexistente de U+00A0. El corpus tiene 188 entradas, de las que 187 se comparan en ANTLR/syn. `cargo test --workspace --locked` pasa 53 pruebas, con un auxiliar de proceso ignorado intencionalmente. `git diff --check` pasa.
- **Límites:** no se ejecutó un Worker en navegador real ni la integración con la interfaz. Las pruebas de Worker de esta suite usan dobles de protocolo. Revisión cruzada B/C pendiente; esta corrección no cierra A1 ni A2.
