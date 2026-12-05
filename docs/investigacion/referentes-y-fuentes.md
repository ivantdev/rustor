# Referentes, recursos y estado de investigación

Consulta inicial: 4 de diciembre de 2026; actualización Rust/Podman: 5 de diciembre de 2026. Se priorizaron repositorios de autores, documentación oficial y el enunciado del curso. Las recomendaciones de arquitectura son decisiones del equipo; no son afirmaciones de que las integraciones ya hayan sido probadas.

## Referentes educativos

| Recurso | Qué estudiar | Precaución para este proyecto |
| --- | --- | --- |
| [Python Tutor](https://pythontutor.com/) | Correspondencia código/estado y navegación temporal | La experiencia de Rust requiere representar además ownership |
| [Aquascope](https://github.com/cognitive-engineering-lab/aquascope) | Diferencia entre ejecución y razonamiento del borrow checker | Toolchain específica, Miri y software de investigación |
| [RustViz](https://github.com/rustviz/rustviz) | Diagramas temporales de propiedad y préstamos | La versión actual integra compilador; existen limitaciones y reconstrucción en curso |
| [RustOwl](https://github.com/cordx56/rustowl) | Intervalos y conflictos sobre código | Es referente visual; no se ha integrado |
| [BORIS](https://github.com/ChristianSchott/boris) | Separación de análisis, estructuras y render | Declara ausencia de borrow checker completo; usar como referencia |
| [Rust Book Experiment](https://rust-book.cs.brown.edu/ch04-03-fixing-ownership-errors.html) | Casos didácticos que conectan errores con permisos y duración de datos | Adaptar ejemplos con atribución y comprobarlos en el subconjunto |

La contribución propuesta es un pipeline propio con ANTLR, modelo acotado, explicaciones en español y reproducción de snapshots. No se reclama ser el primer visualizador de ownership.

## Gramática y herramientas

- [Gramática ANTLR Rust](https://github.com/antlr/grammars-v4/blob/master/rust/README.md): README con actualización declarada para Rust 1.60.0; comprobar nuestro corpus y registrar commit al importar.
- [RustParser.g4](https://github.com/antlr/grammars-v4/blob/master/rust/RustParser.g4) y [RustLexer.g4](https://github.com/antlr/grammars-v4/blob/master/rust/RustLexer.g4): punto de partida, preservando licencia.
- [Bases TypeScript del lexer](https://github.com/antlr/grammars-v4/blob/master/rust/TypeScript/RustLexerBase.ts) y [parser](https://github.com/antlr/grammars-v4/blob/master/rust/TypeScript/RustParserBase.ts): dependencias necesarias de la gramática.
- [Descriptor de destinos](https://github.com/antlr/grammars-v4/blob/master/rust/desc.xml): incluye TypeScript; algunos destinos usan ejemplos de prueba distintos. No sustituye tests propios.
- [ANTLR 4.13.2](https://www.antlr.org/download) y [destino TypeScript](https://github.com/antlr/antlr4/blob/dev/doc/typescript-target.md): generación durante desarrollo, runtime empaquetado para navegador.
- [Axum](https://docs.rs/axum/latest/axum/) y Tokio: API Rust y coordinación asíncrona.
- [Serde](https://serde.rs/) y [Schemars](https://docs.rs/schemars/latest/schemars/): serialización y JSON Schema desde tipos Rust; generación de tipos web por validar.
- [syn::parse_file](https://docs.rs/syn/latest/syn/fn.parse_file.html) y [spans proc_macro2](https://docs.rs/proc-macro2/latest/proc_macro2/struct.Span.html): propuesta de parser autoritativo y posiciones para backend Rust.
- [Destinos oficiales ANTLR](https://github.com/antlr/antlr4/blob/master/doc/targets.md): incluye TypeScript, sin destino Rust oficial; conservar ANTLR backend requeriría puente o destino comunitario verificado.
- [React Flow: nodos y grupos](https://reactflow.dev/learn/layouting/sub-flows), [controles](https://reactflow.dev/api-reference/components/controls), [minimapa](https://reactflow.dev/api-reference/components/minimap) y [accesibilidad](https://reactflow.dev/learn/advanced-use/accessibility): infraestructura visual elegida.
- [CodeMirror Rust](https://github.com/codemirror/lang-rust): su mirror de GitHub está archivado por migración al repositorio enlazado en su README; no confundir migración con abandono del paquete.
- [Vite](https://vite.dev/guide/) y [Node releases](https://nodejs.org/en/about/previous-releases): herramientas de desarrollo/build de la web; Node ya no es runtime del backend.

## Semántica que se debe consultar

- [Ownership](https://doc.rust-lang.org/book/ch04-01-what-is-ownership.html): Copy, move y relación conceptual de String con memoria.
- [Referencias y préstamos](https://doc.rust-lang.org/book/ch04-02-references-and-borrowing.html): validez y últimos usos en ejemplos sencillos.
- [Lifetimes](https://doc.rust-lang.org/book/ch10-03-lifetime-syntax.html): relaciones de validez; las anotaciones no prolongan por sí mismas la vida del dato.
- [Destructores](https://doc.rust-lang.org/reference/destructors.html): destrucción por asignación y salida de scopes.
- [JSON de rustc](https://doc.rust-lang.org/rustc/json.html): normalizar diagnósticos y posiciones.
- [Argumentos de rustc](https://doc.rust-lang.org/rustc/command-line-arguments.html): edición, emisión de metadata y archivos de salida.
- [Miri](https://github.com/rust-lang/miri): herramienta de ejecución/análisis, no integración adoptada para esta entrega.
- [Loom](https://github.com/tokio-rs/loom): muestra que explorar concurrencia requiere considerar distintas intercalaciones; hilos quedan en trabajo futuro.

## Podman y aislamiento

- [podman run](https://docs.podman.io/en/latest/markdown/podman-run.1.html): red, permisos, filesystem, recursos y timeout del trabajo.
- [Seguridad del servicio Podman](https://docs.podman.io/en/latest/markdown/podman-system-service.1.html): el socket permite control amplio como su usuario; no montarlo en la API pública.
- [Podman anidado](https://www.redhat.com/en/blog/podman-inside-container): es posible, con configuración y permisos adicionales; se prefieren trabajos separados creados por el runner del host.
- [Quadlet](https://docs.podman.io/en/latest/markdown/podman-systemd.unit.5.html): ciclo de vida del contenedor API con systemd.
- [spawn_blocking de Tokio](https://docs.rs/tokio/latest/tokio/task/fn.spawn_blocking.html): cancelar la tarea iniciada no garantiza detener el cálculo; el análisis se limita mediante un proceso/contenedor terminable.

La selección de estas herramientas no demuestra que el despliegue esté aislado. El perfil y sus pruebas están en [operación](../arquitectura/operacion-backend.md).

## Alternativa sin backend investigada

[Rust Playground](https://github.com/rust-lang/rust-playground#architecture) utiliza frontend, backend y contenedores. [Rubrc](https://github.com/oligamiq/rubrc) ofrece una toolchain en navegador, con estado de desarrollo y requisitos COOP/COEP. El [playground de rustd](https://github.com/DioxusLabs/rustd/blob/main/docs/playground.md) documenta restricciones de biblioteca y ausencia de chequeo de préstamos/moves en esa experiencia. Ninguno se integró. Se adoptó backend para reducir incertidumbre y dedicar tiempo a la representación pedagógica.

## Reutilización y atribución

Registrar origen, commit y licencia de todo código incorporado. Mantener avisos de gramática y bases. React Flow tiene licencia MIT en su repositorio; no asumir que cada ejemplo Pro esté incluido. Los otros visualizadores son referentes, sin código copiado hasta comprobar permiso y necesidad. La presentación debe citar trabajos relacionados aunque no se reutilice código.

## Evidencia y pendientes

| Comprobado | Pendiente de comprobar al implementar |
| --- | --- |
| Enunciado completo de tres páginas | Visto bueno del profesor |
| Existencia de gramática/bases TypeScript y runtime de ANTLR | Generación en web y paridad con el adaptador Rust propuesto |
| APIs documentadas de Axum/syn/Schemars y controles Podman | Integración Rust→web y límites efectivos de cgroups v2/rootless |
| Capacidades documentadas de React Flow | Fixture visible con agrupación y flechas correctas |
| Disponibilidad local de Node 26.2.0 y rustc 1.98.1 | Lockfile y runner fijado reproducible en otro equipo |
| Siete ejemplos mínimos aceptados/rechazados como se esperaba | Corpus completo, snapshots y comportamiento del producto |
| Repo vacío antes de documentar | Backend, motor, web y despliegue |

Se conservará el registro efectivo de pruebas en la implementación. Ningún resultado documental debe describirse como un benchmark ni como una prueba del sistema aún no construido.
