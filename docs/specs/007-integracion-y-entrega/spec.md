# S07 — Integración, validación y entrega

Actualización autorizada del 11 de diciembre de 2026: el despliegue vigente es el contenedor único de ADR-005 y S04 P01–P06, con supervisor interno y Docker Compose. Las referencias siguientes a Podman/runner del host describen el plan histórico y se sustituyen por la verificación del worker, límites globales y limpieza de procesos/directorios. No se conserva el requisito de un runner externo. El 13 de diciembre se incorpora Podman rootless con Quadlet como alternativa de despliegue del mismo contenedor supervisado, sin cambiar los presupuestos ni el lenguaje.


Responsables: A+B+C según el reparto. Cada integrante revisa otra área. Tareas: I1, I2, E1. Estado: [tablero](../tareas.md).

## Resultado y contexto

El sistema produce y reproduce una traza real del subconjunto dentro del aislamiento acordado, y otra persona puede instalarlo y reproducir la demostración académica.

Fuentes: [plan](../plan-y-reparto.md), [requisitos y corpus](../../calidad/requisitos-y-validacion.md), [operación](../../arquitectura/operacion-backend.md), [contratos](../../arquitectura/contratos.md) y [entrega del curso](../../proyecto/propuesta-y-entrega.md). Requisitos: R01–R22. Casos: T01–T23.

## Alcance y rutas

Rutas: pruebas de integración/E2E, `examples/`, manual raíz `README.txt`, documentación de evidencia y material de entrega. Las correcciones de código pertenecen al editor de cada componente o a un encargo coordinado; esta spec no reserva todos los crates para un solo agente.

Fuera de alcance: nuevas funcionalidades después de D5, publicar/contratar infraestructura por este encargo, ejecutar programas arbitrarios o presentar mocks como resultados reales.

## Entradas y salidas

I1 consume las fases MOVE; I2 exige CORE, préstamos y web reales. Salidas: programa fuente, respuesta real, replay, resultados por caso y entrega reproducible. Las evidencias pueden ser fixtures y logs de pruebas enlazados desde el tablero; no hace falta construir un portal o sistema de reportes.

I1 admite la representación mínima de C1; el diagrama completo, préstamos y todas las negativas siguen pendientes de C2/B3/I2. Los presupuestos de aislamiento no son opcionales en I1.

## Reglas EARS

- Cuando se complete I1, el código del editor deberá atravesar parser autoritativo, rustc y motor dentro de un job real y regresar a un reproductor navegable.
- Si un criterio del núcleo falla, I2 deberá registrar el fallo y no declarar completa la entrega ni ocultarlo mediante un fixture.
- Cuando otra persona siga el manual, deberá poder ejecutar los ejemplos con versiones y límites documentados sin depender del historial del chat.

## Criterios de aceptación

| ID | Dado / Cuando | Entonces y evidencia |
| --- | --- | --- |
| S07-AC01 | Dado el código de move del fixture, al analizarlo desde la web contra API/runner reales | Se crea un job Podman con perfil efectivo, se parsea la misma fuente y rustc acepta; el motor genera snapshots y la web navega por ellos. Hash/revisión/versiones coinciden, sin marcadores pendientes ni datos manuales presentados como respuesta del motor. Se elimina el job. |
| S07-AC02 | Dada esa traza real recibida, al desconectar el backend y navegar inicio/final/índice | El contenido sigue disponible, recuperar un índice da igualdad de snapshot y no hay nuevas peticiones. Editar el borrador mantiene visible la asociación con la fuente anterior. |
| S07-AC03 | Dado cada T01–T23 con su entrada concreta, al ejecutar el corpus completo | Hay resultado y evidencia por caso, cubriendo R01–R22. Los válidos producen estados esperados; compilación/soporte/recursos se distinguen; los fallos se registran y se corrigen o requieren un cambio de alcance explícito antes de cerrar I2. |
| S07-AC04 | Dado el despliegue de test, al agotar recursos, cancelar, desconectar o reiniciar servicios | Pasan las comprobaciones reales de S04 y los plazos de limpieza/huérfanos; no hay socket Podman en API/job, dependencias descargadas por programa, fuente en logs o procesos persistentes. La evidencia lógica sola no basta. |
| S07-AC05 | Dado un checkout limpio y el manual, al instalar y ejecutar por otro integrante | Se reproducen build, arranque, ejemplo válido y error real con versiones fijadas. README.txt contiene prerrequisitos, comandos reales, configuración, límites y troubleshooting, sin secretos ni rutas privadas necesarias. |
| S07-AC06 | Dada la lista académica, al preparar el paquete y ensayar | Se incluyen `.g4`/bases/licencias, código, ejemplos de entrada/salida, README.txt y presentación; nombres y archivo usan Rustor. Cada integrante explica su componente; se cumple el reparto de cinco minutos de presentación y tres de demo indicado en entrega. Limitaciones/modelo didáctico y referentes se explican. |

## Trabajo y dependencias

- I1: G1, A1, A2-MOVE, A3-MOVE, B1-MOVE, B2-MOVE, C1 y C4-MOVE; AC01–AC02. Objetivo de fin D2.
- I2: I1, A2-CORE, A3-CORE, B1-CORE, B2-CORE, B3, C2, C3 y C4-CORE; AC03–AC04. Objetivo de D5 y congelación.
- E1: I2; manual, empaquetado, reproducción y ensayo, AC05–AC06. Se puede preparar material antes, pero el cierre depende de resultados reales.

## Verificación y revisión

Registrar commit o estado exacto probado, versiones, comandos, códigos de salida y resultados T/AC. Si no se ejecutó una comprobación, se marca no ejecutada con motivo y la fila no se cierra como pasada. El corpus debe contener las entradas concretas, no solo nombres de tests. Los comandos definitivos proceden de G1; no se presenta esta spec como reporte de ejecución.
