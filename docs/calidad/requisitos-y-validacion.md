# Requisitos EARS y validación

Los requisitos siguientes definen aceptación del núcleo. EARS organiza condiciones y respuestas; las pruebas verifican las reglas. Los criterios Dado/Cuando/Entonces por entrega están en las [specs](../specs/README.md), y sus responsables, dependencias y evidencias en el [tablero](../specs/tareas.md). Esta página sigue siendo la fuente común de R01–R22 y T01–T23. [Guía de EARS](https://alistairmavin.com/ears/).

## Requisitos

| ID | Requisito | Responsable |
| --- | --- | --- |
| R01 | Cuando el usuario edite código, el navegador deberá analizarlo en un Web Worker mediante el lexer/parser de ANTLR y devolver diagnósticos asociados a su revisión. | A+C |
| R02 | Cuando se solicite un análisis remoto, el backend deberá parsear por sí mismo la fuente exacta y comprobar la allowlist antes de compilar. | A+B |
| R03 | Si una construcción está fuera del subconjunto, el sistema deberá explicar la limitación con origen `subset` y sin atribuírsela a rustc. | A |
| R04 | Cuando rustc rechace el programa, el sistema deberá conservar código/mensaje del diagnóstico y no entregar una traza válida. | A+B |
| R05 | Cuando el programa sea válido y soportado, el backend deberá devolver snapshots completos, ordenados e independientes. | B |
| R06 | Cuando ocurra un move de String, el modelo deberá conservar la identidad del recurso, actualizar propietario y marcar el origen como movido. | B |
| R07 | Cuando ocurra Copy de i32/bool, el modelo deberá mantener ambos bindings utilizables; cuando ocurra clone de String, deberá crear un recurso independiente. | B |
| R08 | Cuando se creen referencias directas, la representación deberá identificar el binding destino y distinguir préstamo compartido de mutable. | B+C |
| R09 | Cuando termine el último uso de un préstamo del subconjunto, el modelo deberá distinguir `borrow_end` de destrucción y liberación. | A+B |
| R10 | Cuando se abandone un scope o se reemplace un String inicializado, el modelo deberá reflejar su limpieza sin liberar de nuevo recursos movidos. | B |
| R11 | Cuando el usuario avance, retroceda o elija un paso disponible, la web deberá mostrar el snapshot correspondiente sin HTTP ni nueva ejecución. | C |
| R12 | Mientras el usuario navegue o mueva la cámara, la traza semántica deberá permanecer inmutable. | B+C |
| R13 | Si el borrador cambia, la web deberá identificar la traza anterior y mantener sus posiciones vinculadas a la fuente analizada. | C |
| R14 | Si llega una respuesta de revisión superada, la web deberá evitar que sustituya el análisis más reciente. | C |
| R15 | Cuando se seleccione una variable o recurso, la UI deberá ofrecer detalles textuales y ubicación relevante sin depender solo del color. | C |
| R16 | Si un análisis supera límites, se cancela o falla, el servicio deberá terminar el contenedor de análisis y sus procesos, limpiar recursos y comunicar el estado apropiado. | A+B |
| R17 | Cuando se descargue una traza, el archivo deberá incluir fuente, hash, versiones y todos los snapshots reproducibles. | B+C |
| R18 | El sistema deberá identificar la traza como modelo didáctico y las ubicaciones de memoria como simbólicas. | B+C |
| R19 | Cuando se reciba un programa con crates externos, archivos de proyecto, atributos o macros no admitidas, el backend deberá rechazarlo antes de compilar y no descargar dependencias. | A+B |
| R20 | Mientras se procese una fuente, el trabajo deberá ejecutarse separado de la API bajo el perfil Podman y los presupuestos de operación. | A+B+C |
| R21 | Si faltan controles efectivos de aislamiento o la imagen fijada, el runner deberá rechazar trabajos sin desactivar restricciones. | B+C |
| R22 | Para los fixtures del subconjunto, el Visitor ANTLR web y el adaptador Rust deberán producir AST, posiciones y decisiones de soporte equivalentes según el corpus común. | A |

## Corpus de aceptación

Los snippets concretos y sus salidas se crearán durante implementación bajo `examples/`. Esta matriz es el contrato de comportamiento esperado, no un reporte de tests ya ejecutados.

| Caso | Entrada/concepto | Resultado esperado | Requisitos |
| --- | --- | --- | --- |
| T01 | Copia de i32, modificación de una copia | Ambos bindings vivos y valores independientes | R05,R07 |
| T02 | Move de String | Mismo heap ID, propietario nuevo y origen moved | R05,R06 |
| T03 | Uso del String después de move | Rechazo de rustc E0382, sin traza | R04 |
| T04 | Clone de String y modificación del clon | Dos recursos y contenido independiente | R07 |
| T05 | Dos referencias compartidas directas | Válido; flechas al mismo binding | R08 |
| T06 | Dos préstamos mutables usados mientras se solapan | Rechazo E0499 | R04,R08 |
| T07 | Compartido y mutable con usos solapados | Rechazo E0502 | R04,R08 |
| T08 | Último uso compartido antes de mutación | Válido; fin de préstamo antes de mutación; recurso permanece | R09 |
| T09 | Intento de referencia externa mediante declaración diferida `let r;` | Diagnóstico support: esa forma necesaria para el ejemplo está fuera del núcleo | R02,R03 |
| T10 | Bloques anidados y recurso movido al salir | Orden correcto; un solo free por recurso | R10 |
| T11 | Asignación sobre String mutable inicializado | Liberación del anterior y propiedad del nuevo | R10 |
| T12 | Caracteres Unicode en literal y error después; CRLF | Resaltado sobre texto correcto tras conversión de offsets | R01,R04 |
| T13 | Rust válido con `for`, `use` o macro desconocida | Diagnóstico support; ninguna ejecución parcial | R02,R03 |
| T14 | Sintaxis incompleta y varias instrucciones en una línea | Error sintáctico o pasos con rangos, sin asumir línea=paso | R01,R05 |
| T15 | Navegar 0 → final → 0 con backend desconectado | Igualdad de snapshots y cero peticiones nuevas | R11,R12 |
| T16 | Cambiar borrador y recibir respuestas fuera de orden | Fuente analizada consistente; respuesta antigua ignorada | R13,R14 |
| T17 | Timeout, saturación, desconexión y cancelación | Respuesta/limpieza según operación; sin trabajos huérfanos | R16 |
| T18 | Arrastrar cámara, seleccionar y descargar | Datos invariantes; detalle textual; JSON completo | R12,R15,R17,R18 |
| T19 | `extern crate`, `use`, atributos, includes, macro propia y campos que intenten aportar Cargo/flags | Rechazo explícito antes de rustc; cero instalación/descarga por solicitud | R02,R03,R19 |
| T20 | Helpers confiables de test agotan CPU, RAM, PIDs, temporal y salida | Controles efectivos; 422/504 según causa y eliminación del trabajo | R16,R20 |
| T21 | Socket Podman inaccesible en API/job; imagen ausente o controlador no delegado | El runner aplica receta fija; indisponibilidad 503 sin relajar perfil | R20,R21 |
| T22 | Corpus común ANTLR/Rust con Unicode/CRLF y construcciones no admitidas | AST/rangos/soporte equivalentes dentro del subconjunto; diferencias externas documentadas | R01,R02,R22 |
| T23 | Caída de API o runner durante análisis | Deadline externo y recolección de huérfanos; sin trabajos persistentes | R16,R20 |

Los códigos E0382, E0499 y E0502 se comprobarán con fixtures concretos y versión fijada. El ejemplo E0597 investigado exige construcciones excluidas por la allowlist inicial; no se promete devolver ese error para ese programa en esta versión. No se compara todo el texto de error como una cadena invariable entre versiones de rustc.

## Estrategia de pruebas

1. **Lenguaje:** Visitor ANTLR web frente al adaptador Rust propuesto con syn; corpus común y golden AST/rangos para el subconjunto. No se exige igualdad de mensajes entre parsers distintos. Se comprueba el contenido de las macros permitidas con parsers dedicados, sin expansión arbitraria.
2. **Compilador:** fixtures válidos/erróneos confiables con toolchain fijada; verificar códigos y normalización.
3. **Motor:** snapshots y eventos esperados revisados por humanos; invariantes de ownership, IDs, limpieza e inmutabilidad.
4. **Contratos:** Serde y validación de campos/límites en Rust; JSON Schema generado con Schemars y validado con Ajv en web. Comprobar uniones, campos desconocidos y compatibilidad con los tipos TypeScript generados; el fixture documental también pasa.
5. **Integración:** análisis real en Podman, timeout/cancelación por contenedor y runner no disponible. Usar helpers de test confiables para demostrar recursos y red; no exponerlos en rutas públicas ni en la imagen de producción.
6. **Navegador:** Playwright verifica editor, selección, posiciones, replay y ausencia de red al navegar.

Los tests del motor no pueden usar como único oráculo otra función que reproduce su implementación. Las expectativas se derivan de reglas documentadas y ejemplos contrastados con rustc. Para comprobar stdout, se pueden ejecutar fixtures confiables en runner de test; stdout coincidente no prueba por sí solo la corrección de la memoria dibujada.

El fixture documental debe ser determinista ignorando IDs de petición y tiempos de servicio. Un test de regresión guarda snapshots esperados; otro comprueba invariantes sin depender del dibujo ni de coordenadas exactas.

## Criterio de terminado

- Núcleo declarado cubierto; toda limitación visible y coherente con la allowlist.
- Criterios AC de las specs cubiertos por evidencia reproducible; no basta cumplir solo una fase MOVE. La trazabilidad de R/T a AC se mantiene en cada spec y el estado en el tablero.
- T01–T23 pasan o el cambio de alcance queda explícitamente registrado y revisado.
- Build, tipos, pruebas pertinentes y smoke pasan con versiones fijadas.
- Instalación y análisis de un ejemplo funcionan desde un entorno limpio.
- Avanzar/retroceder no depende del servidor después de recibir la traza.
- No hay fuente de usuario en logs ni trabajos huérfanos al cancelar.
- Entradas/salidas y evidencia de validación forman parte de la entrega.
- Cada persona puede explicar su componente y el contrato que consume.

## Estado de evidencia hoy

En la investigación previa se comprobaron siete fragmentos con `rustc 1.98.1`: Copy, move inválido, clone, último uso, conflicto compartido/mutable, dos mutables y referencia inválida. Los siete dieron lo esperado. Al preparar esta documentación también se compiló la fuente exacta del fixture de move: fue aceptada y se conservó su advertencia real de variable no usada. Se comprobaron hash, rangos y algunas invariantes de esa traza ilustrativa. La revisión documental del 5 de diciembre añade Rust y Podman; todavía no se ha probado Axum, el adaptador syn, la generación de contratos Rust→web ni el aislamiento efectivo. Esto no valida el parser, el motor, la API ni la UI: aún no existen. Los estados semánticos del fixture fueron escritos como ejemplo de contrato, no producidos por un motor implementado.
