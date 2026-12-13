# S06 — Editor, visualización y reproducción web

Responsable: C. Revisión: B para replay/contrato; A para rangos. Tareas: C1, C2, C3. Estado: [tablero](../tareas.md).

## Resultado y contexto

El estudiante edita Rust, analiza, inspecciona código/estado y recorre una traza sin solicitar nuevos pasos. La interfaz hace visibles errores, revisiones y límites del modelo.

Fuentes: [arquitectura](../../arquitectura/vision-general.md), [contratos](../../arquitectura/contratos.md), [alcance](../../proyecto/contexto-y-alcance.md), [corpus](../../calidad/requisitos-y-validacion.md) y [Modern Web Guidance](../../../.agents/skills/modern-web-guidance/SKILL.md). Requisitos: R01, R08, R11–R15, R17, R18. Casos: T12, T14–T18.

## Alcance y rutas

Rutas: `apps/web/` y sus pruebas. Consumir `packages/contracts-web/` y `packages/language-web/`; esos paquetes tienen editor propio en G1/A2. Usar React/Vite/SWC/TypeScript, CodeMirror y React Flow. Iván asume C; el avance y las dependencias pendientes se registran en el tablero. Antes de implementar, aplicar la skill de frontend y comprobar guías pertinentes a cada cambio.

