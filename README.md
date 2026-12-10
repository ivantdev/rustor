# Rustor

Nombre provisional. Visualizador web educativo de un subconjunto de Rust para explicar propiedad, préstamos, ámbitos y memoria mediante pasos navegables.

**Estado del desarrollo.** Rustor integra el parser ANTLR/syn de A, el backend y el motor didáctico de B y la interfaz web de C. El [tablero](docs/specs/tareas.md) registra el alcance probado y las comprobaciones pendientes del aislamiento en Podman. El plan contempla siete días y ocho horas humanas por integrante. Consultar el [manual de la web](apps/web/README.md) para arrancar el editor y conectarlo a la API.

## Verificación local

Usar Linux para las pruebas de sockets, Rust **1.98.1** mediante `rustup`, Node.js **22.22.0** y pnpm **11.25.0**. Los archivos `rust-toolchain.toml`, `.node-version`, `Cargo.lock` y `pnpm-lock.yaml` documentan las versiones.

```sh
pnpm install --frozen-lockfile
cargo build --workspace --locked
cargo test --workspace --locked
pnpm contracts:check
pnpm check:web
pnpm build
pnpm test:web
```

Después de editar los tipos Rust, ejecutar `pnpm contracts:generate` para regenerar los esquemas, tipos y validadores de `@rustor/contracts-web`. `pnpm test:web` comprueba los contratos y el corpus de paridad ANTLR/syn. Con Java 21 se puede verificar la generación de ANTLR con estos comandos.

```sh
pnpm --filter @rustor/language-web fetch:antlr
pnpm --filter @rustor/language-web check:generated
```

Los requisitos para arrancar la API y preparar la imagen con el worker están en [operación del backend](docs/arquitectura/operacion-backend.md#ejecución-local-y-ensamblaje).

## Decisiones acordadas

- Aplicación web con backend. El código del usuario se analiza también en el navegador.
- TypeScript en frontend; Rust en API, runner y motor didáctico.
- React + Vite + SWC, TypeScript estricto, CodeMirror y React Flow para la interfaz.
- ANTLR 4.13.2, destino TypeScript, con lexer, parser y Visitor.
- Axum + Tokio para API y orquestación; Serde + Schemars para contratos y tipos web generados.
- Parser autoritativo Rust con `syn` y AST contrastado con el Visitor ANTLR mediante el corpus común.
- API en contenedor Podman; runner privado en el host y un contenedor efímero acotado por análisis.
- `rustc` estable en un runner aislado para validar compilación y obtener diagnósticos reales.
- Motor didáctico propio en backend para generar la traza del subconjunto admitido.
- Snapshots completos e inmutables en memoria del navegador para avanzar, retroceder y saltar sin volver a ejecutar ni consultar al servidor.
- Cargo workspace + pnpm para la web; `cargo test`, Vitest y Playwright para validación.
- Sin crates externos en los programas del usuario; compilación limitada a 10 s y trabajo completo a 15 s, con límites de recursos y limpieza. Ver [operación](docs/arquitectura/operacion-backend.md).

React Flow ofrece un espacio navegable de nodos y conexiones; internamente usa elementos DOM y SVG. No se requiere implementar dibujo, selección y navegación directamente sobre un elemento HTML Canvas.

El diseño se basará en [este proyecto de Stitch](https://stitch.google.com/projects/7711864154880023892). Su sistema visual está extraído en [DESIGN.md](DESIGN.md); la [referencia de diseño](docs/diseno/referencia-stitch.md) registra procedencia y adaptaciones al alcance.

## Ejecutar la web

Con Node >=22.12 y pnpm 10.24.0, ejecutar desde esta carpeta:

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Abrir `http://127.0.0.1:5173`. Las demos están identificadas como trazas manuales. «Analizar» requiere el backend Rust; las pruebas HTTP usan dobles explícitos. Comprobaciones: `pnpm check`, `pnpm test`, `pnpm build`.

## Por dónde empezar

El [índice de documentación](docs/README.md) agrupa los documentos por tema y explica dónde añadir material nuevo.

| Documento | Resuelve |
| --- | --- |
| [Contexto y alcance](docs/proyecto/contexto-y-alcance.md) | Objetivo, restricciones y subconjunto de Rust |
| [Decisiones técnicas](docs/arquitectura/decisiones-tecnicas.md) | Tecnologías elegidas y motivos |
| [Sistema visual](DESIGN.md) | Paleta, tipografía, formas, espaciado y componentes de referencia |
| [Arquitectura](docs/arquitectura/vision-general.md) | Responsabilidades, recorrido del código y memoria de pasos |
| [Contratos](docs/arquitectura/contratos.md) | AST, API, traza, identidades y posiciones |
| [Specs y tareas](docs/specs/README.md) | Entregas con criterios verificables, límites y tablero para agentes |
| [Plan y reparto](docs/specs/plan-y-reparto.md) | Trabajo por persona, dependencias y siete días |
| [Requisitos y validación](docs/calidad/requisitos-y-validacion.md) | EARS, aceptación y casos de prueba |
| [Investigación y fuentes](docs/investigacion/referentes-y-fuentes.md) | Referentes, recursos y evidencia disponible |
| [Propuesta y entrega](docs/proyecto/propuesta-y-entrega.md) | Propuesta al profesor y lista de entrega |
| [Operación del backend](docs/arquitectura/operacion-backend.md) | Aislamiento, límites y publicación |

[La traza de ejemplo](docs/arquitectura/ejemplos/traza-move.json) es un contrato ilustrativo escrito para trabajar en paralelo; no fue producida por un motor implementado.

## Primer hito

Generar el parser, validar un programa con `rustc` y mostrar una traza mínima de move con navegación anterior/siguiente. La integración debe existir al terminar el día 2. El plan contiene decisiones de reducción si ese hito falla.

## Pendientes administrativos

Registrar los nombres de A/B/C y la referencia formal al visto bueno que confirmó el equipo. Quedan por confirmar la fecha de entrega y el destino de alojamiento.

## Trabajo con agentes

Antes de implementar, elegir una tarea del [tablero de specs](docs/specs/tareas.md) y seguir sus criterios de aceptación, dependencias y rutas. La [plantilla de encargo](docs/specs/plantilla-encargo.md) permite entregar trabajo acotado a otro agente.

El repositorio incluye [Modern Web Guidance](.agents/skills/modern-web-guidance/SKILL.md) para orientar el desarrollo frontend. Las [instrucciones para agentes](AGENTS.md) indican cuándo aplicarla; su [procedencia y uso](.agents/skills/modern-web-guidance/README.md) registran la revisión importada, licencia y CLI fijada.
