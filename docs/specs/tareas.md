# Tablero de tareas

Fuente única de estado de implementación. El estado vigente de cada tarea y sus evidencias se mantienen en las filas y registros siguientes.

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
| C1 | Iván (C) | [S06: Web](006-web-y-reproduccion/spec.md) | G1 | S06-AC01, S06-AC02, S06-AC03, S06-AC10 | en_curso | Codex; web con fixtures implementada y probada. [Evidencia](../calidad/avance-c.md). Falta G1 y revisión B/A. |
| C2 | Iván (C) | [S06: Web](006-web-y-reproduccion/spec.md) | C1 | S06-AC04, S06-AC08, S06-AC09 | en_curso | Codex; escena, inspector, tabla y diseño Stitch implementados. [Evidencia](../calidad/avance-c.md). Falta cierre C1/revisión humana. |
| C3 | Iván (C) | [S06: Web](006-web-y-reproduccion/spec.md) | C1, A2-CORE, B1-CORE | S06-AC05, S06-AC06, S06-AC07 | en_curso | Codex; HTTP/revisiones probados con dobles; solo puerto Worker preparado. [Pendientes A/B](../calidad/avance-c.md). |
| C4-MOVE | Iván (C); revisión A+B | [S04: API y aislamiento](004-api-y-aislamiento/spec.md) | G1, A2-MOVE, A3-MOVE, B1-MOVE, B2-MOVE | S04-AC04 | en_curso | Codex; solo [preparación de contenedores](../../infra/containers/README.md), sin ejecución real. Faltan A/B y host Linux activo. |
| C4-CORE | Iván (C); revisión A+B | [S04: API y aislamiento](004-api-y-aislamiento/spec.md) | C4-MOVE | S04-AC05, S04-AC06, S04-AC08 | en_curso | Codex; ejemplos de infraestructura, aislamiento todavía sin verificar. [Evidencia y límites](../calidad/avance-c.md). |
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

## Reserva de trabajo C — 6 de diciembre de 2026

Iván asume el rol C y autoriza avanzar la implementación. Codex edita `apps/web/`, `infra/containers/`, `infra/systemd/`, configuración mínima pnpm/Vite y documentación/evidencia de C. No se presupone aprobación académica G0 ni se cierran G0/G1: faltan los paquetes generados de B, el parser de A y la API/job reales. C1/C2 avanzan con fixtures declarados; el adaptador de contrato de consumo será provisional hasta G1. C3 prepara HTTP y el puerto de integración de lenguaje sin simular ANTLR. C4 prepara solo artefactos independientes; las pruebas reales necesitan los binarios de A/B y un host Linux con cgroups.

## Evidencia de la primera implementación C — 6 de diciembre de 2026

Tareas: C1/C2/C3/C4-MOVE/C4-CORE. Agente/editor: Codex para Iván. Estado probado: working tree de esta implementación, sin commit. [Informe por criterio, comandos, resultados y comparación de diseño](../calidad/avance-c.md).

- C1, S06-AC01–03: 18 pruebas de lógica/HTTP y recorrido Playwright; replay sin HTTP, índices, inmutabilidad, carga/exportación y Unicode/CRLF comprobados con fixtures. Contrato de consumo provisional, pendiente G1.
- C2, S06-AC04/08/09: move/borrow/free, inspector/tabla, teclado y escena móvil comprobados. axe-core sin infracciones detectadas en cuatro vistas; tokens/composición comparados con Stitch y adaptaciones documentadas. Pendiente revisión humana.
- C3, S06-AC06/07: respuestas HTTP controladas verifican estado previo, revisión, cambio atómico, errores y cancelación. No ejecutado S06-AC05: falta Worker ANTLR de A. Falta integración Rust real y limpieza del trabajo en backend.
- C4, S04-AC04/05/06/08: archivos de preparación solamente. No se construyeron/ejecutaron imágenes ni se midieron límites, aislamiento o logs del runtime. Faltan binarios A/B, acuerdo de protocolo, digests y Linux/cgroups.

Revisión cruzada: pendiente B para contrato/replay, A para rangos y A+B para C4. Las tareas permanecen `en_curso`; ninguna evidencia con fixtures sustituye esas revisiones ni la integración.

## Revisión de C solicitada por Iván — 6 de diciembre de 2026

Codex reserva `apps/web/`, configuración pnpm y documentación de diseño/calidad para corregir C1/C2/C3: alias `@/`, imports ordenados y Oxc, extracción de hooks, fidelidad al nuevo proyecto Stitch `7711864154880023892` y claridad educativa. Se preservan los contratos y los límites de A/B. No se cierran tareas pendientes de integración ni revisión humana.


Evidencia actual de esta revisión: [informe de UI/UX](../calidad/revision-ui-ux.md). Estado probado: working tree revisado de `apps/web/`, sin commit.

