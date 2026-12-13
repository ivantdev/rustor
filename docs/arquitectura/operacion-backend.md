# Operación del backend supervisado

Por decisión explícita de Iván del 11 de diciembre de 2026, el despliegue local pasa a un único contenedor. Sustituye el runner del host y los contenedores Podman por análisis de ADR-005/S04. La configuración reproducible está en [compose.yaml](../../compose.yaml) y el [manual de contenedores](../../infra/containers/README.md).

El 13 de diciembre se añade [Podman rootless con Quadlet](../../DEPLOY.md) como alternativa en Linux. [rustor.container](../../infra/quadlet/rustor.container) administra la misma imagen, sin runner externo ni contenedores por análisis. Conserva los límites de Compose; Podman es el motor del contenedor y systemd se encarga de su ciclo de vida. La unidad espera salud real antes de notificar el arranque y permite reiniciar ante fallos. Los registros se envían al journal del usuario.

```mermaid
flowchart LR
    B[Navegador] -->|HTTP mismo origen| A[API + web estática]
    subgraph Contenedor Linux
        A --> S[Supervisor interno]
        S -->|1 activo / 4 en cola| W[Worker por trabajo]
        W --> R[rustc / MIR]
        W --> D[Directorio temporal privado]
    end
```

La API valida JSON, formato y tamaño antes de admitir el trabajo. El protocolo Unix interno transporta fuente, stdin, revisión, deadline y cancelación; no permite comandos ni rutas del cliente. El supervisor crea `rustor-job` mediante una receta fija, con entorno vacío salvo configuración confiable de la imagen. El worker enlaza los adaptadores reales de parser, compilador y motor. No se ejecuta Cargo ni se descarga una toolchain durante solicitudes.

Cada análisis usa un grupo de procesos y un directorio `job-*` propios. Los procesos hijos del compilador/MIR heredan ese grupo. Éxito, error, límite, timeout y desconexión pasan por terminación del grupo, espera y eliminación de archivos antes de devolver capacidad. Una limpieza no confirmada retiene los permisos y hace que health/admisión informen indisponibilidad; mantenimiento intenta recuperarla cada 30 s. Un bloqueo exclusivo del directorio impide dos supervisores concurrentes sobre los mismos trabajos. El init del contenedor recolecta procesos huérfanos. SIGTERM cancela el trabajo y espera su limpieza antes de cerrar API/supervisor; Compose concede 25 s antes de terminar el contenedor.

## Presupuestos efectivos

| Recurso | Límite |
| --- | --- |
| HTTP / fuente / stdin | 64 KiB / 16 KiB / 16 KiB |
| AST / anidamiento | 2.000 nodos / 32 niveles |
| Snapshots / stdout didáctico / traza | 500 / 64 KiB / 64 MiB |
| Salida compilador / worker | 256 KiB / 65 MiB |
| Parse / compilación / modelo | 1 s / 10 s / 2 s |
| Trabajo / solicitud / limpieza | 15 s / 20 s / 5 s |
| Admisión | 1 activo + 4 en espera, hasta 2 s de cola |
| rlimits por proceso worker e hijos | 15 s CPU, 64 MiB por archivo, 128 descriptores, core 0 |
| Contenedor completo | 2 CPU, RAM 2 GiB sin swap adicional, 256 PIDs |
| Temporal global | tmpfs 128 MiB en `/work`, noexec/nodev/nosuid, modo 0700 |

Los valores de análisis se centralizan en `crates/contracts/src/limits.rs`; los del contenedor están en Compose y se reflejan en el Quadlet. No se promete memoria ni PIDs independientes por solicitud. El usuario 10001, raíz readonly, capabilities vacías y no-new-privileges son propiedades de la configuración distribuida. Un arranque manual con otras opciones puede cambiar esas propiedades: health informa funcionamiento del worker, no una certificación del perfil del motor de contenedores.

## Modelo y frontera de confianza

El núcleo usa el motor didáctico existente. El lenguaje ampliado y stdin usan `rustor-mir`, Miri/Aquascope y la toolchain fijada `nightly-2026-05-01`. El probe realiza una interpretación mínima de un struct con el sysroot real antes de habilitar análisis. Se mantienen versiones, fuente/hash, revisión y validación de las trazas. Las direcciones de la vista son simbólicas y los snapshots MIR no se presentan como regiones NLL exportadas.

