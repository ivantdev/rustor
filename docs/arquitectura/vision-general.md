# Arquitectura y reproducción

## Componentes

```mermaid
flowchart TD
    E[Editor CodeMirror] --> W[Web Worker: ANTLR y Visitor]
    W --> L[Diagnóstico local y AST de inspección]
    E -->|source + revision| API[Contenedor API Rust: Axum y Tokio]
    API --> H[Runner privado Rust en el host]
    H --> J[Contenedor Podman efímero por análisis]
    J --> P[Parser Rust propuesto: syn y allowlist]
    P --> R[rustc: metadata y diagnósticos]
    R -->|aceptado| M[Motor didáctico Rust dentro del trabajo]
    R -->|rechazado| D[Diagnósticos reales]
    M --> T[Traza con snapshots completos]
    T --> S[Memoria del navegador]
    S --> V[React Flow + cursor + explicación]
    D --> E
```

El análisis sintáctico existe en ambos extremos por motivos distintos. ANTLR TypeScript permanece en el navegador; `syn` se propone para el backend Rust, sujeto al spike de D1. Los dos adaptadores comparten contrato y corpus, no implementación. En el navegador da respuesta inmediata; en el backend asegura que el código validado por `rustc` sea exactamente el que el motor interpreta. La API recibe fuente, no un AST autoritativo del cliente. Un cliente externo no puede saltarse la allowlist omitiendo el análisis del navegador.

## Pipeline del backend

1. Validar formato, tamaño y admisión de la petición.
2. Conservar el texto exacto, calcular SHA-256 de sus bytes UTF-8 y crear identificadores de petición/análisis.
3. Pedir al runner un trabajo Podman efímero; dentro de él, parsear con el adaptador Rust, construir AST y posiciones normalizadas.
4. Rechazar nodos/combinaciones fuera del subconjunto, incluyendo macros y atributos no admitidos.
5. Compilar el mismo texto dentro del trabajo, con nombre de archivo y argumentos fijados por el servicio.
6. Si `rustc` rechaza, normalizar sus diagnósticos y terminar sin traza válida.
7. Si acepta, interpretar el AST con el motor Rust del mismo trabajo acotado.
8. Validar el resultado con el contrato de traza y devolverlo completo.
9. Limpiar recursos y cancelar trabajo pendiente si la conexión se cierra.

No se usa `eval`, `new Function` con código del usuario ni una traducción de fragmentos Rust a JavaScript ejecutable. El motor despacha explícitamente los nodos admitidos. Un error interno del motor produce `model_error`; no se transforma en un supuesto error de Rust.

## Reparto de estado

| Backend | Navegador |
| --- | --- |
| Fuente exacta durante una solicitud | Borrador actual del editor y su revisión |
| AST autoritativo y diagnóstico real | AST local para feedback |
| Simulación y construcción de snapshots | Traza recibida, inmutable |
| Límites y limpieza de trabajo | Cursor, selección, zoom, posiciones y filtros |
| Metadatos de versiones y origen | Descarga JSON de la traza |

El backend no conserva sesiones ni código entre solicitudes en la versión inicial. Una respuesta completa permite navegar sin conexión hasta cerrar o recargar la página. Esto no implica que una nueva compilación funcione offline.

## Semántica de un paso

- El snapshot 0 muestra la entrada a `main`, antes de la primera instrucción.
- Cada instrucción admitida produce un snapshot posterior a su efecto, con su rango de código y uno o varios eventos ordenados.
- Destruir un recurso y liberarlo puede producir eventos distintos dentro del mismo paso.
- La limpieza de cada binding propietario al salir del bloque sigue el orden inverso de declaración y puede ocupar un paso sintético; después se registra la salida del ámbito.
- `println!` añade salida al stdout acumulado del snapshot.
- El último snapshot representa finalización. No hay instrucciones de una línea siguiente implícitas.

Una línea puede contener varios pasos y un paso puede cubrir varias líneas. El cursor se mueve por `step.index`, no por número de línea.

## Reproducción y edición

