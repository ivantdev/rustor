# Avance de la parte C — 6 de diciembre de 2026

Editor: Codex, por encargo de Iván (C). Estado probado: working tree de `apps/web/`, configuración pnpm e infraestructura de preparación; sin commit generado. El [tablero](../specs/tareas.md) conserva el estado de cierre. Este informe distingue implementación web con fixtures de integración Rust, todavía pendiente.

Revisión vigente: incorpora la corrección solicitada por Iván y el proyecto Stitch `7711864154880023892`. La [revisión de UI/UX](revision-ui-ux.md) detalla imports/Oxc, hooks, comparación visual, claridad de los datos y comprobaciones de interacción.

## Resultado disponible

- Vite + React + SWC + TypeScript estricto, con páginas, componentes, features, integración de contratos y estilos separados. [Manual de ejecución](../../apps/web/README.md).
- CodeMirror 6 para Rust: edición, resaltado, fuente de traza de solo lectura y rangos UTF-16, incluidos Unicode y CRLF. El resaltado no sustituye ANTLR ni comprueba ownership.
- Replay local de snapshots completos: inicio, anterior, siguiente, final e índice; selección y cámara separadas de los datos congelados. Importación validada y exportación de fuente/hash/versiones/traza completa.
- React Flow con Stack/Heap separados, descriptor String y bytes, flechas dirigidas e invalidación visual; inspector con Propiedades/Relaciones/Historial y alternativa textual. Stdout, diagnósticos y eventos están separados. Demos manuales de move de String y préstamo de i32, identificadas en pantalla.
- Cliente HTTP con límite de fuente/respuesta, timeout, cancelación, errores explícitos y descarte de solicitudes superadas. Un fallo conserva la traza previa. No se entrega un servidor falso como backend.
- Containerfiles web/API/job y ejemplos Quadlet sin instalar. No se han ejecutado contenedores; las entradas y pruebas pendientes se explican en [infraestructura](../../infra/containers/README.md).

## Comprobaciones ejecutadas

Entorno: Node 26.2.0, pnpm 10.24.0, macOS y Chromium de Playwright. Build servido por `pnpm preview` en `127.0.0.1:4173`; desarrollo en `127.0.0.1:5173`. Estas pruebas no cubren Firefox, Safari, lector de pantalla ni host Linux/cgroups.

| Comprobación | Resultado |
| --- | --- |
| `pnpm check` y `pnpm build` | TypeScript y producción correctos. Advertencia de bundler sobre `use no memo` de una dependencia; registrada en el manual. |
| `pnpm lint` y `pnpm format:check` | Oxlint comprueba imports/hooks/JSX; Oxfmt verifica formato y orden de grupos. Pruebas negativas rechazaron rutas prohibidas estáticas/dinámicas/reexports. Los archivos generados quedan excluidos. |
| `pnpm test` | 23 pruebas correctas en 3 archivos: contrato/hash, Unicode/CRLF, replay inmutable, relaciones move/borrow/free, HTTP, errores/cancelación, UTF-8, historial de asignaciones y declaraciones con nombres iguales. |
| `pnpm audit --prod --audit-level high` y `pnpm audit --audit-level moderate` | Sin vulnerabilidades conocidas reportadas durante este avance; versiones fijadas en lockfile. |
| [Recorrido de interfaz](../../apps/web/scripts/verify-browser.js) | 18 verificaciones correctas: 0→final→0 sin análisis HTTP, teclado, selección visible, conexiones, tabla, error 503, exportación/importación, préstamo/último uso, diálogo/foco, altura de escena móvil, 390/320 px sin desbordamiento de página y preferencia de movimiento reducido. Sin errores de ejecución JS. |
| [Recorrido de análisis](../../apps/web/scripts/verify-analysis.js) | Respuestas HTTP controladas: importación inválida conserva estado; aceptación atómica de traza; edición cancela e invalida respuesta anterior; cancelación explícita; fuente de traza preservada; importación Unicode/CRLF con resaltado del rango correcto. No demuestra ejecución Rust real. |
| [Revisión de UI/UX](../../apps/web/scripts/verify-ui-ux.js) | 36 comprobaciones correctas: Stack/Heap, ptr/len/cap, bytes, puntas de flecha, colores/invalidación/rangos, ajuste de líneas, fuente de solo lectura, pestañas/teclado, selección/historial, salidas separadas, movimiento reducido y anchuras 1280/1024/768/390/320 px. |
| [Accesibilidad automática](../../apps/web/scripts/verify-accessibility.js) | axe-core: 0 infracciones detectadas en diez estados de escritorio/móvil, incluidos inspector, salidas y fuente de solo lectura; etiquetas WCAG 2 A/AA, 2.1 AA y 2.2 AA. Desglose en la revisión de UI/UX; no sustituye revisión humana. |

