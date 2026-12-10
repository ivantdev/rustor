# Plan de siete días y reparto

## Capacidad y forma de trabajo

Tres responsables A/B/C; C es Iván, A y B pendientes de asignar. Cada uno dispone de ocho horas humanas semanales: aproximadamente seis de componente, una de revisión/integración y una de documentación/ensayo. Las reuniones y la revisión de agentes cuentan dentro de las 24 horas totales.

Los agentes producen propuestas, código y pruebas; el responsable humano revisa y puede explicar el resultado. El [tablero](tareas.md) es la única fuente de estados de trabajo. Cada fila remite a criterios de una [spec](README.md), no a un encargo abierto de construir todo un componente.

## Responsabilidades y entregables

| Rol | Construye | Entrega a otros | Revisión cruzada |
| --- | --- | --- | --- |
| A: lenguaje y compilador | Gramática, Visitor ANTLR, parser Rust propuesto, AST, allowlist, posiciones y adaptador rustc | AST normalizado, paridad y diagnósticos reales | Revisa motor de B y perfil de compilación con C |
| B: backend y motor | Contratos con A+C, API Axum, runner privado, job, semántica y cancelación | API y trazas independientes de UI | Revisa replay de C y contrato común |
| C: web e infraestructura | Editor, React Flow, reproducción, integración de web, Containerfiles y unidades de despliegue | Experiencia completa y perfil Podman reproducible | Revisa rangos de A; prueba aislamiento con A+B |

A define cómo invocar rustc; B controla admisión y ciclo de vida; C empaqueta y verifica el perfil. Cada persona mantiene su manual y evidencia. Los cambios de contrato se trabajan en G1 con B como editor y A+C como revisores; el resto consume artefactos generados, sin mantener tipos incompatibles a mano.

## Dependencias y trabajo paralelo

Las dependencias exactas están en el [tablero](tareas.md). El recorrido mínimo es `G0 → G1 → A1/A2-MOVE + A3-MOVE + B1-MOVE/B2-MOVE/C4-MOVE + C1 → I1`. El resto del núcleo converge en I2 y después E1.

- A trabaja lenguaje y compilador sin esperar el diseño visual.
- B puede desarrollar el motor puro con un AST fixture de G1 y la API con un adaptador falso de tests. I1 exige adaptadores reales y Podman.
- C empieza C1/C2 con la [traza ilustrativa](../arquitectura/ejemplos/traza-move.json). El trabajo no requiere esperar al motor.
- El runner puede probarse con un worker confiable de tests antes de integrar parser y motor. Su perfil mínimo sigue siendo obligatorio desde el primer trabajo real.
- CORE completa una tarea MOVE; no se sustituye por una demostración parcial. El corpus de préstamos depende de B3 y A2-CORE.

No se ejecutan dos agentes sobre los mismos archivos sin reservarlos o dividir el trabajo. Las responsabilidades por rutas están en cada spec. Resolver una integración no autoriza reescribir componentes de otros sin reflejarlo en el encargo y coordinar su revisión.

## Calendario

D1 comienza cuando exista el visto bueno académico documentado en G0; no se supone una fecha de entrega ausente del PDF. El presupuesto por persona se conserva.

| Día | Horas por persona | A | B | C | Hito |
| --- | --- | --- | --- | --- | --- |
| D1 | 1 | Spike ANTLR/parser Rust y rangos | Contratos Rust→web y API mínima | Fixture web y smoke rootless | Decisión parser, contratos y host viables |
| D2 | 1,5 | A2-MOVE y A3-MOVE | B1-MOVE y B2-MOVE | C1 y C4-MOVE | I1: move real en Podman |
| D3 | 1,5 | A2-CORE y diagnósticos | B2-CORE y B1-CORE | C2 y C4-CORE | Núcleo de memoria y recursos |
| D4 | 1,5 | Paridad y préstamos | B3 y discrepancias | C3, errores y obsolescencia | Núcleo de préstamos integrado |
| D5 | 1 | Negativos y revisión | Invariantes, cancelación y huérfanos | E2E y aislamiento | I2; congelar funcionalidades |
| D6 | 1 | Manual/parser/compilador | Evidencia semántica y límites | Empaquetado y presentación | E1: entrega reproducible |
| D7 | 0,5 | Revisión cruzada y ensayo | Revisión cruzada y ensayo | Revisión cruzada y ensayo | Entrega y demo verificadas |
| Total | **8** | **8 h** | **8 h** | **8 h** | **24 h humanas** |

El trabajo de G0 se gestiona cuanto antes; si esperar al profesor consume calendario, se ajusta el comienzo. La documentación no implica propuesta enviada ni aprobación obtenida.

## Controles de alcance

| Momento | Evidencia necesaria | Si falta |
| --- | --- | --- |
| Fin D1 | Contratos generados, fixture ANTLR/Rust comparable y smoke rootless con controles efectivos | Resolver G1/A1/C4 antes de ampliar; revisar ADR-006 si procede |
| Fin D2 | I1 real con fuente/hash y traza del motor | Concentrar A/B en integración; C sigue con fixtures etiquetados |
| Fin D4 | Préstamos acotados y replay fiable | Mantener núcleo validado y registrar cualquier reducción en alcance, R/T y specs |
| D5 | I2 con corpus y límites comprobados | Congelar; corregir los AC fallidos antes de añadir funcionalidades |

El cambio a Rust añade trabajo de interoperabilidad dentro de las mismas horas. El uso de agentes no elimina revisión ni pruebas. Funciones, Box, hilos y otras ampliaciones siguen siendo candidatas posteriores al núcleo; no forman parte de las tareas actuales.

## Encargos y cierre

Asignar una fila del tablero usando la [plantilla](plantilla-encargo.md). El agente devuelve evidencia por AC y deja explícitos bloqueos o pruebas no ejecutadas. La revisión cruzada comprueba comportamiento y contratos; generar código o una captura no cierra la tarea.

Las ramas pueden usar `codex/`. No editar archivos generados a mano. Registrar cambios de alcance en las fuentes y specs antes de prometer un resultado distinto. El plan no autoriza publicar servicios ni gastos.
