# Traza hasta el fallo y timeline simplificado

12 de diciembre de 2026. Petición de Iván, rama `feature/integration`, S06/S08. Se preservan los cambios anteriores y no se consulta Stitch.

## Comportamiento

Un programa aceptado por rustc que falla durante la interpretación conserva los snapshots completados. El diagnóstico `model/error/mir_execution_error` acompaña a la traza y aparece antes de las advertencias del compilador. Se conserva el rango del callsite local cuando está disponible.

El último paso se identifica como ejecución interrumpida: conserva la última memoria observada y la salida real acumulada. No representa un estado inventado después del fallo, ni simula cleanup, destrucciones o liberaciones. Un error temprano puede tener solo el inicio y las primeras observaciones disponibles. Los límites duros de instrucciones, tiempo, tamaño o salida mantienen su respuesta de límite sin nueva traza; los errores de compilación mantienen sus diagnósticos sin pasos nuevos.

La UI abre Diagnósticos y selecciona el último paso. El replay, canvas, Lifetimes, consola, navegación por línea, persistencia y exportación/importación conservan la misma traza validada. Editar mantiene el resultado anterior claramente identificado. Un análisis posterior correcto elimina el estado de interrupción.

No se añaden campos al contrato público: se usan `Trace.diagnostics`, el evento terminal `End` y los snapshots existentes. El protocolo interno del runtime añade `failure` opcional. La validación del runner admite únicamente el código de error de ejecución previsto y sigue rechazando errores rustc dentro de trazas.

En Lifetimes se eliminan búsqueda, selector de contexto, filtro de presencia y contador de bindings. Se muestran todos los grupos, conservando scroll, encabezados fijos, ventana de seis pasos y navegación. Los huecos en trazas de hilos siguen sin atribuir un fin de lifetime no observado.

Se aplicó la guía de accesibilidad de Modern Web Guidance: aviso de error anunciado, estado persistente legible, controles etiquetados y navegación existente por teclado. No se agregaron dependencias.

## Evidencia reproducible

Servicio supervisado en `http://127.0.0.1:18088`, reconstruido con `RUSTOR_WEB_PORT=18088 ./infra/containers/dev.sh up`. No se ejecutan los programas de usuario fuera del contenedor ni se modifica el servicio de 8088.

| Entrada / comando | Resultado |
| --- | --- |
| `pnpm check` | Tipos y 284 pruebas: 10 contratos, 219 lenguaje, 55 web; una omisión preexistente. Incluye conservación de la traza y navegación tras un fallo. |
| `pnpm lint`, `pnpm format:check`, `cargo fmt --all -- --check`, `git diff --check` | Pasan. |
| `cargo test --locked -p rustor-contracts -p rustor-job -p rustor-runner-protocol` | 25 pruebas pasan, incluida la aceptación acotada del diagnóstico de ejecución y rechazo de otros errores. |
| `python3 infra/containers/verify-interrupted.py` | Panic con String vivo y stdout previo, índice fuera de rango, división por cero, préstamo RefCell inválido y panic temprano devuelven trazas válidas. No aparece salida ni local posterior al fallo. La memoria terminal coincide con la última observación. Rango del panic verificado. Compilación inválida, límite duro y recuperación posterior verificados. |
| `RUSTOR_VERIFY_URL=http://127.0.0.1:18088 python3 infra/containers/verify-extended.py` | Pasan Scanner con/sin entrada, Rc/Weak, aliases/ciclos, scopes, slices, capacidades denegadas, cuotas y recuperación. Las denegaciones en ejecución pueden devolver un prefijo sin efectos externos. |
| `RUSTOR_VERIFY_URL=http://127.0.0.1:18088 python3 infra/containers/verify-documents.py` | Siete ejemplos, tipos concretos, dos workers, Arc/Mutex, thread::scope, Scanner y límite de hilos con recuperación pasan en la imagen final. |
| `verify-interrupted.js` mediante Playwright CLI | 25 comprobaciones de API real, aviso, diagnóstico primero, memoria, stdout, replay sin petición, timeline sin filtros/contador, recarga, borrador, exportación/importación, error de compilación y recuperación. Axe WCAG 2/2.1/2.2 A/AA sin infracciones ni excepciones del navegador. |
| `verify-documents.js` mediante Playwright CLI | 52 comprobaciones pasan tras simplificar Lifetimes: tipos/documentos, recursión, hilos y 60 variables/69 pasos, scroll y encabezados, pantalla de 390 px y Axe. |

Los recorridos usan Chromium y almacenamiento aislado, con respuestas HTTP reales. No se afirma verificación física en Brave ni lector de pantalla. La toolchain fijada informa un panic al alcanzar `rust_begin_unwind`; su payload completo no está disponible en ese camino. Si el runtime no puede iniciarse, o se supera una cuota antes de emitir una respuesta válida, no se promete una traza recuperable. Revisión humana académica cruzada pendiente.

![Última memoria observada y error de ejecución](evidencias/traza-interrumpida.png)

## Corrección del ejemplo con hilos y un índice constante

Iván encontró HTTP 500 con [su ejemplo exacto](../../examples/extended-language/thread-bounds.rs). El acceso `v[1]` a `[0]` activa `unconditional_panic`, un lint rustc con nivel deny por defecto. Los diagnósticos diferidos del compilador podían coexistir con un payload del observador; el job trataba esa combinación como traza aceptada y el protocolo la rechazaba correctamente, produciendo el error interno.

El callback ahora emite diagnósticos diferidos y comprueba errores antes y después de evaluar, siguiendo la frontera del driver Miri. Un aborto de rustc produce resultado de compilación. Además, el job da prioridad a errores normalizados de rustc antes de leer el payload MIR. No se desactiva ningún lint ni se modifica la fuente del usuario.

Verificación posterior a reconstruir el contenedor de 18088:

- `verify-interrupted.py`: el programa exacto devuelve HTTP 200, etapa `compile`, código `unconditional_panic`, rango de `v[1]` y nota «longitud 1, índice 1», sin traza. La variante con `let index = total as usize; v[index];` devuelve 24 pasos; añadiendo `#![allow(unconditional_panic)]` al original devuelve 23. Ambas fallan en `sumar`, hilo 1, conservan memoria y rango, y no producen el println inalcanzado de main. Siguen pasando los cinco fallos anteriores, compilación inválida, cuota y recuperación.
- `verify-thread-failure.js` en Chromium: 24 comprobaciones de API/UI real pasan. Diagnósticos se abre automáticamente en ambos tipos de error; la compilación rechazada no presenta pasos nuevos y las variantes aceptadas conservan replay, stack del hilo y consola vacía. Sin excepciones del navegador.
- `cargo test --locked -p rustor-job -p rustor-runner-protocol`: 9 pruebas pasan. `cargo fmt --all -- --check` y `git diff --check` pasan.
- `RUSTOR_VERIFY_URL=http://127.0.0.1:18088 python3 infra/containers/verify-extended.py`: regresión completa pasa, incluidas Scanner, Rc/Weak, capacidades y límites.

El panic del worker sigue interrumpiendo la interpretación en su primer fallo; esta corrección no añade unwinding ni ejecución posterior del `join`.
