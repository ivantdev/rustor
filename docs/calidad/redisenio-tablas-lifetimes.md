# Rediseño de tablas y lifetimes — 11 de diciembre de 2026

Actualización: la [corrección del 12 de diciembre](fidelidad-stitch-editor.md) sustituye las rutas ortogonales, los ojos estáticos, la ventana de diez pasos y la configuración inicial del editor descritas en este registro histórico.

Editor: Codex para Iván. Rama `feature/integration`, working tree sin commit. Tareas C1/C2, criterios de S06-AC01–04/08–10; regresiones de C3 verificadas con HTTP controlado.

## Referencia y resultado

Se consultaron por MCP el proyecto [Stitch 6887810562928886048](https://stitch.google.com/projects/6887810562928886048), el nodo Memoria `node_3595663755327345674` y el nodo Lifetimes `node_10545400300822445817`. Se descargaron sus HTML y se renderizaron en Chromium a 1440 × 1024 para comparar composición y tokens. Se conservaron las familias Schibsted Grotesk, Reddit Sans y Spline Sans Mono y los colores de DESIGN.md.

- Editor redimensionable con playback al pie; canvas amplio sin inspector fijo. Se retiraron los dos inspectores, sus estilos, las proyecciones antiguas y el historial de selección que ya no se usaba.
- Tablas Ámbitos, Stack y Heap independientes: arrastre de cabecera, flechas de teclado y controles de movimiento por clic. Plegado por tabla y por ámbito; campos anidados desplegables. Las posiciones y cámara sobreviven a cambios de paso/vista de la misma traza.
- Las conexiones dirigidas usan puertos en ambos lados y rutas ortogonales alrededor de tablas separadas. Cambian de lado con el orden horizontal; tablas apiladas usan un lateral exterior. Al ocultar un campo se conectan al ancestro visible; al plegar la tabla se conectan a su cabecera. Seguir una relación revela el destino.
- Heap muestra dueño, longitud/capacidad y vista previa. La capacidad ausente conserva «—»/«No registrada». Los detalles ofrecen bytes UTF-8 y explicaciones de move, propiedad y préstamos. El encuadre inicial espera las dimensiones de las tres tablas.
- Lifetimes muestra estados por snapshot, ventana de diez pasos, grupos plegables y cabezal continuo sincronizado con editor/playback. Consola, Diagnósticos e Input comparten un panel redimensionable, ampliable y plegable. Importación/exportación y movimiento reducido quedan en Más opciones.

Se aplicó Modern Web Guidance para arrastre accesible y navegación por teclado, adaptada a React Flow y CodeMirror. Los cambios son de presentación; no modifican el contrato ni los snapshots.

## Evidencia por criterio

| Criterios | Entrada / acción | Resultado |
| --- | --- | --- |
| AC01/02 | Demos move/borrow: 0 → final → 0, saltos, selección y cambio de vista | Snapshot e índice coherentes, sin POST durante replay; posiciones independientes preservadas. |
| AC03 | Exportar, importar JSON válido e inválido | Fuente/hash/stdin y snapshots completos conservados; importación inválida conserva cursor/traza anterior. |
| AC04 | Move, fin del préstamo, drop/free y campos anidados MIR | Solo relaciones vigentes del modelo didáctico; fin del préstamo distinto de destrucción. Campos ocultos remiten al ancestro visible. Rutas verificadas con orden normal, invertido y referencias dentro de la misma tabla. |
| AC08 | Arrastre de Heap, inversión de Ámbitos, plegado de las tres tablas; teclado y splitters | Movimiento independiente y enlaces visibles conservados. Foco, tabs, diálogo, Input y controles accesibles; sin overflow de documento a 320/390/768/1024/1280 px. Salida alcanzable a 600 px de altura. |
| AC09 | Comparación de ambos HTML de Stitch con capturas de la implementación | Jerarquía, tablas, timeline, colores, fuentes, estados y salidas revisados. Adaptaciones semánticas declaradas abajo. |
| AC10 | Tipos, lint, formato y build | Comandos correctos; ninguna dependencia añadida. |
| Regresión AC05/06/07 | Respuestas HTTP controladas, Unicode/CRLF, cancelación y edición de código/stdin | Worker sintáctico en navegador; rangos UTF-16 coherentes. Ediciones suspenden replay y cancelan solicitudes; restaurar recupera fuente/stdin. HTTP 503 termina carga y preserva traza anterior. |

Comandos ejecutados desde la raíz:

- `pnpm check`: tipos de los tres paquetes; 266 pruebas correctas (contratos 10, lenguaje 219, web 37). Una omisión preexistente de U+00A0.
- `pnpm lint`, `pnpm format:check`, `pnpm build`, `git diff --check`: correctos. Vite conserva la advertencia conocida de `use no memo` en react-compiler-runtime.
- Playwright CLI, sesión Chromium con Vite en `127.0.0.1:4173`: `verify-redesign.js` (22 comprobaciones), `verify-ui-ux.js` (26), `verify-browser.js` (18), `verify-analysis.js` (15).
- `verify-accessibility.js`: doce estados auditados con axe-core, cero infracciones detectadas. Complementa, no sustituye, el recorrido de teclado.
- `capture-design.js`: capturas finales de memoria, lifetimes y móvil; los ejemplos capturados son demos manuales.

## Comparación visual

[Memoria a 1440 × 1024](evidencias/web-tablas.png) · [Lifetimes a 1440 × 1024](evidencias/web-lifetimes.png) · [Memoria a 390 px](evidencias/web-tablas-movil.png).

![Memoria, con campos desplegados](evidencias/web-tablas.png)

![Lifetimes, préstamo activo](evidencias/web-lifetimes.png)

## Adaptaciones y límites

La referencia contiene static, hilos y permisos que el contrato disponible no registra. No se añadieron datos ficticios: el núcleo usa bindings/préstamos registrados; MIR solo presenta valores y punteros observados y lo explica en el timeline. La capacidad no se deduce de la longitud. Se conservó la alternativa textual. La ventana usa índices de snapshot; varias instrucciones pueden pertenecer a la misma línea.

Las pruebas MIR nuevas usan estructuras de contrato controladas para verificar campos y rutas; no demuestran ejecución del motor. No se repitieron el backend Rust, el runner ni Podman en este encargo. Los scripts de integración real se adaptaron a los nuevos controles, pero no se declaran ejecutados. La revisión cruzada A/B y el cierre académico de C1/C2/C3 siguen pendientes.
