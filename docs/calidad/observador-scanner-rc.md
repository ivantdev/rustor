# Scanner, Rc/Weak y retirada de Vista textual

12 de diciembre de 2026. Corrección solicitada por Iván sobre `feature/integration`; S08-AC01/02/04/05/06 y S06-AC06/07/08. Se conservan los cambios previos del repositorio y las tablas existentes.

## Causas y cambios

El Scanner fallaba al inspeccionar un puntero vacío sin procedencia y, con stdin, al reconstruir una ruta usando un layout no dimensionado de `str`/slice. El árbol Rc/Weak provocaba recursión del observador: se registraba cada asignación después de recorrerla y los enlaces de vuelta al padre volvían a entrar en ella. Además, el contexto de `Vec` se heredaba incorrectamente al leer las asignaciones de sus elementos Rc.

Ahora se reserva y registra la asignación antes del recorrido y se completa su valor después, sin mantener prestado el mapa durante la recursión. Un alias/ciclo se representa mediante un puntero al mismo objeto. Los sentinelas sin asignación no se desreferencian; los slices usan sus metadatos de longitud y el contexto de colección se consume solo al leer su buffer. Los objetos globales del compilador no se presentan como asignaciones dinámicas del heap. Un panic en la frontera `rust_begin_unwind` de la toolchain fijada produce un diagnóstico legible del programa; no se afirma soporte de recuperación general por unwind.

Con la observación correcta, el árbol superaba el límite real `trace size` de 7 MiB. Se documentó y amplió MIR a 15 MiB, traza pública a 16 MiB y worker a 17 MiB. Los metadatos se generan desde Rust; cliente HTTP e importación los consumen. La comprobación previa de forma JSON del navegador pasa de 500 000 a 2 000 000 de nodos: el envelope real del árbol contiene 771 579. Se conservan profundidad 128 del documento, validación de esquema, hashes y destinos de punteros, controles por valor, 2 s de modelo, 2 millones de instrucciones, 128 frames internos y 500 snapshots. El recuento de bytes guarda el tamaño anterior, evitando serializar de nuevo el snapshot que se reemplaza.

La exportación usa JSON compacto: el árbol ocupa 8 118 644 bytes, frente a 63 883 745 bytes con indentación, sin quitar campos. La exportación indentada excedía el presupuesto de importación de su propio archivo. La traza compacta vuelve a importarse y persiste al recargar.

Se eliminaron pestaña, componentes y estilos de Vista textual, además de su mención en ayuda. Una preferencia guardada `text` vuelve a Memoria. Se mantienen controles de teclado y detalles de las tablas. Se aplicó Modern Web Guidance a las pestañas existentes y se conserva su fallback de foco; no se añadieron APIs experimentales.

## Evidencia ejecutada

Todos los programas se enviaron por HTTP al job supervisado del contenedor, sin ejecutar código de usuario nativo en el host. Puerto de revisión: `http://127.0.0.1:18088`.

- `RUSTOR_WEB_PORT=18088 ./infra/containers/dev.sh up`: imagen reconstruida y servicio saludable.
- `RUSTOR_VERIFY_URL=http://127.0.0.1:18088 python3 infra/containers/verify-extended.py`: pasan todos los grupos, incluido el nuevo `observer`. Se conservan denegaciones de capacidades y errores controlados en bucles infinitos, EOF en bucle, recursión excesiva y salida excesiva; un análisis posterior recupera capacidad.
- Scanner con stdin exacto `11\n11000100110\n`: 144 snapshots y stdout `2\n` (aprox. 0,28 s incluyendo job). Con `5\n10101\n`: 84 snapshots y `1\n`. Sin stdin: diagnóstico de panic, sin el error `0x1[noalloc]` del observador.
- Árbol Rc/RefCell/Weak: 294 snapshots (aprox. 2,4 s incluyendo compilación, interpretación, validación y transporte). Se verifican seis objetos Rc distintos, IDs de asignación únicos y destinos de punteros válidos en todos los snapshots. Stdout completo coincide, incluidos `Same node: true`, strong count 3, weak count 2 y `B has a parent: false` tras destruir la raíz. El tiempo total HTTP no equivale al plazo interno de evaluación.
- Colecciones vacías, `Weak::new()` y subslice de `Box<str>`: salida exacta y traza completa.
- `cargo test --workspace --locked --offline`: 89 pruebas pasan. La prueba de agotamiento JSON se ajustó al nuevo presupuesto; sigue devolviendo un límite y no una traza parcial. Se ejecutó con acceso a localhost para las pruebas de sockets de API.
- `pnpm check`: 278 pruebas pasan; una omisión preexistente del corpus U+00A0. `pnpm contracts:check`, `pnpm lint`, `pnpm format:check`, `pnpm build` y `git diff --check`: pasan. La advertencia de bundle `use no memo` es preexistente.
- `verify-observer.js`: 15 comprobaciones en Chromium con API real. Incluye migración de preferencia, teclado, ayuda, Scanner, seis nodos Rc visibles, consola final, descarga, importación, persistencia al recargar y ausencia de excepciones del navegador. Se contrastó el archivo descargado con la fuente y stdout de la ejecución HTTP independiente.
- `verify-accessibility.js`: 12 estados de escritorio/móvil, Memoria/Lifetimes, detalles, ayuda, consola, diagnóstico e input; cero infracciones Axe WCAG A/AA.
- `verify-table-rows.js`: 16 comprobaciones, incluidos String solo/String con Vec, capacidad observada, filas de 39 px, agrupación de detalles, paginación y Axe; pasan.

Las copias de scripts para Playwright CLI ajustaron únicamente el puerto y crearon contextos aislados, sin reemplazar las respuestas HTTP. No se ejecutó matriz Safari/Firefox ni revisión humana con lector de pantalla; estas comprobaciones no cierran la revisión académica cruzada pendiente.

![Árbol Rc/Weak real con tablas y conexiones](evidencias/observador-rc-weak.png)