Los scripts de navegador son funciones para Playwright CLI; ejecutarlos **uno a uno** sobre una sesión abierta contra preview:

```sh
playwright-cli -s=rustor open http://127.0.0.1:4173
playwright-cli -s=rustor run-code --filename=apps/web/scripts/verify-browser.js
playwright-cli -s=rustor run-code --filename=apps/web/scripts/verify-analysis.js
playwright-cli -s=rustor run-code --filename=apps/web/scripts/verify-ui-ux.js
playwright-cli -s=rustor run-code --filename=apps/web/scripts/verify-accessibility.js
```

Requieren Playwright CLI y un navegador instalado; en esta máquina se usó el wrapper de la skill Playwright y una configuración local para Chromium. Las capturas temporales van a `output/playwright/`; las evidencias seleccionadas se conservan en `evidencias/`.

Durante la comprobación se corrigieron medidas de nodos controlados de React Flow 13 que se perdían al cambiar de snapshot/selección, altura de la escena en móvil, tamaño del enlace de atribución y acceso por teclado a la consola con scroll. La prueba de altura móvil y permanencia del nodo seleccionado evita dar por suficiente una escena presente pero invisible.

## Comparación con Stitch — S06-AC09

Se consultó el nuevo proyecto `7711864154880023892` por MCP y se descargó HTML de Memoria y Vista textual el 6 de diciembre. Se renderizó el HTML localmente en Chromium para compararlo con la implementación; `DESIGN.md` coincide con el sistema vigente. No se incorporó el HTML/Tailwind como implementación. [Procedencia y límites](../diseno/referencia-stitch.md); [sistema original](../../DESIGN.md).

| Elemento | Referencia y aplicación |
| --- | --- |
| Superficies | Grafito `#101216`, canvas `#0C0E12`, panel `#181B21`; variables en `src/styles/tokens.css`. |
| Accentos | Azul `#91B9FF`, turquesa `#5EEAD4`, lavanda `#C4B5FD`, con sus contenedores; estados explicados también con texto/trazos. |
| Tipografías | Schibsted Grotesk 600 en títulos, Reddit Sans 400/500 en interfaz y Spline Sans Mono 400 en código/datos; Fontsource local, sin peticiones a Google Fonts. |
| Geometría | Escala de 4 px; radios 4/8/12/16/20 y píldora; superficies técnicas contenidas y controles redondeados. |
| Composición | Editor izquierdo, escena central, inspector derecho, consola inferior y replay al pie. A menor anchura se apilan los paneles y se permite scroll. |
| Adaptaciones | Cabecera y reproducción de 48 px; controles táctiles mayores, tabla/paneles accesibles, fuente de traza separada del borrador, indicador de demo, importación/exportación y eventos. Sin divisor arrastrable. |
| Alcance | String/move y préstamos directos sustituyen slicing/lifetimes generales; capacidad y ABI ausentes no se inventan; no se muestran pestañas de funciones todavía ausentes. Demos y ANTLR pendiente se declaran expresamente. |

