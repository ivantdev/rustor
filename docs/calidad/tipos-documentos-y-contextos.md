# Tipos, documentos y contextos de ejecución

12 de diciembre de 2026. Solicitud de Iván, S06-AC04/06/07/08/09 y ampliación acotada de S08. Rama `feature/integration`. No se consulta Stitch de nuevo por indicación del usuario.

## Consistencia de representación

El observador agrupaba enteros por clase de valor (`Uint`/`Int`) y referencias por `Pointer`; ese dato no permite distinguir `u8` de `usize` ni reconstruir el destino de `&`. Los locales incluyen ahora el tipo concreto de rustc en `rustType`. Ámbitos, Stack y Lifetimes usan el mismo presentador: `u8`, `usize`, `i32`, `i64`, `f32`, `&str`, `&[u8]`, etc. Se simplifican únicamente rutas canónicas de contenedores estándar, conservando sus parámetros. No se propaga el tipo del local a sus campos internos.

El campo es opcional para importar trazas anteriores. Si falta, se identifica el tipo no registrado; no se deduce un ancho a partir del valor. El resumen de String conserva el formato compartido con el núcleo y la capacidad desconocida sigue siendo «—». La representación no depende de que se añada un Vec al código.

Las columnas tienen presupuestos en píxeles según su contenido y reservan espacio para los puertos, también en Estado. Se conservan filas compactas y detalles dentro del mismo grupo. Los ojos no abren opciones; conservan el agarre y las flechas del teclado. La distribución inicial evita superponer Stack y Ámbitos al crecer sus columnas, sin reemplazar posiciones guardadas por el usuario.

## Documentos y ejemplos

Siete fuentes editables: propiedad/move/clone, préstamos compartidos y exclusivos, tipos/tuplas/slices, estructuras/Vec/Option/Box, ordenamiento por inserción, recursión y move a otro hilo con join. Todas se analizan mediante el servicio HTTP y el contenedor supervisado; abrirlas no presenta una ejecución inventada.

`main.rs` conserva su pestaña. Cada ejemplo mantiene borrador, stdin, traza y cursor propios. El historial de deshacer, selección y scroll del editor se mantienen en memoria al cambiar de documento; borrador, entrada, análisis, cursor y archivo activo se recuperan al recargar. Las trazas usan claves independientes en IndexedDB; un ejemplo sin analizar no guarda ni muestra el resultado de otro archivo. Cerrar una pestaña vuelve a main, sin borrar su borrador guardado. Las preferencias de tamaños de panel y vista siguen siendo comunes al workspace.

Las pestañas usan activación manual: flechas/Inicio/Fin mueven el foco y Enter abre el documento. La pestaña elegida se desplaza a la zona visible; la fila admite scroll horizontal. Se aplicaron las guías de tabs y accesibilidad de Modern Web Guidance, conservando el polyfill de focusgroup existente.

## Ámbitos, llamadas e hilos

Las agrupaciones identifican ámbito léxico, invocación y `threadId`, tanto en Ámbitos como en Stack cuando hay contextos anidados. Lifetimes distingue las invocaciones recursivas y los hilos, con navegación directa y una ventana de seis snapshots. La búsqueda y los filtros iniciales se retiraron por la [petición posterior de Iván](trazas-interrumpidas.md); se muestran todos los grupos registrados. Cabeceras y nombres permanecen visibles al desplazar la tabla; no se crea una columna por cada paso de un programa largo.

El scheduler de Miri interpreta hasta 16 hilos creados por análisis, incluido main, con bloqueo/join y reloj virtual. Conserva identidades y movimientos por hilo. Se excluyen únicamente las lecturas del observador del historial de carreras; el detector sigue activo para instrucciones y sincronización del programa. No se ejecuta un binario del usuario ni se crean sus hilos nativos en el host.

Cada snapshot muestra la pila del hilo activo. La ausencia de un binding durante otro hilo no demuestra destrucción ni fin de lifetime; los huecos se explican en la vista. No se reconstruye toda pila suspendida ni se exploran todas las intercalaciones; tampoco se presentan permisos o regiones NLL que el observador no registra. Un puntero a un stack suspendido puede carecer de un destino materializado en ese snapshot. Se mantienen todos los límites independientes de análisis y aislamiento.

## Verificación reproducible

Contenedor reconstruido y saludable en `http://127.0.0.1:18088` con `RUSTOR_WEB_PORT=18088 ./infra/containers/dev.sh up`. Se conserva el servicio de 8088.

| Entrada / acción | Resultado |
| --- | --- |
| `pnpm check` | Tipos y 283 pruebas: 10 contratos, 219 lenguaje y 54 web; una omisión preexistente de U+00A0. |
| `pnpm lint`, `pnpm format:check`, `pnpm contracts:check` | Pasan; contratos generados sincronizados. |
| `cargo test --locked -p rustor-contracts -p rustor-job` | 23 pruebas pasan; `cargo fmt --all -- --check` y `git diff --check` pasan. |
| `RUSTOR_VERIFY_URL=http://127.0.0.1:18088 python3 infra/containers/verify-documents.py` | Siete ejemplos, salidas exactas y tipos concretos; recursión con cuatro invocaciones; dos workers, Arc/Mutex y thread::scope; límite de hilos y recuperación posterior. |
| Scanner exacto con `11\n11000100110\n` | 144 pasos, stdout `2\n`, `s: &[u8]` y puntero registrado. |
| `RUSTOR_VERIFY_URL=http://127.0.0.1:18088 RUSTOR_VERIFY_GROUP=all python3 infra/containers/verify-extended.py` | Pasan árbol, stdin/EOF, Scanner, Rc/Weak de 294 pasos, aliases/ciclos, offsets/slices, Unicode, shadowing, movimientos parciales, capacidades denegadas y cuotas/recuperación. |
| `verify-table-rows.js` con API real | 16 comprobaciones: formato String entre núcleo/MIR, filas de 39 px, detalle unido, capacidad no inventada, explorador completo de Vec y Axe sin infracciones. |
| Regresión de controles Command/Control | 28 comprobaciones: zoom anclado, prioridades, scroll del explorador, espacios, fondo, teclado y Axe sin infracciones. |
| `verify-documents.js` con API real y almacenamiento aislado | 52 comprobaciones: tipos consistentes, ojos, puertos, documentos y recuperación/recarga, stdin, cursor e historial del editor, teclado de pestañas, recursión, hilos, filtros y Axe sin infracciones. |
| Programa de 60 locales `u16` y un array final | 69 pasos reales y 61 bindings en Lifetimes; seis columnas, scroll vertical con cabeceras fijas, scroll horizontal contenido a 390 px de ancho. Se corrigió `overflow: hidden` en la tabla, que impedía fijar las cabeceras. |

El recorrido nuevo lee la misma traza validada que la UI guarda por documento, comprobando fuente/revisión/origen. No simula respuestas de Rust. Se conserva el resultado anterior al editar y nunca se presenta como ejecución del nuevo ejemplo. Para recuperar tipos concretos de trazas antiguas sin `rustType`, volver a pulsar Analizar; la importación antigua no inventa esa información.

Los recorridos de navegador usan Chromium y almacenamiento aislado. No se declara comprobación física en Brave, Safari/Firefox ni lector de pantalla. La revisión humana académica cruzada permanece pendiente.

![Lifetimes con dos hilos y contextos separados](evidencias/documentos-hilos.png)

![Sesenta variables con cabeceras fijas tras desplazar lifetimes](evidencias/documentos-lifetimes-largos.png)
