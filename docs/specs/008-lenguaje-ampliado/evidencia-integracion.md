# S08 — Integración MIR y entrada preparada

11 de diciembre de 2026. Implementación sobre el working tree, sin commit ni publicación. Luna aportó el contrato/stdin y pruebas iniciales; Codex revisó y completó intérprete, adaptación de memoria, controles, integración y UI. Las revisiones humanas A+B/C y el cierre académico permanecen pendientes; este informe no las sustituye.

## Resultado implementado

`./infra/containers/dev.sh up` sirve el proyecto en `http://127.0.0.1:8088`. Caddy hace de reverse proxy a la API privada. El worker conserva el motor del núcleo para su alcance sin stdin; contrato 0.2 permite interpretar MIR para tipos/impl y entrada preparada. El programa nunca se ejecuta como un binario nativo del usuario.

- `tools/mir-runtime/`: Miri `e88582ada7b20800d4257f13634d4e54b9757a9f`, observador adaptado de Aquascope `f2d0a06034b86765a91f10b7c8e40ec31ecb87a6`, `nightly-2026-05-01` (rustc 1.97.0-nightly f53b654a8). Fuentes y licencias MIT/Apache incluidas; adaptación en `UPSTREAM.md`. No depende de checkouts `/tmp` ni de un servidor upstream.
- rustc real resuelve tipos y métodos, ejecuta borrowck y prohíbe unsafe. No se usa el reemplazo de borrowck de Aquascope. Campos y variantes usan layout del compilador; IDs distinguen llamadas, shadowing, encarnaciones de locales y asignaciones de heap. Enteros de 128 bits se conservan como texto exacto.
- Stdin virtual de hasta 16 KiB UTF-8, EOF inmediato, CRLF y ausencia de salto final preservados; stdout/stderr acotados y separados del protocolo. La salida sin salto final también se vacía al terminar.
- Snapshots MIR tipados en el contrato, validados en Rust/web, con frames, ADT/campos, heap, punteros, movimientos parciales y bytes consumidos. Diagrama, inspector, historial y tabla leen esos mismos snapshots. Navegar no ejecuta ni mantiene un trabajo en el servidor.
- Docker mantiene capas/cachés independientes para web, workspace Rust y runtime/toolchain MIR. Un `up web` real reutilizó Rust; `up rust` reutilizó web y el runtime MIR cuando solo cambió el runner.

## Evidencia por criterio

| AC | Entrada y acción ejecutada | Resultado observado |
| --- | --- | --- |
| 01 | Fixture confiable `binary-tree.rs`; rustc metadata y emisión MIR registrados en L1 | Compilación aceptada, sin ejecutar un binario nativo. Spec, alcance y ADR actualizados. |
| 02 | `RUSTOR_VERIFY_GROUP=core python3 infra/containers/verify-extended.py`; grupo `types` | Árbol y `counter.rs` con tipos/nombres distintos aceptados por la toolchain fijada. Spans sobre BOM/Unicode/CRLF exactos en UTF-16. Un struct de usuario llamado `String` y el máximo u128 se conservan correctamente. Shadowing/iteraciones tienen IDs distintos. |
| 03 | Mismo grupo `core`, comprobación exacta de stdout y memoria; grupo `types` con move parcial | Árbol: 289 snapshots de API, seis asignaciones Box simultáneas, al menos cuatro frames y stdout exacto. Counter: 19 snapshots, `visitas: 11`. Move de `Packet.text` conserva `Packet.number` y registra la ruta del campo movido. |
| 04 | `verify-extended-analysis.js` contra API real | Conexiones de punteros visibles; selección de Node en inspector; tabla de campos/recursos, exportación idéntica a la respuesta; recorrido sin POST adicional. Último estado sin frames/heap retenidos. |
| 05 | Grupos `policy`, `compiler-policy`, `limits`; prueba de ciclo de vida | Archivo/red/proceso/include/include-alias/env/unsafe/hilo denegados. Texto literal con esos nombres permitido. Bucles infinito/EOF ignorado, recursión y exceso de stdout terminan con 422/504 controlado. Los tests del job cubren macros anidadas, aliases, módulos externos y atributos. La pasada HTTP `compiler-policy` rechaza crates externos, macros de usuario, módulos externos y FFI con diagnóstico de soporte antes de compilar. |
| 06 | Cinco scripts existentes de navegador y suite extendida | Núcleo, errores reales de rustc, editor único, scroll horizontal, invalidación y restauración sin regresiones en los recorridos ejecutados. Pruebas controladas y reales se distinguen abajo. Revisión humana pendiente. |
| 07 | Grupo `input`, contratos Rust/web, grupo `types` y navegador | 16 KiB UTF-8 aceptados; un byte adicional devuelve 413. Fuente y entrada tienen hashes independientes; trazas 0.1 se conservan con entrada vacía. Exportación/importación CRLF exacta. |
| 08 | `stdin-loop.rs`: `8\n3\n10\nsalir\n`, `8\r\n3\r\n10`, vacío | Respectivamente 53, 48 y 15 snapshots de API; stdout `3 valores; suma 21`, `3 valores; suma 21`, `0 valores; suma 0`. EOF no espera teclado; ignorarlo se acota. |
| 09 | Navegador: cambiar stdin, restaurar, repetir, importar/exportar, recorrer | Cambiar entrada suspende escena anterior; la siguiente ejecución tiene hash/salida distintos; restaurar recupera ambos textos; replay no hace POST. Respuestas superadas y abortos se cubren además en tests del cliente/reducer. |
| 10 | `python3 infra/containers/verify-lifecycle.py` | Tras retener un paso intermedio de una traza completa no queda ningún job. Desconexión HTTP durante un job activo: eliminado en 0,503 s desde el cierre observado; siguiente análisis MIR correcto y almacén de jobs vacío. |

