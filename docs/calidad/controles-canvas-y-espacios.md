# Controles del canvas y espacios visibles

Codex, 12 de diciembre de 2026. Rama `feature/integration`, cambios sin commit. Ajuste solicitado por Iván para S06; estado `en_revision`, revisión humana pendiente.

## Resultado

- Rueda sin modificadores: desplazamiento vertical; Mayús + rueda: horizontal; Control + rueda: zoom alrededor del cursor. Control tiene prioridad si también se pulsa Mayús. Se admiten ruedas que expresan Mayús mediante `deltaX` y deltas en píxeles, líneas o páginas. Se mantienen pinch y los botones accesibles de zoom.
- El hook de navegación se limita al canvas. Las regiones `nowheel` conservan el scroll nativo de sus listas; el editor mantiene su navegación independiente. No cambia el snapshot ni mueve las tablas respecto al mundo del canvas.
- React Flow tiene fondo transparente explícito, incluso bajo tema oscuro. El patrón común y el brillo próximo al cursor pertenecen a la superficie compartida con Lifetimes y quedan visibles detrás de los nodos.
- CodeMirror usa `highlightWhitespace()`: espacios con puntos tenues y tabuladores con flecha. Son decoraciones; no se añaden caracteres al documento ni a la fuente enviada al análisis. Se conservan selección, sangría, historial y búsqueda.
- La indicación superior usa Move: «Arrastra las tablas para moverlas o recógelas con» y el mismo ChevronUp de recoger. Incluye alternativa textual para lectores de pantalla y evita solaparse con las herramientas al ampliar el editor hasta media pantalla. La ayuda recoge los gestos de rueda.

Se volvió a consultar el HTML de Stitch mediante MCP. Se consultó Modern Web Guidance para navegación bidimensional; su guía de `scroll-axis-lock` estaba condicionada a una API experimental y no se adoptó. Se usan eventos estándar y las APIs de las versiones ya fijadas de React Flow y CodeMirror, sin dependencias nuevas.

## Verificación ejecutada

- `pnpm check`: tipos correctos, 273 pruebas correctas (contratos 10, lenguaje 219, web 44); una omisión preexistente del corpus U+00A0.
- `pnpm lint`, `pnpm format:check`, `git diff --check`: correctos.
- `verify-canvas-controls.js`: 21 comprobaciones con Chromium sobre el contenedor real. Rueda y teclado nativos, zoom anclado al cursor, prioridad/restitución de modificadores, deltas traducidos/en líneas, transparencia en los dos temas, puntos de fondo, texto/iconos y separación de herramientas. Se verificaron los marcadores de espacios/tabuladores, la fuente exacta recibida por la API y el scroll independiente del explorador. Dos análisis reales; solo se interceptó el recurso local de Axe. Cero infracciones de Axe y cero excepciones de página.
- `verify-fidelity.js`: 22 comprobaciones correctas, incluidas edición, indentación, deshacer/rehacer, búsqueda/reemplazo, límite del editor, curvas/anclajes y Lifetimes.
- `verify-accessibility.js`: doce estados con Axe, sin infracciones detectadas, incluidos editor, Lifetimes, paneles, ayuda y 320/390 px.
- `RUSTOR_WEB_PORT=18088 ./infra/containers/dev.sh up`: build y contenedor único saludables. La URL de comprobación fue `127.0.0.1:18088`; los scripts usan 8088 o 4173 por defecto y se ejecutaron copias temporales con esa URL.

No se usó hardware físico de trackpad: Ctrl/pinch conserva la implementación de React Flow y la rueda se comprobó mediante eventos nativos del navegador automatizado. Estas pruebas no sustituyen revisión humana de interacción.

![Indicación nueva, fondo y espacios visibles](evidencias/controles-canvas.png)

## Corrección de Command en macOS

El usuario confirmó después que «Ctrl» se refería a **⌘ Command**, en Brave/macOS sobre `localhost:18088`. El hook solo comprobaba `WheelEvent.ctrlKey`: la prueba anterior validaba la tecla literal Control, por lo que no cubría su gesto. Se reprodujo con teclado/rueda nativos en Chromium: al mantener Command, el zoom permanecía en `0.720755` y el canvas desplazaba Y de 25 a 65.

El zoom acepta ahora `ctrlKey || metaKey`, manteniendo Control/pinch y sumando Command. No requiere detectar el sistema operativo ni guardar estado global de teclas. Se aplica también sobre exploradores con scroll local y tiene prioridad sobre Mayús; al soltar el modificador se recupera el desplazamiento normal. La ayuda y el título de los controles nombran «Ctrl o ⌘ + rueda». No se alteraron tablas, curvas, posiciones ni contratos.

Verificado en el contenedor actualizado de `localhost:18088`:

- `verify-canvas-controls.js`: **28 comprobaciones pasan** con entrada nativa del navegador, incluidos Command con foco en el editor, zoom anclado, Command + Mayús, liberación del modificador, scroll local y snapshot inmutable. Axe no detecta infracciones en controles/explorador.
- `pnpm check`: 278 pruebas pasan, con la omisión preexistente del corpus U+00A0. Lint, formato y `git diff --check` pasan. Build del contenedor correcto y servicio saludable.
- Modern Web Guidance: guía de accesibilidad consultada, conservando foco y alternativas mediante botones nativos. Se mantiene la implementación estándar de WheelEvent; no se activó la API experimental de paneo.

La reproducción y la regresión usan Chromium automatizado en macOS. No se afirma una prueba física dentro de la sesión Brave del usuario, cuyo acceso de Computer Use no estaba habilitado. El motivo concreto confirmado por el usuario (Command en vez de Control) sí queda cubierto explícitamente.
