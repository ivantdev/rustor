# Contratos entre componentes

La versión vigente para peticiones y trazas nuevas es `0.2`; `0.1` se conserva para trazas importadas y solicitudes antiguas, cuya entrada se interpreta como vacía. Los tipos Serde de `crates/contracts` son la fuente de los esquemas Schemars. `packages/contracts-web` contiene el esquema de lenguaje JSON Schema 2020-12, el esquema HTTP y de traza Draft 7, sus tipos TypeScript y los validadores Ajv. `pnpm contracts:generate` regenera los artefactos y `pnpm contracts:check` comprueba su reproducibilidad. Las interfaces siguientes describen el formato JSON.

## Reglas comunes

- Identidades como `binding:1`, `scope:main` y `heap:1` son opacas, únicas dentro de una traza y estables entre sus snapshots.
- Las identidades no dependen del nombre visible ni de coordenadas.
- El texto fuente viaja sin normalizar saltos de línea ni cambiar su Unicode. El hash se calcula sobre sus bytes UTF-8 exactos.
- Una posición es `{start, end}`: offsets UTF-16, base cero, intervalo semiabierto dentro de la fuente original.
- La capa ANTLR convierte sus índices al convenio anterior; no presupone que el runtime cuente UTF-16. El adaptador Rust propuesto usa spans de `proc_macro2` con `span-locations`, convierte rangos de bytes UTF-8 a UTF-16 y se contrasta con fixtures. Rustc requiere su propia conversión de bytes UTF-8.
- Probar posiciones con tildes, caracteres fuera del BMP y CRLF. Un diagnóstico sin rango usa `span: null`.
- Cada traza registra versiones de contrato, gramática ANTLR, parser autoritativo, modelo y compilador.
- `clientRevision` es un entero creciente por editor entre cero y `Number.MAX_SAFE_INTEGER`. El servidor devuelve el mismo valor. La autorización y las identidades se resuelven por separado.
- `stdin` conserva texto UTF-8 exacto en una cadena separada de la fuente; su hash SHA-256 no se concatena con `sourceSha256`. El máximo independiente es 16 KiB UTF-8.

## Fuente, AST y parser

Entrada conceptual: `parseSource(source) -> { ast, diagnostics }`. Si hay errores léxicos o sintácticos, `ast` es null y no se ejecuta recuperación parcial como un programa válido.

```ts
type Span = { start: number; end: number };
type NodeBase = { id: string; span: Span };
type TypeName = 'i32' | 'bool' | 'String' | '&i32' | '&bool'
  | '&String' | '&mut i32' | '&mut bool' | '&mut String';

// Cada variante es un objeto discriminado por kind.
type StatementKind = 'let' | 'assign' | 'block' | 'print' | 'expression';
type ExpressionKind = 'integer' | 'boolean' | 'string_literal' | 'identifier'
  | 'binary' | 'string_from' | 'clone' | 'borrow' | 'dereference'
  | 'push_str';
```

El AST incluye `program` y `main`, declaraciones con nombre/tipo opcional/mutabilidad/inicializador, asignaciones con destino, bloques con instrucciones y expresiones con operandos explícitos. Los literales de cadena son argumentos de las operaciones admitidas; no un tipo `&str` general. `binary` lleva operador de allowlist y dos operandos; no código ejecutable. `borrow` indica mutabilidad y binding destino resuelto. El resolvedor crea IDs de binding y liga identificadores a ellos; el motor no busca variables globalmente por texto.

El AST unificado adopta la representación que comparten los adaptadores `language` y `language-web`. `Program` incluye `main` y las tablas `scopes` y `bindings`. `main.body` es un bloque con `scopeId` y `statements`. El `span` de un bloque incluye sus llaves. `let` lleva `bindingId`, `name`, `nameSpan`, `mutable`, `typeAnnotation` e `initializer`. `assign` lleva `target` y `value`. El destino puede ser un identificador o una desreferencia con el identificador en `reference`. `print` incluye `format`, `pieces` del formato y `argument`, nulo cuando no hay argumento.