El árbol produce exactamente (JSON con saltos escapados):

```json
"1 3 6 8 9 10 14 \nFound 6: true\nFound 7: false\n"
```

## Coste observado

Mediciones únicas de fixtures confiables, con 1 CPU/512 MiB y sin red, host mounts ni capacidades, usando la imagen job local. No constituyen un benchmark comparativo. La API añade inicio/fin a los pasos observados.

| Fixture | Pasos observados | Evaluación MIR | Instrucciones MIR | Pico residente del proceso compilador/intérprete | JSON interno |
| --- | ---: | ---: | ---: | ---: | ---: |
| Árbol | 287 | 197 ms | 115.004 | 161.352 KiB | 1.509.860 bytes |
| Counter | 17 | 20 ms | 28.631 | 128.256 KiB | 31.637 bytes |
| Ciclo stdin | 51 | 46 ms | 61.313 | 131.744 KiB | 92.577 bytes |

Se midió el proceso dentro del contenedor a través de `/tmp/rustor-s08-measure.py` (adaptación de la sonda confiable), con buffers y métricas internos del runtime. Tiempo externo incluyendo creación/compilación/protocolo/limpieza: 7,973 / 7,048 / 3,997 s bajo otra prueba concurrente. No se aisló el tiempo de compilación de la orquestación; no se atribuye toda esa latencia al intérprete. Por API, la pasada `core` observó 4,994 s para árbol y 4,078 s para counter; las lecturas stdin tardaron 4,112–7,378 s. Los plazos publicados no se aumentaron.

## Verificación y artefactos

Comandos ejecutados:

```sh
cargo fmt --all -- --check
cargo test --workspace --locked --offline
pnpm contracts:generate
pnpm contracts:check
pnpm check
pnpm lint
pnpm format:check
pnpm build
./infra/containers/dev.sh up rust
./infra/containers/dev.sh up web
RUSTOR_VERIFY_GROUP=core python3 infra/containers/verify-extended.py
RUSTOR_VERIFY_GROUP=types python3 infra/containers/verify-extended.py
RUSTOR_VERIFY_GROUP=policy python3 infra/containers/verify-extended.py
RUSTOR_VERIFY_GROUP=compiler-policy python3 infra/containers/verify-extended.py
RUSTOR_VERIFY_GROUP=limits python3 infra/containers/verify-extended.py
RUSTOR_VERIFY_GROUP=input python3 infra/containers/verify-extended.py
python3 infra/containers/verify-lifecycle.py
```

Cargo workspace y runner pasan; `pnpm check` pasa 258 pruebas (10 contratos, 219 lenguaje, 29 web) y una omitida existente. Tipos, lint, formato, contratos generados y bundle pasan. El runtime nightly se construyó en Docker/Podman con `cargo +nightly-2026-05-01 build --release --locked`; no pertenece al workspace estable ni se da por probado mediante sus tests. La generación de contratos es reproducible.