Las capturas de aplicación muestran la composición y comportamiento; el MCP no facilitó imágenes individuales de referencia. La comparación de colores/tipografía/geometría usa `DESIGN.md`, el HTML descargado y su render local. Ver la [comparación actual](revision-ui-ux.md); no se presenta como equivalencia píxel a píxel. La semántica Rust del motor requiere validación independiente por A/B.

Capturas reproducibles con `scripts/capture-design.js`: [escritorio, move en paso 2](evidencias/web-escritorio.png) y [móvil, préstamo en paso 2](evidencias/web-movil.png). Son estados de fixtures manuales. La captura móvil es una página completa con viewport de 390 × 844; el recorrido verifica una escena con al menos 400 px de altura y sus controles de zoom. Las capturas finales usan Chromium headless; los recorridos también se comprobaron en Chromium con ventana.

## Evidencia por criterio y pendientes

| Tarea / AC | Evidencia actual | Condición para cerrar |
| --- | --- | --- |
| C1 · S06-AC01/02 | Reducer, validación y pruebas de replay; recorrido sin HTTP, snapshot congelado y rangos independientes de la línea. | G1: sustituir adaptador provisional por `packages/contracts-web`; revisión B y rangos por A. |
| C1 · S06-AC03 | Importación válida/errónea, hash/schema/tamaño y exportación completa verificados. Demo identificada. | Compatibilidad con schema generado de G1 y revisión B. |
| C1 · S06-AC10 | Alias en TS/Vite/Vitest, reglas en AGENTS.md, Oxlint/Oxfmt y rechazo de imports prohibidos comprobados. | Mantener los checks al integrar paquetes A/B. |
| C2 · S06-AC04 | Fixtures move/borrow/free, aristas vigentes, selección por teclado, inspector y tabla del mismo snapshot. | Revisión cruzada con trazas reales y cierre de C1. |
| C2 · S06-AC08/09 | Recorrido teclado/foco, responsive, movimiento reducido, axe y comparación de diseño. | Revisión humana A/B de lectura/interacción y diseño; no hay certificación de accesibilidad. |
| C3 · S06-AC05 | Solo puerto de integración en `features/analysis/language-port.ts`. No hay Worker conectado. | A2: paquete ANTLR real, validación de respuestas, revisiones y rangos de sus diagnósticos/AST. |
| C3 · S06-AC06/07 | Cliente y coordinación de revisión/cancelación probados con dobles HTTP. | B1/B2/B3 reales, diagnósticos reales y prueba de limpieza hasta runner/contenedor. |
| C4-MOVE/CORE · S04-AC04/05/06/08 | Solo preparación de archivos; ningún criterio de aislamiento se declara verificado. | G1/A/B, binarios Linux, protocolo del runner, imágenes por digest y host rootless con cgroups v2; medir límites, timeout/limpieza, red/mounts/logs y negativos. |

No se cierran G0/G1 ni las tareas C por anticipado. Revisores propuestos por las specs: B para contrato/replay, A para rangos y A+B para C4; revisión humana todavía pendiente.

## Guías y dependencias

Se aplicó [Modern Web Guidance](../../.agents/skills/modern-web-guidance/SKILL.md), consultando accesibilidad, adaptación de pantalla, color y tematización del navegador; también las prácticas de React para estado derivado y separación de chunks. Se revisaron compatibilidad Node/React y licencias de bibliotecas principales; se fijaron versiones. CodeMirror aporta edición; React Flow navegación DOM/SVG; Ajv validación; Lucide iconos. Las animaciones previstas se resuelven con CSS/cámara sin incorporar otra biblioteca. axe-core (MPL-2.0) se usa solo como dependencia de desarrollo para verificación.

El mayor chunk de JS es el editor (~416 kB minificado, ~138 kB gzip). El diagrama tiene un chunk aparte (~145/~51 kB), compartiendo código con la entrada (~395/~127 kB). Validación también tiene chunk separado (~119/~36 kB) y el polyfill condicional ocupa ~18/~6 kB. Son medidas del build, no resultados de rendimiento en dispositivos ni Web Vitals.
