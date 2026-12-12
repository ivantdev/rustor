# Corrección de fidelidad y editor — 12 de diciembre de 2026

Codex para Iván, rama `feature/integration`. Esta revisión sustituye las decisiones visuales del informe [del rediseño inicial](redisenio-tablas-lifetimes.md). Se consultaron de nuevo por MCP el proyecto [Stitch](https://stitch.google.com/projects/6887810562928886048) y los HTML de Memoria `node_3595663755327345674` y Lifetimes `node_10545400300822445817`.

## Cambios

- Conectores de 1,8 px, sin texto visible incluso al seleccionar. Curvas cúbicas con tangentes horizontales como en Stitch; desvíos alrededor de tablas cuando la curva queda obstruida. El grosor se conserva al ampliar/reducir. Puertos centrados por fila, inversión de lado y anclajes en cabeceras plegadas. Los puertos sin conexión no se dibujan.
- Ojos que siguen el puntero con un listener pasivo y actualizaciones por frame, sin renders por movimiento. Al recoger cada tabla ocupan el agarre; se conserva el movimiento con teclado, clic o arrastre. La reducción de movimiento los deja centrados. Contorno redondeado continuo y puertos separados de los ojos al plegar.
- Editor limitado al 50 % del espacio disponible, actualizado al redimensionar la ventana (720 px a 1440 y 960 a 1920). CodeMirror conserva selección, scroll e historial entre ediciones y actualizaciones del análisis local. Sangría Rust de cuatro espacios, Tab/Shift-Tab, cierre y coincidencia de delimitadores, selección múltiple, selección rectangular, búsqueda/reemplazo en español, snippets y completado léxico local. Se añadió `@codemirror/autocomplete` 6.20.4; no es un servidor de lenguaje ni promete análisis semántico. Cursor Ln/Col y acceso de teclado con Escape seguido de Tab.
- Lifetimes con seis snapshots por ventana, eje compacto paso/línea, intervalos continuos para observaciones iguales, préstamos discontinuos, finalización rayada, columna de estado actual y cabezal luminoso. Cada snapshot del intervalo sigue siendo seleccionable. Se conservan grupos plegables y navegación local. No se agregan permisos, hilos o regiones que no registra la traza.

Modern Web Guidance orientó la actualización por frames, la separación de lecturas y escrituras del DOM y el respeto a movimiento reducido. React/CSS Modules, React Flow y CodeMirror permanecen como tecnologías del frontend.

## Verificación ejecutada

- `pnpm check`: tipos correctos y 270 pruebas correctas (contratos 10, lenguaje 219, web 41); una omisión preexistente de U+00A0. Las pruebas nuevas cubren curvas invertidas, desvíos desde puertos interiores y agrupación de intervalos sin rellenar ausencias.
- `pnpm lint`, `pnpm format:check`, `pnpm build` y `git diff --check`: correctos. Persiste la advertencia conocida del bundler sobre `use no memo` de una dependencia.
- `verify-fidelity.js`: 22 comprobaciones en Chromium, también contra el contenedor en `127.0.0.1:18088`. Medidas SVG/DOM de extremos en filas y cabeceras, inversión de tablas, ojos, movimiento reducido, límite del editor en dos tamaños, préstamo/cabezal y escritura con teclado, deshacer/rehacer, búsqueda/reemplazo y salida con Escape/Tab.
- `verify-analysis.js`: 15 comprobaciones con HTTP controlado, incluidas revisiones, cancelación, exportación y rangos UTF-16 con CRLF/Unicode. Esta prueba no acredita el backend.
- `verify-redesign.js`: 22 comprobaciones de regresión, incluido arrastre independiente, inversión, plegado, conservación de posiciones, cabezal/replay, Input y ausencia de desbordamiento a 320/390/768/1024 px. El HTTP 503 de este recorrido es simulado y esperado.
- `verify-accessibility.js`: doce estados con axe-core, cero infracciones detectadas. Se complementó con teclado real en el editor y los divisores.
- `verify-real-analysis.js`: 25 comprobaciones contra la API real del contenedor único, sin respuestas simuladas. Dos programas Rust analizados, fuente/traza exportadas idénticas al resultado, stdout, replay sin HTTP y error E0382 del compilador. Código largo desplazable a 1440/390/320 px, sin desbordar el documento.
- `RUSTOR_WEB_PORT=18088 ./infra/containers/dev.sh up`: imagen reconstruida y contenedor saludable. API, supervisor, workers y web permanecen dentro del único contenedor.

Los scripts de navegador usan 4173 para el build de revisión y 8088 para integración por defecto; para probar el contenedor de esta máquina se ejecutaron copias temporales con URL 18088. Las capturas de abajo usan demos manuales, no evidencia semántica del backend.

## Capturas

![Memoria y conectores](evidencias/fidelidad-memoria.png)

![Tablas plegadas y ojos en el agarre](evidencias/fidelidad-plegado.png)

![Carriles de lifetimes](evidencias/fidelidad-lifetimes.png)

![Editor hasta media ventana](evidencias/fidelidad-editor.png)

Revisión humana de fidelidad y revisión académica cruzada pendientes. Estas verificaciones no cierran automáticamente C1/C2/C3.
