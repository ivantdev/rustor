# Specs de Rustor

Especificaciones de implementación del 5 de diciembre de 2026. Consultar el [tablero](tareas.md) para ver qué tareas se implementaron, cómo se verificaron y qué revisiones faltan.

Estas specs convierten el plan en entregas verificables para personas y agentes. Cada entrega define contexto, entradas/salidas, límites, tareas y criterios observables. Los estados se mantienen únicamente en el [tablero de tareas](tareas.md); las evidencias se añaden allí al trabajar.

## Fuentes y orden de lectura

1. [Contexto y alcance](../proyecto/contexto-y-alcance.md): comportamiento comprometido y exclusiones.
2. [Decisiones técnicas](../arquitectura/decisiones-tecnicas.md), [contratos](../arquitectura/contratos.md) y [operación](../arquitectura/operacion-backend.md): interfaces y presupuestos comunes.
3. [Requisitos y corpus](../calidad/requisitos-y-validacion.md): R01–R22 y T01–T23, fuente común de trazabilidad.
4. La spec asignada y el [tablero](tareas.md): aceptación y dependencias concretas de la tarea.
5. [Plan y reparto](plan-y-reparto.md): roles, calendario y capacidad humana.

Las instrucciones del usuario prevalecen. Una spec concreta detalla la arquitectura; no la sustituye silenciosamente. Si se detecta una contradicción, registrarla y resolverla en los documentos afectados antes de implementar el comportamiento contradictorio. No mantener copias de contratos o límites con valores distintos.

## Entregas

| Spec | Responsable | Resultado | Tareas del plan original |
| --- | --- | --- | --- |
| [S01: base y contratos](001-base-y-contratos/spec.md) | B; revisión A+C | Workspace y contratos consumibles por Rust y web | G0, G1 |
| [S02: lenguaje](002-lenguaje/spec.md) | A | ANTLR web, decisión parser Rust, AST y allowlist | A1, A2 |
| [S03: compilación](003-compilacion/spec.md) | A | Diagnósticos reales y adaptador rustc acotado | A3 |
| [S04: API y aislamiento](004-api-y-aislamiento/spec.md) | B; infraestructura C | Pipeline, runner privado y trabajos Podman | B1, C4 |
| [S05: motor didáctico](005-motor-didactico/spec.md) | B | Eventos y snapshots de memoria y préstamos | B2, B3 |
| [S06: web y reproducción](006-web-y-reproduccion/spec.md) | C | Editor, diagrama, replay y conexión real | C1, C2, C3 |
| [S07: integración y entrega](007-integracion-y-entrega/spec.md) | A+B+C | Recorrido real, corpus y entrega académica | I1, I2, E1 |
| [S08: lenguaje ampliado y capacidades](008-lenguaje-ampliado/spec.md) | Codex para Iván; revisión A+B+C | Tipos/impl y stdin sobre MIR; pruebas reales registradas y revisión humana pendiente | L1, L2, L3, L4 |

Los IDs originales se conservan. `-MOVE` identifica la porción mínima necesaria para I1 al finalizar D2; `-CORE` completa la misma tarea. Un hito MOVE no termina su tarea CORE ni demuestra todo el aislamiento o la semántica. Esta separación evita exigir Copy, clone o el corpus completo para integrar el primer move.

## Cómo ejecutar una tarea con un agente

1. Elegir una fila del tablero y leer la spec y sus fuentes. Comprobar las dependencias exactas, incluidas sus fases MOVE/CORE.
2. Registrar en esa fila el agente y pasar a `en_curso`. Una tarea puede usar únicamente los fixtures expresamente permitidos por su spec mientras espera integración real.
3. Trabajar en las rutas asignadas. Reservar un solo editor activo por conjunto de archivos compartidos; dividir archivos o coordinar antes de trabajar sobre el mismo crate. Crear únicamente los directorios de la tarea que aún no existan; el frontend y parte de infraestructura ya tienen archivos.
4. Implementar los criterios asignados sin ampliar el subconjunto ni sustituir tecnologías. Las decisiones locales que no alteran contrato, alcance o presupuestos se pueden resolver y documentar dentro de la tarea.
5. Verificar cada criterio y registrar comando real, resultado, archivo de evidencia y limitación pendiente. Una captura visual no demuestra semántica, y un mock no demuestra integración.
6. Pasar a `en_revision` cuando todos sus criterios tengan evidencia; registrar la revisión cruzada indicada y cerrar como `terminada` cuando se hayan resuelto sus observaciones. El estado corresponde a esa fila, no a toda la spec.

Estados válidos: `pendiente`, `en_curso`, `en_revision`, `terminada`, `bloqueada`. Un bloqueo describe causa y dependencia faltante; no habilita inventar su salida. No se marca una prueba como pasada si no se ejecutó.

## Criterio común de aceptación

Una tarea necesita todos sus AC, pruebas pertinentes reproducibles, contratos vigentes, ausencia de regresiones en sus consumidores y evidencia legible para el siguiente agente. Los criterios Dado/Cuando/Entonces son observables; las filas EARS describen las reglas que los motivan.

El [README](../../README.md#verificación-local-del-backend) contiene los comandos habilitados por G1. Cada tarea registra sus invocaciones reales y la evidencia acotada mediante logs, fixtures y resultados de pruebas.

Las ampliaciones del alcance son tareas nuevas y explícitas. Los documentos actuales no autorizan publicar servicios, gastar dinero ni enviar mensajes externos. G0 conserva el requisito académico ya documentado de visto bueno antes de desarrollar; no se presupone que se haya obtenido.

## Encargos y evidencias

Usar la [plantilla de encargo](plantilla-encargo.md). Un encargo debe nombrar tarea, AC, rutas y dependencias, de modo que otro agente pueda comprobar el resultado sin reconstruir el chat.
