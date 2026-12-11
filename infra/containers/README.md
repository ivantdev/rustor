# Build y arranque local con contenedores

El `Dockerfile` de la raíz sustituye los tres Containerfiles de empaquetado anteriores. Construye desde fuente y separa cuatro objetivos: `web`, `api`, `job` y `runner-export`. Los archivos `.dockerignore` y `.containerignore` limitan el contexto a las entradas necesarias; no incluyen `.git`, credenciales, `node_modules`, artefactos del host ni la caché Cargo local.

## Arranque

Prerrequisitos: Linux, Bash, gestor systemd del usuario (`systemd-run`/`systemctl`), Podman rootless con almacenamiento overlay, cgroups v2 con CPU/memoria/PIDs delegados, rangos subordinados UID/GID disponibles y `curl`. La red rootless debe funcionar, incluido el dispositivo TUN del kernel si se usa pasta. No ejecutar con `sudo`. El runner Linux exportado necesita una libc del host compatible con Debian Bookworm (glibc >= 2.36); no es un binario para hosts musl. No se requiere Node, pnpm ni Rust instalados en el host.

Desde la raíz:

```sh
./infra/containers/dev.sh up
```

Abrir `http://127.0.0.1:8088`. El primer build descarga bases y dependencias; los siguientes reutilizan capas y cachés. El comando comprueba `/api/v1/health` al terminar. Un fallo de health deja los servicios disponibles para consultar sus logs y no convierte el análisis en una demo.

```sh
./infra/containers/dev.sh up web   # después del primer up: solo web
./infra/containers/dev.sh up rust  # después del primer up: API, job y runner
./infra/containers/dev.sh build web
./infra/containers/dev.sh build rust
./infra/containers/dev.sh status
./infra/containers/dev.sh logs
./infra/containers/dev.sh down
```

`down` detiene únicamente los contenedores etiquetados para este checkout y su runner registrado; no borra imágenes/cachés ni hace prune. El runner usa un servicio transitorio de systemd del usuario, identificado por el checkout y con logs en el directorio privado de ejecución. Sigue activo al terminar el comando o cerrar la terminal; para detenerlo se usa `down`. No se instala ni habilita una unidad permanente. Se conserva la parada de los PID de arranques anteriores con `nohup`. No iniciar otro runner que administre jobs de Rustor con el mismo almacén de jobs.

Variables opcionales:

| Variable | Valor predeterminado | Uso |
| --- | --- | --- |
| `RUSTOR_WEB_PORT` | `8088` | Puerto loopback publicado por Caddy; usar el mismo en todos los comandos |
| `RUSTOR_DEV_DIR` | `${XDG_RUNTIME_DIR:-/tmp}/rustor-dev-<uid>` | Directorio absoluto privado para socket, PID y log del runner |
| `RUSTOR_BUILD_NETWORK` | `host` | Red de los procesos de build; no afecta a los jobs ni a la red de los servicios |

El build usa red del host para resolver dependencias del propio proyecto, incluso si pasta/TUN no está disponible durante el build. Los programas recibidos por la API conservan `--network=none`, `--pull=never` y el perfil fijo del runner. El comando `up` devuelve un código distinto de cero cuando health sigue fallando tras los reintentos; `status` también propaga el fallo HTTP. Este script es para desarrollo local; las cuentas dedicadas, TLS público y las unidades persistentes de producción siguen requiriendo su configuración operativa.

## Qué se reutiliza

| Cambio | Build afectado | Caché conservada |
| --- | --- | --- |
| Código web o paquetes TypeScript compartidos | Bundle Vite y capa estática | Rust completo y dependencias pnpm |
| `package.json`, lockfile o configuración pnpm | Instalación web y bundle | Store pnpm, incluidos paquetes ya descargados; Rust completo |
| Código de `crates/` | Cargo y binarios Rust | Dependencias/artefactos Cargo, runtime MIR y frontend completo |
| `tools/mir-runtime/` | Intérprete y capa job | Toolchain/sysroot nightly, caché Cargo MIR y frontend completo |
| `Cargo.toml`, `Cargo.lock` o toolchain | Resolución/build Rust | Registry/git/target de Cargo cuando sean compatibles; frontend completo |
| Solo `Caddyfile` | Configuración de la imagen web | Bundle Vite y Rust |
| Documentación | Ninguno | Todas las capas |

Cargo conserva `registry`, `git` y `target` en cache mounts con bloqueo. Los tres binarios se construyen una vez en la etapa común `rust-build`, se copian fuera del mount y se reutilizan para API/job/exportación. El build permite recuperar dependencias si el builder elimina el contenido de un cache mount, aunque conserve la capa de `cargo fetch`. Cambios en contratos compartidos pueden exigir regenerar `packages/contracts-web/generated/` con `pnpm contracts:generate`: esa actualización afecta legítimamente ambos lados. Los caches son locales al builder; usar otro engine o borrar su caché obliga a reconstruir. No usar `--no-cache` para iterar normalmente.

## Proxy y aislamiento

Caddy sirve el frontend y hace de reverse proxy hacia `api:8080` para `/api/*`. El navegador usa un solo origen; no necesita CORS ni conocer la dirección interna de la API. No hace falta un segundo nginx/Traefik para el uso local. Caddy escucha dentro de su contenedor en 8080 y solo se publica `127.0.0.1:8088` en el host.

API y web están en la red privada `rustor-dev`. La API monta únicamente el directorio del protocolo Unix del runner; no el socket Podman, almacenamiento ni fuentes del proyecto. Un namespace `keep-id` acotado mapea al UID 10001 de la API el usuario propietario del socket. Cada job usa su propio namespace `auto`, sin red ni montajes de fuente, con raíz readonly y tmpfs de 64 MiB. No se cambia el perfil ante un error de disponibilidad. Las imágenes compiladas de jobs se usan por digest y nunca se descargan por solicitud.

