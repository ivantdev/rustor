# Ámbitos, slices y navegación espacial — 12 de diciembre de 2026

Cambios solicitados por Iván en `feature/integration`, sin sustituir el diseño de las tablas ni sus campos compactos. Referencias: [S06](../specs/006-web-y-reproduccion/spec.md), [S08](../specs/008-lenguaje-ampliado/spec.md) y [operación del backend](../arquitectura/operacion-backend.md). Se consultaron de nuevo los metadatos y HTML de Memoria de Stitch mediante MCP (`get_screen`, `download_file`).

## Resultado

- Traza pública de **64 MiB**, captura MIR de 63 MiB y respuesta del worker de 65 MiB. Contratos Rust, JSON Schema, tipos y consumidores web generados están sincronizados. El guard de forma JSON web admite 8 millones de nodos, conservando profundidad, esquema, hashes y validación semántica. Este techo de bytes no elimina los límites independientes: 2 s de evaluación, 500 snapshots, 16 KiB de fuente y 10 000 nodos observados por captura.
- El Scanner descubría la asignación filtrada primero desde la cola vacía del iterador. Ahora se captura la asignación de respaldo de `str`/slices desde su base, conservando rango y desplazamiento de cada puntero. Con stdin `11\n11000100110\n`, `s` referencia 11 bytes desde el índice 3 de una asignación de 15 bytes; su enlace morado tiene un destino representado. Las colecciones siguen utilizando su longitud inicializada, sin inferir `cap`.
- Los frames MIR registran ámbitos léxicos activos y el ámbito de declaración de cada local. La tabla agrupa `main → for → for`, con variables propias y plegado por ámbito. IDs de invocación distinguen recursión; no se presentan estos ámbitos como regiones NLL. Los nuevos campos son opcionales: las trazas anteriores siguen importándose.
- Ctrl + rueda hace zoom centrado en el cursor, incluida la rueda sobre regiones con scroll local. Rueda normal desplaza verticalmente; Mayús + rueda, horizontalmente. Mayús + clic o rectángulo selecciona tablas; arrastre y controles de teclado desplazan el grupo conservando posiciones relativas. Escape limpia la selección. La selección del canvas no selecciona texto de la página y el aviso superpuesto permite interactuar con tablas situadas debajo.
- La barra del editor permite navegar a la línea del cursor sin nueva petición HTTP. Una ocurrencia salta directamente; varias muestran paso, función, llamada y profundidad. Se distinguen invocaciones recursivas y se evitan duplicados al regresar de una llamada. Solo se ofrecen puntos registrados en la traza; líneas sin snapshot propio indican «Sin paso registrado». Un borrador modificado indica «Analiza para navegar» y conserva el canvas anterior.
- Más separación en el gutter de CodeMirror. Marca y favicon comparten el mismo SVG. Ayuda actualizada para selección conjunta y navegación por línea. Las filas conservan su densidad y formato anterior.

## Verificación ejecutada

Los ejemplos Rust se enviaron por HTTP al único contenedor con procesos supervisados, `http://127.0.0.1:18088`; no se ejecutaron nuevos programas Rust del usuario nativamente en el host. Las pruebas Rust del repositorio usan sus fixtures autorizados.

| Verificación | Resultado |
| --- | --- |
| `RUSTOR_WEB_PORT=18088 ./infra/containers/dev.sh up` | Build de Rust/frontend y contenedor saludable |
| `cargo fmt --all -- --check`; `cargo test --workspace --locked --offline` | 89 pruebas pasan; tests de sockets ejecutados con permiso de localhost |
| `pnpm check` | 278 pruebas pasan; una omisión preexistente U+00A0 |
| `pnpm lint`; `pnpm format:check`; `pnpm contracts:check`; `git diff --check` | Pasan |
| `RUSTOR_VERIFY_URL=http://127.0.0.1:18088 python3 infra/containers/verify-extended.py` | Pasan todos los grupos: ejecución, tipos, política, límites, stdin y compatibilidad 0.1 |
| Scanner exacto / alternativo / sin stdin | 144 pasos y stdout `2\n`; 84 pasos y `1\n`; panic del programa sin error del observador |
| Árbol Rc/RefCell/Weak completo | 294 pasos, seis nodos Rc distintos, aliases/ciclos válidos y stdout completo, incluida destrucción de la raíz |
| `apps/web/scripts/verify-spatial-navigation.js` en Chromium | 36 comprobaciones con API real: puntero exacto de `s`, ámbitos/plegado, rueda, selección rectangular, arrastre y teclado conjuntos, favicon/gutter, navegación sin HTTP y cuatro ocurrencias de una función recursiva |
| Axe en ámbitos y selector recursivo | Sin infracciones WCAG 2 A/AA, 2.1 AA ni 2.2 AA detectadas |
| `verify-accessibility.js` | 12 estados sin infracciones, incluidos móvil, ayuda y borrador con resultado anterior |
| `verify-table-rows.js` | 16 comprobaciones pasan; String uniforme, filas de 39 px, detalle unido a su fila y Vec explorable |
| `verify-fidelity.js` | Pasa: curvas cúbicas de 1,8 px sin etiquetas, anclajes al invertir orden, ojos, teclado, plegado, editor y Lifetimes |

La regresión espacial recibe `{ scanner, recursive }`: Scanner de `examples/extended-language/scanner-binary.rs`; programa recursivo real `visit(n)` que declara `value = n + 1`, devuelve `value` para cero y en otro caso `value + visit(n - 1)`, llamado con 3 desde main (stdout `10\n`). Se ejecutó en contexto Chromium aislado con almacenamiento propio; se cerraron los contextos tras cada revisión. No se interceptaron respuestas de análisis. Axe se sirvió como recurso del mismo origen durante la revisión, conservando CSP.

Se aplicó [Modern Web Guidance](../../.agents/skills/modern-web-guidance/SKILL.md) a HTML y popovers: semántica nativa, cierre exterior/Escape, foco de retorno, overflow local y fallback existente para navegadores sin Popover. La guía de paneo experimental estaba restringida; no se activaron APIs experimentales ni se cambiaron las opciones de compatibilidad. Zoom usa `WheelEvent` estándar con listener no pasivo en captura.

## Evidencia visual y límites

Distribución manual de las tablas mediante selección conjunta; la aplicación conserva libertad para situarlas. La captura muestra el paso 107, los dos `for` y el enlace del slice a la asignación filtrada.

![Scanner con ámbitos anidados y referencia del slice](evidencias/ambitos-scanner.png)

Selector de las cuatro llamadas recursivas desde la línea 2 del editor:

![Navegación por ocurrencias recursivas](evidencias/navegacion-recursiva.png)

Axe y las comprobaciones automáticas no sustituyen una revisión manual con lector de pantalla ni pruebas en Safari/Firefox, que no se ejecutaron en esta entrega. Se mantiene pendiente la revisión académica humana cruzada; el cambio solicitado queda implementado y verificado automáticamente. No se afirma que cualquier programa pueda producir 64 MiB antes de agotar otro presupuesto.
