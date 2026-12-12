# Heap libre y exploración de valores

Editor: Codex. 12 de diciembre de 2026, rama `feature/integration`, árbol de trabajo sin commit. Corrección de S06 y captura de colecciones de S08, por encargo de Iván. Estado `en_revision`; las comprobaciones no sustituyen la revisión humana ni cierran tareas académicas.

## Diseño y comportamiento

Se consultó otra vez por MCP el HTML de [Memoria en Stitch](https://stitch.google.com/projects/6887810562928886048?node-id=node_3595663755327345674), 81 220 bytes; la pantalla no ofrecía archivo de captura. La última indicación del usuario conserva la fila Asignación/Dueño/Len/Cap/Vista previa/Estado en cada tarjeta individual del Heap. Una región punteada identifica el conjunto y se adapta a sus tarjetas. Cada asignación se mueve y recoge por separado, mediante teclado y ratón. La distribución inicial deja Heap bajo Stack y acomoda las asignaciones aún no movidas según su altura; una posición elegida por el usuario se conserva.

Al desplegar una asignación, sus elementos forman una lista sin cajitas: páginas locales de 16 entradas, anterior/siguiente, acceso directo por posición y scroll independiente de hasta 240 px. Los campos anidados también se despliegan y paginan. Se actualizan los anclajes durante scroll; un elemento fuera de la página o del área visible cede la conexión a su ancestro visible. Se conserva la misma relación al invertir el orden o recoger la tarjeta. No se dibujan rótulos sobre las líneas.

Los ojos sustituyen permanentemente al agarre de puntos. Memoria y Lifetimes comparten el mismo patrón de fondo; otra capa de puntos aumenta suavemente su brillo cerca del puntero. El listener es pasivo, con lecturas/escrituras agrupadas por frame, sin renders de React por movimiento. La reducción de movimiento desactiva el seguimiento. Se unificaron los chevrons y se retiraron las explicaciones automáticas de las filas y la palabra «demo» de la UI; la procedencia de ejemplos preparados continúa indicada. Modern Web Guidance orientó la distribución intrínseca y la capa cosmética del fondo.

## Datos reales y límites

El programa exacto aportado por Iván se analizó con contrato 0.2 y stdin vacío contra el contenedor único:

```rust
fn main() {
    let s1 = String::from("hola");
    let s2 = s1;

    let mut vec = vec![0; 26];
    vec[1] = 1234;
}
```

En el snapshot 4, la cadena muestra dueño `s2`, `4 / 4` y `"hola"`; el vector muestra dueño `vec`, `26 / 26` y `[1] = 1234`. Capacidad y longitud proceden de los campos capturados; no se deducen entre sí ni de la muestra de memoria. Los envoltorios `RawVec`/`Unique`/`NonNull` siguen disponibles en la traza y la vista textual; no sustituyen al nombre del dueño. Los tipos propios llamados `String` conservan sus campos y no se interpretan por su nombre como el tipo de la biblioteca estándar.

El observador heredado entregaba once valores iniciales y el último en `Only`, no un resumen de todos los intermedios. Las nuevas capturas incluyen cada elemento en `All`, bajo los límites ya existentes: 10 000 nodos observados, profundidad 64, plazo y tamaño total de traza. Las trazas antiguas abreviadas identifican explícitamente los elementos intermedios ausentes. Si la captura completa excede el presupuesto, el análisis falla de forma explícita; el explorador no fabrica elementos.

Se comprobó además `v[25] = 5678` sobre `vec![0; 26]`: la API devolvió `All` de 26 elementos con ese valor en el índice 25. `vec![0; 12000]` produjo HTTP 422, `analysis_limit_exceeded`. No se ampliaron límites de recursos ni capacidades del proceso.

Para el segundo programa del usuario, terminado en `let s3 = &s2;`, el snapshot 3 mantiene la conexión morada discontinua `s3 → s2`. El préstamo ya terminado conserva su estado; la línea representa el valor de referencia, sin inventar permisos activos. Desaparece al destruir `s3`, en el snapshot 4. Lifetimes mantiene esa distinción.

## Verificación ejecutada

- `pnpm check`: tipos correctos y 273 pruebas correctas: contratos 10, lenguaje 219 y web 44; una omisión preexistente de U+00A0. Regresiones nuevas para datos capturados de vectores, capacidad ausente, tipos propios y referencia tras terminar el préstamo.
- `pnpm lint`, `pnpm format:check`, `git diff --check` y `rustfmt --edition 2024 --check tools/mir-runtime/src/mvalue.rs`: correctos. El build web y el observador nightly se compilaron dentro del contenedor; permanece la advertencia conocida del bundler sobre una directiva de una dependencia.
- `verify-heap-cards.js`: 36 comprobaciones en Chromium contra la API real, sin simular análisis. Ambos programas del usuario y `Box<Point>` con array anidado. Páginas hasta `[25]`/`[19]`, acceso directo, scroll, anclajes medidos en SVG/DOM, inversión, arrastre y teclado independientes, plegado, fondo, movimiento reducido y 320/390 px. Cero excepciones de página. Axe sin infracciones detectadas en vector y estructura anidada desplegados.
- `verify-accessibility.js`: doce estados generales con Axe, cero infracciones detectadas, incluido editor, detalles, Lifetimes, salida, ayuda y 320/390 px. La auditoría se carga como recurso de revisión del mismo origen; no se debilita la CSP de producción.
- `verify-fidelity.js`: 22 comprobaciones correctas de curvas de 1,8 px, extremos, inversión y plegado; ojos; editor hasta media ventana; teclado, historial, búsqueda/reemplazo y Lifetimes.
- `verify-redesign.js`: 22 comprobaciones correctas de interacción y reproducción. Su error HTTP 503 es simulado y esperado, y no acredita comportamiento del backend.
- `RUSTOR_WEB_PORT=18088 ./infra/containers/dev.sh up`: contenedor reconstruido y saludable. API, supervisor, workers y web permanecen en un solo contenedor, sin Podman ni runner en el host.

Los scripts generales usan 4173 y el recorrido real 8088 por defecto. En esta máquina se ejecutaron copias temporales con URL 18088. El fixture `runtime-vector.json` conserva una captura anterior abreviada para probar compatibilidad; las comprobaciones de 26 elementos completos usan respuestas nuevas de la API real.

## Capturas

Capturas del programa real, no de una traza preparada:

![Vector y cadena en tarjetas independientes](evidencias/heap-vector.png)

![Referencia final visible con préstamo terminado](evidencias/heap-referencia.png)
