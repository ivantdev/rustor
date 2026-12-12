# Consistencia y densidad de filas

12 de diciembre de 2026. Corrección acotada solicitada por Iván, S06-AC04/08/09. Se mantienen disposición, tarjetas del Heap, ojos, arrastre, enlaces y persistencia.

La discrepancia tenía dos causas: la traza del núcleo formateaba el descriptor como `ptr: … · len: … · cap: …`, mientras que MIR usaba `String { len: …, cap: … }`; además, los controles de 40 px se sumaban al padding de las celdas, dando filas de 59 px. Los detalles tenían un fondo independiente y el último resumen recibía radios inferiores aunque continuara debajo.

Ambos caminos usan ahora el mismo formateador de colecciones. La traza básica no captura capacidad y muestra `String { len: 4, cap: — }`; MIR muestra `String { len: 4, cap: 4 }` cuando ese 4 está registrado. No se deduce capacidad a partir de longitud ni se añaden datos a las trazas. `ptr` permanece en los detalles y en el enlace. Los nombres movidos muestran «—» y conservan su estado.

Cada resumen y su detalle pertenecen al mismo `tbody`, identificado por su encabezado. El botón expandir referencia su sección con `aria-controls`. El grupo comparte fondo y selección, sin separador interno ni radios que lo corten. Una guía lateral y sangría vinculan los campos al resumen. Los estilos de la tabla exterior usan descendencia directa para no afectar las tablas de elementos anidadas.

Las filas ordinarias miden 39 px a zoom 100 %, con controles de 28 px. Se mantiene el mínimo táctil existente; al encuadrar escenas grandes se ajusta la separación a la escala para conservar distancia entre objetivos de interacción. Los estados ya no parten palabras como «Asignado». Los detalles y el explorador paginado no se convierten en nuevas tarjetas.

## Verificación

- `pnpm check`: 278 pruebas pasan (10 contratos, 219 lenguaje y 49 web), con la omisión preexistente de U+00A0. La prueba nueva compara núcleo/MIR, ausencia real de capacidad, ptr en detalles, estado movido e inmutabilidad.
- `pnpm lint`, `pnpm format:check`, `pnpm build` y `git diff --check`: pasan. Se mantiene la advertencia preexistente de React Flow sobre `use no memo`.
- Contenedor reconstruido con `RUSTOR_WEB_PORT=18088 ./infra/containers/dev.sh up`, saludable en `http://127.0.0.1:18088`.
- `verify-table-rows.js`: 16 comprobaciones en Chromium con API real, primero String/move/i32 y después String/move/Vec. Comprueba resúmenes, filas de 39 px, agrupación y controles, fondo continuo, ptr/len/cap, expansión/contracción, paginación de 26 elementos, ausencia de errores y cero infracciones Axe WCAG A/AA tras encuadrar una escena expandida al 66 %.
- Regresiones `verify-fidelity.js` y `verify-heap-cards.js`: pasan en contextos aislados, con el puerto local ajustado en copias temporales. Conservan grosor y anclajes al invertir/plegar tablas, exploración de campos, scroll, paginación, movimientos independientes y accesibilidad de la escena expandida.

Se aplicó Modern Web Guidance a semántica de tabla y relación entre encabezados/detalles. La revisión automática no sustituye la revisión humana pendiente ni una prueba con lector de pantalla; no se ejecutó una matriz Safari/Firefox.

![String con la traza del núcleo y detalles de una fila intermedia](evidencias/filas-string-nucleo.png)

![String con capacidad observada y Vec en MIR](evidencias/filas-string-mir.png)
