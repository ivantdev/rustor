# Operación del backend con Podman

La API y el runner del rol B implementan los presupuestos de este documento. El perfil efectivo debe validarse con el worker y la imagen del rol C. Los contenedores comparten el kernel del host.

## Topología adoptada

```mermaid
flowchart LR
    Web[Navegador] -->|HTTPS| API[Contenedor API: Rust y Axum]
    API -->|Socket Unix de protocolo limitado| Runner[Host: runner Rust privado]
    Runner -->|Podman rootless| Job[Contenedor efímero de análisis]
    Job --> Parse[Parser Rust y allowlist]
    Parse --> Compiler[rustc: metadata y diagnósticos]
    Compiler --> Model[Motor Rust: snapshots]
```

La API está en un contenedor. El runner es un servicio de confianza en el host Linux, bajo una cuenta dedicada sin privilegios root que solo administra trabajos. La API monta únicamente el directorio del socket Unix de nuestro protocolo, con permisos mínimos; nunca el socket de Podman, su almacenamiento o el directorio personal del runner. El despliegue comprobará mapeos de UID/GID y etiquetas SELinux del montaje sin desactivar SELinux globalmente.

El runner admite únicamente analizar fuente y cancelar un ID interno. No acepta imágenes, comandos, rutas, montajes, flags ni IDs arbitrarios para destruir contenedores. Valida tamaño y admisión por su cuenta; crea IDs, receta y deadline. El socket no se publica por TCP. La cuenta de trabajos no debe ser propietaria de servicios ajenos ni contener credenciales del proyecto.

Cada análisis ocurre en un contenedor separado de la API; no comparte pod, red, PID o IPC con ella. El runner crea estos contenedores en el host. Ejecutar Podman dentro de un contenedor también es posible, pero añade configuración de namespaces, almacenamiento y permisos; no se usará `--privileged` para resolverlo. Montar el socket del host permite controlar Podman como su usuario, aunque el cliente esté dentro de un contenedor; eso no es aislamiento adicional.

## Qué se ejecuta en el trabajo

1. Un worker Rust recibe una petición JSON acotada por stdin, conserva los bytes de fuente y calcula su hash.
2. Analiza con el adaptador Rust de `syn`, construye el AST compartido y aplica la allowlist.
3. Escribe únicamente `/work/main.rs` y llama a `rustc` con argumentos fijos como array, sin shell: edición 2021, metadata, diagnósticos JSON y salida bajo `/work`.
4. Si compila, el motor Rust genera snapshots completos; si falla, se devuelven diagnósticos, no una traza válida.
5. El runner recoge salida limitada, registra resultado y elimina contenedor y recursos temporales.

El worker es código del proyecto, no el binario del usuario. La primera versión no ejecuta programas nativos arbitrarios. El parser y el motor están dentro del trabajo acotado para que un timeout pueda terminar el proceso completo; envolver cálculo bloqueante en `spawn_blocking` y cancelar su Future no garantiza detenerlo.

## Programas permitidos y dependencias

- Un archivo UTF-8, `fn main()`, edición 2021 y solo las operaciones de la [allowlist](../proyecto/contexto-y-alcance.md).
- Sin crates de terceros ni descarga/instalación de librerías por solicitud. Solo las operaciones admitidas de la biblioteca estándar incluida en la toolchain.
- No se aceptan `Cargo.toml`, `Cargo.lock`, `build.rs`, plugins, proc-macros, archivos adicionales ni rutas proporcionadas por el cliente. Se invoca `rustc`, no Cargo.
- Se rechazan `extern crate`, `use`, módulos, atributos, `include!`, `include_str!`, `include_bytes!`, macros propias/desconocidas y cualquier nodo o combinación no permitida. `println!` es una excepción de sintaxis validada explícitamente; no habilita macros arbitrarias.
- La imagen contiene toolchain y worker previamente construidos. Las dependencias del propio servicio se instalan solo durante su build, con lockfiles; esto es distinto de admitir dependencias en el programa educativo.
- Sin acceso a red, archivos del host, secretos, FFI, `unsafe`, procesos o hilos del programa. La allowlist y el aislamiento se complementan.

`--network=none` limita la red del trabajo, pero no impide al host descargar una imagen antes de iniciarlo. Por eso las imágenes se preparan previamente, se fijan por digest y los trabajos usan `--pull=never`.

## Perfil fijo del contenedor de análisis

El runner construye la receta en `crates/runner/src/podman.rs`. La puesta en marcha con la imagen real requiere las comprobaciones de C4.

| Control | Configuración prevista |
| --- | --- |
| Identidad | Podman rootless, espacio de usuarios propio y worker con UID/GID `10001:10001` |
| Red y namespaces | `--network=none`; namespaces privados y `--ipc=none` para omitir el montaje de `/dev/shm` |
| Privilegios | `--cap-drop=ALL`, `--security-opt=no-new-privileges`; seccomp y SELinux/AppArmor habilitados según host |
| Sistema de archivos | `--read-only --read-only-tmpfs=false`; sin bind mounts de fuente/proyecto; stdin entrega la fuente |
| Temporal | Solo `/work` escribible: tmpfs 64 MiB, `nodev,nosuid,noexec`, propietario del worker; `TMPDIR=/work` |
| Recursos | `--cpus=1 --memory=512m --pids-limit=64`; 64 MiB adicionales de swap, verificados con `memory.swap.max` |
| Duración | `--timeout=15` para el contenedor completo y watchdog independiente del runner |
| Imagen y salida | Digest de la imagen de la plataforma, `--pull=never`, reinicio desactivado y captura acotada por pipes con `--log-driver=none` |