`integer`, `boolean` y `string_literal` llevan `value`. `identifier` incluye `name` y `bindingId`. `clone` y `push_str` incluyen `receiver`. `push_str` y `string_from` contienen el literal en `argument`. `binary` lleva `operator` (`+`, `-`, `*`), `left` y `right`. `borrow` lleva `target` y `mutable`. `dereference` incluye `reference`. Los receptores, destinos y referencias son identificadores con rango propio.

Los paréntesis se omiten y su rango se conserva en la expresión normalizada. Los nodos y ámbitos se numeran desde `node:0` y `scope:0` en preorden, y los bindings desde `binding:0` en orden de declaración. El resolvedor analiza el inicializador antes de introducir su binding. Un identificador no resuelto conserva `bindingId: null` para que rustc produzca el diagnóstico. El motor interpreta el AST después de la aceptación de rustc. Los consumidores tratan las identidades como opacas. Ver el [AST de referencia](../../examples/contracts/ast-move.json).

## API HTTP v1

### POST `/api/v1/analyze`

```json
{
  "contractVersion": "0.2",
  "clientRevision": 7,
  "source": "fn main() { let x: i32 = 5; println!(\"{}\", x); }",
  "stdin": ""
}
```

El servidor fija rutas, argumentos, compilador, imagen y edición 2021. La petición 0.2 transporta fuente e `stdin` exactos; los campos se correlacionan con hashes independientes. La omisión de `stdin` en una petición 0.1 equivale a cadena vacía. En el job, `syn` y la allowlist producen el AST autoritativo. El navegador usa ANTLR para el análisis local. Ambos adaptadores se comparan con el corpus común.

Respuesta HTTP 200, unión discriminada por `outcome`:

| outcome | Campos propios | Significado |
| --- | --- | --- |
| `trace` | `trace` | Compilador aceptó y el modelo produjo una traza completa |
| `diagnostics` | `stage`, `diagnostics` | Etapa `syntax`, `support`, `compile` o `model` no permite una traza válida |

Ambas variantes incluyen `contractVersion`, `requestId`, `clientRevision`, `sourceSha256` y `stdinSha256`. Un resultado fuera del subconjunto usa etapa `support`, origen `subset`; no falsifica un error del compilador. Si el motor falla después de compilar, se devuelve etapa `model`, sin una traza parcial presentada como completa.

### GET `/api/v1/health`

Devuelve `serviceVersion`, `contractVersion`, `grammarRevision`, `backendParserRevision`, `modelVersion`, `compilerVersion`, `runnerAvailable`, `executionMode: "supervised_processes"` y `executionReady`. Las cuatro versiones del worker son nulas si no hay un worker/toolchain verificado. Devuelve HTTP 503 si no puede admitir análisis por indisponibilidad del supervisor interno o del worker.

### Errores de transporte/servicio

| HTTP | Código | Uso |
| --- | --- | --- |
| 400 | `invalid_request` | JSON o campos inválidos, contrato desconocido |
| 413 | `input_too_large` | Cuerpo o fuente supera límites |
| 422 | `analysis_limit_exceeded` | Agotamiento de memoria, salida, temporal, nodos o snapshots; sin traza parcial |
| 429 | `busy` | Cola llena o espera agotada; incluye `Retry-After` |
| 503 | `runner_unavailable` | Compilador/aislamiento no disponible |
| 504 | `analysis_timeout` | Agotado presupuesto de tiempo |
| 500 | `internal_error` | Fallo del servicio, sin exponer stack al usuario |

Formato: `{error: {code, message, requestId}}`. Los errores de Rust son resultados del análisis, no HTTP 500. La cancelación se propaga al trabajo; si el cliente ya cerró la conexión no se promete respuesta HTTP.

## Diagnósticos