El diseño vigente solicitado por Iván el 11 de diciembre es [Stitch 6887810562928886048](https://stitch.google.com/projects/6887810562928886048): Memoria `node_3595663755327345674` y Lifetimes `node_10545400300822445817`. Conservar tokens de DESIGN.md sobre React Flow/CSS Modules. La composición pasa a editor redimensionable con reproducción al pie, canvas con tablas independientes de ámbitos/Stack/Heap, y panel inferior redimensionable Consola/Diagnósticos/Input. El inspector lateral fijo se sustituye por detalles desplegables en tablas. Las tablas pueden moverse y plegarse individualmente; las flechas dirigidas deben seguir las filas o cabeceras plegadas, invertir el lado de conexión al cambiar el orden y evitar atravesar tablas separadas. Cambios de posición/plegado son estado visual y no mutan snapshots. La vista Lifetimes usa un eje horizontal de snapshots navegable y cabezal sincronizado; representa solo estados/préstamos registrados. MIR muestra presencia observada, sin deducir lifetimes exactos, permisos, hilos ni regiones del compilador.

Reglas de código: imports entre carpetas con `@/`, relativos solo a archivos hermanos; grupos ordenados por Oxfmt y miembros por Oxlint. Usar hooks de coordinación junto a su funcionalidad. `pnpm lint` y `pnpm format:check` deben pasar. Ver [reglas del frontend](../../../apps/web/AGENTS.md).

Fuera de alcance: implementar parser/motor en la UI, modificar contratos, cuentas, base de datos remota, funciones/hilos o una animación que requiera deshacer operaciones del motor.

Actualización de controles del 12 de diciembre: la rueda desplaza verticalmente el canvas; Mayús + rueda lo desplaza horizontalmente; Control + rueda hace zoom alrededor del cursor. Las listas y el editor conservan su scroll. React Flow deja ver el fondo común. CodeMirror dibuja los espacios con puntos sin modificar el texto y la indicación de movimiento usa los iconos de mover y recoger.

## Entradas y salidas

C1/C2 reciben la [traza manual](../../arquitectura/ejemplos/traza-move.json) validada por G1. C3 recibe resultados del Worker y API con revisión. Estado separado: borrador y revisión; fuente analizada/traza; cursor; selección y viewport. La representación se deriva del snapshot; no modifica sus valores al arrastrar nodos.

El diagnóstico local anticipa sintaxis/soporte; nunca se presenta como validación de ownership. La web solicita fuente al backend y no envía un AST autoritativo.

## Reglas EARS

Actualización del 12 de diciembre (última indicación de Iván): cada asignación del heap conserva la fila compacta de Stitch dentro de una región libre punteada. Al desplegarla usa una lista sin cajitas, paginada localmente de 16 en 16, con flechas, acceso directo, scroll y campos anidados. Los enlaces se anclan al campo visible o a su ancestro cuando queda fuera del scroll/página. La captura completa de colecciones respeta los presupuestos de S08 y admite explícitamente las omisiones de trazas antiguas.


Actualización del 12 de diciembre por Iván: los ojos sustituyen siempre al agarre, ambas vistas comparten fondo y puntos que se iluminan suavemente cerca del cursor. Se retiran descripciones automáticas y la palabra «demo» de la interfaz, conservando en el estado la procedencia real de ejemplos/importaciones. Heap pasa a una región punteada con una tarjeta móvil/plegable por asignación y campos adaptables a su contenido. El dueño se expresa con el binding o campo del usuario, no con rutas internas del asignador. Los resúmenes muestran valores y metadatos registrados; capacidad ausente se identifica sin inventarla. Una referencia sigue dibujando su destino mientras el valor y destino existen, aunque su préstamo ya no esté activo; la distinción entre puntero y permiso se conserva.

Corrección solicitada el 11 de diciembre: enlaces sin texto visible, grosor uniforme de 1,8 px, curvas cúbicas y puertos centrados en cada fila; conservar dirección al invertir tablas y conexiones en cabeceras plegadas. Los ojos siguen el puntero sin cambiar datos y ocupan el agarre al recoger. Contornos redondeados continuos. El editor alcanza el 50 % del ancho disponible e incluye sangría con Tab, cierre de delimitadores, selección múltiple, búsqueda/reemplazo e historial estable; Escape y después Tab permiten salir por teclado. Lifetimes muestra segmentos continuos de estado y un cabezal sincronizado con pasos reales, sin inferir permisos o regiones ausentes.

Actualización de interacción solicitada por Iván: un único editor editable con scroll horizontal sustituye los modos Borrador/Fuente de la traza. Al modificar código se conserva visible y navegable el último análisis, identificado como resultado anterior; sus rangos se retiran del editor hasta volver a analizar o restaurar la fuente exacta. Una acción explícita restaura el código y stdin del último análisis. Un resultado nuevo selecciona el primer snapshot con valores o salida (o el inicial si no existen); inicio/final siguen disponibles. Los diagnósticos del análisis se abren automáticamente y señalan el código vigente. Esta adaptación conserva el contrato de fuente exacta y la navegación local.

- Cuando el usuario avance, retroceda o salte de paso, la web deberá seleccionar el snapshot disponible sin HTTP ni nueva interpretación.
- Si el código cambia o llega una respuesta vieja, la web deberá preservar la asociación entre posiciones, revisión y fuente analizada.
- Cuando se seleccione un binding o recurso, la interfaz deberá explicar sus datos también mediante texto y controles de teclado.

## Criterios de aceptación

| ID | Dado / Cuando | Entonces y evidencia |
| --- | --- | --- |
| S06-AC01 | Dada la traza fixture y un editor CodeMirror, al cargar y seleccionar inicio/anterior/siguiente/final/índice | Se muestra exactamente el snapshot de ese índice; no hay índices negativos o fuera de rango. Varias instrucciones por línea conservan su rango; no se asume línea=paso. |
| S06-AC02 | Dada la traza cargada y backend desconectado, al navegar 0 → final → 0 y hacer saltos directos | Hay igualdad del snapshot inicial recuperado y cero peticiones de análisis. Cambiar selección/cámara/posición visual no muta trace ni altera los valores al volver al mismo índice. T15/T18. |
| S06-AC03 | Dada una traza válida y otra malformada, al cargar/exportar | Solo la válida se publica; la descarga conserva fuente, hash, versiones y todos los snapshots. El fixture manual está identificado como demo de diseño mientras no haya backend real. T18. |
| S06-AC04 | Dados snapshots con move, referencia y recurso liberado, al renderizar y seleccionar | Solo bindings vivos muestran conexiones vigentes; propiedad conecta a recurso y referencia a binding. Moved/dropped/freed se distinguen con texto y no solo color; detalles y tablas derivan del mismo snapshot. Zoom/encuadre y foco funcionan sin mutar datos. |
| S06-AC05 | Dadas dos revisiones locales y una sintaxis incompleta/Unicode/CRLF, al responder el Web Worker ANTLR | La UI permanece interactiva; diagnósticos locales pertenecen a su revisión y los rangos se muestran sobre la fuente correcta. Una respuesta antigua no reemplaza la nueva. T12/T14/T16. |
| S06-AC06 | Dado un análisis real y una edición posterior, al recibir respuestas fuera de orden o analizar otra vez | La traza anterior conserva su fuente exacta y sigue visible como resultado anterior, sin superponer sus rangos al código modificado. Restaurar su código recupera los rangos en el mismo editor; una respuesta superada se ignora. Aceptar una traza nueva cambia fuente analizada y cursor conjuntamente, mostrando el primer estado con valores/salida. T16. |
| S06-AC07 | Dados diagnósticos de compilación/soporte y errores 413/422/429/503/504, al analizar o cancelar | Se comunica el resultado real, sin inventar una traza nueva válida; cancelar aborta la petición y el backend demuestra limpieza en S04/S07. El estado de carga siempre termina ante éxito, fallo o cancelación. |
| S06-AC08 | Dada la interfaz con diagrama y controles, al recorrerla con teclado y aumentar zoom/reducir ventana | Se puede analizar, recorrer pasos y leer detalles con foco visible, etiquetas y salida textual; las relaciones no dependen solo del color ni de gestos sobre el diagrama. Se identifica el modelo como didáctico y sus ubicaciones como simbólicas. |
| S06-AC09 | Dada la interfaz del núcleo y el proyecto Stitch `6887810562928886048`, al revisar estilos y composición | Colores, familias tipográficas, escala de espaciado y radios corresponden a DESIGN.md; editor, tablas, timeline y reproducción conservan su jerarquía. Stack/Heap se separan; String expone ptr/len/cap sin inventar datos ausentes; las flechas tienen punta, el código señala la instrucción y nombres invalidados; detalles desplegables y salidas separadas son accesibles. Se adjunta comparación visual y se declaran adaptaciones por alcance o accesibilidad. Los ejemplos y acciones visibles corresponden al subconjunto implementado; no se presenta soporte adicional por aparecer en Stitch. |
| S06-AC10 | Dados imports estáticos/dinámicos/reexports entre carpetas, al verificar calidad | Oxlint rechaza `../` y `./carpeta/Archivo`, acepta `@/` y `./Hermano`; Oxfmt ordena grupos sin cambiar la cascada de CSS. Pasan lint, formato, tipos y build con Vite/SWC/TypeScript. |
| S06-AC11 | Dado un borrador distinto de la última traza, con distribución personalizada, al recargar o limpiar | Se recuperan código (también vacío), stdin, última traza validada/procedencia, cursor, tamaños, pestañas, posiciones, campos y pliegues; cero análisis automáticos. Limpiar admite Deshacer. Datos locales inválidos usan valores seguros, y almacenamiento denegado no impide editar ni explorar. |

## Trabajo y dependencias

- C1: G1; editor y reproductor con fixture, AC01–AC03 y AC10. No espera al motor ni a la API.
- C2: C1; tablas, detalles, uso con teclado y sistema visual, AC04/AC08/AC09. Aplicar el sistema visual de Stitch y registrar en la evidencia la comparación de tokens/composición y cualquier adaptación necesaria al núcleo. Usar fixtures de referencias/liberación con forma acordada, sin fingir que el motor los produce todavía.
- C3: C1, A2-MOVE y B1-MOVE para empezar integración; A2-CORE y B1-CORE para cerrar el núcleo. Worker real, API, revisiones y errores, AC05–AC07. Puede avanzar junto con C2 sin esperar al layout final.

## Verificación y revisión

Pruebas del cursor/contratos y E2E Playwright con conteo de peticiones, respuesta fuera de orden y cambio de fuente. B comprueba que replay no llama al servidor; A revisa rangos Unicode/CRLF. El recorrido de teclado se demuestra en navegador; una auditoría automática por sí sola no verifica toda la interacción. Para AC09 de C2, adjuntar comparación visual con la referencia de Stitch y revisión de colores, familias tipográficas, espaciado y formas frente a DESIGN.md; declarar las diferencias por alcance o accesibilidad. Esa comparación acompaña la evidencia de comportamiento de AC04/AC08 y no demuestra semántica por sí sola.

## Continuidad del espacio de trabajo — 12 de diciembre

Indicación explícita de Iván: conservar visible y navegable el último resultado al editar, analizar o recibir errores, identificado como anterior cuando difiera del borrador. Sus rangos nunca se aplican al código editado. Guardar localmente código, stdin, última traza validada, cursor y distribución (editor, salida y canvas) para recuperarlos al recargar, sin ejecutar Rust automáticamente. Se autoriza IndexedDB exclusivamente para la última traza; preferencias y borrador usan almacenamiento local versionado. Añadir limpieza reversible con Deshacer, simplificar ayuda/estado, ampliar espaciado y cerrar opciones al pulsar fuera o Escape. Esta indicación sustituye la suspensión visual anterior y en AC06; permanecen las garantías de revisión/fuente exacta y descarte de respuestas superadas.

Corrección de filas solicitada por Iván (12 de diciembre): resumen compacto consistente `String { len: …, cap: … }` en núcleo y MIR, con «—» cuando el dato no esté registrado. Filas compactas y detalles visualmente unidos a su fila, incluidos selección y límites del grupo. Sin cambiar distribución ni datos de la traza.

Actualización de Iván (12 de diciembre): retirar Vista textual de la interfaz y de la ayuda. Memoria y Lifetimes conservan sus tablas, detalle y controles accesibles. Una preferencia antigua `text` vuelve a Memoria. Esta petición sustituye la alternativa textual de AC08 sin quitar los datos textuales/etiquetas dentro de las tablas.

Exportar JSON compacto, conservando todos los snapshots: el formato indentado multiplicaba el archivo del árbol Rc/Weak de 8,1 MB a 63,9 MB y no podía reimportarse bajo el límite de traza. Importación/exportación deben recorrer el mismo contrato y presupuesto sin omitir campos.

Actualización espacial/editor (12 de diciembre): Ctrl+rueda hace zoom anclado al cursor; rueda vertical y Mayús+rueda horizontal. Mayús+clic o selección rectangular permite mover tablas juntas manteniendo sus posiciones relativas y enlaces. Gutter separado del código y favicon con el mismo símbolo de la marca. Acción de navegar desde la línea actual solo para el análisis de esa fuente: salto directo si hay una ocurrencia y selector de ocurrencias (paso e invocación) si se repite, ordenado por ejecución. Cerrar con Escape/clic fuera; navegación local y accesible, sin nueva petición HTTP. Mostrar motivo cuando la fuente ha cambiado o la línea no tiene un paso registrado.

Corrección confirmada por Iván en Brave/macOS (12 de diciembre): «Ctrl» se refería a ⌘ Command. El zoom del canvas acepta tanto Control (`ctrlKey`, conservando pinch) como Command (`metaKey`), con prioridad sobre Mayús y sobre scroll local. La ayuda y el título de los controles deben nombrar ambas teclas. No se requiere capturar globalmente el teclado ni conservar estado de modificadores.
# Ajuste solicitado: tipos y documentos (12 de diciembre)

Los locales MIR pueden registrar `rustType` (tipo concreto emitido por rustc); las trazas anteriores siguen siendo válidas y los tipos ausentes se identifican sin inventar anchos. Los ojos conservan arrastre y flechas de teclado sin abrir controles. Reservar espacio real para estado y puertos. Los ejemplos abren documentos independientes de `main.rs`, editables y persistentes con código, stdin y última traza propios; analizar siempre por el servicio aislado. Lifetimes permite filtrar por contexto/binding y recorrer ventanas sin ensanchar indefinidamente la tabla; separar llamadas, ámbitos e hilos observados, sin atribuir permisos que MIR no registra.

Indicación posterior de Iván (12 de diciembre): quitar del timeline Buscar binding, selector Contexto, Presentes en esta ventana y contador de bindings. Mostrar todos los grupos registrados con scroll y conservar ventana de pasos y navegación. Una traza de ejecución interrumpida mantiene replay, canvas, salida, exportación y persistencia; abrir Diagnósticos, identificar la interrupción y comenzar en el punto del fallo. Los errores de compilación siguen sin generar pasos nuevos.
