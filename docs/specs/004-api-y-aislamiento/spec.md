# S04 — API Rust, runner privado y aislamiento

Responsable: B para API/runner/job; C para imágenes/unidades. Revisión cruzada: A para comando de compilación, B+C para ciclo de vida. Tareas: B1-MOVE, B1-CORE, C4-MOVE, C4-CORE. Estado: [tablero](../tareas.md).

## Actualización autorizada — contenedor único

Iván sustituye el despliegue de ADR-005 por un contenedor único con web/API/supervisor internos y workers como procesos. Esta actualización prevalece sobre los AC de Podman históricos que se conservan abajo para trazabilidad. Rutas: `crates/api`, `crates/runner`, `crates/job`, health de contratos, Dockerfile/Compose e infraestructura. No cambia el lenguaje ni el protocolo de análisis/trazas.

Criterios vigentes del cambio:

- **S04-P01:** arranque con Docker Compose en macOS/Linux, sin Podman, systemd, runner ni socket del motor en el host. Un contenedor sirve web y API. El 13 de diciembre se añade como alternativa autorizada Podman rootless con Quadlet en Linux: systemd administra el contenedor completo, mientras el supervisor y los análisis siguen dentro. No se recupera el runner externo.
- **S04-P02:** worker real por análisis; un trabajo activo, cuatro en cola; fuente/stdin/revisión y errores conservados. Probe real de compilación/interpretación antes de health 200.
- **S04-P03:** directorio temporal exclusivo y grupo de procesos por trabajo; cancelación/desconexión/deadline/salida excesiva terminan descendientes y limpian antes de liberar el cupo. Shutdown/reinicio no reutilizan archivos del trabajo anterior.
- **S04-P04:** imagen sin root, raíz readonly, sin privilegios ni bind mounts del host; CPU/memoria/PIDs/tmpfs globales configurados. Límites de archivo, descriptores y CPU en el worker; no se afirman cuotas ni aislamiento por trabajo que ya no existen.
- **S04-P05:** salud y documentación identifican `supervised_processes`, disponibilidad real y alcance de uso controlado. Sin código ni stdout en logs. Fallos del worker o limpieza no confirmada se comunican y no generan traza válida.
- **S04-P06:** pruebas de worker/API reales para move, error de compilación, MIR/struct y stdin; regresiones de admisión/cancelación/timeout/procesos descendientes, estáticos y arranque/parada del contenedor. Evidencia distingue fixtures de ejecución real.

## Resultado y contexto histórico

Una petición de análisis crea trabajo acotado fuera del contenedor público. La API devuelve errores distinguibles y la cancelación termina el contenedor, no solo la espera HTTP.

Fuentes: [arquitectura](../../arquitectura/vision-general.md), [contratos HTTP](../../arquitectura/contratos.md), [perfil y presupuestos](../../arquitectura/operacion-backend.md) y [corpus](../../calidad/requisitos-y-validacion.md). Requisitos: R02, R04, R16, R19, R20, R21. Casos: T17, T19, T20, T21, T23.

## Alcance y rutas

B edita `crates/api/`, `crates/runner/` y el ensamblaje de `crates/job/`. El job llama las interfaces de A y del motor; no duplica parser/semántica. C edita `infra/containers/` e `infra/systemd/`. Solo estos editores modifican sus archivos durante una tarea activa; A revisa el comando y sysroot sin competir por el Containerfile.

