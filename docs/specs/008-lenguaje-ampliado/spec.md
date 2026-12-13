# S08 — Lenguaje ampliado y capacidades

Encargo de Iván del 11 de diciembre de 2026. Editor: Codex. Revisión semántica A+B y de interfaz C, todavía pendientes. Estado y evidencia: [tablero](../tareas.md).

## Resultado

Admitir estructuras, implementaciones y programas con varias funciones sin confundir soporte del lenguaje con permisos del programa. El caso de aceptación es el [árbol binario del usuario](../../../examples/extended-language/binary-tree.rs). No basta con aceptar su sintaxis, compilarlo o mostrar su salida: debe poder explicarse su ejecución con la visualización de Rustor.

Esta ampliación está implementada y sometida a las pruebas del [informe de integración](evidencia-integracion.md); conserva revisión humana pendiente. No modifica retrospectivamente el contrato 0.1 ni los negativos del corpus inicial. El usuario pide tipos propios de forma general y prioriza coste, rendimiento y seguridad. Se elige ampliar mediante MIR en el backend y reutilizar Miri con un observador adaptado de Aquascope, según [ADR-007](../../arquitectura/decisiones-tecnicas.md#adr-007-ampliación-sobre-mir-y-reutilización-de-un-intérprete). No se habilita acceso a internet. Se conserva la salida capturada ya admitida por el núcleo y se bloquean shell y procesos del usuario; no se incorpora una consola interactiva.

Fuentes actuales: [alcance](../../proyecto/contexto-y-alcance.md), [contratos](../../arquitectura/contratos.md), [operación](../../arquitectura/operacion-backend.md), S02, S05 y S06. Los límites vigentes continúan siendo los de operación; cualquier cambio necesita actualizar primero esa fuente.

El usuario confirmó que código y stdin preparado se enviarán juntos y encargó su implementación a Luna. El [plan de implementación](plan-implementacion.md) concreta fases, contrato 0.2, entrada de 16 KiB y S08-AC07–10. Esos cambios deben propagarse a las fuentes de contrato/operación antes de editar su implementación; no se amplían los demás presupuestos.

Actualización del 12 de diciembre: captura completa de colecciones dentro de los [presupuestos existentes](../../arquitectura/operacion-backend.md#exploración-de-colecciones-12-de-diciembre-de-2026), para recorrer todos sus elementos en el explorador del heap. Se conserva lectura de trazas antiguas abreviadas.

## Comportamiento necesario para el árbol

- `struct` definido libremente por el usuario con campos, construcción y acceso a campos; `impl`, funciones asociadas, métodos y `Self`. No existe una implementación especial para `Node`: tipos y operaciones se representan de forma general.
- Funciones con parámetros y retorno, receptores `&self`/`&mut self`, llamadas recursivas y marcos de llamadas distinguibles.
- `Option<Box<Node>>`, `Some`/`None`, recursos `Box` y destrucción recursiva. Estos tipos incorporados no requieren paquetes del usuario.
- Comparaciones, `if` como expresión, `return`, `match`, patrones del caso, `if let`, arrays y `for` sobre arrays.
- Préstamos de campos, reborrowing y asignación a través de referencias. La validez Rust la decide rustc; el modelo debe representar la semántica que muestra.
- `#[derive(Debug)]` incorporado al compilador; no permite macros procedurales externas. `print!`, `println!` y formatos del ejemplo producen texto capturado.

No se interpreta «todo eso» como una afirmación de que ya se implementó Rust completo. Traits y genéricos definidos por usuarios, macros arbitrarias, concurrencia y async necesitan sus propios casos y una representación semántica antes de anunciar su soporte. Una construcción no modelada debe producir un diagnóstico de soporte preciso, separado de una denegación de capacidad.

## Capacidades e invariantes

1. Un archivo de entrada; sin proyectos Cargo del usuario, instalación de paquetes, build scripts ni macros procedurales aportadas por usuarios. Importar un nombre de `std` no instala un paquete ni concede permisos por sí mismo.
2. Sin red por defecto, shell, procesos del sistema, FFI, secretos, archivos del host o entorno del servicio. No se exponen ejecutables, rutas, flags del compilador, montajes ni sockets elegidos por el cliente.
3. Se conservan aislamiento, límites de fuente, tiempo, memoria, salida, snapshots, admisión y cancelación. Recursión y ciclos necesitan además límites internos verificables para no agotar la pila del motor antes de devolver un error controlado.
4. La salida admitida es texto capturado; no se convierte en HTML, terminal interactiva ni comandos del host.
5. El backend nunca ejecuta un binario nativo del usuario como parte de esta ampliación. El compilador continúa aislado incluso si la ejecución futura se mueve al navegador.
6. Ni una lista de palabras prohibidas ni la ausencia de `unsafe` sustituyen el aislamiento. Las capacidades se controlan en las interfaces del runtime y en el entorno efectivo; los rechazos de sintaxis del motor se documentan aparte.

No se prometen seguridad absoluta ni límites efectivos que no hayan sido probados. La evidencia ejecutada y sus límites se registran por criterio en el informe de integración.

## Decisión de ejecución

El job conserva el motor AST para programas del núcleo sin entrada y usa `rustor-mir` para el alcance ampliado/entrada preparada con contrato 0.2. El compilador fijado comprueba el programa antes de interpretar MIR dentro de Podman; el navegador recibe snapshots completos. Se adoptaron Miri `e88582ada7b20800d4257f13634d4e54b9757a9f` y el observador Aquascope `f2d0a06034b86765a91f10b7c8e40ec31ecb87a6`, con fuentes/licencias en `tools/mir-runtime/`. Campos y referencias son observados dinámicamente: no se exporta un análisis estático general de regiones NLL ni permisos de préstamos deducidos de la mera presencia de punteros. Alternativas consideradas:

- **Ampliar el motor actual.** Menor cambio inmediato para un subconjunto acotado; mantenerlo para Rust amplio implica resolver y mantener más semántica. El objetivo de tipos/métodos generales lleva a priorizar reutilización sobre MIR.
- **Reutilizar interpretación sobre MIR.** El compilador resuelve tipos y llamadas; el intérprete aporta evaluación. Hay que adaptar observación, salida, límites y contratos. No escribir un nuevo parser de MIR textual como sustituto de una API estable. No anunciar mejora de rendimiento sin mediciones.
- **Compilar a Wasm y ejecutar en navegador.** Añadir target y runtime, puente de salida, aislamiento y límites del navegador, y un mecanismo de instrumentación que genere la misma información semántica. Compilar/ejecutar Wasm no genera automáticamente una traza de propiedad. El backend sigue tratando la compilación como trabajo no confiable.

Un Worker por sí solo no aísla permisos del origen de la aplicación: puede usar fetch y almacenamiento. Un diseño Wasm debe definir un origen separado, CSP del Worker, imports mínimos y ausencia de credenciales/autoridad de la aplicación. `wasm32-unknown-unknown` no proporciona automáticamente stdout o sockets de `std`; hacen falta puentes explícitos. Cualquier red futura requiere un encargo y una política propios; CORS no es una política de bloqueo de red.

Referencias consultadas: [seguridad de WebAssembly](https://webassembly.org/docs/security/), [target Rust wasm32-unknown-unknown](https://doc.rust-lang.org/rustc/platform-support/wasm32-unknown-unknown.html), [capacidades y CSP de Workers](https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Using_web_workers). Son referencias de diseño, no pruebas ejecutadas en Rustor.

## Rutas y secuencia

- **L1: alcance y fixture.** Esta spec, índices, alcance y `examples/extended-language/`. Se permite compilar este fixture confiable solo como metadata; no ejecutar programas de usuario fuera del aislamiento. No añadirlo al corpus 0.1 como si ya estuviera soportado.
- **L2: representación y lenguaje.** Primero comprobar viabilidad del intérprete reutilizado sobre MIR. Después definir contratos versionados y migración, `crates/contracts/`, `crates/language/`, `packages/language-web/` y consumidores. El compilador resuelve tipos/métodos; los rechazos de soporte del antiguo Visitor no pueden impedir el alcance nuevo ni aparecer como errores vigentes del editor. La UI muestra sus diagnósticos sintácticos y deja compatibilidad/ejecución a la API. ANTLR mantiene su aportación sintáctica académica y rangos. No editar archivos generados a mano. Las restricciones históricas de S02-AC05 son del núcleo 0.1; los nuevos casos necesitan expectativas propias.
- **L3: ejecución y traza.** Motor reutilizado, adaptador/compilador/job con versiones compatibles; integrar campos, recursos, frames, retornos, punteros observados, movimientos y límites. Los hechos NLL completos quedan fuera de la representación MIR actual. No introducir una ruta especial que reconozca el texto del árbol ni presentar los borrow tags dinámicos de Miri como los hechos estáticos de NLL.
- **L4: visualización e integración.** Web, diagramas y reproducción de trazas nuevas, negativos de seguridad y recorrido real por el stack. Aplicar Modern Web Guidance al modificar el cliente.

## Criterios de aceptación

| ID | Entrada / acción | Resultado exigido |
| --- | --- | --- |
| S08-AC01 | Revisar el encargo y compilar el fixture confiable como metadata | Alcance, capacidades y decisiones pendientes explícitos; Rust acepta el ejemplo. No se afirma integración ni salida observada sin ejecutarla. |
| S08-AC02 | Analizar el árbol y variaciones con tipos/nombres/valores distintos | rustc resuelve tipos, campos y llamadas de usuario de forma general; el adaptador preserva rangos sobre fuente exacta. ANTLR conserva análisis sintáctico sin aplicar el bloqueo antiguo por items distintos de main. La toolchain y el intérprete son compatibles; la prueba de viabilidad registra límites y coste medidos. |
| S08-AC03 | Ejecutar el árbol mediante la ruta autorizada | Salida exacta según [expected-stdout.json](../../../examples/extended-language/expected-stdout.json); campos y referencias resueltos, llamadas/retornos recursivos correctos. Pruebas semánticas con casos pequeños revisados además del árbol. |
| S08-AC04 | Inspeccionar y recorrer la traza real | Stack por invocación, nodos Box/Option y punteros/campos distinguibles, con propiedad de Box reconocida por el compilador; sin afirmar regiones NLL ni permisos dinámicos no exportados; liberación coherente al salir. Replay local y exportación conservan fuente, revisión y snapshots reales. |
| S08-AC05 | Intentar procesos, red, archivos/entorno del host, dependencias, macros externas y recursos no acotados | Denegación o límite controlado, sin efectos externos ni datos sensibles. Ciclo infinito, recursión excesiva y salida ilimitada permiten cancelar y recuperar capacidad. Registrar pruebas efectivas del entorno, sin confundirlas con mocks. |
| S08-AC06 | Recorrer el núcleo anterior y el nuevo árbol en la UI desplegada | Sin regresiones del núcleo, diagnósticos visibles, fuente única, sin mostrar una traza antigua como resultado nuevo. Revisión cruzada y límites del soporte publicados. |
| S08-AC07–10 | Código y stdin preparado, EOF, cambios de entrada y replay | Criterios adicionales y evidencia exigida en el plan enlazado: transporte exacto/límites, ejecución de lectura, correlación/restauración y limpieza independiente de la navegación. |

Dependencias de cierre: L2 requiere viabilidad del componente y representación revisada; L3 requiere L2; L4 requiere L3 e infraestructura disponible. L1 puede avanzar independientemente. Ninguna fila se cierra únicamente por añadir esta spec.

Actualización de presupuestos (12 de diciembre, petición de Iván): corregir primero el registro previo de asignaciones cíclicas, sentinelas vacíos y rutas de `str`/slices. El árbol `Rc<RefCell<Node>>` alcanza después el límite real `trace size` de 7 MiB al observar correctamente sus asignaciones. Ampliar la traza pública de 8 a 16 MiB, reserva MIR de 7 a 15 MiB y respuesta worker de 9 a 17 MiB, con consumidores y metadatos generados sincronizados. Se mantienen 2 s de modelo, 500 snapshots, 10 000 nodos, profundidad 64 y cuotas del contenedor. Evitar serializar nuevamente el snapshot anterior al contabilizar reemplazos del mismo paso. Comprobar programas del usuario, ciclos/aliases y recuperación tras límites; no ocultar valores ni fabricar un resultado parcial.

La validación previa de forma JSON del navegador admite hasta 2 000 000 de nodos y profundidad 128 por documento; conserva los controles por valor y destino de puntero. El árbol real contiene 771 579 nodos JSON en su envelope, de modo que el guard anterior de 500 000 rechazaba una traza aceptada por el backend. Este guard independiente se amplía junto con el presupuesto de bytes, sin saltarse validación de esquema, hashes o semántica.

Actualización pedida por Iván (12 de diciembre): traza pública 64 MiB, captura MIR 63 MiB, respuesta 65 MiB; guard previo JSON web 8 millones de nodos. Permanecen los demás presupuestos. Capturar las asignaciones alcanzadas mediante slices aunque la primera vista del iterador esté vacía y conservar offsets/rangos. Añadir metadatos opcionales de ámbitos léxicos por frame (`scopes`, con id, padre, etiqueta y rango), y `scopeId` opcional en locales; las trazas antiguas permanecen válidas. Los ámbitos se basan en rangos HIR/MIR y se agrupan bajo su invocación, sin confundir ámbitos con frames ni afirmar regiones NLL. Validadores y esquemas deben concordar.

Actualización solicitada por Iván (12 de diciembre): locales MIR con `rustType` opcional y frames con `threadId` opcional, conservando trazas antiguas. Se admiten hilos interpretados por Miri (máximo 16 creados por análisis, incluido main), sin hilos nativos del programa. El observador usa el planificador Miri para bloqueo/join; cada snapshot representa el stack del hilo activo y cada invocación tiene identidad global independiente. Ausencia en un snapshot de otro hilo no equivale a destrucción ni fin de lifetime. No se exportan permisos NLL ni se exploran todas las planificaciones. Se mantienen las cuotas de tiempo, instrucciones, snapshots, memoria y contenedor.

Nueva indicación de Iván (12 de diciembre): si rustc acepta el código y la interpretación se interrumpe con un error, conservar los pasos válidos ya observados y devolverlos como traza con diagnóstico `model` de error. El evento `end` debe indicar interrupción y el último estado de memoria disponible, sin fabricar liberaciones ni efectos posteriores. Código/fuente/entrada y validadores permanecen correlacionados. Los límites de recursos, muertes externas y fallos previos a preparar el intérprete mantienen su respuesta de error; no se eluden cuotas para entregar una traza. Esta indicación permite una traza explícitamente incompleta por fallo de ejecución; sustituye la prohibición anterior de resultados parciales únicamente para ese caso.

Regresión adicional del ejemplo de Iván con hilos: `examples/extended-language/thread-bounds.rs` contiene `let v = [0]; v[1];`, rechazado por el lint rustc `unconditional_panic`. Los errores tardíos o diferidos de rustc tienen prioridad sobre el payload del intérprete y se devuelven como diagnóstico de compilación, sin HTTP 500 ni traza aceptada. Verificar también variantes con índice dinámico y `#[allow(unconditional_panic)]`: si rustc las acepta y el hilo falla al ejecutar, conservar pasos, memoria, identidad del hilo y rango del fallo. No desactivar lints por defecto ni modificar la fuente del usuario.