El estado del reproductor separa `trace`, `cursor`, `viewport` y `selection`. La operación de retroceso es seleccionar `snapshots[cursor - 1]`. No se muta la traza al mover nodos o cambiar el zoom.

Al editar el código, la traza anterior permanece vinculada a una copia de la fuente analizada y se marca como anterior. Se puede seguir inspeccionando esa copia. Sus posiciones nunca resaltan el borrador nuevo como si correspondieran a él. Al aceptar una traza nueva, se cambia fuente analizada y cursor de manera atómica.

Cada trabajo local/remoto incluye `clientRevision`; se ignoran respuestas de una revisión anterior cuando ya existe una solicitud más reciente. Cancelar una petición con AbortController no basta para parar el servidor: este debe propagar la cancelación al runner y confirmar la eliminación del contenedor de análisis completo. Un timeout de HTTP o un Future cancelado no demuestra que haya terminado el cálculo.

## Espacio visual

Tres regiones: scopes/marcos, bindings y heap. Un marco no equivale a un ámbito: los bloques de `main` crean scopes, no nuevas llamadas. Los recursos no pasan a pertenecer a otro scope visual por mover una referencia.

Los nodos tienen identidades semánticas estables. Su posición inicial depende de región y orden de creación; un paso no recalcula todo el layout. Las coordenadas y el viewport no viajan en el estado semántico.

- Ámbito: grupo visual con nombre y estado activo/inactivo.
- Binding: nombre, tipo, mutabilidad, valor y estado `live`, `moved` o `dropped`.
- Recurso: identidad, contenido conceptual y estado asignado/liberado.
- Referencia: conexión desde su binding hacia el binding destino.
- Propiedad de `String`: conexión desde binding propietario hacia recurso.

Los nodos no son conectables ni borrables por el usuario. La selección inspecciona datos. El arrastre, si se habilita, cambia solo presentación. El foco y los detalles textuales permiten inspección sin depender exclusivamente del color.

Los recursos liberados pueden conservarse como tombstones de historial, sin contenido accesible. Los scopes terminados y bindings movidos siguen registrados para explicar lo ocurrido, con invalidación visual y pestaña de eventos históricos en el inspector, sin checkbox de historial. La tabla textual de bindings se deriva del mismo snapshot que el diagrama.

## Estructura futura del monorepo

```text
apps/web/                  React, editor, Web Worker local y reproductor
crates/api/                Axum/Tokio, admisión y respuesta
crates/contracts/          Serde/Schemars: tipos AST/API/traza y exportador de esquemas
crates/language/           Adaptador Rust propuesto con syn, normalización y allowlist
crates/engine/             Valores, scopes, operaciones y snapshots en Rust
crates/compiler/           Adaptador rustc y normalización de diagnósticos
crates/job/                Worker aislado: parser, compilador y motor
crates/runner/             Servicio privado del host y control fijo de Podman
packages/language-web/     .g4, bases, generados y Visitor ANTLR TypeScript
packages/contracts-web/    JSON Schema y tipos TypeScript generados; validación Ajv
infra/containers/          Containerfiles API/job y perfil fijo de aislamiento
infra/systemd/             Quadlet API y unidad del runner privado
examples/                  Entradas y salidas de aceptación
docs/                      Contexto, arquitectura, investigación y requisitos comunes
docs/specs/                Entregas, AC, tareas, evidencias y plan de implementación
```

Esta estructura sigue siendo el diseño completo; `apps/web/` y la preparación de `infra/` ya existen, mientras los crates y paquetes compartidos siguen pendientes. Cargo agrupa los crates Rust y pnpm la web. Las dependencias apuntan hacia contratos; el motor consume nuestro AST, sin depender de React, Axum ni clases ANTLR/syn. Los tipos TypeScript se generan desde los contratos Rust. La API no controla Podman directamente ni ejecuta el parser en su proceso HTTP.

El protocolo privado del runner admite fuente, revisión y deadline, y cancelación de IDs internos. No admite comandos, rutas o configuración del contenedor. El detalle de aislamiento y presupuestos está en [operación](operacion-backend.md).
