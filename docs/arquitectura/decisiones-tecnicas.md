# Decisiones técnicas

Estado: diseño actualizado el 5 de diciembre de 2026. Se adopta Rust para el backend y Podman para el despliegue. Las integraciones siguen pendientes; las versiones efectivas se fijarán en los lockfiles y las imágenes al implementar. La sustitución del parser autoritativo por `syn` es una propuesta que debe validarse en D1, no una integración ya comprobada.

## Stack elegido

| Capa | Elección | Motivo |
| --- | --- | --- |
| Frontend | TypeScript estricto, React + Vite + SWC | Editor y reproducción interactiva en navegador |
| Backend | Rust + Axum + Tokio | API, admisión, cancelación y orquestación en Rust |
| Serialización y contratos | Serde + Schemars | Tipos Rust como fuente de JSON Schema; generación de tipos TypeScript |
| Validación web | Ajv sobre los esquemas generados | Comprobar respuestas sin mantener otro esquema manual |
| Monorepo | Cargo workspace + pnpm workspace para la web | Dependencias separadas por ecosistema y contratos generados |
| Estilos | CSS Modules + variables CSS | Estilos acotados sin otro sistema de componentes |
| Referencia visual | [Proyecto de Stitch](https://stitch.google.com/projects/7711864154880023892) y [DESIGN.md](../../DESIGN.md) | Sistema oscuro de Material 3 Expressive; tokens trasladados a variables CSS, sin adoptar MUI ni Tailwind |
| Editor | CodeMirror 6 + `@codemirror/lang-rust` | Edición, resaltado y decoraciones de posición |
| Espacio visual | `@xyflow/react` (React Flow) | Nodos, jerarquía, conexiones y navegación espacial |
| Estado del reproductor | Reducer de React y estructuras readonly | Presentación separada de snapshots semánticos |
| Parser del navegador | ANTLR 4.13.2, runtime `antlr4`, destino TypeScript | Lexer, parser y Visitor como aporte académico |
| Parser autoritativo | Propuesta: `syn` + `proc_macro2` con `span-locations` | Analizar fuente desde Rust y bajar solo el subconjunto a nuestro AST |
| Compilación | `rustc` estable fijado, edición 2021 | Comprobación real y diagnósticos JSON |
| Motor didáctico | Rust, dentro del proceso de análisis aislado | Interpretar el AST admitido y generar snapshots |
| Despliegue | Podman rootless en Linux, cgroups v2, systemd/Quadlet | API en contenedor y trabajos efímeros separados |
| Runner | Servicio privado Rust en el host | Crear y destruir trabajos con una receta fija de Podman |
| Pruebas | `cargo test`, Vitest y Playwright | Semántica y servicio Rust; parser/UI web; recorrido completo |
| CI | GitHub Actions cuando exista remoto | Contratos, tipos, tests, build y smoke de aislamiento |

Node.js queda como herramienta de desarrollo/build de la web y generación de tipos; no se requiere en los contenedores de API o análisis. Cargo puede descargar dependencias del proyecto al construir las imágenes; los programas enviados por usuarios no pueden incorporar dependencias.

La versión local observada de Rust fue `rustc 1.98.1`; es una candidata que debe verificarse y fijarse con `rust-toolchain.toml`, `Cargo.lock` e imagen por digest. No se presupone un tag de imagen. Java es dependencia de generación ANTLR durante desarrollo. Herramienta y runtime ANTLR deben coincidir exactamente; gramática, bases TypeScript y licencia se importarán desde un commit fijo.

## ADR-001: backend en Rust

Rust sustituye a Node/Fastify en la API y en el motor. Axum resuelve HTTP, Tokio la coordinación de E/S y Serde el intercambio JSON. El backend recibe fuente, controla todo el análisis y devuelve la traza; el navegador conserva el análisis inmediato y el replay.

Se abandona compartir implementación TypeScript entre ambos extremos. Se compartirán el contrato de datos, el subconjunto documentado y el corpus de aceptación. Los tipos Rust generan JSON Schema con Schemars; una herramienta de build como `json-schema-to-typescript` genera los tipos web. La compatibilidad de ese generador con el dialecto y las uniones del esquema es parte de G1. No mantener interfaces independientes a mano.

## ADR-002: React Flow para la representación

La composición y apariencia se basan en el [sistema de diseño extraído de Stitch](../../DESIGN.md), con las [adaptaciones y límites documentados](../diseno/referencia-stitch.md). Sus ejemplos no amplían el subconjunto ni cambian los contratos. «Canvas» designa el espacio visual del producto; su implementación sigue siendo React Flow.

Se necesita navegar por ámbitos, bindings, recursos y flechas. React Flow proporciona nodos DOM, conexiones SVG, agrupaciones, zoom y minimapa. El significado de ownership y memoria lo implementa el equipo. Se adopta layout determinista por regiones y orden de declaración, sin ELK/Dagre ni componentes Pro.

Canvas con Konva/Pixi es una alternativa si las mediciones justifican otra solución; para el tamaño acotado previsto supone más trabajo de texto, selección y accesibilidad.

## ADR-003: snapshots completos

El backend calcula una traza acotada; el navegador mantiene snapshots completos e inmutables. Avanzar, retroceder o saltar cambia el cursor y no genera peticiones ni instrucciones inversas. La descarga JSON pertenece al núcleo; IndexedDB, deltas y checkpoints quedan para ampliaciones justificadas por mediciones.

## ADR-004: compilación real y motor didáctico

`rustc` acepta/rechaza y produce diagnósticos auténticos. El motor Rust interpreta exclusivamente nuestro AST. La primera versión usa `--emit=metadata` y no ejecuta el binario del usuario. Compilar no entrega automáticamente valores, ownership y referencias por paso.

Una ejecución nativa para contrastar resultados se limita a fixtures confiables de validación. Trazar programas nativos arbitrarios sería otra capacidad, con alcance y aislamiento propios.

## ADR-005: Podman y trabajos separados

La API corre en un contenedor Podman sin socket del motor. Un runner privado en el host, bajo una cuenta dedicada sin root, recibe solicitudes acotadas por un socket Unix propio y lanza un contenedor nuevo por análisis. Ese contenedor ejecuta el worker Rust, `rustc` y el motor didáctico; al finalizar se destruye.

Los trabajos son contenedores separados del contenedor de la API, creados en el host. Podman dentro de Podman es posible, pero requiere configurar namespaces, almacenamiento y permisos adicionales. No se adopta para este plazo. Montar el socket de Podman en la API tampoco equivale a un sandbox: concede control amplio sobre la cuenta que ejecuta el servicio.

No se requieren Redis, base de datos, cuentas ni colas distribuidas. La admisión es acotada; el runner vuelve a aplicar el límite global. El destino es Linux con HTTPS y frontend/API bajo el mismo origen. Proveedor y coste siguen pendientes. Ver [operación](operacion-backend.md).

## ADR-006: parser autoritativo, propuesta por validar

ANTLR convierte fuente en árbol sintáctico; nuestro Visitor construye AST e identifica construcciones admitidas. Nunca sustituye al borrow checker ni produce por sí solo los pasos de ejecución. Sigue en el navegador y en los entregables del curso.

ANTLR no lista Rust como destino oficial. Para evitar añadir otro runtime al backend Rust, se propone `syn::parse_file` y un adaptador explícito de su AST al AST del proyecto. `syn` analiza sintaxis; no expande macros ni comprueba tipos, ownership o préstamos. Esas comprobaciones siguen en `rustc`, y las reglas educativas en el motor.

El coste es mantener dos adaptadores: Visitor ANTLR en TypeScript y normalización de `syn` en Rust. A compara AST, rangos y aceptación del subconjunto con fixtures comunes; B revisa el contrato y consume exclusivamente el AST normalizado. Las diferencias en sintaxis Rust ajena al subconjunto se documentan, sin prometer equivalencia de parsers completos. La API siempre decide sobre su propio análisis.

D1 debe demostrar generación ANTLR, parseo Rust y equivalencia de un fixture con Unicode/CRLF. Si falla, revisar esta decisión antes de ampliar funcionalidades. Conservar ANTLR también en backend exigiría un puente a un destino oficial, por ejemplo un helper Java; es posible, pero añade runtime, protocolo y trabajo de empaquetado. Un destino Rust comunitario exige verificar generador/runtime y gramática, y no se adopta como supuesto. No cambiar silenciosamente de parser.

## Cambios y fuentes

Los cambios que afectan a varios componentes actualizan esta página, [contratos](contratos.md), alcance y plan. El cambio Rust/Podman añade trabajo de interoperabilidad dentro de las mismas 24 horas humanas; D1 y D2 son controles reales para reducir alcance si hace falta.

Fuentes consultadas el 5 de diciembre: [Axum](https://docs.rs/axum/latest/axum/), [Schemars](https://docs.rs/schemars/latest/schemars/), [syn](https://docs.rs/syn/latest/syn/fn.parse_file.html), [spans de proc_macro2](https://docs.rs/proc-macro2/latest/proc_macro2/struct.Span.html), [destinos oficiales ANTLR](https://github.com/antlr/antlr4/blob/master/doc/targets.md), [Podman anidado](https://www.redhat.com/en/blog/podman-inside-container), [seguridad del socket Podman](https://docs.podman.io/en/latest/markdown/podman-system-service.1.html), [Quadlet](https://docs.podman.io/en/latest/markdown/podman-systemd.unit.5.html).
