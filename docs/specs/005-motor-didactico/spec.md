# S05 — Motor didáctico Rust y snapshots

Responsable: B. Revisión: A para semántica. Tareas: B2-MOVE, B2-CORE, B3. Estado: [tablero](../tareas.md).

## Resultado y contexto

El motor explica estados del subconjunto mediante valores, ámbitos, recursos y préstamos. La salida es una traza completa por pasos; no captura memoria física ni pretende interpretar todo Rust.

Fuentes: [alcance](../../proyecto/contexto-y-alcance.md), [semántica de pasos](../../arquitectura/vision-general.md#semántica-de-un-paso), [contrato de traza](../../arquitectura/contratos.md#traza) y [corpus](../../calidad/requisitos-y-validacion.md). Requisitos: R05–R10, R12, R16–R18. Casos: T01, T02, T04, T05–T08, T10, T11, T18.

## Alcance y rutas

Rutas: `crates/engine/` y fixtures semánticos en `examples/`. B ensambla la interfaz del motor en `crates/job/` como parte de S04; no duplica lógica en el worker. El motor recibe nuestro AST resuelto y no importa contextos ANTLR/syn ni componentes HTTP/UI.

Implementar exactamente tipos/operaciones de alcance, límites del modelo y eventos de contratos. Fuera de alcance: ejecución nativa arbitraria, layout/viewport, direcciones reales, capacity/reallocations, borrow checker general, funciones/hilos o cualquier ampliación del subconjunto.

## Entradas y salidas

Entrada: AST del contrato, fuente/hash y metadatos del job aceptado por rustc. Salida: snapshots completos con eventos, scopes, bindings, heap, loans y stdout; o diagnóstico del modelo/límite sin traza completa. La interfaz pública nunca evalúa un AST enviado por el cliente.

Los tests unitarios pueden usar el AST fixture de G1 para no esperar al parser. Solo el job integrado puede afirmar que el compilador aceptó el programa. El fixture de traza documental es un ejemplo de forma; no es el único oráculo de la semántica.

## Reglas EARS

- Cuando ocurra move, el modelo deberá conservar la identidad del recurso y cambiar su propietario, invalidando el binding origen.
- Cuando se abandone un ámbito, el modelo deberá limpiar propietarios vivos en orden inverso sin liberar recursos ya movidos.
- Cuando termine el último uso de una referencia admitida, el modelo deberá terminar su préstamo sin confundirlo con liberar el valor prestado.
- Si el modelo no puede completar una ejecución o excede sus presupuestos, deberá devolver el fallo correspondiente sin publicar una traza aparentemente válida.

## Criterios de aceptación

| ID | Dado / Cuando | Entonces y evidencia |
| --- | --- | --- |
| S05-AC01 | Dado main con String y move a otro binding, al interpretar su AST | Hay snapshot inicial/final e índices consecutivos; un único recurso pasa al destino, el origen queda moved con value null y al salir se libera una sola vez. Snapshot anterior y fuente/hash no cambian. Cubre T02. |
| S05-AC02 | Dada una traza ya obtenida, al avanzar el motor o alterar una copia del estado de trabajo | Ningún snapshot previo cambia; la traza serializa conforme al contrato sin referencias mutables compartidas. Los IDs son estables durante toda la traza y no contienen coordenadas. |
| S05-AC03 | Dados Copy i32/bool y clone de String seguido de modificación del clon, al interpretar | Copy mantiene bindings independientes; clone crea un recurso nuevo y modificarlo no cambia el original. Valores y stdout coinciden con expectativas revisadas y fixtures confiables contrastados con rustc. T01/T04. |
| S05-AC04 | Dados bloques anidados, move entre bindings y reemplazo de String mutable, al salir o asignar | Se libera el recurso reemplazado y los propietarios del bloque en orden inverso; nunca se libera dos veces lo movido. Sumar/multiplicar fuera de i32 produce error del modelo sin wrap silencioso. T10/T11 y un negativo de overflow. |
| S05-AC05 | Dadas referencias compartidas directas o una mutable con escritura admitida, al interpretar programas aceptados | Las conexiones se describen mediante binding destino y loanId; se distingue mutabilidad, la escritura afecta el i32 destino y cada préstamo conserva identidad. Una referencia a String no se convierte en referencia directa al buffer. T05. |
| S05-AC06 | Dado un último uso compartido antes de una mutación válida, al interpretar | borrow_end ocurre después del último uso y antes de mutar, sin drop/free del recurso prestado. El binding de referencia puede permanecer en scope con loan ended. T08; negativos T06/T07 se rechazan en compilación y no reciben traza. |
| S05-AC07 | Dados límites de snapshots/stdout/traza o una discrepancia interna de semántica, al superar el presupuesto o fallar | El job distingue límite de `model_error`; no entrega traza parcial completa ni inventa un error rustc. El supervisor puede terminar el trabajo aunque el cálculo no coopere. |

## Trabajo y dependencias

- B2-MOVE: G1; motor mínimo y snapshots, AC01–AC02, con AST fixture permitido. No necesita esperar A2 para tests unitarios; I1 sí requiere A2-MOVE y compilación real.
- B2-CORE: B2-MOVE y A2-CORE para contraste del núcleo; Copy/clone/operaciones/limpieza y límites, AC03–AC04/AC07. El trabajo puro puede adelantarse con fixtures.
- B3: B2-CORE, A2-CORE y A3-CORE; referencias directas, escritura y último uso, AC05–AC06. El aislamiento ya construido no se relaja para depurar el modelo.

## Verificación y revisión

Pruebas por reglas y resultados esperados revisados por A, con invariantes de identidad, propietario, limpieza y préstamos además de snapshots esperados. Para stdout solo se ejecutan fixtures nativos confiables en validación; coincidencia de salida no prueba memoria. Registrar el caso exacto si hay discrepancia y rechazarlo explícitamente hasta resolverlo; no ocultarlo en la UI.