```ts
type Diagnostic = {
  origin: 'antlr' | 'syn' | 'subset' | 'rustc' | 'model';
  severity: 'error' | 'warning' | 'note';
  code: string | null;
  message: string;
  explanation: string | null; // texto didáctico adicional, sin sustituir el original
  span: Span | null;
  related: { message: string; span: Span | null }[];
};
```

Se preservan mensajes y códigos del compilador. Las ubicaciones ajenas al archivo de entrada quedan como notas sin rango local. No se intenta leer del disco un `file_name` recibido en el diagnóstico. El adaptador tolera campos adicionales y códigos nulos del JSON de rustc.

## Traza

Ampliación S08 en contrato 0.2: cada snapshot puede incluir `runtime` con stack por invocación, valores genéricos ADT/tuplas/arrays y lugares de puntero, heap con identidades opacas estables y consumo de stdin en bytes UTF-8. Su origen es interpretación MIR; no se convierten datos dinámicos en préstamos estáticos NLL inventados. El núcleo 0.1 y su vista didáctica conservan sus campos anteriores. El modelo registra la versión efectiva del intérprete. Los campos runtime se generan desde los tipos Rust y se validan antes de reproducir. El job mantiene los presupuestos vigentes y devuelve solo una traza completa tras terminar y limpiar.

```ts
type Trace = {
  contractVersion: '0.1' | '0.2';
  traceId: string;
  clientRevision: number;
  source: string;
  sourceSha256: string;
  stdin: string;
  stdinSha256: string;
  executionKind: 'didactic';
  grammarRevision: string;
  backendParserRevision: string; // parser/adaptador autoritativo, distinto de la gramática web
  modelVersion: string;
  compiler: { version: string; edition: '2021'; status: 'accepted' };
  diagnostics: Diagnostic[];
  snapshots: Snapshot[];
};

type Snapshot = {
  index: number;
  span: Span | null;
  events: TraceEvent[];
  frames: { id: string; name: string }[];
  scopes: { id: string; parentId: string | null; frameId: string; active: boolean }[];
  bindings: Binding[];
  heap: Allocation[];
  loans: Loan[];
  stdout: string;
};

type Binding = {
  id: string; name: string; type: TypeName; mutable: boolean; scopeId: string;
  state: 'live' | 'moved' | 'dropped';
  value: Value | null;
};
type Value = { kind: 'i32'; value: number } | { kind: 'bool'; value: boolean }
  | { kind: 'string'; allocationId: string }
  | { kind: 'reference'; targetBindingId: string; mutable: boolean; loanId: string };
type Allocation = {
  id: string; kind: 'string'; state: 'allocated' | 'freed';
  ownerBindingId: string | null; content: string | null;
};
type Loan = {
  id: string; referenceBindingId: string; targetBindingId: string;
  mutable: boolean; state: 'active' | 'ended';
};
```

Los snapshots son estados completos después de los eventos del paso. El registro puede retener bindings y recursos históricos; `active` y `state` distinguen presencia actual de historial. Un `String` movido tiene `value: null`; el recurso permanece con el nuevo propietario. Una asignación liberada tiene propietario/contenido null. No se dibujan flechas vivas desde registros movidos, destruidos o ámbitos inactivos.

Un binding de referencia puede seguir dentro del scope después de terminar su préstamo. El evento `borrow_end` con `loanId` y `loans[].state` informan ese cambio; no se confunde con `drop` o `free`. El snapshot incluye préstamos completos para permitir saltos directos. Una futura vista de intervalos puede usar los eventos, identificando sus datos como modelo didáctico; el compilador de esta versión solo valida, no exporta todas sus regiones internas.

### Eventos

`TraceEvent` es una unión discriminada por `kind`, no una bolsa de campos opcionales. Toda variante lleva `message` en español; los siguientes son sus campos adicionales:

| kind | Campos |
| --- | --- |
| `start`, `end` | Ninguno |
| `scope_enter`, `scope_exit` | `scopeId` |
| `declare`, `write`, `drop` | `bindingId` |
| `copy`, `move` | `fromBindingId`, `toBindingId` |
| `clone` | `fromBindingId`, `toBindingId`, `allocationId` |
| `borrow_start` | `loanId`, `referenceBindingId`, `targetBindingId`, `mutable` |
| `borrow_end` | `loanId` |
| `free` | `allocationId` |
| `print` | `text` |

Las identidades referidas pueden aparecer en el snapshot actual o en uno anterior de la misma traza; nunca en otra traza. Un `println!` con referencia registra su último uso y puede producir `borrow_end` después de `print` en el mismo paso.

### Invariantes de navegación

1. `index` consecutivo desde cero; al menos snapshot inicial y final.
2. Fuente, hash, versiones e identidades no cambian dentro de la traza.
3. Los valores de snapshots anteriores no se comparten de forma mutable con el estado del motor.
4. Volver a un índice devuelve el mismo contenido, con independencia de los movimientos de cámara o nodos.
5. Cada recurso `allocated` tiene un propietario válido. Cada referencia viva apunta a un binding válido para su uso.
6. La salida de ámbito no libera otra vez un recurso que ya se movió.
7. La UI no publica una traza que exceda límites o falle validación de contrato.

El [ejemplo completo de move](ejemplos/traza-move.json) conserva los marcadores de la fase de diseño. Las trazas del worker identifican la versión de ANTLR, las revisiones de la gramática original y del lexer de Rustor, y la versión del adaptador Rust.

El paquete `@rustor/contracts-web` expone `isAnalyzeRequest`, `isDiagnostic`, `isProgram`, `readTrace` y `readAnalyzeResponse`. Pasar el texto original a los validadores de posiciones. La lectura de una traza comprueba el SHA-256 de los bytes UTF-8 con Web Crypto, disponible en HTTPS y en `localhost`. El consumidor compara la revisión recibida con la solicitud activa antes de publicar la traza.

El presupuesto de traza vigente es 16 MiB y el envelope de respuesta admite 17 MiB (12 de diciembre de 2026); los metadatos exportados incluyen `traceBytes` y `responseBytes`. Se conserva la estructura y versión 0.2 y la compatibilidad 0.1. Importación, validación y lectura HTTP aplican los mismos metadatos generados.

Actualización posterior del 12 de diciembre por Iván: traza 64 MiB y respuesta 65 MiB. El runtime 0.2 admite ámbitos léxicos opcionales por frame y `scopeId` opcional por local, con sus IDs/parentesco/rangos validados; la ausencia de estos campos conserva compatibilidad con trazas anteriores.

Actualización solicitada por Iván (12 de diciembre): locales MIR con `rustType` opcional y frames con `threadId` opcional, conservando trazas antiguas. Se admiten hilos interpretados por Miri (máximo 16 creados por análisis, incluido main), sin hilos nativos del programa. El observador usa el planificador Miri para bloqueo/join; cada snapshot representa el stack del hilo activo y cada invocación tiene identidad global independiente. Ausencia en un snapshot de otro hilo no equivale a destrucción ni fin de lifetime. No se exportan permisos NLL ni se exploran todas las planificaciones. Se mantienen las cuotas de tiempo, instrucciones, snapshots, memoria y contenedor.

Una traza con compilador `accepted` puede contener diagnósticos `model` de severidad `error`: representa una interpretación interrumpida y conserva los estados observados hasta entonces. Su evento terminal `end` comunica interrupción, no éxito. El terminal reutiliza el último estado de memoria conocido y conserva la salida/entrada efectivamente capturadas; no implica drops ni instrucciones posteriores. Se usan los campos existentes de 0.2 y se mantiene la lectura de trazas antiguas. Los fallos de compilación, límites duros y errores de transporte mantienen sus respuestas previas.
