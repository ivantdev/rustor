# S01 — Base reproducible y contratos

Responsable de implementación: B. Revisión: A+C. Tareas: G0, G1. Estado y evidencias: [tablero](../tareas.md). Esta spec describe trabajo pendiente.

## Resultado y contexto

Los tres componentes consumen el mismo formato de fuente, AST, diagnósticos y traza. El bootstrap permite comprobar esos contratos sin esperar al parser, motor o interfaz completos.

Fuentes: [alcance](../../proyecto/contexto-y-alcance.md), [contratos](../../arquitectura/contratos.md), [decisiones](../../arquitectura/decisiones-tecnicas.md) y [entrega académica](../../proyecto/propuesta-y-entrega.md). Aporta infraestructura para R01–R22; valida el formato necesario para R05, R17 y R22.

## Alcance y rutas

G0 documenta nombres, propuesta y visto bueno; no envía mensajes automáticamente. G1 crea Cargo/pnpm workspaces, fija toolchain/dependencias y define tipos Serde, JSON Schema y tipos web generados. El editor compartido de contratos es B; A revisa AST/rangos y C las necesidades del consumidor web.

Rutas de G1: manifiestos/lockfiles raíz, `rust-toolchain.toml`, `crates/contracts/`, `packages/contracts-web/`, comandos de generación y `examples/contracts/`. Cada tarea posterior configura sus crates/paquetes; no crear implementaciones ficticias de parser, runner o motor para aparentar integración. Los cambios de documentación afectan las fuentes citadas cuando sea necesario cerrar el contrato.

Fuera de alcance: funcionalidades web, persistencia, nuevos tipos Rust y generación de trazas reales.

## Entradas y salidas

Entrada: contrato `0.1`, [traza manual](../../arquitectura/ejemplos/traza-move.json) y catálogo de nodos de alcance. Salida: tipos Rust, esquemas, tipos TypeScript generados y fixtures de petición, AST, diagnóstico y traza. El fixture AST de move debe existir para que B2 pueda avanzar sin A2; no se inventa uno incompatible por cada consumidor.

G1 debe completar en los contratos las variantes AST y sus campos: instrucciones, expresiones, operadores, destinos de asignación, scopes, tipos y referencias resueltas. Los nombres de `kind`, offsets y campos de traza ya acordados no se cambian incidentalmente. La normalización de paréntesis e IDs se fija una vez y se cubre con un fixture. Los datos de diseño mantienen sus marcadores pendientes; los resultados reales registrarán versiones efectivas.

## Reglas EARS

- Cuando se genere un contrato web, el sistema deberá derivarlo de los tipos Rust y producir el mismo resultado sin cambios manuales intermedios.
- Si una petición o traza no cumple el contrato, el consumidor deberá rechazarla antes de usarla; la deserialización no sustituye las comprobaciones de rango y tamaño.
- Mientras no haya un motor implementado, los fixtures deberán identificarse como datos manuales de diseño.

## Criterios de aceptación

| ID | Dado / Cuando | Entonces y evidencia |
| --- | --- | --- |
| S01-AC01 | Dado el requisito del curso, al cerrar G0 | Los roles tienen nombres, la propuesta está preparada y existe referencia verificable al visto bueno recibido; un borrador o silencio no cuentan como aprobación. Evidencia administrativa sin datos personales innecesarios. |
| S01-AC02 | Dado un checkout limpio con prerrequisitos, al seguir el bootstrap documentado | Cargo y pnpm resuelven con versiones fijadas; hay comandos reales para generar/comprobar contratos, verificar Rust, tipos/build web y pruebas pertinentes. El manual registra versiones y comandos ejecutados. |
| S01-AC03 | Dados los tipos Rust, al generar esquemas y TypeScript dos veces | Ambas salidas son iguales; el tipo de AST tiene todas sus variantes concretas y el consumidor web compila sin interfaces duplicadas. Se prueba el dialecto JSON Schema elegido con Ajv. |
| S01-AC04 | Dados los fixtures de petición, AST, diagnóstico y traza, al validarlos en Rust/web | Ambos consumidores aceptan los válidos y rechazan al menos campo desconocido en petición, variante `kind` desconocida y `span` invertido/fuera de fuente mediante validación estructural y semántica. Un offset no se acepta solo por ser un número. |
| S01-AC05 | Dada la traza documental, al comprobar hash y estados | SHA-256 coincide con UTF-8 exacto; índices consecutivos, cinco snapshots y relaciones de move válidas; se conservan sus marcadores de diseño y no se atribuye a un motor real. La salida de generación puede consumirse desde web y Rust. |

## Trabajo y dependencias

- G0: resolver datos administrativos ya exigidos por el curso; registrar evidencia en su fila.
- G1: requiere G0 para desarrollar; fijar workspaces/versiones, completar contrato AST con A+C, generar esquemas/tipos y fixtures, ejecutar comprobaciones AC02–AC05.
- Los consumidores pueden diseñar contra el contrato documental mientras G1 está pendiente; no cerrar integración con tipos supuestos.

## Verificación y revisión

G1 registra los comandos exactos que sustituirán los objetivos `cargo test --workspace`, comprobación de contratos y build/tipos web. Las pruebas de contrato usan datos válidos y negativos pequeños, no solo snapshots del generador. Evidencia: fixtures, salidas de generación y resultado reproducible de comandos. A+C revisan el formato consumido; G0 y G1 tienen cierres independientes.
