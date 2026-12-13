# Tablero de tareas

## Reserva C — controles de navegación y espacios, 12 de diciembre de 2026

Codex reserva el canvas, su hook de rueda, el editor y sus estilos, los recorridos de navegador y documentación S06. Encargo de Iván: rueda vertical, Mayús horizontal, Control para zoom; fondo transparente de React Flow; espacios visibles con puntos y nueva indicación de arrastre/recogida con iconos. Se conserva el scroll local de listas/editor y la fuente exacta. Estado `en_revision`; [evidencia](../calidad/controles-canvas-y-espacios.md): 273 pruebas, 21 comprobaciones nuevas, 22 de fidelidad y doce estados Axe correctos. Revisión humana pendiente.

## Reserva C — heap libre y representación de valores, 12 de diciembre de 2026

Codex reserva `apps/web/`, `tools/mir-runtime/src/mvalue.rs`, sus pruebas y documentación S06 por encargo de Iván. Ojos permanentes en el agarre, fondo común con puntos que responden al cursor, chevrons uniformes y eliminación de descripciones automáticas/texto «demo». Heap como región punteada con asignaciones independientes, detalles adaptables y proyección compacta de vectores. Referencias visibles mientras el binding contiene el puntero aunque termine el préstamo; el estado de permisos no se altera. Se usan los dos programas aportados por Iván como regresiones reales. Último ajuste: cada asignación conserva la fila compacta de Stitch; elementos sin cajitas, con explorador paginado, scroll y despliegue de campos anidados. Se elimina la abreviación fija a 12 elementos del observador; la captura completa sigue limitada por los presupuestos existentes de nodos, traza y tiempo. Se preservan cambios previos y revisión humana pendiente.

Estado de esta corrección: `en_revision`. Evidencia: [heap y exploración](../calidad/heap-y-exploracion.md). Se mantienen pendientes las revisiones humana y académica de S06/S08.

## Reserva C — corrección de fidelidad, 11 de diciembre de 2026

Codex reserva `apps/web/` y documentación de S06 por encargo de Iván: curvas de 1,8 px sin rótulos, anclajes por fila y plegado, ojos que siguen el puntero y sustituyen el agarre al recoger, contorno continuo, editor hasta media ventana y edición con atajos/sangría/historial; lifetimes con carriles continuos fieles al HTML de Stitch obtenido por MCP. Se mantiene el contrato y la revisión humana pendiente. La evidencia anterior no valida estas correcciones.

