
# Rustor

**Visualizador de propiedad, préstamos y memoria en Rust.**

Rustor permite escribir un programa, analizarlo y recorrer su ejecución paso a paso. El código y la memoria se muestran juntos: puedes seguir un movimiento, ver a qué apunta una referencia y revisar cómo cambian las variables entre llamadas y ámbitos.


![Editor de Rustor junto a las tablas de ámbitos, stack y heap, con conexiones de propiedad y referencias](docs/imagenes/memoria.png)

*Un `String` se mueve de `original` a `mensaje`; `copia` conserva su propia asignación y `referencia` apunta a `mensaje`.*

## Equipo

**Asignatura:** Lenguajes de programación  
**Profesor:** Felipe Restrepo  

**Estudiantes:**  
- Nelson Ivan Castellanos Betancourt
- David Sebastian Hurtado Sanchez
- Juan Camilo Rosero Santisteban

---

## Material de entrega

El [manual en texto plano](README.txt) explica la compilación y el uso. La [presentación del equipo](<Presentación RUSTOR.pdf>) se incluye en formato PDF.

## Ejecutar

Se necesita **Docker Engine con Compose v2**. En macOS se puede usar Docker Desktop. Desde la raíz del repositorio:

```sh
./infra/containers/dev.sh up
```

Abre **http://localhost:8088**. El comando construye la imagen y espera a que el servicio esté listo para analizar código. La primera construcción descarga las dependencias y prepara el compilador; las siguientes reutilizan las cachés.

Todo se ejecuta en **un solo contenedor**: web, API y procesos de análisis supervisados. No hace falta instalar Rust, Node.js o pnpm en el equipo para usar la aplicación, ni mantener un runner en el host.

```sh
./infra/containers/dev.sh status   # estado del servicio
./infra/containers/dev.sh logs     # registros recientes
./infra/containers/dev.sh down     # detener el proyecto
```

Para usar otro puerto:

```sh
RUSTOR_WEB_PORT=18088 ./infra/containers/dev.sh up
```

En ese caso, abre http://localhost:18088 y conserva la misma variable al usar los demás comandos. Más detalles en el [manual de contenedores](infra/containers/README.md).

Para un servidor Linux con Podman y Quadlet, consulta [DEPLOY.md](DEPLOY.md) y la unidad [rustor.container](infra/quadlet/rustor.container).

## Usar Rustor

1. Escribe en `main.rs` o abre un ejemplo. Cada ejemplo tiene su propia pestaña y conserva su código, entrada y análisis.
2. Si el programa lee datos, prepáralos en **Input** antes de analizar. La entrada se envía completa y devuelve EOF al agotarse.
3. Pulsa **Analizar**. Los errores de compilación aparecen en **Diagnósticos**; la salida del programa, en **Consola**.
4. Recorre los pasos con los controles bajo el editor. También puedes saltar desde una línea ejecutada; si tiene varias ocurrencias, eliges cuál visitar.
5. Cambia entre **Memoria** y **Lifetimes** para seguir las relaciones o comparar los estados a lo largo de la ejecución.

En Memoria, las tablas se pueden arrastrar y recoger por separado. El heap contiene una tarjeta por asignación; los campos y las colecciones se despliegan para explorar su contenido. Las conexiones siguen ancladas a sus elementos al mover las tablas.

| Control | Acción |
| --- | --- |
| Rueda | Desplazamiento vertical del canvas |
| Mayús + rueda | Desplazamiento horizontal |
| Ctrl o ⌘ + rueda | Zoom alrededor del cursor |
| Mayús + clic o selección rectangular | Seleccionar varias tablas para moverlas juntas |

Editar conserva el último resultado visible y lo marca como pendiente de actualizar. El código, la entrada, las trazas y la distribución se guardan en el navegador. Desde **Más opciones** puedes exportar una traza JSON o importar una guardada.

Si un programa compila y falla durante la interpretación, quedan disponibles los pasos anteriores al fallo, la última memoria observada y el diagnóstico. Los errores de compilación no generan una ejecución nueva.

## Vista de Lifetimes

![Timeline de Rustor con los estados de original, copia, mensaje y referencia, sincronizado con la línea de código seleccionada](docs/imagenes/lifetimes.png)

La vista organiza los bindings por contexto y muestra una ventana de pasos. Puedes desplazarla, saltar a un paso y recoger grupos para trabajar con programas más largos. Las llamadas recursivas y los hilos tienen identidades separadas.

En las trazas MIR, esta vista representa **valores observados durante la ejecución**. No muestra las regiones NLL exactas del compilador. Cada snapshot registra la pila del hilo activo; un hueco mientras corre otro hilo no demuestra que el valor haya dejado de existir.

## Ejemplos incluidos

El selector de la aplicación abre estos programas editables:

| Ejemplo | Qué permite observar |
| --- | --- |
| [Propiedad](apps/web/src/features/examples/programs/propiedad.rs) | Move, clone, referencias y slices |
| [Préstamos](apps/web/src/features/examples/programs/prestamos.rs) | Referencias compartidas, mutables y ámbitos |
| [Tipos](apps/web/src/features/examples/programs/tipos.rs) | Enteros de distintos tamaños, tuplas, caracteres y slices |
| [Estructuras](apps/web/src/features/examples/programs/estructuras.rs) | Struct, Vec, Option y Box |
| [Ordenamiento](apps/web/src/features/examples/programs/ordenamiento.rs) | Ordenamiento por inserción y cambios en una colección |
| [Recursión](apps/web/src/features/examples/programs/recursion.rs) | Pila de llamadas y valores por invocación |
| [Hilos](apps/web/src/features/examples/programs/hilos.rs) | Transferencia de un vector a otro hilo y sincronización con join |

