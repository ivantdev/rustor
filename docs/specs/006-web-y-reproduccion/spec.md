# S06 — Editor, visualización y reproducción web

Responsable: C. Revisión: B para replay/contrato; A para rangos. Tareas: C1, C2, C3. Estado: [tablero](../tareas.md).

## Resultado y contexto

El estudiante edita Rust, analiza, inspecciona código/estado y recorre una traza sin solicitar nuevos pasos. La interfaz hace visibles errores, revisiones y límites del modelo.

Fuentes: [arquitectura](../../arquitectura/vision-general.md), [contratos](../../arquitectura/contratos.md), [alcance](../../proyecto/contexto-y-alcance.md), [corpus](../../calidad/requisitos-y-validacion.md) y [Modern Web Guidance](../../../.agents/skills/modern-web-guidance/SKILL.md). Requisitos: R01, R08, R11–R15, R17, R18. Casos: T12, T14–T18.

## Alcance y rutas

Rutas: `apps/web/` y sus pruebas. Consumir `packages/contracts-web/` y `packages/language-web/`; esos paquetes tienen editor propio en G1/A2. Usar React/Vite/SWC/TypeScript, CodeMirror y React Flow. Iván asume C; el avance y las dependencias pendientes se registran en el tablero. Antes de implementar, aplicar la skill de frontend y comprobar guías pertinentes a cada cambio.