Todos los procesos comparten el contenedor, UID y espacio de red. Los grupos de procesos y rlimits permiten controlar el ciclo de vida de las herramientas confiables; no contienen código hostil que eluda deliberadamente esos mecanismos. La política del lenguaje sigue denegando archivos externos, entorno, FFI, unsafe, procesos y macros no admitidas, pero Miri y esa política no sustituyen una sandbox. El destino de esta variante es uso local/controlado; un servicio público requiere otra frontera por trabajo. No se monta código, HOME, secretos ni socket Docker/Podman del host.

Los logs de aplicación contienen IDs internos, fase, estado y duración. No incluyen fuente, stdin, diagnósticos completos ni trazas. Los temporales se borran tras cada trabajo y el tmpfs desaparece al parar/recrear el contenedor. No se conservan sesiones del backend: reproducir snapshots solo ocupa memoria del navegador.

## Disponibilidad y desarrollo

`GET /api/v1/health` conserva metadatos de versiones y `runnerAvailable`, ahora referido al supervisor interno. Sustituye `podmanProfileVerified` por `executionMode: "supervised_processes"` y `executionReady`. Devuelve 503 hasta comprobar worker/compilador/MIR o si se pierde disponibilidad; las versiones son nulas sin readiness verificada. No arranca herramientas en cada petición de health. `GET /healthz` solo comprueba que responde la API. Los contratos de análisis/traza 0.1 y 0.2 se conservan.

El comando habitual es `docker compose up --build --detach --wait`, también en Docker Desktop/macOS. No se instala ni exporta runner. Para desarrollo Rust fuera del contenedor se puede ejecutar `rustor-api` con `RUSTOR_JOB_BINARY`, `RUSTOR_WORK_ROOT`, `RUSTOR_RUNNER_SOCKET` y `RUSTOR_RUSTC` absolutos; el directorio de trabajos/socket debe ser privado. `RUSTOR_MIR`, `RUSTOR_MIRI_SYSROOT` y `LD_LIBRARY_PATH` son configuración de confianza del despliegue. Ese modo nativo no ofrece los límites externos de Compose.

La validación registrada debe distinguir pruebas unitarias de supervisor, worker real con rustc y smokes de la imagen completa. Consultar [el tablero](../specs/tareas.md) para evidencia ejecutada y revisión humana pendiente.

### Exploración de colecciones (12 de diciembre de 2026)

El observador captura cada elemento de arrays/vectores, sin el corte visual heredado de 12 elementos. Se mantienen 10 000 nodos observados, profundidad 64 y el plazo de modelo de 2 s. El 12 de diciembre se amplía la captura MIR de 7 a 15 MiB y la traza pública de 8 a 16 MiB (respuesta worker 17 MiB), tras reproducir `trace size` en el árbol Rc/Weak del usuario con sus asignaciones completas. Si no cabe la captura completa se devuelve el límite de análisis; no se inventan elementos faltantes. La UI pagina localmente los valores capturados y admite trazas antiguas `Only` mostrando explícitamente su omisión intermedia y el último valor observado. No cambia el contrato 0.2.

La validación previa de forma JSON del navegador admite hasta 2 000 000 de nodos y profundidad 128 por documento; conserva los controles por valor y destino de puntero. El árbol real contiene 771 579 nodos JSON en su envelope, de modo que el guard anterior de 500 000 rechazaba una traza aceptada por el backend. Este guard independiente se amplía junto con el presupuesto de bytes, sin saltarse validación de esquema, hashes o semántica.

Presupuesto vigente ampliado por Iván: 64 MiB de traza, 63 MiB de captura MIR, 65 MiB de respuesta y 8 millones de nodos en la comprobación JSON web. Los valores 16/15/17 MiB descritos arriba son el cambio anterior del mismo día. Se mantienen 2 s de evaluación, 500 snapshots y cuotas del contenedor.

Se permiten hasta 16 hilos interpretados por Miri, incluido main; no se crean hilos nativos para ejecutar el programa. El planificador conserva bloqueo/join y tiempo virtual; la traza identifica el hilo activo y la invocación. No constituye exploración exhaustiva de concurrencia.
