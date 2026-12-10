# Rustor

Nombre provisional. Visualizador web educativo de un subconjunto de Rust para explicar propiedad, préstamos, ámbitos y memoria mediante pasos navegables.

**Estado: frontend inicial de C implementado, actualizado el 10 de diciembre de 2026.** La web funciona con demos manuales y un cliente HTTP preparado. El repositorio incluye los paquetes de contratos, análisis ANTLR/syn y adaptador rustc de A; su conexión con la interfaz y la API/motor Rust siguen pendientes. Ver [manual de la web](apps/web/README.md) y [evidencia de C](docs/calidad/avance-c.md). Las estimaciones contemplan siete días y ocho horas humanas por integrante: 24 horas entre tres personas, con apoyo de agentes de IA.

## Decisiones acordadas

- Aplicación web con backend. El código del usuario se analiza también en el navegador.
- TypeScript en frontend; Rust en API, runner y motor didáctico.
- React + Vite + SWC, TypeScript estricto, CodeMirror y React Flow para la interfaz.
- ANTLR 4.13.2, destino TypeScript, con lexer, parser y Visitor.
- Axum + Tokio para API y orquestación; Serde + Schemars para contratos y tipos web generados.
- Parser autoritativo Rust: `syn` propuesto, pendiente de validar frente al Visitor ANTLR del navegador.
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

Asignar nombres a los roles A/B/C, obtener el visto bueno del profesor, confirmar fecha de entrega y elegir el destino de alojamiento. No se han contratado servicios ni publicado el proyecto.

## Trabajo con agentes

Antes de implementar, elegir una tarea del [tablero de specs](docs/specs/tareas.md) y seguir sus criterios de aceptación, dependencias y rutas. La [plantilla de encargo](docs/specs/plantilla-encargo.md) permite entregar trabajo acotado a otro agente.

El repositorio incluye [Modern Web Guidance](.agents/skills/modern-web-guidance/SKILL.md) para orientar el desarrollo frontend. Las [instrucciones para agentes](AGENTS.md) indican cuándo aplicarla; su [procedencia y uso](.agents/skills/modern-web-guidance/README.md) registran la revisión importada, licencia y CLI fijada.