El [protocolo Unix privado](../../arquitectura/operacion-backend.md#protocolo-unix-del-runner) define las operaciones de análisis, cancelación y salud. El runner genera el ID del trabajo y restringe su cancelación a la conexión autorizada. La receta de contenedor, imagen y rutas pertenecen al runner.

Fuera de alcance: socket Podman en API, Podman anidado, contenedores privilegiados, API pública de comandos, persistencia y colas distribuidas.

## Entradas y salidas

API pública: únicamente petición y respuestas de contratos. Canal privado: fuente/revisión/deadline y cancelación; resultado acotado y fases para observabilidad interna. El worker recibe fuente por stdin, analiza/allowlist, compila y luego interpreta en el mismo trabajo. Un error de soporte o compilación corta el pipeline antes del motor.

Las fuentes de verdad de tamaños, tiempos y cuotas están en operación. Cerrar una fase MOVE exige un perfil seguro mínimo, pero no sustituye las pruebas de agotamiento de CORE. Los dobles de proceso solo se usan en tests; la configuración publicada no ofrece un modo falso de análisis.

## Reglas EARS

- Cuando una petición válida sea admitida, el runner deberá aplicar siempre la receta fija a un trabajo independiente.
- Si se alcanza un límite o se cancela, el sistema deberá terminar y limpiar el trabajo antes de liberar su cupo.
- Si falta un control efectivo de aislamiento, el servicio deberá rechazar análisis sin relajar el perfil.

## Criterios de aceptación

| ID | Dado / Cuando | Entonces y evidencia |
| --- | --- | --- |
| S04-AC01 | Dada una petición válida y un resultado de worker conforme, al atravesar API y protocolo Unix | Revisión/hash y variantes de respuesta se conservan; el runner genera un ID interno y receta fija. La prueba de esta interfaz puede usar un worker/adaptador de test declarado; no cuenta como integración real I1. |
| S04-AC02 | Dados JSON inválido, contrato desconocido, campos de flags/imagen/montajes/AST o fuentes demasiado grandes, al enviar peticiones | Se obtiene 400 o 413 según contratos y no se crea trabajo; comandos y rutas del cliente nunca alcanzan Podman. Se prueban fronteras de tamaños, no solo una entrada claramente enorme. |
| S04-AC03 | Dados trabajos controlados que ocupan los cupos y la cola, al admitir más o vencer espera/deadline | Se respetan los límites globales, se obtiene 429 con Retry-After al saturar/expirar espera y 504 al agotar ejecución. Cancelar uno libera exactamente un cupo después de su limpieza. No se multiplica la cuota por conexión API. |
| S04-AC04 | Dado el host y las imágenes fijadas, al iniciar la API y un job de smoke real | API sin socket Podman; job rootless no root, sin red, sin namespaces compartidos ni bind mounts de proyecto, base readonly y temporal acotado. Inspect/controladores muestran límites CPU/memoria/PIDs efectivos, digest y pull=never. Imagen, sysroot y worker funcionan bajo el perfil, sin desactivar controles para pasar el smoke. |
| S04-AC05 | Dados imagen ausente o controlador requerido no delegado, al consultar health y analizar | Health informa falta de capacidad y el análisis devuelve 503; no se descarga imagen por petición ni se reintenta sin límites. |
| S04-AC06 | Dados helpers confiables que exceden tiempo, memoria, PIDs, temporal o salida, al ejecutarlos bajo el perfil de test equivalente | Cada control actúa y se registra el resultado conforme a operación: 422/504 según causa, sin traza parcial ni trabajo persistente. Los helpers no son una ruta ni modo habilitable en la API/imagen públicas. |
| S04-AC07 | Dado un trabajo activo, al desconectar cliente, cancelar, caer API o reiniciar runner | Se termina/elimina el contenedor por ID y se confirma limpieza en el presupuesto de operación; tras caída, watchdog y barrido de huérfanos cumplen sus plazos. No basta abortar el Future, matar el CLI o ejecutar prune global. |
| S04-AC08 | Dadas fuente y stdout con una marca única, al completar y fallar análisis | Los logs persistentes de API/runner/runtime no contienen la marca ni diagnósticos que reproduzcan código; el job no genera logs ilimitados de contenido. Sí hay IDs, fase, duración y resultado para investigar el caso. |

## Trabajo y dependencias

- B1-MOVE: G1; acordar protocolo, API, validación y control fijo del runner, AC01–AC02. Dobles explícitos permiten avanzar antes de imágenes reales.
- C4-MOVE: G1, A2-MOVE, A3-MOVE, B1-MOVE y B2-MOVE; empaquetar API/job y demostrar AC04. El motor mínimo y los adaptadores deben caber en la misma imagen para I1.
- B1-CORE: B1-MOVE y C4-MOVE; admisión completa, cancelación, recuperación y privacidad, AC03/AC07/AC08. Puede adelantar lógica y pruebas con reloj/adaptadores controlados.
- C4-CORE: C4-MOVE; completar unidades, controles faltantes, agotamiento y logs del runtime, AC05/AC06/AC08. Coordina evidencia con B sin esperar a que todo B1-CORE termine.

## Verificación y revisión

B prueba protocolo, errores, tiempos y cupos con adaptadores controlados; C aporta smoke y pruebas reales Podman. Distinguir en la evidencia una prueba lógica de una demostración del kernel/cgroups. Guardar configuración efectiva y resultados acotados, sin código del usuario. S07 usa estas evidencias y comprueba de nuevo el recorrido integrado.