Los jobs tienen una base de metadatos separada en `infra/artifacts/jobs-storage` y su propio runroot. El script genera `jobs-storage.conf` en el directorio privado de ejecución y se lo pasa únicamente al runner mediante `CONTAINERS_STORAGE_CONF`. API/web y builds conservan el almacén habitual. El almacén de jobs consulta sus imágenes como `additionalimagestores` de solo lectura: no duplica capas ni pierde cachés. Esto evita que un contenedor con `keep-id` sin tamaño acotado, o el namespace predeterminado del propio frontend, reserve todos los IDs dentro de la misma base y bloquee los jobs `auto`. No prunear las imágenes compartidas mientras el runner las esté usando.

API/runner se construyen con Rust 1.98.1. El job incluye `nightly-2026-05-01`, rustc-dev y un sysroot Miri preparados en la etapa independiente `mir-toolchain`; `mir-build` tiene cachés Cargo separadas. No descarga componentes durante un análisis. `RUSTOR_RUSTC` apunta al compilador real dentro del sysroot, evitando que el proxy rustup necesite escribir en HOME. El smoke debe confirmar el funcionamiento bajo UID 10001 y `/work` noexec. Las ubicaciones de memoria mostradas por la aplicación siguen siendo simbólicas.

## Usar Docker para los builds

Docker con BuildKit acepta el mismo archivo:

```sh
docker build --target web -t rustor-web:dev .
docker build --target api -t rustor-api:dev .
docker build --target job -t rustor-job:dev .
docker build --target runner-export --output type=local,dest=infra/artifacts .
```

Las bases oficiales están fijadas por digest de índice multiarch, con Rust/Node acordes al repositorio. pnpm se instala con la versión exacta de `packageManager` del checkout. Los argumentos `RUST_IMAGE`, `API_RUNTIME_IMAGE`, `NODE_IMAGE` y `CADDY_IMAGE` permiten actualizar bases explícitamente; al hacerlo se deben volver a comprobar versiones, ABI, licencias y perfil.

El arranque del proyecto usa Podman, como define S04. Docker y Podman mantienen almacenes separados: una imagen construida en Docker no aparece automáticamente en Podman. Usar `dev.sh` construye directamente en el almacén que usa el runner; no se introduce Docker-in-Docker ni se monta el socket Docker/Podman en la API.

## Diagnóstico del host

- **`Failed to open() /dev/net/tun: No such device`:** el kernel no ofrece TUN operativo, aunque exista el nodo de dispositivo. Comprobar el módulo TUN y que kernel/módulos instalados coincidan; en un Linux convencional el administrador puede cargarlo con `sudo modprobe tun`. Un error de módulo inexistente exige reparar esa instalación o arrancar el kernel correspondiente. El script no modifica el kernel ni usa red host para los servicios como alternativa.
- **`not enough unused IDs in user namespace`:** ejecutar el script actualizado, que separa los metadatos de los jobs de los contenedores de servicios y de otras aplicaciones. Si persiste dentro del almacén exclusivo, comprobar `/etc/subuid`, `/etc/subgid` y jobs retenidos. Los namespaces `auto` necesitan rangos suficientes para dos trabajos simultáneos. Producción debe usar una cuenta dedicada; no borrar contenedores ajenos ni reducir el aislamiento.
- **`runner_unavailable` / health 503:** consultar `dev.sh logs`; comprobar imagen por digest, cgroups, subuids y sysroot. Health de `/healthz` confirma solo Caddy; `/api/v1/health` comprueba el backend.
- **Puerto ocupado:** definir, por ejemplo, `RUSTOR_WEB_PORT=8090` tanto en `up` como en `status`. La API no publica un puerto del host.

## Evidencia y límites

Con el stack iniciado, este smoke opcional usa Python 3 (solo biblioteca estándar) para atravesar Caddy, API, socket Unix y jobs reales con tres fixtures confiables:

```sh
python3 infra/containers/verify-analysis.py
python3 infra/containers/verify-extended.py  # MIR, stdin, tipos, capacidades y límites
python3 infra/containers/verify-lifecycle.py # ejecutar sin otros análisis activos
```

Comprueba health 200 con perfil verificado, move/préstamos con snapshots y diagnóstico de compilación E0382, además de fuente, hash y revisión. El segundo script prueba el árbol, un segundo ADT, stdin/EOF/CRLF, movimientos parciales, denegaciones y límites reales. Se puede ejecutar por grupos con `RUSTOR_VERIFY_GROUP=core|types|policy|compiler-policy|limits|input`. No reemplaza revisión semántica ni auditoría completa. Ver [evidencia S08](../../docs/specs/008-lenguaje-ampliado/evidencia-integracion.md).

La ejecución de esta tarea se registra en `docs/specs/tareas.md`, bajo la reserva C4 del 11 de diciembre de 2026. Build y caché no equivalen a aislamiento probado: C4/I1/I2 permanecen abiertos hasta demostrar el recorrido completo, agotamiento, cancelación, huérfanos y privacidad de logs con el perfil real. Las unidades de `infra/systemd/` siguen siendo ejemplos y no se instalan mediante este script.

Referencias para la implementación: [caché Docker](https://docs.docker.com/build/cache/optimize/), [build Podman y exportación local](https://docs.podman.io/en/latest/markdown/podman-build.1.html), [pnpm en contenedores](https://pnpm.io/docker), [tmpfs y namespaces Podman](https://docs.podman.io/en/latest/markdown/podman-run.1.html).
