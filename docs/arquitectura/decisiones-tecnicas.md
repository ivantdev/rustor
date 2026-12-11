# Decisiones técnicas

El proyecto usa Rust para el backend y Podman para el despliegue. Los lockfiles fijan las dependencias de los roles A y B. El corpus compara el parser autoritativo con el Visitor ANTLR. Los digests de las imágenes se registran en C4.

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
| Parser autoritativo | `syn` + `proc_macro2` con `span-locations` | Analizar fuente desde Rust y bajar solo el subconjunto a nuestro AST |
| Compilación | `rustc` estable fijado, edición 2021 | Comprobación real y diagnósticos JSON |
| Motor didáctico | Rust, dentro del proceso de análisis aislado | Interpretar el AST admitido y generar snapshots |
| Despliegue | Podman rootless en Linux, cgroups v2, systemd/Quadlet | API en contenedor y trabajos efímeros separados |
| Runner | Servicio privado Rust en el host | Crear y destruir trabajos con una receta fija de Podman |
| Pruebas | `cargo test`, Vitest y Playwright | Semántica y servicio Rust; parser/UI web; recorrido completo |
| CI | GitHub Actions cuando exista remoto | Contratos, tipos, tests, build y smoke de aislamiento |

Node.js queda como herramienta de desarrollo/build de la web y generación de tipos; no se requiere en los contenedores de API o análisis. Cargo puede descargar dependencias del proyecto al construir las imágenes; los programas enviados por usuarios no pueden incorporar dependencias.

`rust-toolchain.toml` fija Rust 1.98.1, la versión probada por el rol B. El workspace web usa Node.js 22.22.0 y pnpm 11.25.0. C4 fija la imagen por digest. Java es dependencia de generación ANTLR durante desarrollo. Herramienta y runtime ANTLR deben coincidir exactamente. Gramática, bases TypeScript y licencia se importarán desde un commit fijo.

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

## ADR-006 Parser autoritativo

ANTLR convierte fuente en árbol sintáctico; nuestro Visitor construye AST e identifica construcciones admitidas. Nunca sustituye al borrow checker ni produce por sí solo los pasos de ejecución. Sigue en el navegador y en los entregables del curso.

El backend usa `syn` con un adaptador explícito al AST del proyecto. El parser reconoce la sintaxis y la allowlist aplica el alcance acordado. `rustc` valida tipos, propiedad y préstamos. El motor consume el AST tras esa validación.

El coste es mantener dos adaptadores: Visitor ANTLR en TypeScript y normalización de `syn` en Rust. A compara AST, rangos y aceptación del subconjunto con fixtures comunes; B revisa el contrato y consume exclusivamente el AST normalizado. Las diferencias en sintaxis Rust ajena al subconjunto se documentan, sin prometer equivalencia de parsers completos. La API siempre decide sobre su propio análisis.

