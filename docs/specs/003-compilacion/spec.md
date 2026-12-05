# S03 — Validación real con rustc

Responsable: A. Revisión: B para errores/cancelación y C para imagen/perfil. Tareas: A3-MOVE, A3-CORE. Estado: [tablero](../tareas.md).

## Resultado y contexto

El job comprueba la fuente con una toolchain fijada y conserva diagnósticos reales, sin ejecutar el binario del usuario ni instalar crates.

Fuentes: [contratos](../../arquitectura/contratos.md), [operación](../../arquitectura/operacion-backend.md), [alcance](../../proyecto/contexto-y-alcance.md) y [corpus](../../calidad/requisitos-y-validacion.md). Requisitos: R04, R16, R19, R20. Casos: T03, T06, T07, T12, T17, T19.

## Alcance y rutas

Rutas: `crates/compiler/` y fixtures de compilación en `examples/`. A integra el adaptador con el job de B; C es editor de los Containerfiles. El adaptador recibe una fuente autorizada por el parser/allowlist; B garantiza el orden del pipeline.

Invocar `rustc` con array de argumentos fijos, edición 2021, metadata y diagnósticos JSON. Fuente y salida permanecen bajo `/work`; las rutas no vienen del cliente. Cargo y la instalación de dependencias del servicio ocurren al construir, no durante el análisis del programa.

Fuera de alcance: ejecutar binarios de usuarios, MIR, Miri, Cargo por petición o elegir flags desde la API.

## Entradas y salidas

Entrada: fuente exacta y deadline interno. Salida: aceptación con warnings normalizados, diagnósticos de compilación, o fallo de recursos/infraestructura diferenciado. Conservar código, mensaje y notas; convertir bytes UTF-8 a offsets UTF-16. Una ubicación de otro archivo se vuelve nota sin rango local; nunca se abre esa ruta para completar el diagnóstico.

## Reglas EARS

- Cuando rustc rechace una fuente soportada, el pipeline deberá devolver sus diagnósticos y no ejecutar el motor.
- Si vence el presupuesto de compilación, el adaptador deberá terminar rustc y pedir al supervisor terminar el trabajo completo si no puede confirmar limpieza.
- Mientras compile una petición, el servicio deberá usar únicamente la toolchain y argumentos fijados sin descargar crates ni imágenes.

## Criterios de aceptación

| ID | Dado / Cuando | Entonces y evidencia |
| --- | --- | --- |
| S03-AC01 | Dada la fuente exacta del fixture documental de move, al compilar en la imagen fijada | Rustc la acepta; warnings no se convierten en rechazo; versión, edición y hash quedan disponibles al job. El comando emite metadata y no ejecuta un binario. |
| S03-AC02 | Dado un cliente que pretende aportar flags/rutas/dependencias, al usar la API y el adaptador | La API rechaza campos ajenos y la invocación conserva su receta fija, sin shell ni Cargo. El control del proceso solo usa rutas internas. Pruebas de argumentos y rechazo verifican la propiedad. |
| S03-AC03 | Dados fixtures soportados que provocan E0382, E0499 y E0502, al compilar | Se conservan códigos/mensajes/rangos normalizados y no hay traza ni llamada al motor. El corpus usa el error real de la toolchain fijada; E0597 no se promete para una construcción excluida. |
| S03-AC04 | Dados un error posterior a Unicode/CRLF y un diagnóstico de archivo no local o código null, al normalizar | Se resalta la porción correcta de la fuente original o se usa null; no se lee ningún archivo indicado por el diagnóstico. Un payload JSON de rustc con campos adicionales no rompe el adaptador. |
| S03-AC05 | Dado un proceso de test confiable que no termina o excede la salida permitida, al aplicar los presupuestos de operación | El trabajo concluye con timeout/límite diferenciado y limpieza confirmada; cancelar solo el cliente Podman o el Future no cuenta. Los tests de proceso pueden usar helpers, pero la evidencia final incluye el job real de S04. |

## Trabajo y dependencias

- A3-MOVE: depende de G1; adaptador y aceptación de la fuente de move, AC01–AC02. Se puede comprobar fuera del runner con un entorno de test; I1 exige el contenedor real.
- A3-CORE: depende de A3-MOVE, A2-CORE, B1-CORE y C4-CORE para cerrar también limpieza real; AC03–AC05. Las pruebas de proceso pueden adelantarse; cierre de limpieza consume evidencia B1-CORE/C4-CORE, sin depender de que I2 ya esté terminado.

## Verificación y revisión

Combinar tests de normalización con compilación real. Comparar códigos y rangos, no todo el texto del compilador entre versiones. Evidencia: fixtures, versión fijada, argumentos, diagnósticos obtenidos y pruebas de terminación. No declarar la compilación aislada hasta integrarla con S04.
