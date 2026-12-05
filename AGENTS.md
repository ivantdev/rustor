# Guía para agentes de Rustor

Consultar el [README](README.md) y el [índice de documentación](docs/README.md) para conocer alcance, arquitectura, contratos y reparto del proyecto.

## Trabajo guiado por specs

Para implementar o modificar el comportamiento del producto, leer [docs/specs/README.md](docs/specs/README.md), localizar la fila correspondiente en el [tablero](docs/specs/tareas.md) y trabajar contra su spec y criterios AC. Mantener los contratos y requisitos comunes enlazados desde esa spec.

- Registrar tarea y agente/editor antes de empezar; respetar dependencias y reservar archivos compartidos para evitar ediciones simultáneas incompatibles.
- Limitar los cambios a las rutas y resultados del encargo. Resolver decisiones locales dentro del alcance; registrar primero en las fuentes afectadas cualquier cambio de contrato, presupuesto o funcionalidad.
- Usar solo los fixtures y dobles permitidos por la spec. No presentar un mock, una traza manual o una fase MOVE como integración real o núcleo terminado.
- Entregar evidencia por AC: entrada, comando/acción ejecutados, resultado y limitaciones. Las pruebas no ejecutadas se declaran como tales. Actualizar únicamente las filas que se hayan trabajado.
- No cerrar una tarea por haber generado código: completar los criterios y la revisión cruzada indicada. Si falta una dependencia, registrar el bloqueo y continuar solo el trabajo independiente permitido.

Usar la [plantilla de encargo](docs/specs/plantilla-encargo.md) para pasar contexto a otro agente. La preparación de estas specs no implica implementación ni aprobación académica ya obtenida.

## Trabajo de frontend

Leer [DESIGN.md](DESIGN.md) y la [referencia de Stitch](docs/diseno/referencia-stitch.md) antes de definir estilos o composición. El diseño se basa en el proyecto allí enlazado; aplicar sus tokens al stack acordado y al alcance de S06. Las referencias `@components/*.html` del documento exportado no son archivos locales disponibles. Los ejemplos visuales no autorizan ampliar el subconjunto de Rust.

Antes de implementar o modificar HTML, CSS, interfaces o lógica JavaScript del navegador, leer y aplicar la skill local [Modern Web Guidance](.agents/skills/modern-web-guidance/SKILL.md). Consultar las guías pertinentes al cambio, comprobar compatibilidad y contrastar el resultado con sus recomendaciones.

La [nota de incorporación](.agents/skills/modern-web-guidance/README.md) registra origen, licencia y versión fijada de la CLI. Adaptar las recomendaciones al stack acordado: React, TypeScript, CodeMirror y React Flow, conservando los contratos de trazas y la navegación local por snapshots.

La skill no se activa por tareas exclusivamente de backend Rust, infraestructura o edición documental. Node.js y su CLI son herramientas de desarrollo; el backend sigue siendo Rust. Los permisos efectivos y las instrucciones del usuario se respetan al utilizar herramientas externas.
