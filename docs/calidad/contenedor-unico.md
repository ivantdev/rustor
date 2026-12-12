# Contenedor único supervisado — 11 de diciembre de 2026

Encargo explícito de Iván: eliminar la dependencia de Podman y de un runner en el host; conservar la web en curso y ejecutar análisis con procesos supervisados dentro de un contenedor. Rama `feature/integration`, árbol de trabajo local sin commit. La decisión actualiza ADR-005, S04 P01–P06 y S07; el aislamiento es global al contenedor y el destino es uso local/controlado.

## Implementación

`rustor-api` sirve el bundle y `/api/*`, y arranca su supervisor interno. Ya no hay ejecutable runner del host, Caddy ni unidades Quadlet. `ProcessRuntime` crea un worker, temporal y grupo de procesos por análisis; transmite el protocolo acotado por stdin/stdout. Rustc y MIR usan ese temporal, sin rutas globales de fuente. Cancelación, deadline, salida excesiva, fallo y éxito pasan por limpieza antes de devolver cupo; una limpieza no confirmada retiene capacidad y deshabilita readiness. Un bloqueo exclusivo evita supervisores concurrentes sobre los mismos archivos.

Compose configura init, UID 10001, raíz readonly, capabilities vacías, no-new-privileges, 2 CPU/2 GiB sin swap adicional/256 PIDs y tmpfs noexec de 128 MiB. El worker hereda rlimits de CPU, archivo, descriptores y core. Estos controles no equivalen a una sandbox por solicitud. Health distingue `executionMode: supervised_processes` y `executionReady`; los esquemas, tipos y validadores generados se actualizaron conjuntamente.

## Evidencia ejecutada

- **S04-P02/P03/P05/P06:** `cargo test --locked --workspace`: 89 pruebas pasaron, un helper de subprocess se mantiene `ignored` porque lo invocan otras pruebas. Incluye worker de producción con rustc real, traza move y E0382; admisión de un activo/cuatro en cola; expiración, cancelación y retención de cupo durante limpieza; desconexión HTTP/Unix, shutdown; terminación de descendientes por cancelación, deadline, salida normal y caída del Future. Las pruebas controladas de supervisor no se presentan como ejecución del modelo MIR.
- **S04-P01/P06:** prueba del ejecutable `rustor-api` en un directorio temporal, con worker/binario compilador reales y bundle local: la API inició el supervisor sin servicio externo; health y su subcomando dieron éxito; move devolvió 5 snapshots, préstamos 21 y uso tras move E0382; SIGTERM terminó con código 0 y eliminó socket/trabajos. No incluía MIR ni límites externos de Docker.
- **S04-P01/P05:** prueba HTTP de estáticos: SPA, MIME JavaScript, caché de assets, headers, asset/API inexistentes y bloqueo de acceso fuera del directorio mediante traversal/symlink.
- `pnpm contracts:check`, `pnpm check:web` y las 10 pruebas de `@rustor/contracts-web` pasaron. El build web dentro de Docker pasó.
- `cargo clippy --locked --workspace --all-targets` pasó con dos advertencias existentes en `crates/contracts/src/validation.rs` (puntos y coma); la variante `-D warnings` no pasa por esas advertencias ajenas a este cambio. `cargo fmt`, `git diff --check`, sintaxis Bash y compilación de los scripts Python comprobados.

## Comprobación de imagen completa

Build y arranque nativos Linux arm64 completados en Docker Desktop del Mac. Imagen local `rustor:local`, aproximadamente 1,41 GB sin comprimir, con compilador y sysroot incluidos. La imagen final no contiene Node/Cargo/cachés de construcción. El puerto 8088 pertenece a una aplicación ajena; Rustor permanece saludable en `http://127.0.0.1:18088`, sin modificar esa aplicación.

Comandos ejecutados desde la raíz (con `RUSTOR_VERIFY_URL=http://127.0.0.1:18088` y `RUSTOR_WEB_PORT=18088` para los smokes):

```sh
docker compose build
docker compose up --detach --wait --wait-timeout 90
python3 infra/containers/verify-container.py
python3 infra/containers/verify-analysis.py
python3 infra/containers/verify-extended.py
python3 infra/containers/verify-lifecycle.py
```

- **S04-P01/P02/P06:** imagen construida desde fuente, health 200 con MIR real, web estática del bundle y API en un solo contenedor. En reposo solo están `docker-init` y `rustor-api`; no hay worker ni servicio del host persistentes.
- **S04-P04:** `verify-container.py` comprobó inspect y cgroups efectivos: usuario 10001, init, readonly, capabilities vacías, no-new-privileges, ningún bind mount/socket del motor, memoria 2 GiB, swap adicional 0, cuota 2 CPU, PIDs 256 y tmpfs 128 MiB/noexec/nodev/nosuid/0700. Se leyó además `/proc/<worker>/limits` durante un trabajo real: CPU 15 s, archivo 67.108.864 bytes, descriptores 128 y core 0. No se forzó OOM global ni saturación de PIDs; las cuotas se comprobaron por configuración y archivos efectivos del kernel.
- **S04-P02/P06:** move (5 snapshots), préstamos (21), E0382 real; árbol binario (289 snapshots y stdout esperado), otro ADT, stdin con LF/CRLF/EOF, Unicode/BOM y rangos exactos, tipos de usuario, identidades al sombrear, movimientos parciales y print sin salto. El árbol terminó en 0,408 s y los casos de stdin en 0,059–0,078 s en esta pasada; no son garantías de rendimiento.
- **S04-P03/P05/P06:** denegaciones de capacidades, bucles/EOF/recursión/stdout acotados y capacidad recuperada tras límites. Una traza retenida por el cliente no dejó jobs activos. La desconexión HTTP eliminó el temporal en 0,082 s; el análisis MIR siguiente terminó correctamente. La limpieza de grupo debe confirmarse antes de eliminar ese temporal y devolver capacidad.
- **S04-P03/P05/P06:** con un análisis MIR activo (`ShutdownSentinel`), `docker compose stop --timeout 25 app` produjo salida 0 en 0,180 s, sin OOM. `docker compose up --detach --wait --no-build` volvió a verificar MIR; no quedaron temporales de jobs. Las cadenas distintivas de fuente/stdin no aparecieron en los logs de aplicación.
- **Portabilidad:** el enlace ARM64 de MIR necesitó `LIBRARY_PATH` apuntando a la biblioteca LLVM que ya incluye la toolchain. No se instalaron las herramientas LLVM de inspección. El origen oficial S3 completó los archivos que el CDN dejaba a medias; rustup conserva verificación de checksums y fecha fijada. Las descargas usan caché persistente y concurrencia acotada. El runtime no descarga nada durante análisis.
- **Red:** Docker no pudo reservar otra subred porque sus pools ya estaban agotados. La configuración final de un servicio usa el bridge existente y publica solo en localhost; no se borraron redes ni se cambiaron los pools del host.

Las pruebas de navegador del rediseño son las de su evidencia anterior; no se repitieron aquí. La frontera sigue siendo el contenedor compartido, para uso controlado. Revisión humana/cruzada académica pendiente; no se declara cerrada la entrega completa del curso.
