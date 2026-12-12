# Referencia visual de Rustor

## Actualización del 11 de diciembre de 2026

Referencia vigente por petición de Iván: [Stitch 6887810562928886048](https://stitch.google.com/projects/6887810562928886048). Proyecto y HTML de ambos nodos obtenidos mediante MCP (`get_project`, `get_screen`, `download_file`): Memoria/árbol de scopes `node_3595663755327345674` y Lifetimes/timeline horizontal `node_10545400300822445817`, 1440 × 1024. El MCP no ofrece captura individual. Los HTML mantienen las familias y paleta de DESIGN.md.

La nueva referencia sustituye las tres columnas anteriores por editor redimensionable y canvas amplio; playback en el editor; tablas Ámbitos/Stack/Heap móviles y plegables por separado; detalles de campos desplegables; enlaces dirigidos entre filas que cambian de lado y se agrupan en cabeceras al plegar; panel inferior redimensionable con Consola/Diagnósticos/Input; timeline horizontal con ventana y cabezal. Se conservan importación/exportación y opciones de movimiento dentro de un menú secundario. Los ojos de las cabeceras siguen el puntero y sustituyen el agarre al plegar, como ajuste explícito de Iván. No representan datos de la traza. Corrección del 12 de diciembre: curvas cúbicas de 1,8 px sin texto visible, puertos por fila y cabecera, contornos continuos, editor hasta el 50 % y carriles continuos de seis pasos en Lifetimes.

Adaptaciones: no se inventan direcciones, capacidad, permisos ni hilos. Los lifetimes del núcleo se basan en bindings y préstamos registrados; MIR solo permite mostrar presencia y punteros observados. Se conservan foco visible y acceso por teclado; Vista textual se retiró por petición explícita de Iván. El estado visual no modifica las trazas. Las secciones siguientes conservan la procedencia de las referencias anteriores, que ya no rigen la composición.


El diseño anterior es [Rustor en Stitch](https://stitch.google.com/projects/7711864154880023892), indicado por Iván el 6 de diciembre de 2026. Sustituye como referencia de composición al [proyecto inicial](https://stitch.google.com/projects/7415755141352635231). El archivo [DESIGN.md](../../DESIGN.md) es una copia íntegra del Markdown del sistema de diseño almacenado en ese proyecto; no es una reconstrucción a partir de capturas.

## Procedencia de la extracción original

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

## Continuidad y legibilidad — 12 de diciembre

Por indicación de Iván, el canvas y la consola permanecen al modificar el código; un aviso «Resultado anterior» los separa del borrador y no se muestran rangos antiguos en el editor. Se conserva la distribución al recargar, junto con el borrador, stdin y la última traza validada. El botón de limpiar permite Deshacer. Se amplían textos de estado y reproducción a 12–13 px y separaciones de 12–16 px, manteniendo familias y paleta; se elimina «Replay local» y se evitan avisos repetidos. El menú secundario usa Popover con cierre exterior/Escape y fallback ligero; la ayuda usa dos esquemas HTML/CSS sin recursos generados. [Evidencia de continuidad](../calidad/continuidad-workspace.md).

## Referencia del 6 de diciembre y aplicación histórica

El 6 de diciembre de 2026 se consultó por MCP `projects/7711864154880023892`: pantallas, sistema de diseño y HTML de Memoria (`node_14352969733504090524`) y Vista textual (`node_5326939923186837498`). Los nombres de algunos metadatos conservan `Vec`, pero el HTML vigente de Memoria representa `String`. El campo `designMd` es idéntico al archivo local: `DESIGN.md` se conserva íntegro. No hubo capturas individuales disponibles en el MCP; se renderizó el HTML descargado en Chromium a 1440 × 1024 para contrastar la composición. La [revisión de UI/UX](../calidad/revision-ui-ux.md) registra esa comparación y las capturas de implementación.

La referencia establece una cabecera y reproducción de 48 px, columnas de 296 px/editor y 340 px/inspector, escena central continua, Stack y Heap diferenciados, descriptor `ptr/len/cap`, bytes UTF-8, flechas con punta, invalidación de nombres movidos y pestañas Propiedades/Relaciones/Historial y Consola/Diagnósticos. No incluye un checkbox de historial. La implementación conserva esa estructura en escritorio y permite apilarla en ventanas estrechas.

La base visual es oscura, de grafito, con azul frío para acciones/selección, turquesa y lavanda como acentos semánticos. Se conservan las tres familias tipográficas, la escala de espaciado de 4 px, los controles exteriores de Material 3 Expressive y la geometría contenida de los objetos técnicos. Los valores exactos se mantienen en [DESIGN.md](../../DESIGN.md).

La implementación continúa con React, CSS Modules y variables CSS; CodeMirror para código y React Flow para el espacio navegable. Material 3 Expressive orienta la apariencia y no implica incorporar MUI. La palabra «canvas» en el diseño describe la escena espacial; no cambia la decisión de usar DOM/SVG de React Flow. El HTML de referencia utiliza Tailwind; eso tampoco cambia el stack acordado.

El diseño no amplía el [subconjunto de Rust](../proyecto/contexto-y-alcance.md) ni los [contratos](../arquitectura/contratos.md). `Vec<T>` aparece en los metadatos originales; el nuevo HTML incluye una variable `&str` con slicing, capacidad y tamaños de ABI, que tampoco quedan comprometidos por esta extracción. `push_str` sí pertenece al subconjunto documentado, pero aún requiere el motor real de B. En el núcleo se adaptan los ejemplos a `String`, move y los préstamos admitidos; las ubicaciones son simbólicas y los lifetimes son un modelo didáctico. Las conexiones, estados y detalles solo representan información realmente disponible en los snapshots. Se deriva `len` de los bytes UTF-8 del contenido registrado. `cap` se muestra como no registrada; no se inventan capacidad, direcciones, tamaño del descriptor ni ancho de puntero. Registrar esos datos requiere acordar una ampliación con B, responsable del contrato.

La organización de editor, escena central, inspector y reproducción es la guía para la web. Conservar los controles y estados exigidos por [S06](../specs/006-web-y-reproduccion/spec.md), incluidos diagnósticos, revisión de fuente, exportación y acceso por teclado. El panel de salida permite plegar y ampliar su altura; el divisor arrastrable de columnas no está implementado. La fidelidad de composición, campos, conexiones y estados es verificable en C2. No mostrar acciones de funcionalidades pendientes como si estuvieran disponibles.

Al reducir la ventana o ampliar el texto, mantener acceso a editor, pasos y detalles; la referencia de escritorio no justifica recortar contenido. Texto, foco y trazos diferenciados deben acompañar al color. Respetar reducción de movimiento y comprobar contraste en los componentes implementados; los tokens no demuestran accesibilidad por sí solos.

## Archivos de componentes y futuras actualizaciones

La sección `Components` del Markdown original menciona `@components/*.html`. Son referencias del sistema de Stitch: esos archivos no están incluidos en este repositorio ni se han exportado en esta tarea. No tratarlos como dependencias locales existentes ni ejecutar instrucciones de componentes ausentes. Su extracción sería un trabajo distinto de la implementación React.

Para actualizar la referencia, volver a consultar el mismo proyecto y sistema, comparar el `designMd` con [DESIGN.md](../../DESIGN.md), registrar aquí la fecha y revisar las diferencias frente a S06 y al alcance. Mantener las adaptaciones del producto en esta página para conservar distinguible el documento exportado.
