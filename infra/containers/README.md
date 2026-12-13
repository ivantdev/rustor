# Rustor en un solo contenedor

El contenedor incluye la web compilada, API Axum, supervisor interno, worker Rust, rustc y motor MIR con su sysroot. No requiere Podman, systemd, runner en el host, Node, pnpm ni Rust instalados fuera. Docker Desktop en macOS proporciona la VM Linux; no se montan sockets del motor ni carpetas del proyecto.

En servidores Linux se puede administrar esa misma imagen con Podman rootless y Quadlet. La [guía de despliegue](../../DEPLOY.md) y la [unidad de contenedor](../quadlet/rustor.container) conservan el supervisor dentro del contenedor y los límites de este perfil.

## Arranque

Desde la raíz, con Docker Engine y Compose v2 disponibles:

```sh
docker compose up --build --detach --wait
```

Abrir <http://127.0.0.1:8088>. También se puede usar `./infra/containers/dev.sh up`. El arranque espera a que un worker complete un análisis real de prueba, incluido MIR. Si falla, consultar `docker compose logs`; no se sustituye el backend por una demo.

```sh
./infra/containers/dev.sh status
./infra/containers/dev.sh logs
./infra/containers/dev.sh down
```

`RUSTOR_WEB_PORT=8090` cambia el puerto loopback; mantener la variable en los comandos posteriores. El proyecto Compose se llama `rustor`: una instancia por proyecto Docker; para otra instancia usar `docker compose -p otro-nombre` y otro puerto. `down` elimina únicamente esa instancia, conserva imágenes/cachés y no hace prune.

`up web`, `up rust`, `build web` y `build rust` se conservan como alias compatibles. Todos producen la misma imagen; BuildKit reutiliza las etapas que no cambiaron. Cargo y pnpm mantienen cachés independientes. La etapa MIR solo se recompila al cambiar su código/toolchain. El runtime final excluye Node, Cargo, fuentes del proyecto y cachés de construcción. El tamaño principal corresponde al compilador y al sysroot, preparados durante el build; no hay descargas durante una solicitud. Nightly se descarga del origen oficial `static-rust-lang-org.s3.amazonaws.com`, con checksums de rustup; el argumento de build `RUSTUP_DIST_SERVER` permite elegir `https://static.rust-lang.org` u otro endpoint del despliegue. El origen directo evita las transferencias incompletas observadas en el CDN durante la comprobación en este Mac.

## Procesos y límites

La API sirve `/`, los assets y `/api/*` en el mismo origen, sin un proxy adicional. Al ser un único servicio usa el bridge existente de Docker, sin reservar otra subred por proyecto; solo publica el puerto loopback del host. Inicia el supervisor como una tarea interna; su socket Unix privado permanece dentro de `/work/run`. Un worker `rustor-job` por análisis hereda un grupo de procesos nuevo. Parser, rustc y MIR usan un directorio exclusivo `job-*` bajo `/work/jobs`.

| Control | Configuración |
| --- | --- |
| Ejecuciones simultáneas | 1 activa, hasta 4 en cola; espera de cola de 2 s |
| Plazo | 15 s por trabajo, 20 s por solicitud, hasta 5 s de limpieza |
| Salida del worker | 65 MiB combinados; no publica una traza parcial |
| Límites del worker | CPU 15 s por proceso, archivo 64 MiB, 128 descriptores, core dumps desactivados |
| Contenedor completo | 2 CPU, 2 GiB RAM sin swap adicional, 256 PIDs |
| Escritura | Raíz readonly; `/work` tmpfs de 128 MiB, noexec/nodev/nosuid, UID 10001, modo 0700 |
| Privilegios | Usuario 10001:10001, sin capabilities, no-new-privileges |
| Terminación | Init de Docker recolecta descendientes; SIGTERM cancela y espera limpieza; Docker impone la parada final |

Al desconectarse el cliente, vencer el plazo o agotarse la salida, el supervisor termina el grupo completo, espera su desaparición y borra el directorio antes de liberar capacidad. También limpia los descendientes que sobrevivan a una salida normal del worker. Una limpieza no confirmada cierra la admisión hasta que mantenimiento la resuelva. El almacenamiento tiene un bloqueo exclusivo para impedir dos supervisores sobre el mismo directorio. Un arranque nuevo elimina directorios de trabajos anteriores, y reiniciar el contenedor descarta todo el tmpfs.

La frontera de aislamiento es **el contenedor completo**. Los trabajos comparten usuario, memoria/PIDs y espacio de red con la API. Los límites de RAM/CPU/PIDs son globales; los rlimits no crean una sandbox por trabajo. Esta configuración sirve para uso local o controlado. No equivale al aislamiento por solicitud anterior ni debe anunciarse como un servicio público para ejecutar código hostil. Miri tampoco constituye una frontera de seguridad. La política del lenguaje sigue rechazando capacidades no admitidas.

## Salud y comprobación

`/healthz` informa vida de la API; `/api/v1/health` devuelve 200 únicamente tras verificar el worker/toolchain, con `executionMode: "supervised_processes"` y `executionReady: true`. `runnerAvailable` indica conexión al supervisor interno; no significa que exista un servicio del host. Las versiones efectivas del worker son nulas hasta verificarlo. Health no lanza un compilador por consulta.

Con el contenedor iniciado y Python 3 disponible para los smokes opcionales:

```sh
python3 infra/containers/verify-container.py
python3 infra/containers/verify-analysis.py
python3 infra/containers/verify-extended.py
python3 infra/containers/verify-lifecycle.py
```

`RUSTOR_VERIFY_URL` permite cambiar el origen. El último smoke requiere no tener otros análisis activos y usa `docker compose exec` para comprobar que desaparecen los directorios temporales después del éxito y de una desconexión HTTP. Los smokes no requieren runner ni almacenamiento de jobs en el host. Las pruebas Rust adicionales cubren cola, cancelación, timeout, salida y limpieza del árbol de procesos. La evidencia concreta se registra en el tablero y en [operación](../../docs/arquitectura/operacion-backend.md).