Estado de esta corrección: `en_revision`. Evidencia del 12 de diciembre en [fidelidad y editor](../calidad/fidelidad-stitch-editor.md): 270 pruebas TypeScript, 22 comprobaciones de fidelidad en navegador y contenedor, 25 de integración real, 15 con HTTP controlado y doce estados Axe sin infracciones detectadas. Lint/formato/build correctos. Revisión humana pendiente.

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
| B1-CORE | B | [S04: API y aislamiento](004-api-y-aislamiento/spec.md) | B1-MOVE, C4-MOVE | S04-P02, S04-P03, S04-P05 | en_revision | Codex. Supervisor interno, un activo/cuatro en cola, cancelación, limpieza y privacidad comprobados. [Contenedor único](../calidad/contenedor-unico.md). Revisión A+C pendiente. |
| B2-MOVE | B | [S05: Motor](005-motor-didactico/spec.md) | G1 | S05-AC01, S05-AC02 | en_revision | Codex. [Evidencia B2-MOVE](#b2-move). Revisión semántica de A. |
| B2-CORE | B | [S05: Motor](005-motor-didactico/spec.md) | B2-MOVE, A2-CORE | S05-AC03, S05-AC04, S05-AC07 | en_curso | Codex. [Evidencia B2-CORE](#b2-core). Pendiente contraste con A2-CORE y supervisor real. |
| B3 | B | [S05: Motor](005-motor-didactico/spec.md) | B2-CORE, A2-CORE, A3-CORE | S05-AC05, S05-AC06 | en_curso | Codex. [Evidencia B3](#b3). Pendiente integrar y revisar con A2-CORE y A3-CORE. |
| C1 | Iván (C) | [S06: Web](006-web-y-reproduccion/spec.md) | G1 | S06-AC01, S06-AC02, S06-AC03, S06-AC10 | en_curso | Codex; editor único, replay y exportación de resultados reales verificados. [Carga visible](#editor-único-y-carga-visible-del-análisis). Falta cierre G1 y revisión B/A. |
| C2 | Iván (C) | [S06: Web](006-web-y-reproduccion/spec.md) | C1 | S06-AC04, S06-AC08, S06-AC09 | en_curso | Codex; escena/inspector se actualizan desde análisis reales; scroll horizontal, teclado y móvil verificados. [Carga visible](#editor-único-y-carga-visible-del-análisis). Falta cierre C1/revisión humana. |
| C3 | Iván (C) | [S06: Web](006-web-y-reproduccion/spec.md) | C1, A2-CORE, B1-CORE | S06-AC05, S06-AC06, S06-AC07 | en_curso | Codex; dos programas reales reemplazan la traza en navegador, diagnósticos visibles y respuestas superadas descartadas. [Carga visible](#editor-único-y-carga-visible-del-análisis). Pendientes revisión cruzada y cierre de dependencias. |
| C4-MOVE | Iván (C); revisión A+B | [S04: API y aislamiento](004-api-y-aislamiento/spec.md) | G1, A2-MOVE, A3-MOVE, B1-MOVE, B2-MOVE | S04-P01, S04-P02, S04-P04 | en_revision | Codex. Imagen única Docker arm64, límites efectivos y worker/MIR reales sin runner del host. [Evidencia](../calidad/contenedor-unico.md). Revisión A+B pendiente. |
| C4-CORE | Iván (C); revisión A+B | [S04: API y aislamiento](004-api-y-aislamiento/spec.md) | C4-MOVE | S04-P03, S04-P05, S04-P06 | en_revision | Codex. Límites del lenguaje, stdin, desconexión, SIGTERM durante MIR, reinicio limpio y privacidad verificados. [Evidencia](../calidad/contenedor-unico.md). No se ensayó OOM global/saturación PIDs; revisión humana pendiente. |
| I1 | A+B+C | [S07: Integración y entrega](007-integracion-y-entrega/spec.md) | G1, A1, A2-MOVE, A3-MOVE, B1-MOVE, B2-MOVE, C1, C4-MOVE | S07-AC01, S07-AC02 | en_curso | Codex para B. Contratos y build de los tres roles verificados. [Integración local](#integración-local-de-a-b-y-c). Pendientes cierre de C1 y C4-MOVE. |
| I2 | A+B+C | [S07: Integración y entrega](007-integracion-y-entrega/spec.md) | I1, A2-CORE, A3-CORE, B1-CORE, B2-CORE, B3, C2, C3, C4-CORE | S07-AC03, S07-AC04 | en_curso | Codex para B. Chrome reprodujo una traza real y mostró un diagnóstico de rustc. [Integración local](#integración-local-de-a-b-y-c). Contenedor único y smokes backend reales verificados; [evidencia](../calidad/contenedor-unico.md). Quedan revisión cruzada y cierre de dependencias. |
| E1 | A+B+C | [S07: Integración y entrega](007-integracion-y-entrega/spec.md) | I2 | S07-AC05, S07-AC06 | pendiente | — |
| L1 | Codex para Iván; revisión A+B+C | [S08: Lenguaje ampliado](008-lenguaje-ampliado/spec.md) | Encargo del usuario | S08-AC01 | en_revision | Alcance, fixture y ADR implementados; rustc acepta el árbol. [Evidencia de integración](008-lenguaje-ampliado/evidencia-integracion.md). Revisión humana pendiente. |
| L2 | Luna/Codex; revisión A+B | [S08: Lenguaje ampliado](008-lenguaje-ampliado/spec.md) | L1, viabilidad del intérprete | S08-AC02, S08-AC07 | en_revision | Contrato 0.2 generado, runtime MIR fijado y ejecutado, tipos de usuario generales, spans y frontera UTF-8 probados. [Evidencia por AC](008-lenguaje-ampliado/evidencia-integracion.md). Revisión humana pendiente. |
| L3 | Luna/Codex; revisión A+B | [S08: Lenguaje ampliado](008-lenguaje-ampliado/spec.md) | L2 | S08-AC03, S08-AC05, S08-AC08, S08-AC10 | en_revision | Árbol/stdin virtual y EOF reales; denegaciones, límites, cancelación y limpieza probados. Pasada larga concurrente con mantenimiento y health final correctos. Revisión humana pendiente. [Evidencia](008-lenguaje-ampliado/evidencia-integracion.md). |
| L4 | Luna/Codex; revisión C | [S08: Lenguaje ampliado](008-lenguaje-ampliado/spec.md) | L3, C4-CORE | S08-AC04, S08-AC06, S08-AC09 | en_revision | Diagrama/inspector/tabla MIR, stdin exacto, restauración e importación; 20 comprobaciones reales y cinco recorridos previos pasan. Axe: 12 estados previos y cuatro MIR sin violaciones detectadas. Revisión humana pendiente. [Evidencia](008-lenguaje-ampliado/evidencia-integracion.md). |

## Fronteras de integración

- A3-CORE puede desarrollar diagnósticos antes, pero su cierre de limpieza usa evidencia real de B1-CORE/C4-CORE; no depende de que I2 ya esté terminado.
- B2-MOVE usa AST fixture de G1; la verificación contra el parser real ocurre en I1. C1/C2 usan trazas manuales declaradas.
- C3 puede empezar con A2-MOVE/B1-MOVE; los estados, negativos y paridad completos requieren sus fases CORE para cerrarlo.
- B1-MOVE verifica interfaces y receta fija con dobles declarados; C4-MOVE aporta la imagen/perfil real. I1 demuestra la unión y no sustituye I2.
- B1-CORE y C4-CORE comparten S04-AC08: B verifica logs de aplicación/runner y C los del runtime. Su integración final se verifica en I2.

## Registro de evidencia por tarea

### Reserva B1/C4/I2 — contenedor único, 11 de diciembre de 2026

Codex para Iván, editor único de API, supervisor, worker, contratos de health, Dockerfile/Compose y documentación operativa. Encargo explícito: sustituir Podman y runner en host por procesos supervisados dentro de un único contenedor. Se conserva el código web en curso. Un análisis activo, cola acotada, directorio y grupo de procesos por trabajo; cancelación, deadline, salida acotada y limpieza antes de liberar el cupo. La frontera de aislamiento pasa al contenedor completo: memoria/CPU/PIDs/temporal globales, sin prometer aislamiento por análisis ni uso público con código hostil. Actualizar ADR-005 y S04 antes de implementar; evidencias reales y limitaciones al terminar. Implementación y verificación técnica completas: 89 pruebas Rust, contratos y smokes reales de imagen/MIR/stdin/recursos/desconexión/apagado. [Evidencia del contenedor único](../calidad/contenedor-unico.md). Revisión humana pendiente.

### Reserva C1/C2 — canvas de tablas y lifetimes, 11 de diciembre de 2026

Codex para Iván, editor único de `apps/web/` y documentación de diseño/S06. Implementación autorizada en la rama actual: referencia Stitch `6887810562928886048`, nodos `node_3595663755327345674` y `node_10545400300822445817`, consultados por MCP. Sustituir inspector fijo por tablas independientes de ámbitos/Stack/Heap, enlaces adaptativos, plegado, timeline horizontal, reproducción en editor y salida Consola/Diagnósticos/Input. Mantener contratos y snapshots inmutables; no inferir préstamos ni lifetimes de MIR sin datos. C1/C2 siguen en curso hasta verificación y revisión humana.

Evidencia de la implementación: [rediseño de tablas y lifetimes](../calidad/redisenio-tablas-lifetimes.md), con capturas, comandos y resultados por criterio. Pasan tipos, lint, formato, build y 266 pruebas TypeScript; recorridos Playwright de canvas/UI/HTTP y doce estados de axe sin infracciones detectadas. No se repitió el stack Rust/Podman; revisión cruzada pendiente.

### Implementación de cierre S08 — Codex y Luna

**Resultado:** L1–L4 pasan a revisión humana con [evidencia por criterio](008-lenguaje-ampliado/evidencia-integracion.md). El stack local está actualizado, health 200 con perfil MIR verificado; árbol/structs, stdin/EOF, memoria, reproducción, denegaciones, límites y limpieza tienen pruebas reales. La revisión técnica resolvió los hallazgos parciales de Luna y las regresiones encontradas; no se cierran por ello C4/I2 ni la entrega académica.

**Coordinación actual:** Luna quedó interrumpida tras aportar stdin y pruebas; Codex es el único editor del cierre, incluida la visualización MIR. La regresión final con dos análisis simultáneos detectó una invalidación intermitente del perfil por comprobaciones Podman bajo el plazo de cola. Se reserva corregir health para consultar el perfil comprobado por mantenimiento y usar su plazo operativo, preservando verificación efectiva en cada job y cierre ante fallo. La evidencia final se añadirá tras repetir concurrencia, límites y navegador.

Iván encarga completar S08 y stdin, no solo revisar la entrega parcial. Codex reserva motor MIR (nuevo `tools/mir-runtime/` con fuentes upstream/licencias fijadas), contratos y consumidores de contrato, crates, Dockerfile/infra y documentación compartida. Luna retoma exclusivamente `apps/web/` y `packages/language-web/` para stdin exacto, pruebas y visualización, coordinada con el esquema runtime que entregará Codex. Se mantienen límites y versiones documentados; no se ejecutan binarios nativos de usuarios. Antes de sustituir el stack se demostrarán árbol, otro ADT y lectura a EOF dentro del aislamiento.

### Revisión de la entrega parcial S08 — Codex

Codex asume revisión el 11 de diciembre de 2026 tras la entrega de Luna; no hay editores simultáneos. Alcance: L2–L4, contrato 0.2/stdin, validación Rust/web y recorrido real frente al plan. La revisión comprobará especialmente compatibilidad 0.1, correlación de entrada/revisión, manejo de solicitudes/trazas inválidas y ejecución MIR. Se preservan los cambios anteriores y no se cierra el motor por pasar pruebas de transporte. Los hallazgos y comandos de reproducción se registrarán aquí.

**Resultado:** [revisión detallada](008-lenguaje-ampliado/revision-codex.md), no aprobada como S08 completa. Se confirmaron cuatro hallazgos: MIR/stdin virtual ausentes, transición de despliegue 0.1/0.2 sin integrar (web nueva contra servicio activo devuelve 400), regresión de navegador con envelope/selectores antiguos y normalización CRLF del campo stdin. Cargo workspace, `pnpm check` (254 pruebas, 1 omitida), contratos generados y diff check pasan; el smoke real del servicio anterior conserva health 200/move/préstamos/E0382. Ninguna fila L2–L4 se cierra; no se reconstruyó ni sustituyó el servicio.

### Reserva de implementación S08 y stdin — Luna

11 de diciembre de 2026. Iván solicita un plan y delegar su implementación a un subagente Luna. Codex reserva primero `docs/specs/008-lenguaje-ampliado/plan-implementacion.md`, S08, contratos/operación y este tablero para concretar el encargo. Después transfiere el editor de implementación a `luna_implementacion` (modelo `gpt-6-luna`); Codex conserva revisión. Alcance: interpretación MIR reutilizada en backend, tipos/impl de usuario, stdin preparado antes del análisis, snapshots completos y límites vigentes. Rutas del implementador: crates, contratos generados por herramienta, packages, apps/web, Dockerfile/contextos, infra y documentación afectada. Se preserva todo el working tree previo, incluidos package.json/pnpm-lock.yaml. No hay otros editores activos; Codex no modificará esas rutas durante la delegación sin coordinar. El encargo no autoriza subdelegación adicional, publicación, push, servicios ajenos, ejecución nativa del código enviado ni relajación del aislamiento.

### Avance parcial S08 y stdin — Luna

11 de diciembre de 2026. Sigue en curso; no cierra S08 ni demuestra MIR. Se amplió `ContractVersion` a 0.2 manteniendo lectura de peticiones 0.1 sin `stdin` como entrada vacía. Los tipos Serde siguen siendo fuente de esquemas; `pnpm contracts:generate` actualizó schemas/types/validators y `pnpm contracts:check` confirmó reproducibilidad. `AnalyzeRequest` valida fuente y stdin por bytes UTF-8 (16 KiB cada uno); API limita el cuerpo JSON a 64 KiB. `Trace` y respuestas 0.2 enlazan `sourceSha256`/`stdinSha256`. Las trazas 0.1 importadas sin esos campos se migran a stdin vacío en el consumidor web.

Viabilidad: se instaló `nightly-2026-05-01` y `rust-src rustc-dev llvm-tools-preview miri` con aprobación efectiva. En `/tmp/rustor-aquascope-review`, commit Aquascope `f2d0a06034b86765a91f10b7c8e40ec31ecb87a6`, `cargo +nightly-2026-05-01 test -p aquascope --no-run --offline` terminó con código 0 y generó seis ejecutables de prueba. El test offline inicial falló porque faltaba el checkout Miri fijado; después de obtener dependencias y componentes, el build pasó. No se ejecutó el árbol con Aquascope. Sus módulos del intérprete son privados, requieren callbacks/APIs internas de rustc y la configuración revisada desactiva validación/borrow tracker y límites propios; la integración requiere adaptar ese worker y revisar límites antes de considerarla viable en producción.

Implementación parcial: la entrada no vacía llega hasta el worker, que la rechaza claramente en etapa `support` porque el motor 0.1 aún no la consume. Esto evita devolver una traza que ignore el texto. La web envía fuente e stdin juntos; editar stdin invalida ticket y revisión, suspende la escena vieja, y el validador asocia respuesta con hashes separados. El campo permite CRLF/Unicode, muestra bytes UTF-8 y aclara que no es interactivo.

Evidencia ejecutada: `cargo fmt --all -- --check` pasó; `cargo test --workspace --locked --offline` pasó completo con sockets Unix/TCP autorizados (suite de API 7, job pipeline 5, y el resto de workspace sin fallos); `cargo build --workspace --locked --offline` pasó. `pnpm contracts:generate` y `pnpm contracts:check` pasaron; `pnpm test:web` pasó (9 contratos, 219 language-web + 1 omitido, 26 web); `pnpm lint`, `pnpm format:check` y `pnpm build` pasaron. Se aplicó Modern Web Guidance (guías forms/accessibility): control nativo etiquetado, ayuda asociada, foco visible, resize conservado y límite anunciado en bytes UTF-8. Node del host es 22.15.0 y package declara >=22.22.0; pnpm advierte engine no compatible. Para navegador se inició `pnpm --filter @rustor/web preview` en loopback y Playwright headless con Brave: localizó el control por etiqueta accesible, introdujo `á\r\n`, mostró `3 / 16 KiB UTF-8` y estado de cambios sin analizar. El preview se detuvo después. El sandbox dio SIGTRAP/EPERM al primer arranque de Brave; la misma acción pasó con permisos autorizados. No se envió POST ni se ejercitó backend MIR. No se corrió smoke real de Podman para no reemplazar la imagen/servicio estable con el worker actual 0.1. Tests de sockets requirieron aprobación del sandbox.

Limitaciones/AC pendientes: no se ejecutó Aquascope, el árbol ni un segundo ADT; no se midieron tiempos/RAM/traza; job todavía usa parser/AST antiguo y motor 0.1; stdin no vacío genera rechazo explícito; salida de programa y `read_line` virtual no están conectados; cancelación/limpieza del nuevo worker no está probada; el inspector no representa ADT recursivos y el navegador solo verificó el control básico. S08-AC01 permanece con su evidencia L1 anterior y revisiones humanas pendientes. S08-AC02–10 no están cerrados.

### Reserva S08 — lenguaje ampliado y capacidades

**Actualización del encargo.** Iván pide tipos definidos libremente por el usuario y elegir la alternativa con menor coste que preserve rendimiento y seguridad. Codex amplía la reserva documental a `docs/arquitectura/decisiones-tecnicas.md` y la investigación a MIR/Miri y reutilización de Aquascope. Se permite emitir MIR del fixture confiable en `/tmp` para comprobar qué resuelve rustc, sin ejecutar su binario. La comparación no sustituye pruebas de rendimiento, integración o aislamiento; no se instala una nueva toolchain ni se cambia el servicio en esta fase.

**Decisión y evidencia adicional L1.** [ADR-007](../arquitectura/decisiones-tecnicas.md#adr-007-ampliación-sobre-mir-y-reutilización-de-un-intérprete) prioriza reutilización sobre MIR en el backend frente a ampliar un intérprete propio hasta Rust amplio. `rustc --edition=2021 --crate-type=bin --crate-name=rustor_binary_tree --emit=mir -o /tmp/rustor-binary-tree.mir examples/extended-language/binary-tree.rs` pasó con rustc 1.98.1. El resultado contiene Node::new/insert/search/inorder, llamadas recursivas, construcción de Node y Option<Box<Node>>; demuestra resolución del compilador, no ejecución ni traza. Se inspeccionó Aquascope en `/tmp/rustor-aquascope-review`, commit `f2d0a06034b86765a91f10b7c8e40ec31ecb87a6`, sin ejecutar su código ni instalar dependencias. Se revisaron valores genéricos ADT, frames/heap, acumulación de pasos, configuración Miri y versión. No se afirma que el árbol funcione en Aquascope, que su salida sea compatible con Rustor o que su rendimiento cumpla los presupuestos. L2–L4 y revisión cruzada siguen pendientes; el servicio desplegado permanece con el motor 0.1.

Codex para Iván, 11 de diciembre de 2026, reserva `docs/specs/008-lenguaje-ampliado/`, el índice de specs, alcance y `examples/extended-language/`. El usuario autoriza ampliar structs, impl y construcciones necesarias para su árbol binario, conservando restricciones de seguridad y sin instalación de paquetes. Se prepara un caso de aceptación completo; no se elimina la allowlist ni se presenta una compilación como una traza. Quedan pendientes dos respuestas de diseño: priorizar el motor visual actual o migrar a WebAssembly, y si «sin consola» permite print!/println! capturados. No se habilita red por la pregunta exploratoria sobre ejecución en navegador. Las implementaciones del runtime, contratos y UI no se modifican en esta reserva.

**Evidencia L1 / S08-AC01, working tree sobre `b476815`.** Se añadieron la [spec](008-lenguaje-ampliado/spec.md), el fixture del árbol y su salida esperada (expectativa, no salida observada), enlazados desde alcance e índice. `rustc --edition=2021 --crate-type=bin --crate-name=rustor_binary_tree --emit=metadata -o /tmp/rustor-binary-tree.rmeta examples/extended-language/binary-tree.rs` terminó con código 0. No se generó ni ejecutó un binario. `rustfmt --check examples/extended-language/binary-tree.rs` y `git diff --check` pasaron. No se ejecutaron pruebas de integración de lenguaje/seguridad: no se modificó su implementación. L2–L4 permanecen pendientes; L1 sigue abierta por la decisión de ejecución y revisión cruzada. Esta preparación no demuestra que el árbol funcione todavía en Rustor.

### Reserva C1/C2/C3 — análisis visible y editor único

Codex para Iván reserva `apps/web/src/features/{analysis,editor,trace}/`, `apps/web/src/pages/`, pruebas/scripts de navegador y documentación S06. Encargo: reproducir y corregir la carga visible de una traza real desde la UI, unificar la fuente en un único editor editable y habilitar scroll horizontal. Se conserva la asociación fuente/revisión/snapshots, el descarte de respuestas superadas y los datos del último análisis; se ajustará la presentación de una traza anterior para no mostrarla como resultado del borrador cambiado. No se amplía el lenguaje Rust. El usuario autoriza este cambio de interacción respecto de los modos separados de fuente.

Durante el recorrido real apareció un 429 sin análisis de usuario activos: el mantenimiento repetía un probe que reservaba ambos cupos durante más que la espera de cola. Se amplía la reserva a B1-CORE (`crates/runner/src/lib.rs` y su prueba de regresión). Se conservarán el barrido periódico, los controles frescos de disponibilidad, la comprobación de perfil de cada job y el probe de arranque/recuperación; no cambian presupuestos.

### Editor único y carga visible del análisis

Editor: Codex para Iván, 11 de diciembre de 2026; working tree sobre `b476815` con los cambios de arranque anteriores. Tareas C1/C2/C3 y corrección acotada B1-CORE. El usuario solicitó un único campo de código y scroll horizontal. Se actualizaron S06 y visión general; no se amplió el lenguaje ni el contrato de traza. Revisión A/B pendiente: estas filas permanecen abiertas.

- **Reproducción.** El código `let answer = 7; println!("{}", answer);` recibió HTTP 200 y una traza real de 5 snapshots. La UI la había cargado, pero quedaba en el snapshot 0 sin variables; los diagnósticos tampoco se abrían automáticamente. Esto explica la apariencia de resultado sin cambios. Capturas locales: `output/playwright/analysis-before.png` y `analysis-after-current.png`.
- **C1, S06-AC01/02/03 y C3, S06-AC06.** Un único CodeMirror editable reemplaza los modos Borrador/Fuente de la traza. Al editar se conserva el último análisis internamente, pero se suspenden diagrama/inspector/salida/replay anteriores. Restaurar el código recupera su navegación sin otra petición. Al aceptar un resultado se cargan fuente y snapshots conjuntamente y se abre el primer estado con valores o stdout; el paso 0 sigue accesible. La exportación coincide exactamente con el objeto de traza devuelto por el backend, incluida fuente/revisión/hash/snapshots.
- **C3, S06-AC05/07.** Los errores de rustc abren Diagnósticos incluso si la salida estaba plegada y señalan la fuente vigente. Editar/Cancelar invalida las respuestas pendientes. Se mantienen los recorridos controlados de 503, cancelación, importación inválida y Unicode/CRLF; esos dobles no prueban el compilador. Los diagnósticos reales se verificaron por separado con E0382.
- **C2, S06-AC04/08/09.** La escena y selección se reinician para la traza nueva. Se quitó lineWrapping y se confina el scroll horizontal al scroller nativo de CodeMirror, sin expandir la página. Se comprobó rueda horizontal, texto íntegro, salida con Tab y ausencia de overflow de página a 1440/390/320 px. Los recorridos de UI añaden 1280/1024/768 px, foco, vista textual y controles táctiles. Se conservaron tokens/composición de DESIGN y la referencia local de Stitch. No había MCP de Stitch disponible para volver a descargar su HTML; el contraste se hizo con la referencia documentada y las capturas del producto. Se aplicó Modern Web Guidance para overflow, layout y feedback accesible; scrollbar-gutter es una mejora progresiva y el scroll nativo funciona sin ella.
- **Prueba real final, sin mocks.** `node /tmp/rustor-browser-suite.cjs apps/web/scripts/verify-real-analysis.js apps/web/scripts/verify-browser.js apps/web/scripts/verify-analysis.js apps/web/scripts/verify-ui-ux.js apps/web/scripts/verify-accessibility.js` pasó los cinco recorridos con Playwright 1.66 y Brave/Chromium 159 en perfil temporal. El harness temporal adapta la URL de preview a Caddy 8088; las funciones están guardadas en `apps/web/scripts/`. El recorrido real hizo tres POST: dos programas válidos distintos (i32 y String/clone) y un error E0382; mostró las nuevas variables, exportó cada traza exacta y navegó sin más POST. Hubo 25 comprobaciones reales y 65 de regresiones/fixtures. Axe no detectó infracciones en 12 estados, incluidos código modificado y restaurado. Solo la inyección del helper Axe usa un contexto de prueba con bypassCSP; la integración real conserva la CSP normal. Capturas en `output/playwright/real-analysis-loaded.png` y `real-analysis-error.png`.
- **B1-CORE.** El primer recorrido detectó un 429 al coincidir con el probe de mantenimiento. Ahora se mantiene el barrido, pero un perfil verificado con host/imagen disponibles no ocupa ambos cupos para otro probe. Cada job verifica su perfil; los fallos de disponibilidad invalidan el perfil del runner. Se conservan probe de arranque/recuperación y presupuestos. `cargo test --locked --offline -p rustor-runner -p rustor-api` pasó 14 pruebas, incluida la nueva regresión de capacidad y pérdida/recuperación de disponibilidad. Los tres POST reales finales devolvieron 200.
- **Calidad y despliegue.** `pnpm check` pasó tipos y 253 pruebas, con la omisión preexistente de U+00A0. Pasaron lint/formato, `cargo fmt --all -- --check`, `git diff --check` y los builds separados `dev.sh up web`/`up rust`. El host avisó Node 22.15 frente al mínimo 22.22; el build en contenedor usó Node 22.22. Los servicios quedaron actualizados con health 200/perfil verificado. No se probaron agotamiento/caída del runtime ni se cierra la revisión cruzada o el núcleo completo.

### Reserva C4/B1 — diagnóstico del 503 tras reinicio

Codex para Iván retoma C4-MOVE/C4-CORE y B1-CORE: reserva `infra/containers/dev.sh`, documentación de operación y este registro. El host ya ejecuta 7.3.8 y levanta web/API, pero health devuelve 503 con runner disponible y perfil sin verificar. Se investiga un almacén Podman exclusivo de jobs para evitar que los mapeos de otros contenedores de la cuenta bloqueen `userns=auto`. Se conservan la receta fija, los presupuestos y los contenedores ajenos. La ampliación del lenguaje al árbol binario del usuario se consulta por separado; no se elimina la allowlist para simular soporte.

### Corrección del 503 con jobs reales

Editor: Codex para Iván, working tree sobre `b476815` con los cambios de contenedores anteriores. El usuario pidió resolver primero el 503 y dejar la ampliación del lenguaje para después. Rutas reservadas ampliadas a `infra/containers/verify-analysis.py` y README de arranque; no se cambiaron parser, motor, contratos ni web.

- **Causa.** El namespace predeterminado del frontend y un contenedor anterior con keep-id sin tamaño acotado compartían la base de metadatos usada para asignar rangos a los jobs `auto`. Podman rechazaba crear el probe por falta de IDs libres. Se conservan intactos los rangos del host y el contenedor anterior. La configuración inicial del script mezclaba estos contenedores con los jobs: no era un error del programa Rust enviado por el usuario.
- **Corrección operativa, S04-AC04/05 parcial.** El runner recibe `CONTAINERS_STORAGE_CONF` con `graphroot`/`runroot` exclusivos de jobs y acceso de solo lectura a las imágenes ya construidas. La receta `auto:size=16384`, el digest, red none, controles de privilegios y todos los límites se conservan. El probe real pasó sin omitir ni sustituir su namespace. El runner se gestiona con `systemd-run --user` como servicio transitorio del checkout; no queda ligado a la vida del comando de arranque y no se instala una unidad permanente.
- **Resultado HTTP real.** `./infra/containers/dev.sh up rust` y después `python3 infra/containers/verify-analysis.py`: health 200 con `runnerAvailable=true` y `podmanProfileVerified=true`; move 200 con 5 snapshots; préstamos 200 con 21 snapshots; uso tras move 200 con etapa compile y E0382 real de rustc. El smoke comprueba fuente/hash/revisión y enlaza fixtures de `examples/language/` y `examples/engine/`, sin mocks. El tráfico recorrió Caddy/API/Unix/runner/Podman/syn/rustc/motor.
- **Estado y limpieza.** `./infra/containers/dev.sh status` tras terminar el comando de arranque conserva runner activo y health 200. `podman ps -a --filter label=org.rustor.job=0.1` bajo la configuración exclusiva quedó vacío después de las respuestas. `dev.sh down` eliminó únicamente API/web y detuvo/recolectó la unidad transitoria; el contenedor anterior `parrot-test1` permaneció detenido e intacto. Se ejecutó `dev.sh up` para restaurar el stack, con builds en caché.
- **Código de salida.** Se corrigió `health`: el `echo` final antes ocultaba el fallo de curl. `dev.sh status` frente al backend 503 devolvió 22; `up`/`status` correctos devolvieron 0. Ya no se comunica un arranque exitoso cuando el perfil sigue fallando.
- **Validación y límites.** `bash -n infra/containers/dev.sh` y `git diff --check` pasan. No se repiten unitarias Rust porque esta corrección solo modifica el arranque y la configuración del almacén. No se probaron agotamiento, cancelación/caída durante trabajo activo ni privacidad completa del runtime; C4-CORE/I2 y la revisión cruzada A+B siguen pendientes. Los servicios quedan iniciados para uso local en `http://127.0.0.1:8088`.

### Reserva C4 — builds incrementales y arranque local, 11 de diciembre de 2026

Codex para Iván trabaja C4-MOVE/C4-CORE (S04-AC04/05/08): reserva `Dockerfile`, archivos de contexto de build, `infra/containers/`, scripts de operación local y documentación de arranque. El encargo separa las entradas y cachés web/Rust, reutiliza Caddy como proxy del mismo origen y conserva el runner en el host con trabajos Podman rootless. No cambia contratos ni presupuestos, ni cierra aislamiento/agotamiento sin evidencia real. Se preservan los cambios locales previos de `package.json` y `pnpm-lock.yaml`.

La prueba real detectó que Podman 6.2.1 rechaza `uid`/`gid` en la opción `--tmpfs` existente. Se amplía la reserva a B1-MOVE/B1-CORE, únicamente `crates/runner/src/podman.rs` y su prueba de receta: usar el montaje tmpfs documentado con `U=true`, manteniendo propietario 10001, modo 0700, 64 MiB, nodev/nosuid/noexec y todos los demás controles.

### Builds incrementales C4 (11 de diciembre de 2026)

Editor: Codex para Iván; working tree sobre `b476815`, conservando los cambios previos del usuario a pnpm 12.29.0 y su lockfile. Tareas: C4-MOVE/C4-CORE y corrección de compatibilidad de receta B1-MOVE/B1-CORE. Manual reproducible: [contenedores](../../infra/containers/README.md); entradas: [Dockerfile](../../Dockerfile), Cargo/pnpm lockfiles y bases oficiales fijadas por digest de índice multiarch. Las tareas permanecen abiertas; revisión cruzada A+B pendiente.

- **S04-AC04, build parcial.** Se ejecutaron `podman build --layers --network=host --target web -t localhost/rustor-web:dev .`, el objetivo `api` y `./infra/containers/dev.sh build rust` (API, job y exportación del runner); pasaron. La versión real de rustc en el job es 1.98.1. API solo incluye binario/runtime y la web solo Caddy/bundle; el job incluye el sysroot. Las imágenes del job se referencian por digest. El último build conjunto se registra con `./infra/containers/dev.sh build`.
- **Caché solicitada.** En `/tmp/rustor-cache-context`, copia independiente de las entradas de build, se cambió únicamente whitespace de `apps/web/tsconfig.json`: los objetivos `api` y `web` se construyeron con `podman build --layers --network=host --target <objetivo> ... /tmp/rustor-cache-context`. Rust y la instalación pnpm conservaron caché; solo corrió Vite. Después se añadió un comentario a `crates/api/src/lib.rs` en esa copia: web conservó todas las capas; Cargo recompiló únicamente `rustor-api` en 3,58 s, sin recompilar dependencias. Los cambios de prueba no se aplicaron al producto. Logs locales temporales: `/tmp/rustor-cache-{api,web}-{webchange,rustchange}.log`. El posterior ajuste del build para permitir recuperar caches vacíos conserva la separación de entradas.
- **S04-AC04, imagen y tmpfs parciales.** El compilador directo funcionó bajo UID 10001, raíz readonly y red none. Un `probe` real del job con todos los límites de CPU/RAM/swap/PIDs, tmpfs 64 MiB/modo 0700/propietario 10001, noexec y namespaces privados de red/PID/IPC/UTS/cgroup devolvió versiones correctas. En ese diagnóstico se omitió `--userns=auto` y se usó el mapeo rootless predeterminado; **no demuestra el perfil definitivo del runner**. Permitió comprobar que `--mount=type=tmpfs,...,U=true` conserva los controles que el propio job verifica.
- **B1, regresión.** `cargo test --locked --offline -p rustor-runner -p rustor-api`: 13 pruebas correctas, incluidas receta fija, supervisor, sockets y privacidad del transporte con runtime de test. La prueba de receta permite un único mount tmpfs y sigue rechazando volúmenes, bind mounts, privilegios y namespaces host.
- **Proxy/API, smoke parcial.** `python3 /tmp/rustor-proxy-smoke.py` inició imágenes API/web con el socket Unix del runner y comprobó Caddy `/healthz` 200, HTML/CSP 200, proxy `/api/v1/health` 503 con `runnerAvailable=true`/`podmanProfileVerified=false` y petición con campo `command` rechazada con 400. Inspect mostró un único bind mount del directorio privado del protocolo en la API, sin socket Podman. Los contenedores del smoke compartieron una red `none` y usaron upstream loopback en puertos internos distintos: este diagnóstico tampoco sustituye la red privada prevista por el script. Los procesos/containers del smoke se retiraron.
- **Bloqueos reales.** `./infra/containers/dev.sh up` construyó las imágenes, pero el arranque de red privada falló: pasta no puede abrir `/dev/net/tun` (`No such device`); el nodo existe y el módulo TUN no está disponible en el host de prueba. Un probe con `--userns=auto:size=16384` devolvió `not enough unused IDs in user namespace`; hay contenedores previos de otra aplicación y rangos subordinados de 65536 IDs. No se borraron ni alteraron esos contenedores. `dev.sh down` retiró el intento propio y detuvo su runner. El script final comprueba la red antes de iniciar el runner.
- **S04-AC05/06/07/08 y cierre.** Health 503 real está evidenciado para el perfil indisponible de este host. No se comprobaron en esta tarea imagen ausente, controladores no delegados, agotamiento, cancelación/huérfanos ni privacidad de logs del runtime con el perfil completo. No se declara aislamiento cerrado ni I1/I2 terminados. Docker/BuildKit no se ejecutó: el build probado fue Podman 6.2.1/Buildah 1.46.0. Los builds usan red host para dependencias del servicio; los jobs mantienen red none y no descargan dependencias por petición.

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

## Continuidad y ajustes del workspace — 12 de diciembre

Estado: `en_revision`. Editor: Codex para Iván, rama `feature/integration`, preservando el working tree previo. Reserva `apps/web/src/`, scripts de verificación web y documentación S06/calidad. C1/C2/C3: conservar resultado anterior al editar, persistencia local de borrador/traza/distribución, limpiar con deshacer, menú con cierre exterior, ayuda y espaciado. Alcance actualizado en S06 por solicitud explícita; sin cambios de contratos ni cierre de revisiones humanas pendientes.

Evidencia S06-AC06/07/08/09/11: [continuidad del workspace](../calidad/continuidad-workspace.md). Pasan 277 pruebas, tipos, lint, formato y build; 37 comprobaciones de continuidad con API real, nueve de recuperación/fallback y las regresiones de análisis real/controlado, controles, fidelidad y doce estados de accesibilidad. El contenedor único queda saludable en el puerto 18088. Permanecen pendientes la revisión humana A/B y los cierres generales de las tareas previas; no se amplía el contrato de Rust.

## Consistencia y densidad de filas — 12 de diciembre

Estado: `en_revision`. Editor: Codex para Iván, `feature/integration`. Reserva acotada: presentación/modelo de tablas de memoria, estilos de filas/detalles, pruebas y evidencia S06-AC04/08/09. Unificar el formato compacto de String entre núcleo y MIR sin inventar capacidad; compactar filas manteniendo controles táctiles utilizables y agrupar visual/semánticamente los detalles con su fila. Se conservan disposición, arrastre, enlaces, ojos y persistencia.

Evidencia: [consistencia de filas](../calidad/consistencia-filas.md). Pasan 278 pruebas, lint/formato/build, 16 comprobaciones reales de filas y las regresiones de fidelidad/Heap, incluyendo anclajes en orden inverso y Axe con zoom reducido. Se conserva la capacidad desconocida del núcleo; no se inventa ni amplía el contrato. Revisión humana A/B pendiente.

## Observación de punteros vacíos y grafos compartidos — 12 de diciembre

Estado: `en_revision`. Editor: Codex para Iván, rama `feature/integration`. Reserva `tools/mir-runtime/src/`, adaptador MIR si hace falta, ejemplos/pruebas reales, interfaz de pestañas/ayuda y documentación S06/S08. Retirar vista textual por petición explícita. Reproducir Scanner sin stdin y con entrada conocida, Rc/RefCell/Weak y límites; corregir observación antes de cambiar presupuestos. Sin ejecución nativa de programas del usuario en el host ni cambio de contratos inferido.

La reserva del 12 de diciembre incluye `crates/contracts/src/{limits,export}.rs`, contratos generados, lectores HTTP/importación web e `infra/containers/verify-extended.py`: tras corregir la observación se reprodujo el límite real de tamaño de traza, por lo que se sincronizan los presupuestos 16/17 MiB descritos en S08 y operación antes de implementarlos.

Resultado: implementación y regresiones automáticas completadas. [Causas, presupuestos y evidencia real](../calidad/observador-scanner-rc.md): Scanner exacto 144 pasos/stdout 2, Rc/Weak 294 pasos/seis nodos, exportación compacta/importación/recarga, retirada de Vista textual y migración de preferencia. Se conservan 2 s de modelo y 500 snapshots; 89 pruebas Rust y 278 web pasan, con límites/capacidades y revisión Chromium/Axe verificados. Revisión humana académica cruzada sigue pendiente y no bloquea estos cambios solicitados.

## Punteros filtrados, ámbitos y navegación espacial — 12 de diciembre

Estado: `en_revision`. Editor: Codex para Iván en `feature/integration`. Reserva runtime MIR, contratos y generadores/validadores, editor/página, canvas/modelo/hooks, favicon, regresiones reales y documentación. Petición: traza de 64 MiB, puntero del slice filtrado por Box::leak, ámbitos de bucles, separación del gutter, favicon común con marca, Ctrl+rueda y multiselección/desplazamiento de tablas, salto a ocurrencias desde el editor. Se conservan estilos y estructura de tablas.

Resultado: implementación y regresiones automáticas completas. [Evidencia](../calidad/ambitos-y-navegacion.md): Scanner con asignación completa, puntero de slice y dos ámbitos anidados; Ctrl+rueda, multiselección y movimiento de grupos, navegación por línea con cuatro invocaciones recursivas; 89 pruebas Rust y 278 web, contratos/lint/formato/build, 36 comprobaciones nuevas de Chromium y Axe. Se mantienen los límites independientes de tiempo/snapshots y la presentación compacta de las tablas. Revisión humana académica cruzada pendiente.

## Corrección de Ctrl + rueda en Brave/macOS — 12 de diciembre

Estado: `en_revision`. Editor: Codex para Iván, `feature/integration`. Reserva `useCanvasWheel`, regresiones de interacción y evidencia S06. El usuario confirma que Ctrl + rueda sigue desplazando el canvas en Brave sobre macOS. Causa confirmada por el usuario: utiliza ⌘ Command, que comunica `metaKey`, mientras el control solo aceptaba `ctrlKey`. Aceptar ambas teclas en zoom y documentarlas, preservando rueda normal, Mayús, pinch y scroll local. La prueba previa solo usaba la tecla literal Control y no cubría Command.

Resultado: Command y Control aceptados, sin estado global de teclado; ayuda actualizada y contenedor de `localhost:18088` reconstruido. [Reproducción y evidencia](../calidad/controles-canvas-y-espacios.md#corrección-de-command-en-macos): el gesto antes solo desplazaba; pasan 28 comprobaciones del canvas y 278 pruebas web, lint/formato/build y Axe. Revisión física en Brave a cargo del usuario; no se presenta Chromium automatizado como esa comprobación.

## Tipos Rust, documentos y trazas extensas — 12 de diciembre

Estado: `en_revision`. Editor: Codex para Iván, `feature/integration`. Reserva runtime MIR, contratos, workspace/editor, canvas y lifetimes, ejemplos y verificación. AC: tipos concretos del compilador (incluidas referencias), ojos sin menú, columnas sin colisiones con puertos, ejemplos reales variados separados de main mediante pestañas con borradores y análisis independientes, ámbitos/llamadas/hilos identificables y lifetimes navegables en trazas largas. No se consulta Stitch de nuevo por indicación del usuario. Mantener límites, aislamiento y diseño actuales; documentar evidencia y limitaciones.

Resultado: [tipos, documentos y contextos](../calidad/tipos-documentos-y-contextos.md). Siete ejemplos reales, Scanner con `s: &[u8]`, dos workers/Arc-Mutex/scoped threads y límite de 16 hilos interpretados; 283 pruebas web y 23 Rust, contratos/lint/formato/build y 96 comprobaciones de navegador (52 nuevas, 16 de filas y 28 de controles). Lifetimes verificado con 60 variables/69 pasos y pantalla de 390 px. Contenedor saludable en 18088. Cada snapshot representa el hilo activo, sin permisos NLL ni exploración exhaustiva de concurrencia. Revisión humana académica cruzada pendiente.

## Traza hasta el fallo y timeline simplificado — 12 de diciembre

Estado: `en_revision`. Editor: Codex para Iván, `feature/integration`, preservando los cambios previos de esta conversación. Reserva runtime MIR, adaptador job, estado/presentación web, Lifetimes y pruebas/evidencia S06/S08. Conservar los snapshots reales anteriores a un fallo de ejecución de código compilado, junto con el diagnóstico y un final identificado como interrupción; no simular liberaciones ni ejecución posterior. Mantener rechazos de compilación y límites duros sin presentar éxito. Retirar búsqueda, selector de contexto, filtro de ventana y contador de bindings del timeline por petición explícita; mantener grupos, scroll y navegación de pasos.

La reserva incluye `crates/runner/protocol/src/lib.rs`: su validación admitía solo advertencias rustc en trazas y rechazaba el nuevo diagnóstico de ejecución. Permitir exclusivamente el error `model`/`mir_execution_error`, conservando el rechazo de errores de compilación dentro de una traza.

Resultado: [evidencia de traza interrumpida](../calidad/trazas-interrumpidas.md). Cinco fallos reales con prefijo y última memoria, diagnóstico prioritario, replay/recarga/exportación/importación; compilación y cuotas conservan su tratamiento. Filtros y contador retirados; navegación y grupos completos verificados en recursión, hilos y 60 variables. Pasan 284 pruebas web, 25 Rust, 77 comprobaciones de navegador, Axe, regresiones HTTP de lenguaje/capacidades/límites y tipos/hilos, lint/formato/build. Contenedor saludable en 18088. Revisión humana académica cruzada pendiente.

## Diagnóstico tardío de rustc con hilos — 12 de diciembre

Estado: `en_revision`. Editor: Codex para Iván, `feature/integration`. Reserva runtime MIR, adaptador job, regresión HTTP de interrupciones y evidencia S03/S08. El ejemplo exacto `let v = [0]; v[1];` dentro de `sumar` activa `unconditional_panic` (deny por defecto), pero termina en HTTP 500; una variante con índice dinámico devuelve 24 pasos y error del hilo. Conservar el rechazo real de rustc, propagar sus diagnósticos antes de interpretar y verificar que un panic realmente ejecutado dentro de un hilo mantiene la traza y el rango. No cambiar la política de lints ni el código del usuario silenciosamente.

Resultado: [evidencia](../calidad/trazas-interrumpidas.md#corrección-del-ejemplo-con-hilos-y-un-índice-constante). Diagnósticos diferidos controlados por el callback y errores rustc prioritarios en el job. Ejemplo exacto: diagnóstico de compilación sin HTTP 500; variantes dinámica y con allow explícito: 24/23 pasos hasta el fallo, rango y memoria del hilo 1. Pasan 24 comprobaciones nuevas de navegador, 9 pruebas Rust, regresión HTTP de interrupciones/lenguaje/capacidades/límites y formato/diff. Contenedor saludable en 18088; revisión humana académica cruzada pendiente.

## README de presentación del proyecto — 12 de diciembre

Estado: `en_revision`. Editor: Codex para Iván, `feature/integration`. Reserva README.md y capturas de presentación en docs/imagenes. Reescribir la entrada del repositorio para la asignatura Lenguajes de programación, profesor Felipe Restrepo, con los nombres completos del equipo proporcionados por Iván. Explicar uso, arranque reproducible, procesamiento del lenguaje, estructura y límites actuales; incluir capturas reales de la interfaz. No modificar funcionalidad ni consultar Stitch. Verificar rutas y comandos contra el repositorio y registrar las capturas reproducidas en el servicio local.

Resultado: [README](../../README.md) reescrito con equipo, uso, contenedor único, ejemplos, ANTLR/Visitor, validación rustc, interpretación AST/MIR y desarrollo. Capturas nuevas [Memoria](../imagenes/memoria.png) y [Lifetimes](../imagenes/lifetimes.png), de 1600 × 1040, obtenidas en Chromium sobre HTTP real en 18088: String/clone/move/referencia, traza MIR de 9 pasos, captura del paso 4. Almacenamiento de prueba aislado. Verificados 24 enlaces locales, nombres del equipo, scripts/versiones y proxy Vite; imágenes revisadas visualmente y `git diff --check` pasa. Se retiraron del README las notas de planificación y afirmaciones obsoletas. Sin cambios funcionales ni nueva ejecución de suites por este encargo documental; revisión humana pendiente.