El diseño se basará en [este proyecto de Stitch](https://stitch.google.com/projects/7711864154880023892), cuyo sistema visual se ha extraído en [DESIGN.md](../../../DESIGN.md). Leer la [referencia y adaptación](../../diseno/referencia-stitch.md) para distinguir la apariencia del alcance funcional. Usar sus tokens de color, tipografía, espaciado y formas en CSS Modules/variables CSS. Mantener los controles, lectura y relaciones semánticas aquí exigidos; el diseño no introduce MUI, Tailwind, Canvas nativo ni soporte para `Vec` o lifetimes generales. En escritorio, conservar columnas de editor/escena/inspector, Stack y Heap separados, descriptor String y bytes, flechas dirigidas, colores de Rust e invalidación de declaraciones movidas. El inspector separa Propiedades/Relaciones/Historial; el panel inferior separa stdout, diagnósticos y eventos. No añadir un checkbox de historial. Los campos ausentes se identifican como no registrados, sin inventar ABI ni capacidad.

Reglas de código: imports entre carpetas con `@/`, relativos solo a archivos hermanos; grupos ordenados por Oxfmt y miembros por Oxlint. Usar hooks de coordinación junto a su funcionalidad. `pnpm lint` y `pnpm format:check` deben pasar. Ver [reglas del frontend](../../../apps/web/AGENTS.md).

Fuera de alcance: implementar parser/motor en la UI, modificar contratos, cuentas, base de datos, IndexedDB, funciones/hilos o una animación que requiera deshacer operaciones del motor.

## Entradas y salidas

C1/C2 reciben la [traza manual](../../arquitectura/ejemplos/traza-move.json) validada por G1. C3 recibe resultados del Worker y API con revisión. Estado separado: borrador y revisión; fuente analizada/traza; cursor; selección y viewport. La representación se deriva del snapshot; no modifica sus valores al arrastrar nodos.

El diagnóstico local anticipa sintaxis/soporte; nunca se presenta como validación de ownership. La web solicita fuente al backend y no envía un AST autoritativo.

## Reglas EARS

Actualización de interacción solicitada por Iván: un único editor editable con scroll horizontal sustituye los modos Borrador/Fuente de la traza. Al modificar código se conservan internamente los snapshots anteriores, pero se suspende su presentación/reproducción para no asociarlos al texto nuevo. Una acción explícita restaura el código del último análisis si se desea recuperar su navegación. Un resultado nuevo selecciona el primer snapshot con valores o salida (o el inicial si no existen); inicio/final siguen disponibles. Los diagnósticos del análisis se abren automáticamente y señalan el código vigente. Esta adaptación conserva el contrato de fuente exacta y la navegación local.

- Cuando el usuario avance, retroceda o salte de paso, la web deberá seleccionar el snapshot disponible sin HTTP ni nueva interpretación.
- Si el código cambia o llega una respuesta vieja, la web deberá preservar la asociación entre posiciones, revisión y fuente analizada.
- Cuando se seleccione un binding o recurso, la interfaz deberá explicar sus datos también mediante texto y controles de teclado.

## Criterios de aceptación

| ID | Dado / Cuando | Entonces y evidencia |
| --- | --- | --- |
| S06-AC01 | Dada la traza fixture y un editor CodeMirror, al cargar y seleccionar inicio/anterior/siguiente/final/índice | Se muestra exactamente el snapshot de ese índice; no hay índices negativos o fuera de rango. Varias instrucciones por línea conservan su rango; no se asume línea=paso. |
| S06-AC02 | Dada la traza cargada y backend desconectado, al navegar 0 → final → 0 y hacer saltos directos | Hay igualdad del snapshot inicial recuperado y cero peticiones de análisis. Cambiar selección/cámara/posición visual no muta trace ni altera los valores al volver al mismo índice. T15/T18. |
| S06-AC03 | Dada una traza válida y otra malformada, al cargar/exportar | Solo la válida se publica; la descarga conserva fuente, hash, versiones y todos los snapshots. El fixture manual está identificado como demo de diseño mientras no haya backend real. T18. |
| S06-AC04 | Dados snapshots con move, referencia y recurso liberado, al renderizar y seleccionar | Solo bindings vivos muestran conexiones vigentes; propiedad conecta a recurso y referencia a binding. Moved/dropped/freed se distinguen con texto y no solo color; inspector y tabla textual derivan del mismo snapshot. Zoom/encuadre y foco funcionan sin mutar datos. |
| S06-AC05 | Dadas dos revisiones locales y una sintaxis incompleta/Unicode/CRLF, al responder el Web Worker ANTLR | La UI permanece interactiva; diagnósticos/AST de inspección pertenecen a su revisión y los rangos se muestran sobre la fuente correcta. Una respuesta antigua no reemplaza la nueva. T12/T14/T16. |
| S06-AC06 | Dado un análisis real y una edición posterior, al recibir respuestas fuera de orden o analizar otra vez | La traza anterior conserva su fuente exacta internamente, pero no se presenta sobre el código modificado. Restaurar su código recupera su navegación en el mismo editor; una respuesta superada se ignora. Aceptar una traza nueva cambia fuente analizada y cursor conjuntamente, mostrando el primer estado con valores/salida. T16. |
| S06-AC07 | Dados diagnósticos de compilación/soporte y errores 413/422/429/503/504, al analizar o cancelar | Se comunica el resultado real, sin inventar una traza nueva válida; cancelar aborta la petición y el backend demuestra limpieza en S04/S07. El estado de carga siempre termina ante éxito, fallo o cancelación. |
| S06-AC08 | Dada la interfaz con diagrama y controles, al recorrerla con teclado y aumentar zoom/reducir ventana | Se puede analizar, recorrer pasos y leer detalles con foco visible, etiquetas y salida textual; las relaciones no dependen solo del color ni de gestos sobre el diagrama. Se identifica el modelo como didáctico y sus ubicaciones como simbólicas. |
| S06-AC09 | Dada la interfaz del núcleo y el nuevo proyecto Stitch `7711864154880023892`, al revisar estilos y composición | Colores, familias tipográficas, escala de espaciado y radios corresponden a DESIGN.md; editor, escena, inspector y reproducción conservan su jerarquía. Stack/Heap se separan; String expone ptr/len/cap sin inventar datos ausentes; las flechas tienen punta, el código señala la instrucción y nombres invalidados; inspector y salidas usan pestañas diferenciadas. Se adjunta comparación visual y se declaran adaptaciones por alcance o accesibilidad. Los ejemplos y acciones visibles corresponden al subconjunto implementado; no se presenta soporte adicional por aparecer en Stitch. |
| S06-AC10 | Dados imports estáticos/dinámicos/reexports entre carpetas, al verificar calidad | Oxlint rechaza `../` y `./carpeta/Archivo`, acepta `@/` y `./Hermano`; Oxfmt ordena grupos sin cambiar la cascada de CSS. Pasan lint, formato, tipos y build con Vite/SWC/TypeScript. |

## Trabajo y dependencias

- C1: G1; editor y reproductor con fixture, AC01–AC03 y AC10. No espera al motor ni a la API.
- C2: C1; diagrama, inspector, uso con teclado y sistema visual, AC04/AC08/AC09. Aplicar el sistema visual de Stitch y registrar en la evidencia la comparación de tokens/composición y cualquier adaptación necesaria al núcleo. Usar fixtures de referencias/liberación con forma acordada, sin fingir que el motor los produce todavía.
- C3: C1, A2-MOVE y B1-MOVE para empezar integración; A2-CORE y B1-CORE para cerrar el núcleo. Worker real, API, revisiones y errores, AC05–AC07. Puede avanzar junto con C2 sin esperar al layout final.

## Verificación y revisión

Pruebas del cursor/contratos y E2E Playwright con conteo de peticiones, respuesta fuera de orden y cambio de fuente. B comprueba que replay no llama al servidor; A revisa rangos Unicode/CRLF. El recorrido de teclado se demuestra en navegador; una auditoría automática por sí sola no verifica toda la interacción. Para AC09 de C2, adjuntar comparación visual con la referencia de Stitch y revisión de colores, familias tipográficas, espaciado y formas frente a DESIGN.md; declarar las diferencias por alcance o accesibilidad. Esa comparación acompaña la evidencia de comportamiento de AC04/AC08 y no demuestra semántica por sí sola.
