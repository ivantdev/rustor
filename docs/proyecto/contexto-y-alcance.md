# Contexto y alcance

## Problema y objetivo

Un principiante puede ver el código Rust y sus errores, pero necesita construir un modelo mental de quién posee cada valor, qué referencia apunta a qué variable y cuándo se destruye un recurso. El proyecto conectará esas relaciones con el código mediante una representación de memoria y una secuencia de estados.

La experiencia se inspira en Python Tutor. El usuario escribe o modifica un programa, solicita su análisis y recorre estados con anterior, siguiente, inicio, fin y un selector de paso. Puede desplazar y ampliar el espacio visual para examinar ámbitos, variables y recursos.

## Restricciones confirmadas

| Restricción | Aplicación |
| --- | --- |
| Siete días; tres integrantes con ocho horas semanales cada uno | Presupuesto de 24 horas humanas; incluye revisión, integración y sustentación |
| Todos usan agentes de IA | Los entregables necesitan revisión humana y evidencia reproducible |
| Web con backend Rust | Axum/Tokio coordinan el análisis y generan trazas; el navegador mantiene la reproducción |
| Despliegue con Podman | API en contenedor; runner privado del host crea trabajos efímeros rootless con límites |
| Lexer y parser en navegador | ANTLR TypeScript dentro de un Web Worker |
| Pasos hacia adelante y atrás | Snapshots completos, inmutables y vinculados al código analizado |
| Procesamiento de lenguajes como aporte académico | Gramática, Visitor, representación intermedia y motor explicables por el equipo |
| Lineamientos del curso | Propuesta aprobada, `.g4`, código, ejemplos de entrada/salida, `README.txt` y presentación |

Las horas son presupuesto, no promesa de duración. La disponibilidad de agentes no sustituye el tiempo de revisión semántica. La fecha de entrega no está indicada en el PDF revisado; el calendario usa D1 a D7.

## Núcleo comprometido para planificar

