# Plan de implementación: MIR, tipos de usuario y stdin

Encargo de Iván del 11 de diciembre de 2026. Implementador: subagente `luna_implementacion`, modelo `gpt-6-luna`. Revisión: Codex; las revisiones humanas académicas pendientes no se sustituyen. Spec: [S08](spec.md), tareas L1–L4 del [tablero](../tareas.md). Dirección: [ADR-007](../../arquitectura/decisiones-tecnicas.md#adr-007-ampliación-sobre-mir-y-reutilización-de-un-intérprete).

## Resultado observable

El usuario introduce un único programa Rust con structs/impl propios y, opcionalmente, texto de entrada estándar. Analizar envía código y stdin juntos. El backend valida e interpreta dentro de un job Podman, genera la traza completa y limpia el trabajo. La navegación posterior por snapshots no mantiene una ejecución ni realiza peticiones. Cambiar código o stdin deja el resultado anterior pendiente de un nuevo análisis.

Se conservan red bloqueada, ausencia de shell/procesos/archivos del host, salida capturada y presupuestos operativos. El objetivo incluye el árbol del usuario y un ciclo que lea stdin hasta una condición o EOF; no se limita a reconocer una fuente concreta. No se promete Rust completo ni una mejora de rendimiento no medida.

## Estado de implementación (11 de diciembre de 2026)

Luna entregó la primera fase de contrato/stdin; Codex revisó y completó el runtime, aislamiento e interfaz. La toolchain fijada interpreta el árbol, structs con otros nombres/campos, llamadas recursivas, movimientos parciales y lectura virtual con EOF. El contrato 0.2 y las trazas MIR se consumen en diagrama, inspector y tabla; las trazas antiguas siguen funcionando. Ver [evidencia por AC y limitaciones](evidencia-integracion.md). El tablero conserva las revisiones humanas pendientes; no se anuncia Rust completo ni NLL general.

## Fase 1 — viabilidad del motor reutilizado (L2)

1. Revisar Aquascope en el commit `f2d0a06034b86765a91f10b7c8e40ec31ecb87a6`, toolchain `nightly-2026-05-01`, y su dependencia Miri fijada. El checkout de investigación está en `/tmp/rustor-aquascope-review`; no depender de esa ruta en el producto. Fijar fuentes/checksums/licencias de cualquier código reutilizado. Preferir adaptar la parte necesaria; no integrar un servidor upstream ni reconstruir un intérprete MIR completo.
2. Construir el candidato como herramienta del servicio, con dependencias/sysroot preparados durante build. API y runner pueden seguir en Rust estable. Usar el mismo compilador compatible para validar y producir el MIR que interpreta el motor; reflejar versiones reales en health/traza. No parsear la salida textual `--emit=mir` como API estable.
3. Ejecutar fixtures confiables dentro de un contenedor aislado: árbol, otro struct con nombres/campos diferentes, llamadas/retornos y lectura mínima de stdin. Medir compilación, interpretación, RAM y tamaño de traza. El MIR del árbol ya fue emitido con rustc estable; eso no demuestra ejecución.
4. Resolver explícitamente los límites encontrados: Aquascope silencia stdout/stderr, desactiva validation/borrow_tracker y acumula pasos sin el límite de Rustor. La adaptación debe capturar salida, acotar pasos/lecturas/salida durante la evaluación y distinguir datos dinámicos de los hechos estáticos del borrow checker. No inventar eventos de préstamos deducidos solo de diferencias de texto o de memoria.
5. Integrar únicamente un candidato que produzca pasos reales y permita los límites del servicio. Si la descarga/build/API del candidato bloquea, registrar error/comando/versiones y continuar contratos/stdin/UI y pruebas independientes que no afirmen integración. No sustituirlo silenciosamente por ejecución nativa, trazas manuales, solo stdout o excepciones para Node.

## Fase 2 — contrato y representación (L2)

1. Introducir contrato `0.2` para la ampliación y regenerar esquemas/tipos/validadores desde Rust. El endpoint puede permanecer `/api/v1/analyze`; la versión del contenido se negocia/valida explícitamente. Conservar los ejemplos/importaciones 0.1 mediante soporte o migración explícitos con stdin vacío, documentando la política; no reinterpretar una traza vieja como si se hubiera ejecutado con otra entrada.
2. Petición 0.2: `contractVersion`, `clientRevision`, `source` y `stdin` (string UTF-8, vacío para programas sin entrada). `stdin` se limita a 16 KiB UTF-8. Se conservan el límite HTTP de 64 KiB y el de fuente de 16 KiB, incluido el coste real del escape JSON. Rechazar exceso con 413 antes de crear trabajo; verificar de nuevo en runner/job.
3. Mantener `sourceSha256` sobre fuente exacta. Añadir `stdin` y `stdinSha256` al contexto exportable de ejecución y correlacionar respuestas con ambos datos y la revisión. No concatenar fuente/entrada ambiguamente para calcular una identidad. La revisión de la solicitud cambia al modificar cualquiera de ambos; no registrar sus contenidos en logs.
4. Representar tipos de usuario de manera general: nombre/tipo, campos, variantes, arrays/tuplas, payload de Option, Box, lugares de memoria y frames por invocación. Identidades estables y distintas por llamada/iteración; movimientos parciales y referencias a campos no se reducen a referencias al binding completo. Versionar el significado de los eventos existentes.
5. Conservar fuente y offsets UTF-16 exactos, snapshots inmutables y límites de tamaño. Para stdin, el consumo sigue bytes UTF-8; representar el avance si el contrato lo expone, sin reutilizar offsets de código. Actualizar contratos/operación antes de implementar sus cambios y no editar generados a mano.

## Fase 3 — job, entrada y traza (L3)

1. Integrar un adaptador MIR del motor en el job existente y mantener diagnóstico de compilación real. El antiguo AST/Visitor limitado no puede impedir analizar un struct válido del alcance nuevo; ANTLR mantiene su análisis sintáctico académico. Separar diagnósticos sintácticos, de compilación, capacidad denegada y representación todavía no soportada.
2. Stdin del programa es un recurso virtual en memoria alimentado desde la petición. No consumir stdin del proceso de servicio ni mezclarlo con el framing API/runner/job. Preservar Unicode, líneas vacías, CRLF y ausencia de salto de línea final. Al agotarse, devolver EOF inmediatamente con la semántica de std::io; nunca esperar teclado/TTY o red. `read_line` devuelve 0 en EOF; no insertar automáticamente un break en el programa.
3. Capturar print!/println! y stderr admitido sin convertir texto en HTML ni terminal. Evitar que la salida del programa corrompa el JSON de protocolo. Preparar todos los recursos del intérprete al construir la imagen; cero instalación de crates/Cargo del usuario o descargas por análisis.
4. Aplicar límites vigentes de tiempo, RAM, PIDs, temporal, snapshots y salida, y cancelación del contenedor completo. Un bucle que ignore EOF o una recursión excesiva termina con un error de límite/tiempo controlado, sin traza parcial presentada como completa. El cupo se recupera únicamente tras limpieza confirmada.
5. Preservar capacidades denegadas también durante compilación: procesos/red/FFI/host y macros de lectura de archivo/entorno como include!/include_str!/include_bytes!/env!/option_env! o carga de módulos desde rutas externas. No sustituir aislamiento por una lista textual de palabras; permitir comentarios/cadenas con esos nombres. Miri no es un sandbox: mantener todo el perfil Podman actual, sin red, montajes host ni privilegios adicionales.

## Fase 4 — web y reproducción (L4)

1. Leer DESIGN, referencia de Stitch y aplicar Modern Web Guidance antes de modificar UI/JS del navegador. Mantener el editor de código único y su scroll horizontal. Añadir un campo separado, etiquetado como «Entrada estándar (stdin)», con límite explicado y contenido opcional; no es otro campo de fuente ni una consola interactiva.
2. Enviar código y entrada exactos con Analizar. Cambiar stdin debe invalidar tickets/respuestas y suspender la escena/salida anterior como cambiar código. Restaurar un análisis recupera ambos textos; exportar/importar conserva la entrada utilizada. El replay no hace POST.
3. Adaptar inspector y diagrama para campos/variantes/Box y stack recursivo sin fingir layout físico o permisos que no provea el motor. Mostrar errores y límites sin ocultarlos en paneles cerrados; no presentar la antigua traza como resultado de una entrada nueva.

## Fase 5 — builds e integración verificable

1. Mantener la separación de cachés y entradas web/Rust del Dockerfile. Añadir las etapas/toolchain del motor sin hacer que un cambio de frontend recompile Rust ni que un cambio Rust reinstale pnpm. No modificar ni eliminar contenedores ajenos, rangos subuid/subgid o configuración global del host.
2. Pruebas necesarias: contratos y fronteras UTF-8; fuente/entrada y respuestas superadas; pruebas reales del intérprete; proceso completo por Caddy/API/runner/Podman; cancelación/límites/limpieza y denegaciones. Dobles solo para estados controlados, declarados como tales.
3. Comandos base según componentes modificados: `cargo fmt --all -- --check`, `cargo test --workspace --locked`, `pnpm contracts:generate`, `pnpm contracts:check`, `pnpm check`, `pnpm lint`, `pnpm format:check`, `pnpm build`, scripts de navegador y smoke real adaptados. Comprobar scripts disponibles en package.json; no inventar que se ejecutó un comando. Si se necesita otro comando para el worker nightly, documentarlo y ejecutarlo por separado.
4. Usar `./infra/containers/dev.sh up rust` / `up web` para comprobar la integración local cuando el motor esté preparado y probado. No reemplazar el servicio saludable por una imagen cuyo perfil falle. Registrar dependencias o capacidades del host faltantes sin relajar controles.

## Casos de aceptación adicionales

Además de S08-AC01–06, implementar y registrar:

| ID | Entrada / acción | Resultado |
| --- | --- | --- |
| S08-AC07 | Fuente + stdin vacío, Unicode/CRLF, 16 KiB y un byte más | Transporte/exportación exactos; frontera aceptada si cabe el cuerpo, exceso 413 antes del job; esquema generado y consumidor coherentes. |
| S08-AC08 | Ciclo read_line con entradas `8\n3\n10\nsalir\n`, y otro que termina por EOF | Salida y pasos reales coherentes con esos datos, sin espera interactiva. EOF inmediato; un ciclo que ignore EOF se acota. |
| S08-AC09 | Mismo código, stdin diferente; editar mientras hay petición; importar/exportar y recorrer | Una nueva identidad/revisión de ejecución; respuestas antiguas descartadas; fuente y stdin restaurables; navegar no genera otra ejecución. |
| S08-AC10 | Completar una traza y dejar el navegador en un paso intermedio | No hay job activo ni cupo retenido por la navegación; el contenedor ya se eliminó. Cancelar una generación pendiente también limpia y libera capacidad. |

No cerrar L2–L4 por haber creado código o un plan. Entregar por AC: entrada, comando/acción, resultado, evidencia, versiones y limitaciones; actualizar solo filas trabajadas. Las pruebas no ejecutadas se declaran. Dejar filas en revisión para Codex y preservar los cierres humanos pendientes.

## Coordinación y entrega

La delegación inicial fue a Luna. Tras la entrega parcial y revisión, Codex asumió el cierre; Luna quedó interrumpida y Codex es el único editor activo. Se preservó su aporte de stdin y pruebas, sin ediciones simultáneas. Preservar cambios previos y lockfiles del usuario. No crear commits, push, publicaciones ni subagentes adicionales. Informar pronto de bloqueos materiales y continuar lo independiente autorizado. Dar actualizaciones breves con hallazgos y validación, sin prometer fechas o rendimiento no medidos.