La integración local comprobó la regeneración ANTLR y la paridad sobre el corpus, incluidos tildes, emoji y CRLF. La suite conserva el caso conocido del espacio U+00A0 fuera del subconjunto como omisión documentada. Ver las [pruebas de paridad](../../packages/language-web/test/parity.test.ts) y la [evidencia de integración](../specs/tareas.md#integración-local-de-a-y-b).

## ADR-007: ampliación sobre MIR y reutilización de un intérprete

Dirección elegida para S08 el 11 de diciembre de 2026 a partir del encargo de Iván: admitir tipos y métodos definidos por el usuario con el menor coste sostenible, conservando rendimiento acotado y aislamiento. **Adoptada e implementada en S08.** El stack combina el núcleo de ADR-004/006 con el nuevo intérprete MIR; [evidencia y limitaciones](../specs/008-lenguaje-ampliado/evidencia-integracion.md).

No se implementa una semántica por cada nombre de struct. Un intérprete representa definiciones de tipos, campos, variantes y operaciones de forma general. Sin embargo, ampliar el AST propio hasta cubrir Rust amplio obliga a mantener resolución de tipos/métodos, patrones, genéricos, biblioteca estándar y semántica de ejecución. El objetivo ampliado hace preferible investigar reutilización antes de ampliar ese motor.

Se elige mantener compilación e interpretación en el backend aislado y apoyar el nuevo motor en MIR y un intérprete existente, priorizando Miri y el trabajo de visualización de Aquascope. Se conservan API/runner, límites operativos y reproducción local por snapshots; no se migra ahora a Wasm ni se escribe otro intérprete MIR desde cero. La prueba de viabilidad y la integración real interpretan el árbol. Se fijan Miri `e88582ada7b20800d4257f13634d4e54b9757a9f` y Aquascope `f2d0a06034b86765a91f10b7c8e40ec31ecb87a6`, con las fuentes y licencias distribuidas en `tools/mir-runtime/`.

MIR forma parte de rustc y resuelve tipos, llamadas, movimientos y places; no es un ejecutor ni un protocolo JSON de trazas. El MIR textual está destinado a personas y puede cambiar. La integración con las interfaces del compilador o rustc_public requiere componentes y toolchain fijados; no se plantea parsear `--emit=mir` como una API estable. El compilador usado para validar debe corresponder al intérprete; no se validará con una versión para ejecutar MIR de otra. API y runner pueden conservar su toolchain estable.

### Componente adoptado y límites

Se revisó Aquascope en el commit [`f2d0a06034b86765a91f10b7c8e40ec31ecb87a6`](https://github.com/cognitive-engineering-lab/aquascope/tree/f2d0a06034b86765a91f10b7c8e40ec31ecb87a6), con licencia MIT y toolchain `nightly-2026-05-01`. Su modelo `MValue::Adt` representa nombre, variante y campos de forma genérica; `MTrace` incluye stack, heap y pasos. Esto justifica evaluar reutilización, no demuestra compatibilidad completa ni menor latencia.

La revisión encontró que su configuración silencia stdout/stderr, desactiva validación y borrow tracker, y acumula pasos en un vector sin el límite de Rustor. No se copiará esa configuración suponiendo que preserva nuestras garantías o los eventos de préstamos. Hay que resolver captura de salida, límites durante la evaluación y correspondencia de snapshots/identidades. Los hechos estáticos del borrow checker y los mecanismos dinámicos de aliasing de Miri no se presentan como equivalentes.

El adaptador usa buffers virtuales para stdin/stdout/stderr, EOF inmediato, captura final de stdout sin salto de línea y límites durante evaluación. Se mantienen borrowck real y `-Funsafe-code`; no se usa el reemplazo de borrowck upstream. Se corrigieron layouts de campos/variantes, IDs de locales por StorageLive y llamadas, movimientos parciales y enteros de 128 bits. El informe S08 registra casos reales, coste observado, límites y limpieza. No se afirma una ventaja de rendimiento sobre otras alternativas sin una comparación.

El aislamiento propio de Miri **no es un sandbox de seguridad**, según su documentación. Se mantiene el job rootless, sin red ni montajes del host, sin privilegios y con límites; no se expone Cargo del usuario ni un servicio upstream directamente. Dependencias, sysroot e imágenes se preparan en build, nunca se descargan por análisis. La sustitución exige preservar las comprobaciones de perfil y la distinción entre compilación, límites y errores de infraestructura.

Fuentes: [MIR](https://rustc-dev-guide.rust-lang.org/mir/index.html), [integración de rustc_public](https://rust-lang.github.io/rustc_public/initial.html), [Miri y su aislamiento](https://github.com/rust-lang/miri/blob/master/README.md), [valores de Aquascope](https://github.com/cognitive-engineering-lab/aquascope/blob/f2d0a06034b86765a91f10b7c8e40ec31ecb87a6/crates/aquascope/src/interpreter/mvalue.rs), [evaluación de Aquascope](https://github.com/cognitive-engineering-lab/aquascope/blob/f2d0a06034b86765a91f10b7c8e40ec31ecb87a6/crates/aquascope/src/interpreter/step.rs).

## Cambios y fuentes

Los cambios que afectan a varios componentes actualizan esta página, [contratos](contratos.md), alcance y plan. El cambio Rust/Podman añade trabajo de interoperabilidad dentro de las mismas 24 horas humanas; D1 y D2 son controles reales para reducir alcance si hace falta.

Fuentes consultadas el 5 de diciembre: [Axum](https://docs.rs/axum/latest/axum/), [Schemars](https://docs.rs/schemars/latest/schemars/), [syn](https://docs.rs/syn/latest/syn/fn.parse_file.html), [spans de proc_macro2](https://docs.rs/proc-macro2/latest/proc_macro2/struct.Span.html), [destinos oficiales ANTLR](https://github.com/antlr/antlr4/blob/master/doc/targets.md), [Podman anidado](https://www.redhat.com/en/blog/podman-inside-container), [seguridad del socket Podman](https://docs.podman.io/en/latest/markdown/podman-system-service.1.html), [Quadlet](https://docs.podman.io/en/latest/markdown/podman-systemd.unit.5.html).