- C1, S06-AC01–03/10: tipos, build, Oxlint y Oxfmt correctos; imports prohibidos rechazados también en dinámicos/reexports. 23 pruebas de lógica/HTTP/presentación correctas. `useTraceSession` concentra la coordinación sin mezclarla con la página.
- C2, S06-AC04/08/09: comparación con render del nuevo Stitch, Stack/Heap y descriptor/bytes diferenciados, flechas dirigidas, código/invalidación, inspector por pestañas y salidas separadas. Recorrido general: 18 comprobaciones; UI/UX: 36; axe: cero infracciones detectadas en diez estados. Capturas actualizadas en el informe.
- C3, S06-AC06/07: seis comprobaciones de análisis HTTP controlado conservan revisiones, cancelación, fuente anterior y rangos UTF-16/CRLF tras extraer el hook. AC05 e integración Rust siguen pendientes.
- Revisión cruzada: A/B todavía pendiente. C4 no cambia en esta revisión. No se amplía el contrato para inventar capacidad/ABI ni se cierran tareas con fixtures.

## Corrección del review de A — 10 de diciembre de 2026

Codex reserva `packages/language-web/grammar/`, sus salidas generadas, pruebas y fixtures de `examples/language/` para corregir los dos hallazgos del PR #1 sobre `9820d71`: delimitación de escapes en strings/byte strings y comentarios de línea vacíos. Tareas afectadas: A1 y A2-MOVE/CORE; S02-AC01/03/04/06. Se comprobará la generación reproducible y la paridad con el adaptador Rust, sin cambiar contratos ni ampliar el subconjunto. La corrección no cierra por sí sola las tareas A ni sus revisiones cruzadas.

Evidencia de la corrección (editor: Codex; working tree de `codex/a-lenguaje` sobre `9820d71`):

- **S02-AC01, generación:** `pnpm --filter @rustor/language-web generate` y `check:generated` pasan con ANTLR 4.13.2. Se regeneraron los tres archivos; parser y Visitor solo cambian su cabecera de hashes. Los parches locales están registrados en `grammar/PROVENANCE.md`.
- **S02-AC03/06, tokens y AST:** antes del ajuste fallaban 6 de las 20 pruebas nuevas del lexer y 5 de los 8 fixtures nuevos de paridad. Después pasan todos. Los casos comprueban el string terminado en barra inversa, byte strings, comentarios vacíos antes de `main` y de un `let`, rangos LF/CRLF y escapes Unicode con separadores. Los goldens nuevos se obtuvieron con `cargo build --locked -p rustor-language --example analyze` y se revisaron sus bindings, valores y diagnósticos.
- **S02-AC04/05, rechazos:** la suite conserva los rechazos sintácticos y de allowlist. Los byte strings y comentarios de documentación de los nuevos casos se reconocen sin absorber código y se rechazan con origen `subset`; no se amplía el subconjunto.
- **Validación completa:** `pnpm check` pasa los typechecks y 225 pruebas (6 de contratos y 219 de lenguaje); se mantiene únicamente la omisión preexistente de U+00A0. El corpus tiene 188 entradas, de las que 187 se comparan en ANTLR/syn. `cargo test --workspace --locked` pasa 53 pruebas, con un auxiliar de proceso ignorado intencionalmente. `git diff --check` pasa.
- **Límites:** no se ejecutó un Worker en navegador real ni la integración con la interfaz. Las pruebas de Worker de esta suite usan dobles de protocolo. Revisión cruzada B/C pendiente; esta corrección no cierra A1 ni A2.

## Compatibilidad de la web con main — 10 de diciembre de 2026

Codex, por encargo de Iván, integra `origin/main` (`45fee2b`, merge de A) en `feature/c-web` (`3ece7cd`). Reserva `.gitignore`, `package.json`, los archivos de pnpm y este tablero para resolver los cinco conflictos. Se conservan los registros de A/C y los paquetes de contratos/lenguaje; no se declara integración de estos paquetes con la interfaz. Se unifican los comandos de validación de los tres paquetes y la versión de pnpm en 10.24.0; no cambia el alcance de S06 ni se cierran tareas pendientes.

Prioridad de resolución indicada por Iván: conservar la implementación web de C y limitar los ajustes a integración. `git diff --exit-code 3ece7cd -- apps/web` no encuentra diferencias; se mantienen componentes, estilos, hooks, pruebas y configuración de calidad. Los cambios de `.gitignore` son la unión de reglas y el lockfile conserva las resoluciones previas de la web, añadiendo los importers/dependencias de A.

Evidencia: `pnpm install --frozen-lockfile` pasa con pnpm 10.24.0; `pnpm check` valida los tipos de los tres paquetes y ejecuta 248 pruebas TypeScript, con la omisión preexistente de U+00A0. Pasan `pnpm lint`, `pnpm format:check`, `pnpm build`, `cargo test --workspace --locked` (53 pruebas y un auxiliar ignorado), `pnpm contracts:check` y `pnpm --filter @rustor/language-web check:generated`. El build conserva la advertencia conocida de `use no memo` en una dependencia. No se repitieron los recorridos de navegador ni se conecta el Worker/API con la UI en este merge; S06-AC05/06/07 y las revisiones cruzadas siguen pendientes.
