# Referencia visual de Rustor

El diseño de la interfaz se basará en el proyecto [Rustor Visual Memory Inspector de Stitch](https://stitch.google.com/projects/7415755141352635231). El archivo [DESIGN.md](../../DESIGN.md) es una copia íntegra del Markdown del sistema de diseño almacenado en ese proyecto; no es una reconstrucción a partir de capturas.

## Procedencia de la extracción

- Fecha de consulta: 5 de diciembre de 2026.
- Proyecto: `projects/7415755141352635231`.
- Sistema: **Rustor — Sistema de Diseño**, recurso `assets/canvas_node_node_4185992108845688825`.
- Campo exportado mediante el MCP de Stitch: `list_design_systems` → `designSystems[0].designSystem.theme.designMd`.
- Última actualización del proyecto informada al consultar: `2026-12-05T19:12:40.687717Z`. Este dato corresponde al proyecto, no a una versión independiente del sistema visual.

Se consultaron los metadatos de estas cuatro pantallas de escritorio, todas de `1440 × 1024`:

| Pantalla | ID en Stitch |
| --- | --- |
| Rustor — Memoria (`Vec<i32>`) | `node_14352969733504090524` |
| Rustor — Lifetimes y Préstamos | `node_1347731888790701253` |
| Rustor — Exploración Semántica | `node_3906681332995331169` |
| Rustor — Análisis en curso | `node_14615538382143607536` |

El HTML descargado de la pantalla Memoria confirma la paleta, los radios, el espaciado y las familias tipográficas declaradas. No se ha incorporado ese HTML como código del producto. El MCP no entregó archivos de captura individuales para estas pantallas; la miniatura general del proyecto no sustituye una revisión visual de cada pantalla. El documento declara una referencia de `1440 × 900`, distinta del tamaño informado para las pantallas; ambas medidas son referencias de composición, no dimensiones obligatorias del navegador.

## Aplicación al proyecto

La base visual es oscura, de grafito, con azul frío para acciones/selección, turquesa y lavanda como acentos semánticos. Se conservan las tres familias tipográficas, la escala de espaciado de 4 px, los controles exteriores de Material 3 Expressive y la geometría contenida de los objetos técnicos. Los valores exactos se mantienen en [DESIGN.md](../../DESIGN.md).

La implementación continúa con React, CSS Modules y variables CSS; CodeMirror para código y React Flow para el espacio navegable. Material 3 Expressive orienta la apariencia y no implica incorporar MUI. La palabra «canvas» en el diseño describe la escena espacial; no cambia la decisión de usar DOM/SVG de React Flow. El HTML de referencia utiliza Tailwind; eso tampoco cambia el stack acordado.

El diseño no amplía el [subconjunto de Rust](../proyecto/contexto-y-alcance.md) ni los [contratos](../arquitectura/contratos.md). `Vec<T>`, `push`, `pop` y una vista general de lifetimes aparecen en la referencia, pero no quedan comprometidos por esta extracción. En el núcleo se adaptan los ejemplos a `String`, move y los préstamos admitidos; las ubicaciones son simbólicas y los lifetimes son un modelo didáctico. Las conexiones, estados y detalles solo representan información realmente disponible en los snapshots.

La organización de editor, escena central, inspector y reproducción es la guía para la web. Conservar los controles y estados exigidos por [S06](../specs/006-web-y-reproduccion/spec.md), incluidos diagnósticos, revisión de fuente, exportación y acceso por teclado. Los paneles plegables o redimensionables y las transiciones del diseño son detalles de presentación subordinados a esos criterios y al presupuesto de C1/C2; no bloquean el primer hito MOVE. No mostrar acciones de funcionalidades pendientes como si estuvieran disponibles.

Al reducir la ventana o ampliar el texto, mantener acceso a editor, pasos y detalles; la referencia de escritorio no justifica recortar contenido. Texto, foco y trazos diferenciados deben acompañar al color. Respetar reducción de movimiento y comprobar contraste en los componentes implementados; los tokens no demuestran accesibilidad por sí solos.

## Archivos de componentes y futuras actualizaciones

La sección `Components` del Markdown original menciona `@components/*.html`. Son referencias del sistema de Stitch: esos archivos no están incluidos en este repositorio ni se han exportado en esta tarea. No tratarlos como dependencias locales existentes ni ejecutar instrucciones de componentes ausentes. Su extracción sería un trabajo distinto de la implementación React.

Para actualizar la referencia, volver a consultar el mismo proyecto y sistema, comparar el `designMd` con [DESIGN.md](../../DESIGN.md), registrar aquí la fecha y revisar las diferencias frente a S06 y al alcance. Mantener las adaptaciones del producto en esta página para conservar distinguible el documento exportado.
