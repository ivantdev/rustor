# Documentación de Rustor

La documentación se organiza por tema. Para empezar, leer el contexto, las decisiones técnicas y las [specs de implementación](specs/README.md).

| Carpeta | Contenido |
| --- | --- |
| `proyecto/` | Objetivo, alcance y entrega académica |
| `arquitectura/` | Tecnologías, componentes, contratos y operación del backend |
| `calidad/` | Requisitos EARS, aceptación y validación |
| `diseno/` | Referencia visual, procedencia y adaptación de Stitch |
| `investigacion/` | Referentes, alternativas y fuentes consultadas |

## Proyecto

- [Contexto y alcance](proyecto/contexto-y-alcance.md): restricciones, objetivos y subconjunto de Rust.
- [Propuesta y entrega](proyecto/propuesta-y-entrega.md): propuesta al profesor y entregables del curso.

## Arquitectura

- [Decisiones técnicas](arquitectura/decisiones-tecnicas.md): tecnologías elegidas y sus motivos.
- [Visión general](arquitectura/vision-general.md): responsabilidades, flujo del código y navegación de pasos.
- [Contratos](arquitectura/contratos.md): AST, API, traza, identidades y posiciones.
- [Operación del backend](arquitectura/operacion-backend.md): aislamiento, límites y publicación.
- [Despliegue con Podman y Quadlet](../DEPLOY.md): instalación del servicio rootless, acceso y mantenimiento.
- [Traza ilustrativa de move](arquitectura/ejemplos/traza-move.json): ejemplo del contrato, escrito manualmente para trabajar en paralelo.

## Specs y planificación

La gestión de implementación vive en `docs/specs/`:

- [Índice de specs](specs/README.md): entregas, límites, criterios de aceptación y reglas de trabajo para agentes.
- [Tablero de tareas](specs/tareas.md): responsables, dependencias, estados y evidencias.
- [Plan y reparto](specs/plan-y-reparto.md): calendario de siete días y ocho horas por integrante.
- [Plantilla de encargo](specs/plantilla-encargo.md): contexto y resultados exigidos a cada agente.

## Calidad

- [Requisitos y validación](calidad/requisitos-y-validacion.md): requisitos EARS y criterios para comprobar el resultado.
- [Revisión de UI/UX y reglas del frontend](calidad/revision-ui-ux.md): imports, Oxc, hooks y comparación con el nuevo Stitch.
- [Ámbitos y navegación espacial](calidad/ambitos-y-navegacion.md): traza de 64 MiB, slices filtrados, ámbitos de bucles, selección de tablas y salto a líneas ejecutadas.
- [Consistencia y densidad de filas](calidad/consistencia-filas.md): resumen común de String y detalles unidos a su fila.
- [Continuidad del workspace](calidad/continuidad-workspace.md): canvas anterior visible, guardado local, limpieza reversible y ajustes de ayuda/menú.
- [Controles del canvas y espacios visibles](calidad/controles-canvas-y-espacios.md): rueda/Mayús/Control, fondo transparente e indicadores de espacios en CodeMirror.
- [Heap y exploración de valores](calidad/heap-y-exploracion.md): tarjetas compactas, captura completa y navegación local de elementos, enlaces y fondos.
- [Corrección de fidelidad y editor](calidad/fidelidad-stitch-editor.md): curvas/anclajes, ojos, editor hasta media pantalla y carriles de lifetimes.
- [Avance y evidencia de C](calidad/avance-c.md): frontend implementado, comprobaciones, adaptación de Stitch y dependencias pendientes.

## Diseño

- [Sistema visual](../DESIGN.md): Markdown extraído directamente del sistema de diseño de Stitch.
- [Referencia de Stitch](diseno/referencia-stitch.md): proyecto original, pantallas, límites de la extracción y adaptación al núcleo.

## Investigación

- [Referentes y fuentes](investigacion/referentes-y-fuentes.md): proyectos relacionados, recursos y evidencia disponible.

## Cómo añadir documentación

Guardar cada documento en la carpeta de su tema, con un nombre descriptivo en minúsculas y palabras separadas por guiones. Los archivos no necesitan una numeración global: el orden de lectura se indica en este índice.

Mantener los ejemplos junto al documento que los define; por eso la traza está en `arquitectura/ejemplos/`. Crear una subcarpeta cuando aparezca un conjunto de documentos con una responsabilidad propia y actualizar este índice y los enlaces afectados al mover archivos.

Volver al [README del proyecto](../README.md).