Hay programas adicionales en [examples/extended-language](examples/extended-language), entre ellos un árbol binario, un árbol con `Rc<RefCell<_>>` y `Weak`, y lectura de entrada estándar.

## Cómo se analiza el código

El trabajo de procesamiento de lenguajes se reparte entre el navegador y el backend:

1. **Análisis local.** Un Web Worker ejecuta el lexer y parser de ANTLR. Un Visitor construye el AST del núcleo didáctico y produce diagnósticos sin bloquear el editor. Las gramáticas están en [RustLexer.g4](packages/language-web/grammar/RustLexer.g4) y [RustParser.g4](packages/language-web/grammar/RustParser.g4).
2. **Validación en el backend.** La API recibe la fuente y la entrada, y el supervisor crea un proceso de análisis. El adaptador Rust usa `syn`, aplica la política de capacidades y comprueba el programa con `rustc`.
3. **Interpretación.** El núcleo tiene un motor didáctico propio sobre el AST. Los programas ampliados se interpretan sobre MIR con Miri y un observador de memoria adaptado de Aquascope. El borrow checker real sigue siendo el de Rust.
4. **Reproducción.** El backend devuelve una traza de snapshots. El navegador valida sus datos y los conserva para avanzar, retroceder o saltar de paso sin volver a ejecutar el programa.

La web usa **React, TypeScript, CodeMirror y React Flow**. La API y el supervisor usan **Rust, Axum y Tokio**. Los contratos compartidos definen las trazas, los diagnósticos y los rangos de código.

## Alcance y límites

Rustor incluye casos con funciones, structs e impl, recursión, colecciones, referencias, `Box`, `Rc`, `Weak`, `RefCell` e hilos interpretados. El soporte se comprueba con los [ejemplos y pruebas del repositorio](docs/calidad/tipos-documentos-y-contextos.md); no cubre todo Rust ni todas las APIs de su biblioteca estándar.

- Los programas no pueden instalar crates, acceder a archivos del host, usar red, crear procesos ni ejecutar `unsafe` o FFI.
- El análisis tiene límites de tiempo, instrucciones, snapshots y tamaño de traza. Alcanzar una cuota se informa como límite de recursos.
- Las ubicaciones de memoria son simbólicas. La visualización no es una captura de direcciones físicas de un binario nativo.
- La ejecución concurrente muestra una planificación observada; no explora todas las intercalaciones posibles.

El contenedor está pensado para uso local o controlado. La [documentación de operación](docs/arquitectura/operacion-backend.md) explica la frontera de aislamiento y los presupuestos vigentes.

## Desarrollo

Para trabajar con el código fuente, las versiones están fijadas en el repositorio:

| Herramienta | Versión |
| --- | --- |
| Rust del workspace | 1.98.1 · [rust-toolchain.toml](rust-toolchain.toml) |
| Node.js | 22.22.0 · [.node-version](.node-version) |
| pnpm | 12.29.0 · [package.json](package.json) |
| Rust del runtime MIR | nightly-2026-05-01 · se prepara dentro de Docker |

Para desarrollar la web con recarga automática, inicia el backend en el puerto que espera el proxy de Vite:

```sh
RUSTOR_WEB_PORT=8080 ./infra/containers/dev.sh up
pnpm install --frozen-lockfile
pnpm dev
```

Abre http://localhost:5173. El frontend de desarrollo envía `/api` al servicio de `localhost:8080`.

Comprobaciones desde la raíz:

```sh
pnpm check
pnpm lint
pnpm format:check
pnpm build
cargo test --workspace --locked
```

Las pruebas de sockets, supervisión y aislamiento requieren Linux. Con el contenedor levantado en el puerto predeterminado, puedes comprobar análisis reales por HTTP:

```sh
RUSTOR_VERIFY_URL=http://127.0.0.1:8088 python3 infra/containers/verify-extended.py
RUSTOR_VERIFY_URL=http://127.0.0.1:8088 python3 infra/containers/verify-interrupted.py
```

Si cambias los contratos Rust, regenera y comprueba sus tipos y validadores web con `pnpm contracts:generate` y `pnpm contracts:check`. La gramática generada ya está versionada; Java solo es necesario para regenerar ANTLR.

## Organización del repositorio

```text
apps/web/               Editor, canvas, timeline y reproducción
packages/language-web/  Gramáticas ANTLR, Visitor y análisis en Web Worker
packages/contracts-web/ Tipos y validadores compartidos con la web
crates/                 API, supervisor, compilador, lenguaje, contratos y motor
tools/mir-runtime/      Intérprete MIR y observador de memoria
examples/               Programas de prueba y resultados de referencia
docs/                   Arquitectura, decisiones y evidencia de validación
infra/containers/       Arranque y verificaciones del contenedor
```

El [índice de documentación](docs/README.md) reúne las decisiones y los informes. Para profundizar: [contratos](docs/arquitectura/contratos.md), [runtime MIR](tools/mir-runtime/README.md) y [pruebas de ejecución interrumpida](docs/calidad/trazas-interrumpidas.md).

## Referencias y código reutilizado

La visualización toma como referentes educativos a Python Tutor, Aquascope y RustViz. El runtime reutiliza código de Aquascope y Miri; su procedencia, adaptaciones y licencias se registran en [UPSTREAM.md](tools/mir-runtime/UPSTREAM.md). La base de la gramática ANTLR se documenta en [PROVENANCE.md](packages/language-web/grammar/PROVENANCE.md).