El `noexec` de `/work` es compatible con emitir metadata; no con ejecutar un binario allí. El sysroot queda legible y la imagen es inmutable. El perfil debe probarse con el compilador real antes de afirmar que funciona.

Se exige Linux con cgroups v2 y delegación efectiva de controladores CPU, memoria y PIDs para el usuario rootless. No basta con que Podman acepte flags: se verifican los límites efectivos y pruebas de agotamiento. Si falta soporte, el runner no admite trabajos y health comunica indisponibilidad; no se reintenta quitando controles.

## Presupuestos iniciales

| Recurso | Límite inicial |
| --- | --- |
| Cuerpo HTTP JSON / fuente | 64 KiB / 16 KiB UTF-8 |
| Nodos AST / anidamiento admitido | 2.000 / 32; el parser además está acotado por tiempo y contenedor |
| Parseo y normalización | 1 s de pared |
| Compilación rustc | 10 s de pared |
| Motor / snapshots | 2 s de pared / 500 snapshots |
| Trabajo completo | 15 s de pared; 1 CPU; 512 MiB RAM; 64 PIDs/hilos; temporal 64 MiB |
| stdout didáctico / salida rustc | 64 KiB / 256 KiB combinados entre stdout y stderr |
| Traza JSON / salida total del worker | 8 MiB / 9 MiB sin comprimir |
| Admisión global de trabajos | 2 activos y 4 en espera; el runner aplica el límite aunque haya varias conexiones API |
| Espera máxima / solicitud completa | 2 s en cola / 20 s desde recepción, incluyendo preparación y respuesta |
| Limpieza tras ordenar terminación | 5 s con Podman disponible; si falla se cierra admisión y se comunica indisponibilidad |
| Barrido de trabajos huérfanos | Al arrancar y cada 30 s; se aplica el presupuesto de limpieza al detectar un trabajo vencido |

Los plazos de limpieza y barrido se concretan al escribir las specs para hacer verificable R16; también son presupuestos de diseño pendientes de medir. Los presupuestos de fases están dentro del total; no se suman a los 15 s. El deadline de solicitud puede agotar antes el presupuesto de otra fase. Cola llena o espera agotada devuelve 429; timeout de trabajo devuelve 504; agotamiento de memoria, salida o snapshots devuelve 422 `analysis_limit_exceeded`; fallo del aislamiento devuelve 503. No presentar esos fallos como errores de Rust.

El límite de CPU controla tasa, no duración; se necesitan ambos. El temporal tmpfs también consume memoria del trabajo. Limitar stdout no basta si se almacena sin límite en logs: deshabilitar el logging de contenido del contenedor y cortar la captura al superar el presupuesto. El host necesita reservar recursos para dos trabajos, API, runner y runtime, y limitar retención de logs/metadatos.

## Cancelación, fallos y limpieza

La API propaga cierre de conexión y deadline al runner. El runner conserva el ID real de contenedor desde su creación; ante cancelación o límite termina y elimina todo el contenedor, no solo el proceso cliente `podman` ni el Future HTTP. El timeout de `rustc` termina su proceso y, si la limpieza no queda confirmada, fuerza la eliminación del trabajo completo.

Conservar el resultado de salida/OOM antes de eliminar permite distinguir error de compilación, recursos y fallo de infraestructura. Los streams se drenan o cortan de forma controlada para evitar bloqueos. La liberación del cupo ocurre después de confirmar limpieza, con un presupuesto operativo acotado separado del tiempo de respuesta.

Cada contenedor lleva etiquetas internas y fecha de creación. Al arrancar el runner y periódicamente, se eliminan sus trabajos huérfanos por ID/etiqueta y antigüedad; nunca se usa `podman system prune` sobre recursos ajenos. El watchdog y `--timeout` se complementan si se cae la API o el runner.

## Protocolo Unix del runner

Cada trama contiene cuatro bytes de longitud sin signo en orden de red y un objeto JSON UTF-8 de esa longitud. Una conexión privada sirve para una consulta `health` o un análisis. La primera petición usa `operation` como discriminante.

| Mensaje de API a runner | Campos adicionales |
| --- | --- |
| `health` | Ninguno |
| `analyze` | `request` del contrato HTTP y `deadlineUnixMs` absoluto |
| `cancel` | `jobId` que el runner entregó en esa conexión |

El runner responde con `kind: health` y `profile` (versiones o nulo), `kind: admitted` con `jobId`, `kind: analyzed` con el resultado del worker o `kind: failed` con un código del contrato. Un `cancel` con otro ID no cambia el trabajo ajeno. El EOF también cancela. El límite de entrada es `6 × 16 KiB + 2 KiB` para el formato JSON. Las tramas de control admiten hasta 1 KiB y la respuesta final hasta `9 MiB + 2 KiB`. Una longitud inválida se rechaza antes de reservar el cuerpo.

