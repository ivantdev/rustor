# Tablero de tareas

Fuente única de estado de implementación. Las filas y el registro indican qué criterios cuentan con evidencia y qué revisiones o integraciones siguen pendientes.

Las dependencias son condiciones para **cerrar** la fila. Se puede adelantar trabajo con los fixtures permitidos en cada spec; registrar ese modo en la evidencia y no presentarlo como integración real. Para iniciar desarrollo se conserva G0, el requisito académico previo. Las fases MOVE/CORE están explicadas en el [índice](README.md).

En `Agente y evidencia`, registrar nombre del editor, revisión/commit probado, comando real, resultado y enlace a fixture/log/prueba por AC. Al pasar a revisión, identificar al revisor cruzado. Si una comprobación no se ejecutó, no marcar el criterio como cumplido.

| Tarea | Responsable | Spec | Depende de | Criterios de aceptación | Estado | Agente y evidencia |
| --- | --- | --- | --- | --- | --- | --- |
| G0 | A+B+C | [S01: Base y contratos](001-base-y-contratos/spec.md) | Ninguna | S01-AC01 | en_curso | Codex registró la confirmación del equipo. Faltan la referencia formal y los nombres para cerrar. |
| G1 | B; revisión A+C | [S01: Base y contratos](001-base-y-contratos/spec.md) | G0 | S01-AC02, S01-AC03, S01-AC04, S01-AC05 | en_revision | Codex. [Evidencia G1](#g1). Revisión de A para AST y de C para web. |
| A1 | A | [S02: Lenguaje](002-lenguaje/spec.md) | G1 | S02-AC01, S02-AC02 | pendiente | — |
| A2-MOVE | A | [S02: Lenguaje](002-lenguaje/spec.md) | A1 | S02-AC03, S02-AC04 | pendiente | — |
| A2-CORE | A | [S02: Lenguaje](002-lenguaje/spec.md) | A2-MOVE | S02-AC05, S02-AC06 | pendiente | — |
| A3-MOVE | A | [S03: Compilación](003-compilacion/spec.md) | G1 | S03-AC01, S03-AC02 | pendiente | — |
| A3-CORE | A | [S03: Compilación](003-compilacion/spec.md) | A3-MOVE, A2-CORE, B1-CORE, C4-CORE | S03-AC03, S03-AC04, S03-AC05 | pendiente | — |
| B1-MOVE | B | [S04: API y aislamiento](004-api-y-aislamiento/spec.md) | G1 | S04-AC01, S04-AC02 | en_revision | Codex. [Evidencia B1-MOVE](#b1-move). A revisa el ensamblaje de compilación y C la receta. |
| B1-CORE | B | [S04: API y aislamiento](004-api-y-aislamiento/spec.md) | B1-MOVE, C4-MOVE | S04-AC03, S04-AC07, S04-AC08 | en_curso | Codex. [Evidencia B1-CORE](#b1-core). Pendiente comprobar ciclo de vida y logs del runtime con C4. |
| B2-MOVE | B | [S05: Motor](005-motor-didactico/spec.md) | G1 | S05-AC01, S05-AC02 | en_revision | Codex. [Evidencia B2-MOVE](#b2-move). Revisión semántica de A. |
| B2-CORE | B | [S05: Motor](005-motor-didactico/spec.md) | B2-MOVE, A2-CORE | S05-AC03, S05-AC04, S05-AC07 | en_curso | Codex. [Evidencia B2-CORE](#b2-core). Pendiente contraste con A2-CORE y supervisor real. |
| B3 | B | [S05: Motor](005-motor-didactico/spec.md) | B2-CORE, A2-CORE, A3-CORE | S05-AC05, S05-AC06 | en_curso | Codex. [Evidencia B3](#b3). Pendiente integrar y revisar con A2-CORE y A3-CORE. |
| C1 | Iván (C) | [S06: Web](006-web-y-reproduccion/spec.md) | G1 | S06-AC01, S06-AC02, S06-AC03, S06-AC10 | en_curso | Codex; web con fixtures implementada y probada. [Evidencia](../calidad/avance-c.md). Falta G1 y revisión B/A. |
| C2 | Iván (C) | [S06: Web](006-web-y-reproduccion/spec.md) | C1 | S06-AC04, S06-AC08, S06-AC09 | en_curso | Codex; escena, inspector, tabla y diseño Stitch implementados. [Evidencia](../calidad/avance-c.md). Falta cierre C1/revisión humana. |
| C3 | Iván (C) | [S06: Web](006-web-y-reproduccion/spec.md) | C1, A2-CORE, B1-CORE | S06-AC05, S06-AC06, S06-AC07 | en_curso | Codex para B. Worker ANTLR, revisión, rangos y API validados con la web. [Integración local](#integración-local-de-a-b-y-c). Pendientes ciclo de vida Podman y revisión cruzada. |
| C4-MOVE | Iván (C); revisión A+B | [S04: API y aislamiento](004-api-y-aislamiento/spec.md) | G1, A2-MOVE, A3-MOVE, B1-MOVE, B2-MOVE | S04-AC04 | en_curso | Codex. Recetas de empaquetado ajustadas para los paquetes compartidos y el puerto de la API. Pendientes imágenes por digest y prueba en Podman. [Preparación](../../infra/containers/README.md). |
| C4-CORE | Iván (C); revisión A+B | [S04: API y aislamiento](004-api-y-aislamiento/spec.md) | C4-MOVE | S04-AC05, S04-AC06, S04-AC08 | en_curso | Codex; ejemplos de infraestructura, aislamiento todavía sin verificar. [Evidencia y límites](../calidad/avance-c.md). |
| I1 | A+B+C | [S07: Integración y entrega](007-integracion-y-entrega/spec.md) | G1, A1, A2-MOVE, A3-MOVE, B1-MOVE, B2-MOVE, C1, C4-MOVE | S07-AC01, S07-AC02 | en_curso | Codex para B. Contratos y build de los tres roles verificados. [Integración local](#integración-local-de-a-b-y-c). Pendientes cierre de C1 y C4-MOVE. |
| I2 | A+B+C | [S07: Integración y entrega](007-integracion-y-entrega/spec.md) | I1, A2-CORE, A3-CORE, B1-CORE, B2-CORE, B3, C2, C3, C4-CORE | S07-AC03, S07-AC04 | en_curso | Codex para B. Chrome reprodujo una traza real y mostró un diagnóstico de rustc. [Integración local](#integración-local-de-a-b-y-c). Quedan aislamiento Podman y revisión cruzada. |
| E1 | A+B+C | [S07: Integración y entrega](007-integracion-y-entrega/spec.md) | I2 | S07-AC05, S07-AC06 | pendiente | — |

## Fronteras de integración

- A3-CORE puede desarrollar diagnósticos antes, pero su cierre de limpieza usa evidencia real de B1-CORE/C4-CORE; no depende de que I2 ya esté terminado.
- B2-MOVE usa AST fixture de G1; la verificación contra el parser real ocurre en I1. C1/C2 usan trazas manuales declaradas.
- C3 puede empezar con A2-MOVE/B1-MOVE; los estados, negativos y paridad completos requieren sus fases CORE para cerrarlo.
- B1-MOVE verifica interfaces y receta fija con dobles declarados; C4-MOVE aporta la imagen/perfil real. I1 demuestra la unión y no sustituye I2.
- B1-CORE y C4-CORE comparten S04-AC08: B verifica logs de aplicación/runner y C los del runtime. Su integración final se verifica en I2.

## Registro de evidencia por tarea

### G0

- Editor: Codex. El 9 de diciembre de 2026 el equipo confirmó que el profesor dio el visto bueno y que este encargo corresponde al rol B.
- S01-AC01: la [propuesta](../proyecto/propuesta-y-entrega.md) está preparada. El cierre queda pendiente de registrar los nombres de A/B/C y una referencia verificable al visto bueno.

Las comprobaciones técnicas de esta entrega corresponden al árbol local de `codex/rol-b` sobre `79a3aea`. Se usó Rust 1.98.1, Node.js 22.22.0 y pnpm 11.25.0. Las pruebas de integración local requirieron sockets Unix y TCP loopback. Podman y los adaptadores de producción de A no estaban disponibles.

### G1

- **S01-AC02.** Una copia limpia pasó `pnpm install --offline --frozen-lockfile`, `cargo build --workspace --locked --offline`, `cargo test --workspace --locked --offline`, `pnpm check:web`, `pnpm build:web` y `pnpm test:web` con los prerrequisitos en caché. [Comandos de bootstrap](../../README.md#verificación-local-del-backend).
- **S01-AC03.** `pnpm contracts:generate` y `pnpm contracts:check` produjeron los mismos archivos. Ajv compiló el esquema Draft 7 en modo estricto y TypeScript comprobó las uniones generadas. [Esquema y tipos](../../packages/contracts-web/generated/).
- **S01-AC04.** Las pruebas Rust/web aceptaron los cuatro fixtures y rechazaron campos de petición desconocidos, una variante AST desconocida e intervalos inválidos. Las posiciones incluyen tildes, emoji y CRLF. [Rust](../../crates/contracts/tests/contracts.rs), [web](../../packages/contracts-web/test/contracts.test.mjs).
- **S01-AC05.** Las mismas pruebas comprobaron el SHA-256, cinco índices consecutivos, el cambio de propietario y la liberación única del recurso. El fixture conserva los marcadores de diseño. [Traza documental](../arquitectura/ejemplos/traza-move.json).

### B1-MOVE

- **S04-AC01.** `cargo test -p rustor-api --test transport` atravesó HTTP y el socket Unix con un runtime de prueba y comprobó revisión, hash, traza y diagnósticos. `cargo test -p rustor-runner --lib` validó digest, receta fija y argumentos sin datos del cliente. [Transporte](../../crates/api/tests/transport.rs), [receta](../../crates/runner/src/podman.rs).
- **S04-AC02.** Las pruebas HTTP rechazaron campos de comando, ruta, imagen, montajes, flags y AST antes de admitir un trabajo. Comprobaron 64 KiB de cuerpo y 16 KiB UTF-8 de fuente, en el límite y un byte por encima. [Pruebas HTTP](../../crates/api/tests/transport.rs).

### B1-CORE

- **S04-AC03.** `cargo test -p rustor-runner --test supervisor` confirmó dos activos, cuatro en cola, rechazo adicional, expiración y retorno del cupo después de limpieza. Las pruebas HTTP comprobaron `429`, `Retry-After` y la traducción a `504`. [Supervisor](../../crates/runner/tests/supervisor.rs), [transporte](../../crates/api/tests/transport.rs).
- **S04-AC07.** Las pruebas por sockets confirmaron cancelación por desconexión HTTP, EOF Unix, `cancel` autorizado y apagado del runner. `cargo test -p rustor-runner --lib` comprobó que una limpieza no confirmada retiene cupo hasta que el barrido recupera capacidad. Queda pendiente demostrar la eliminación efectiva del contenedor por ID y el barrido tras caída con la imagen real. [Lógica de limpieza](../../crates/runner/src/lib.rs).
- **S04-AC08.** `cargo test -p rustor-api --test transport preserves_trace_and_diagnostics_across_http_and_unix_without_logging_content -- --nocapture` generó logs con IDs, fases y duración. La búsqueda de la marca sintética presente en fuente, stdout y diagnóstico del fixture no encontró coincidencias en los logs. El logging de Podman queda pendiente de C4-CORE. [Fixture de privacidad](../../crates/api/tests/transport.rs).
- El arranque de los binarios reales con Podman ausente produjo `503` en health y `503 runner_unavailable` en análisis. La validación de cgroups, agotamiento y aislamiento real permanece en C4.

### B2-MOVE

- **S05-AC01 y S05-AC02.** `cargo test -p rustor-engine --test memory` pasó el AST de G1 al motor y produjo cinco snapshots con transferencia de un único recurso, invalidación del origen, liberación única y hash de la fuente exacta. Modificar un snapshot posterior en una prueba conservó el anterior. [AST de G1](../../examples/contracts/ast-move.json), [pruebas del motor](../../crates/engine/tests/memory.rs).

### B2-CORE

- **S05-AC03.** Las pruebas de `memory` compararon la salida didáctica con la ejecución por `rustc` de un fixture confiable y verificaron Copy de `i32`/`bool` y recursos independientes para clone. [Fixture](../../examples/engine/core.rs).
- **S05-AC04.** El mismo fixture comprobó el reemplazo de `String`, el orden inverso de los drops y la liberación única de un recurso movido fuera del bloque. Los AST de prueba con suma y multiplicación fuera de rango devolvieron un fallo del modelo. [Pruebas del motor](../../crates/engine/tests/memory.rs).
- **S05-AC07.** Se excedieron por separado los presupuestos de snapshots, stdout y tamaño JSON con AST de prueba. `cargo test -p rustor-job --test pipeline` distinguió el diagnóstico `model_error` de un diagnóstico de compilación tras una discrepancia introducida en el AST de prueba. `cargo test -p rustor-runner --lib` verificó corte de salida combinada y timeout del proceso CLI con helpers locales. Queda pendiente el corte del contenedor real. [Motor](../../crates/engine/tests/memory.rs), [job](../../crates/job/tests/pipeline.rs), [captura](../../crates/runner/src/process.rs).

### B3

- **S05-AC05.** `cargo test -p rustor-engine --test memory` comprobó dos préstamos compartidos al binding `String` y escritura de `i32` por referencia mutable. La salida coincidió con la del fixture compilado con Rust 1.98.1. [Fixture de préstamos](../../examples/engine/borrows.rs).
- **S05-AC06.** El fixture comprobó `borrow_end` tras `print` sin liberar el `String`; también comprobó el fin del préstamo entre el lado derecho y la escritura en una misma asignación. `cargo test -p rustor-job --test pipeline` obtuvo E0499 y E0502 de rustc para los negativos confiables. El job devolvió etapa `compile`. Los tests usan un doble del parser. [Prueba de pipeline](../../crates/job/tests/pipeline.rs), [negativo mutable](../../examples/engine/overlapping-mut.rs), [negativo mixto](../../examples/engine/overlapping-shared.rs).

### Integración local de A y B

Codex integró `codex/a-lenguaje` (`9820d71`) y `codex/rol-b` (`0958473`) en `codex/integracion-a-b`. El worker consume el AST compartido por `syn` y el Visitor ANTLR. La API y las trazas conservan el contrato público `0.1`.

- **S07-AC01, tramo A+B.** `cargo test --workspace --locked --offline` probó move por HTTP y socket Unix con un runtime de test que llama al parser, `rustc 1.98.1` y motor de producción. Comprobó cinco pasos, hash, revisión y versiones. El caso de uso tras move devolvió `compile` y E0382. [Prueba HTTP](../../crates/api/tests/transport.rs), [pipeline](../../crates/job/tests/pipeline.rs).
- **S07-AC03, corpus A+B.** `pnpm test:web` pasó 200 pruebas. El caso de U+00A0 sigue omitido por la divergencia documentada fuera del subconjunto. `pnpm --filter @rustor/language-web check:generated` comprobó la regeneración con ANTLR 4.13.2 y Java 21. `pnpm contracts:check`, `pnpm check:web` y `pnpm build:web` pasaron. La suite Rust pasó 78 pruebas e incluyó diagnósticos E0382, E0499 y E0502, límites del modelo y fuente exacta con Unicode y CRLF. [Paridad](../../packages/language-web/test/parity.test.ts), [memoria](../../crates/engine/tests/memory.rs).
- **Pendiente.** El replay del rol C y el despliegue con la imagen Podman deben demostrar S07-AC02 y S07-AC04. El cierre de S07-AC01 y S07-AC03 requiere las pruebas integradas de C. Las revisiones cruzadas siguen en el tablero.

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

## Actualización de main e integración

Codex integró `main` (`45fee2b`) en `codex/integracion-a-b` sobre `651e2b1`. Las trazas y el catálogo generado registran la revisión `45fa786` del lexer.

- **S02-AC01/03/06.** `pnpm --filter @rustor/language-web check:generated` confirmó las salidas de ANTLR 4.13.2. `pnpm test:web` pasó 228 pruebas, incluidas las de escapes y comentarios de línea vacíos. El corpus tiene 188 entradas y conserva la omisión documentada de U+00A0. [Pruebas del lexer](../../packages/language-web/test/lexer.test.ts).
- **S07-AC01/03, tramo A+B.** `cargo test --workspace --locked --offline` pasó 78 pruebas, incluido el recorrido HTTP/Unix a `syn`, `rustc` y el motor. Pasaron el build Rust, Clippy con `-D warnings`, `pnpm contracts:check`, `pnpm check:web` y `pnpm build:web`. [Prueba HTTP](../../crates/api/tests/transport.rs).
- **Pendiente.** La interfaz y la imagen Podman del rol C siguen siendo necesarias para las comprobaciones integradas de I1/I2.

## Compatibilidad de la web con main — 10 de diciembre de 2026

Codex, por encargo de Iván, integra `origin/main` (`45fee2b`, merge de A) en `feature/c-web` (`3ece7cd`). Reserva `.gitignore`, `package.json`, los archivos de pnpm y este tablero para resolver los cinco conflictos. Se conservan los registros de A/C y los paquetes de contratos/lenguaje; no se declara integración de estos paquetes con la interfaz. Se unifican los comandos de validación de los tres paquetes y la versión de pnpm en 10.24.0; no cambia el alcance de S06 ni se cierran tareas pendientes.

Prioridad de resolución indicada por Iván: conservar la implementación web de C y limitar los ajustes a integración. `git diff --exit-code 3ece7cd -- apps/web` no encuentra diferencias; se mantienen componentes, estilos, hooks, pruebas y configuración de calidad. Los cambios de `.gitignore` son la unión de reglas y el lockfile conserva las resoluciones previas de la web, añadiendo los importers/dependencias de A.

Evidencia: `pnpm install --frozen-lockfile` pasa con pnpm 10.24.0; `pnpm check` valida los tipos de los tres paquetes y ejecuta 248 pruebas TypeScript, con la omisión preexistente de U+00A0. Pasan `pnpm lint`, `pnpm format:check`, `pnpm build`, `cargo test --workspace --locked` (53 pruebas y un auxiliar ignorado), `pnpm contracts:check` y `pnpm --filter @rustor/language-web check:generated`. El build conserva la advertencia conocida de `use no memo` en una dependencia. No se repitieron los recorridos de navegador ni se conecta el Worker/API con la UI en este merge; S06-AC05/06/07 y las revisiones cruzadas siguen pendientes.

## Integración local de A, B y C

Codex para el rol B. Tareas C3, I1 e I2 en la rama local `codex/integracion-a-b-c`, con `646198e` y `02fa955` como bases. Se conservan la interfaz y sus pruebas y se conectan los contratos, el Worker y el cliente de análisis.

- **S07-AC01/AC02, contratos y build.** Con Node 22.22.0 y pnpm 11.25.0, pasaron `pnpm install --frozen-lockfile --offline`, `pnpm contracts:check`, `pnpm --filter @rustor/language-web check:generated`, `pnpm check` (251 pruebas, una omisión preexistente de U+00A0), `pnpm lint`, `pnpm format:check` y `pnpm build`. Los validadores de TypeScript se generan sin compilación dinámica en el navegador. Vite reportó la advertencia `use no memo` de una dependencia de React Flow.
- **S06-AC05/AC06/AC07 y S07-AC03, navegador y análisis.** Chrome con la política CSP de Caddy ejecutó el Worker ANTLR. Verificó el AST, las revisiones y el rango UTF-16 de `@` tras un comentario con emoji y finales CRLF. Con Vite proxy y el `TestServer` de [transport.rs](../../crates/api/tests/transport.rs), T02 recorrió Axum y Unix hasta `syn`, `rustc` y el motor y se reprodujo en el diagrama. T03 devolvió `E0382` y conservó la traza anterior. El runtime de prueba se limita a T02/T03. Se ejecutó con Playwright y `cargo test --offline --manifest-path /tmp/rustor-integration-browser/Cargo.toml --test browser browser_with_fixed_fixture_api -- --nocapture`.
- **S06-AC03/AC06/AC07/AC08, regresiones de interfaz.** Pasaron los cuatro [recorridos Playwright](../../apps/web/scripts), que cubren replay, importación, cancelación HTTP con respuestas controladas, teclado y vista móvil. Las diez vistas de Axe se verificaron habilitando la inyección local del script de auditoría. Pasaron también el build de Rust, Clippy con `-D warnings` y `cargo test --workspace --locked --offline` (78 pruebas y un auxiliar ignorado).
- **S07-AC04 y C4.** Quedan la construcción de imágenes revisadas, la prueba de aislamiento y limpieza con Podman rootless, y la revisión cruzada. La prueba del runner con runtime limitado a los fixtures no verifica el aislamiento del contenedor.