Este apartado describe el núcleo 0.1. El 11 de diciembre de 2026 Iván autorizó ampliarlo con structs definidos por el usuario, impl y las construcciones necesarias para su árbol binario. La nueva [S08](../specs/008-lenguaje-ampliado/spec.md) separa el soporte del lenguaje de las capacidades de seguridad y registra los criterios de integración. La ampliación todavía no está implementada; [ADR-007](../arquitectura/decisiones-tecnicas.md#adr-007-ampliación-sobre-mir-y-reutilización-de-un-intérprete) elige reutilizar interpretación sobre MIR en el backend, con viabilidad del componente pendiente de probar. No se habilita internet ni instalación de paquetes por ese cambio de alcance.

| Área | Construcciones admitidas |
| --- | --- |
| Programa | Un archivo UTF-8, edición Rust 2021, una función `fn main()` sin parámetros ni retorno |
| Ámbitos | Cuerpo de `main` y bloques `{ ... }` usados como instrucciones, sin valor de retorno |
| Bindings | `let`, `let mut`, inicialización obligatoria, identificadores ASCII; nombres únicos en el núcleo |
| Tipos | `i32`, `bool`, `String`; referencias directas a variables de estos tipos |
| Valores | Literales enteros dentro de `i32`, booleanos y literales de cadena para operaciones admitidas |
| Expresiones | Paréntesis, lectura de binding, `+`, `-`, `*` en `i32`; resultados fuera de rango producen diagnóstico del modelo |
| Asignación | A binding mutable; escritura de `i32` mediante referencia mutable directa |
| Strings | `String::from("literal")`, `.clone()` y `.push_str("literal")` |
| Propiedad | Copy en `i32` y `bool`; move y clone de `String` |
| Préstamos | `let r = &x`, `let r = &mut x`, lecturas e intervenciones directas admitidas; sin cadenas de referencias |
| Salida | `println!("literal")` y `println!("{}", x)` con un argumento admitido; sin macros definidas por el usuario |
| Limpieza | Destrucción al salir de ámbito y al reemplazar un `String` inicializado |

Los programas del usuario no pueden instalar dependencias ni aportar un proyecto Cargo. Se acepta un solo archivo; las dependencias del propio servicio se resuelven al construir las imágenes. Los tiempos y presupuestos obligatorios están en [operación](../arquitectura/operacion-backend.md).

El listado es una allowlist: el backend rechaza explícitamente cualquier nodo o combinación no implementada. Reconocer sintaxis con la gramática no equivale a soportar su semántica. El ejemplo sintáctico que compile en `rustc` también puede estar fuera de este subconjunto.

Las operaciones de cadenas se modelan por su contenido y la identidad del recurso; no se promete capacidad exacta, reallocations físicas ni disposición binaria. `String::from` admite el literal como entrada de la operación incorporada; esto no incorpora variables `&str` de propósito general al subconjunto. `.clone()` recibe un binding de tipo `String`; no se generaliza la resolución de métodos o traits.

`.len()` queda como ampliación: devuelve `usize`, que no pertenece al conjunto inicial de tipos. Si se incorpora, requiere representar ese tipo y probar que cuenta bytes UTF-8 en `String`, sin convertir el resultado silenciosamente a `i32`.

Las referencias se declaran directamente desde una variable; inicialmente no se copian, reasignan, retornan ni almacenan en otra referencia. Se excluyen préstamos implícitos complejos, reborrowing y two-phase borrows. El cálculo didáctico de último uso se limita a este código lineal y se contrasta con el compilador. No es una implementación general de NLL.

## Lectura correcta de las imágenes

- El compilador comprueba validez del programa; sus diagnósticos conservan su origen.
- El motor propio produce una simulación semántica del subconjunto, no una captura del proceso nativo.
- Un move cambia el propietario del recurso; no duplica su contenido.
- Una referencia a `String` apunta al binding que contiene su descriptor, no directamente al buffer como si fuera `&str`.
- El fin de un préstamo no implica liberar el recurso prestado.
- Los identificadores `heap:1` son simbólicos y no direcciones físicas.
- Un programa rechazado por el compilador no recibe una traza de ejecución válida.
- El estado `moved` es una anotación semántica; no afirma que los bytes físicos hayan sido borrados.

## Ampliaciones, por orden

1. Funciones sencillas con parámetros por valor o referencia y marcos de llamadas.
2. `Box<i32>` y su recurso de heap.
3. Shadowing con identidades distintas.
4. Decisiones y ciclos acotados, después de revisar análisis de préstamos y límites de pasos.
5. `Vec`, slices y lifetimes explícitos.
6. Hilos, `join`, canales y mutex como módulo separado.

`Rc`, `Arc`, `RefCell`, traits de usuario, genéricos de usuario, macros generales, crates externos, `unsafe`, FFI, atómicos y `async` quedan fuera de la entrega inicial. Introducir una ampliación exige ajustar contrato, requisitos y pruebas; no basta con que el parser la reconozca.

## Criterio para ampliar

El núcleo debe pasar los casos semánticos, la reproducción debe funcionar sin red una vez recibida la traza y la instalación debe poder repetirse en otro equipo. El día 5 cierra funcionalidades. Las ampliaciones son candidatas, no parte de la promesa de entrega.

## S08 implementada: tipos de usuario y entrada preparada

El alcance inicial anterior se conserva para el núcleo y su corpus 0.1. La ampliación autorizada usa contrato 0.2 e interpretación MIR en el backend: structs/impl de usuario, métodos, recursión, Option/Box, patrones y ciclos del caso del árbol, además de stdin preparado. Su representación es dinámica y no un análisis general NLL. La [spec S08](../specs/008-lenguaje-ampliado/spec.md) y la [evidencia](../specs/008-lenguaje-ampliado/evidencia-integracion.md) delimitan soporte, denegaciones y pruebas; no se promete Rust completo.
