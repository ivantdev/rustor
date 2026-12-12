# Continuidad del workspace y legibilidad

12 de diciembre de 2026. Codex para Iván, working tree de `feature/integration`; cambios anteriores conservados. Alcance: C1/C2/C3, S06-AC06/07/08/09/11. Esta solicitud sustituye la suspensión visual anterior al editar; no cambia contratos ni semántica de Rust.

## Comportamiento y decisiones

- Editar o cambiar stdin conserva el canvas montado, sus posiciones, selección, cámara y reproducción. Durante análisis/errores se conserva el último resultado válido. El aviso «Resultado anterior» pide analizar otra vez; mientras se analiza indica que el canvas se actualizará al terminar. Ningún rango de esa traza se superpone al borrador modificado. Exportar sigue descargando exactamente la última traza válida.
- Borrador y stdin se guardan como texto exacto en claves locales versionadas. La última traza y su procedencia se guardan en IndexedDB, sin JSON voluminoso en cada pulsación. Al recuperar se valida otra vez su contrato/hash. El cursor se asocia a esa traza y se comprueba como entero dentro de sus límites. No se ejecuta Rust al recargar.
- Persisten ancho del editor, altura/pliegue/ampliación de salida, pestañas, movimiento reducido, posiciones independientes de Stack/Ámbitos/tarjetas del Heap, filas expandidas, pliegues y cámara. Lifetimes guarda su ventana y grupos plegados. Las escrituras de preferencias durante arrastres se agrupan durante 150 ms y se vacían al salir; las dimensiones observadas de React Flow se calculan de nuevo. El editor sigue limitado a la mitad disponible.
- «Limpiar código» usa una transacción aislada del historial de CodeMirror: una sola acción Deshacer recupera el documento. El botón queda desactivado estando vacío y el vacío persiste tras recargar.
- Menú de opciones con Popover nativo, cierre exterior/Escape y al actuar, retorno de foco y fallback manual cuando la API falta. Sin nuevas dependencias.
- Estados y reproducción a 12–13 px con separaciones de 12–16 px, estado de posición del editor más legible, eliminación de «Replay local» y avisos repetidos. Ayuda breve con dos esquemas HTML/CSS y atajos bajo un desplegable. Se mantienen las familias, paleta y composición consultadas en el HTML del nodo de memoria de Stitch por MCP. Las vistas se memorizan para no recalcular el grafo por cada pulsación.

El guardado pertenece a este navegador y origen. No es una copia remota ni una cuenta. Una traza local corrupta se descarta y se usa el ejemplo preparado identificado como tal, conservando el borrador. Si el almacenamiento está bloqueado/lleno se muestra el fallo y la sesión continúa en memoria. La traza se escribe de forma asíncrona: no hay garantía frente al cierre abrupto del proceso antes de completar una escritura.

## Evidencia ejecutada

- `pnpm check`: tipos y 277 pruebas pasan (10 contratos, 219 lenguaje, 48 web); una omisión de lenguaje U+00A0 preexistente. Cuatro pruebas nuevas comprueban texto vacío/Unicode/CRLF, JSON y geometría inválidos y almacenamiento denegado/lleno.
- `pnpm lint`, `pnpm format:check`, `pnpm build` y `git diff --check`: pasan. Se conserva la advertencia preexistente del bundler sobre la directiva `use no memo` de React Flow.
- Contenedor único reconstruido con `RUSTOR_WEB_PORT=18088 ./infra/containers/dev.sh up`: saludable en `http://127.0.0.1:18088`, sin runner del host ni Podman.
- `verify-workspace-continuity.js`: 37 comprobaciones con el backend real para el código String/Vec solicitado. Comprueba canvas montado al editar, traza exportada intacta, ausencia de rangos antiguos, recarga inmediata, stdin, tamaños, posiciones independientes de Stack/Heap, colección expandida, pliegues, cámara, paso y cero análisis al recargar. Comprueba limpiar/Deshacer, vacío persistente, cierre exterior/Escape/foco, ayuda y ausencia de «Replay local». Axe no detecta infracciones WCAG A/AA en workspace, resultado anterior, opciones, ayuda de escritorio y ayuda a 390/320 px; sin overflow horizontal ni errores de ejecución.
- `verify-workspace-recovery.js`: nueve comprobaciones en contextos aislados. Corrompe realmente el hash de IndexedDB y la geometría local, recupera borrador/fallback honesto; deniega almacenamiento, verifica editar/limpiar/Deshacer y simula ausencia de Popover para comprobar su fallback y foco.
- Regresiones `verify-real-analysis.js`, `verify-analysis.js`, `verify-canvas-controls.js`, `verify-fidelity.js` y `verify-accessibility.js`: pasan en contextos con almacenamiento aislado. Los dos primeros conservan dos análisis reales/error de compilación y revisiones/cancelación/rangos con respuestas controladas, respectivamente. Se actualizaron sus expectativas de conservación de canvas y el selector del nuevo botón de opciones. Los otros recorridos conservan controles, conexiones/editor/timeline y los doce estados de accesibilidad existentes.

Comandos de navegador mediante `/Users/ivan/.codex/skills/playwright/scripts/playwright_cli.sh run-code --filename=...`, Chromium headless local. Para los recorridos previos se utilizaron copias temporales que sustituyen el puerto por 18088 y abren un contexto aislado; no se alteraron respuestas reales en los recorridos de integración. Únicamente se sirve el archivo local de Axe como recurso del mismo origen cuando se audita, conservando la CSP de producción.

Modern Web Guidance orientó Popover, foco y semántica; React orientó la inicialización perezosa y persistencia versionada y la separación del grafo respecto a las pulsaciones. No se ejecutó una matriz real de Safari/Firefox ni una revisión con lector de pantalla. Las auditorías automáticas complementan las comprobaciones de teclado, foco y móvil; no sustituyen la revisión humana A/B pendiente.

![Borrador modificado con resultado anterior conservado](evidencias/workspace-pendiente.png)

![Ayuda con esquemas de las vistas](evidencias/workspace-ayuda.png)