El job recibe por stdin una trama con `request`, `jobId` y `deadlineUnixMs`. Su stdout entrega un objeto JSON `trace`, `diagnostics` o `failed`; stderr se drena dentro del mismo presupuesto y se descarta. El supervisor crea y conserva el ID real del contenedor, confirma su eliminación y retiene el cupo si la limpieza sigue pendiente. El barrido siguiente vuelve a verificar esos IDs y restaura admisión cuando el perfil es válido.

## Ejecución local y ensamblaje

Construir la API y el runner con `cargo build --workspace --locked`. Ejecutar las pruebas de [bootstrap](../../README.md#verificación-local-del-backend) con permiso para abrir sockets Unix y TCP en loopback.

- **Lenguaje y compilación.** El binario `rustor-job` enlaza `rustor-language`, `rustor-compiler` y `rustor-engine`. `probe` comprueba los controles efectivos y analiza un `main` vacío con los adaptadores reales antes de informar versiones. `analyze` verifica el perfil antes de leer la fuente y ejecuta parseo, compilación y modelo con sus respectivos plazos. El adaptador de compilación escribe y elimina los artefactos en `/work` y distingue diagnósticos, límites, timeout e indisponibilidad.
- **Imagen y servicio del runner.** La imagen instala `rustor-job` como `/usr/local/bin/rustor-job` y contiene el sysroot de la toolchain fijada. `RUSTOR_RUSTC` permite que la configuración de la imagen indique la ruta absoluta al compilador real. Por defecto se usa `/usr/local/bin/rustc`. `RUSTOR_JOB_IMAGE` apunta al digest local de la imagen de la plataforma. Ejecutar `target/debug/rustor-runner` bajo la cuenta rootless dedicada con `RUSTOR_RUNNER_SOCKET` apuntando a una ruta absoluta dentro de un directorio propio (por ejemplo, modo `0750`). El runner crea el socket con modo `0660`. Mantener una instancia por cuenta y almacenamiento Podman.
- **API.** Ejecutar `target/debug/rustor-api` con `RUSTOR_RUNNER_SOCKET` apuntando al mismo socket. `RUSTOR_API_ADDR` vale `127.0.0.1:3000` por defecto. La integración con el contenedor y el proxy define la dirección de escucha adecuada. `curl -i http://127.0.0.1:3000/api/v1/health` muestra si el runner e imagen están disponibles.

La API y el runner pueden arrancar cuando falta la imagen o Podman. En ese estado `/api/v1/health` y una petición válida a `/api/v1/analyze` responden 503. Las pruebas de sockets incluyen un runtime de test que enlaza los tres adaptadores reales para fixtures de move y uso tras move. La comprobación del ciclo de vida con la imagen Podman se registra en C4 e I1/I2.

## Publicación y privacidad

Despliegue previsto: host Linux con Podman rootless, API en contenedor gestionado por systemd/Quadlet y runner privado como servicio de usuario. HTTPS y frontend/API en el mismo origen; proxy Vite para desarrollo. En macOS/Windows, Podman Machine proporciona una VM Linux: se debe verificar allí el perfil, no asumir equivalencia con producción. Proveedor y gasto siguen pendientes.

Los logs contienen IDs internos, fase, duración, versiones y resultado, sin fuente, stdout ni diagnósticos que reproduzcan el código. La UI informa del envío al backend. No hay persistencia de programas. Health distingue API disponible, runner disponible y perfil de aislamiento verificado. Imagen ausente o controles no disponibles implica 503.

## Validación necesaria antes de desplegar

- Compilación válida, errores reales y rechazo de crates/build scripts/includes antes de compilar.
- Timeout de fase y total, saturación, límites de entrada/salida y cancelación con cliente desconectado.
- Pruebas de CPU, memoria, PIDs y temporal con helpers confiables de test que no están expuestos en la API pública.
- Falta de red, socket de Podman, montajes del proyecto, secretos y privilegios en el trabajo.
- Caída de API/runner, eliminación de huérfanos y ausencia de temporales tras éxito o fallo.
- Corpus completo dentro de los presupuestos sin desactivar controles; registrar versiones y configuración efectiva.
- Instalación local reproducible desde un entorno limpio.

Fuentes consultadas: [opciones y límites de podman run](https://docs.podman.io/en/latest/markdown/podman-run.1.html), [seguridad del socket Podman](https://docs.podman.io/en/latest/markdown/podman-system-service.1.html), [Podman dentro de un contenedor](https://www.redhat.com/en/blog/podman-inside-container), [Quadlet](https://docs.podman.io/en/latest/markdown/podman-systemd.unit.5.html), [cancelación de spawn_blocking](https://docs.rs/tokio/latest/tokio/task/fn.spawn_blocking.html), [JSON de rustc](https://doc.rust-lang.org/rustc/json.html). Las capacidades documentadas no son evidencia de un despliegue ya aislado.