Playwright con Brave headless contra la web desplegada, harness `/tmp/rustor-browser-suite.cjs`: `verify-browser.js` 18 comprobaciones, `verify-analysis.js` 15, `verify-ui-ux.js` 36, `verify-accessibility.js` 12 estados sin violaciones Axe, `verify-real-analysis.js` 25. Los recorridos HTTP controlados comprueban estados de UI, no aislamiento. `verify-real-analysis.js` y `verify-extended-analysis.js` atraviesan Caddy/API/runner/jobs, sin mocks. La suite extendida completa pasó 20 comprobaciones, incluido árbol y distintas entradas. Axe pasó cuatro estados MIR adicionales de escritorio/móvil sin violaciones detectadas; estos controles automáticos no sustituyen una evaluación manual completa. Capturas: `output/playwright/mir-tree.png`, `mir-stdin.png` (artefactos locales, ignorados por Git).

Logs locales: `/tmp/rustor-s08-{cargo-test,pnpm-check,lint,format,contracts-check,browser-regression,browser-final,mir-accessibility,policy,compiler-policy,limits,input,lifecycle,measure}.log`, `/tmp/rustor-extended-browser.log`. Los primeros intentos de pnpm y sockets se bloquearon por permisos del sandbox; las mismas comprobaciones pasaron con acceso local autorizado. El host usa Node 22.15.0 y advierte que el proyecto pide >=22.22.0; el build contenedor usa 22.22.0. La advertencia `use no memo` de React Flow no impide el bundle.

## Fallos encontrados y corregidos

La revisión inicial de Luna queda en `revision-codex.md` como evidencia histórica. Se resolvieron MIR ausente, integración de versiones, selectores de pruebas y normalización de stdin. Las pruebas de implementación encontraron y corrigieron layout de variantes, stdout sin salto, nombres que colisionaban con String/Vec, IDs de shadowing y un include anidado en otra macro. Ese include llegó a leer un archivo del contenedor durante el desarrollo; la política recursiva de tokens lo rechaza antes de compilar y tiene regresión. No se afirma que un filtro léxico sustituya Podman.

La regresión concurrente detectó 503 por invalidación del perfil durante comprobaciones globales de Podman. Health ahora lee el perfil verificado sin lanzar procesos por consulta; mantenimiento comprueba disponibilidad cuando no hay trabajos activos y cada job sigue verificando su perfil efectivo antes de leer fuente. Los límites de trabajos no se relajan. La prueba nueva de health concurrente pasa. Tras el último ajuste pasaron simultáneamente el grupo policy y el recorrido MIR completo, atravesando varios ciclos de mantenimiento. Se repitió después con el frontend final: 20 comprobaciones MIR y cuatro estados Axe (memoria/tabla, escritorio/móvil), todos correctos. El recorrido anterior completo también pasó; fue necesario actualizar un selector al mensaje sintáctico nuevo. Health final devuelve 200 con perfil MIR verificado. La UI deja los diagnósticos de soporte del antiguo Visitor fuera del editor y de su panel sintáctico, de modo que no rechaza structs/impl antes de consultar al backend.

## Límites expresos

No se anuncia Rust completo: macros de usuario, crates, unsafe/FFI, host IO, red, procesos y concurrencia permanecen denegados. Construcciones que el observador no representa devuelven diagnóstico de modelo; no se inventa una traza parcial válida. Traits/genéricos y construcciones adicionales requieren casos propios antes de anunciar soporte.

Los punteros y movimientos son observaciones dinámicas. La representación MIR no exporta regiones NLL ni el conjunto general de permisos de préstamos; conserva la validez real de rustc y no presenta tags Miri como hechos estáticos. La tabla y el inspector no prometen ABI, capacidad física de String/Vec ni direcciones del host. El cursor de stdin cuenta bytes leídos del descriptor virtual; std puede leer por adelantado.

Se mantienen 2 s de evaluación, 500 snapshots y salida stdout+stderr combinada de 64 KiB; además 2 millones de instrucciones, 128 frames internos, valores de profundidad 64/10.000 nodos y traza de 8 MiB. Un programa válido que exceda estos límites falla de forma controlada. Estos tests no son una auditoría completa del kernel/Miri, ni demuestran TLS público, recuperación del host ante caída ni el cierre completo C4/I2.

## Corrección de Scanner y Rc/Weak (12 de diciembre)

La [evidencia nueva](../../calidad/observador-scanner-rc.md) sustituye el presupuesto de traza anterior: 16 MiB públicos, 15 MiB MIR y 17 MiB worker. Permanecen los 2 s de modelo y 500 snapshots. Los dos programas de Iván completan análisis reales; sin stdin, Scanner devuelve un diagnóstico de panic. Se retiró Vista textual por petición del usuario, conservando las tablas accesibles de Memoria y Lifetimes.
