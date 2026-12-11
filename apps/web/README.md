# Rustor web — parte C

Frontend de Iván (C), con Vite, React, SWC y TypeScript estricto. El diseño sigue [Stitch](https://stitch.google.com/projects/7711864154880023892), [DESIGN.md](../../DESIGN.md) y [S06](../../docs/specs/006-web-y-reproduccion/spec.md).

## Ejecutar

Desde la raíz del repositorio, con Node.js 22.22.0 y pnpm 11.25.0.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Abrir `http://127.0.0.1:5173`. `pnpm check`, `pnpm test` y `pnpm build` verifican tipos, reglas de navegación/contrato/HTTP y build. `pnpm preview` sirve el build en `http://127.0.0.1:4173`.

`pnpm lint` ejecuta Oxlint 1.96.0. `pnpm format` y `pnpm format:check` usan Oxfmt 0.81.0 (MIT). Los fixtures se excluyen del formato automático.

Los imports de otras carpetas de `src/` usan `@/`; solo se permiten relativos de archivos hermanos (`./Archivo`). Oxlint rechaza también imports dinámicos y reexports que incumplan esa regla. Oxfmt agrupa built-ins, dependencias externas, módulos `@/`, hermanos y estilos; Oxlint ordena miembros. Los imports CSS con efectos secundarios mantienen su orden de cascada. Alias configurado en TypeScript, Vite y Vitest. Las reglas para agentes están en [AGENTS.md](AGENTS.md).

La web arranca con una **demo manual**. ANTLR valida sintaxis y soporte del borrador en un Worker del navegador. «Analizar» envía fuente, stdin preparado, revisión y versión del contrato a la API Rust en `/api/v1/analyze`. El proxy de Vite apunta a `127.0.0.1:8080`. Para usar el backend, iniciar el runner y la API con el mismo `RUSTOR_RUNNER_SOCKET` y configurar `RUSTOR_API_ADDR=127.0.0.1:8080`. [Ejecución del backend](../../docs/arquitectura/operacion-backend.md#ejecución-local-y-ensamblaje).

## Organización

```text
src/
  main.tsx                    Entrada, fuentes locales y validación inicial
  pages/WorkspacePage.*       Composición de editor, escena, inspector y consola
  components/ui/              Controles reutilizables, sin lógica del motor
  features/editor/            CodeMirror y rangos UTF-16/CRLF
  features/trace/             Validación, reducer inmutable y reproducción
    hooks/useTraceSession.ts  Coordinación de solicitudes, revisiones y selección
  features/memory/            Proyección a React Flow, inspector y vista textual
  features/analysis/         Cliente HTTP, diagnósticos y coordinación del Worker ANTLR
  fixtures/                   Trazas manuales, identificadas como demos
  styles/                     Variables de diseño y estilos globales
scripts/                      Recorridos Playwright CLI
public/licenses/              Licencias OFL de las fuentes distribuidas
```

Los estilos de componentes usan CSS Modules. Las variables de diseño viven en `styles/tokens.css`. El diagrama usa nodos DOM/conexiones SVG con layout determinista; no se utiliza Canvas nativo, Tailwind ni MUI. Las fuentes se empaquetan localmente con Fontsource; no hay dependencias de Google Fonts en tiempo de ejecución. Las transiciones usan CSS y respetan reducción de movimiento del sistema y el control manual. Los hooks siguen siendo la API de React para estado y efectos: se organizan junto a su funcionalidad; no hay una carpeta global vacía ni hooks que dupliquen estado derivado. Las pestañas usan `focusgroup` con detección de soporte y carga condicional de `@microsoft/focusgroup-polyfill` 1.6.0 (MIT).

## Lectura de memoria

Stack y Heap son regiones separadas. Un `String` muestra su descriptor (`ptr`, `len`, `cap`) y sus bytes aparte; `len` cuenta UTF-8 y `cap` aparece como **no registrada**. Las ubicaciones son simbólicas, sin asumir ABI ni tamaño de puntero. Move invalida el nombre anterior, sin borrar el código ni copiar los bytes del heap. La escena muestra seis bytes iniciales por asignación y cuántos faltan; el contenido completo está en el inspector y la tabla. El inspector explica el estado y ofrece Propiedades, Relaciones e Historial navegable. En trazas MIR se muestran stdin consumido y stderr capturado junto con stdout; Diagnósticos y Eventos tienen pestañas propias. La vista textual deriva del mismo snapshot.


Las trazas MIR muestran frames por llamada, campos/variantes, heap y punteros reales del intérprete. Los IDs son simbólicos y no representan direcciones del host. El inspector permite seguir referencias e historial de valores; una tabla ofrece la misma información sin depender del diagrama. No se infieren permisos NLL generales de esos punteros. `Entrada estándar (stdin)` es un campo de datos separado del único editor de código: admite hasta 16 KiB UTF-8, conserva CRLF pegado y devuelve EOF al agotarse.

## Contratos, análisis y reproducción

- `@rustor/contracts-web` proporciona los tipos, límites y validadores compartidos. Importación y análisis HTTP comprueban fuente, revisión, hash e invariantes antes de publicar la traza 0.2; conserva importación de 0.1 con entrada vacía.
- `@rustor/language-web` analiza las revisiones del borrador. El editor muestra diagnósticos y rangos UTF-16 de la revisión vigente. «Validación local (ANTLR)» permite consultar el AST normalizado cuando el análisis es válido.
- La API comprueba compilación con `rustc`; el núcleo usa el motor didáctico y los programas ampliados/stdin usan MIR en el job aislado. La verificación del ciclo de vida del contenedor y el aislamiento quedan pendientes en C4. [Preparación de contenedores](../../infra/containers/README.md).

Hay un único editor editable, con scroll horizontal para líneas largas. Editar conserva internamente el último análisis, pero retira su diagrama, salida y reproducción para no presentarlos como resultado del código modificado. «Restaurar análisis anterior» recupera su fuente y stdin en el mismo editor y habilita sus pasos. Cada edición invalida solicitudes pendientes; un resultado superado no reemplaza la traza. Un análisis válido carga fuente/snapshots juntos y muestra el primer paso con valores o salida; se puede volver al paso 0. Los errores abren automáticamente Diagnósticos, incluso si el panel estaba plegado, y señalan el código correspondiente.

Navegar solo cambia el cursor; selección y cámara no modifican snapshots congelados. La importación valida tamaño, schema, hash y coherencia antes de sustituir datos; importar no autentica el origen. La exportación conserva la fuente exacta y toda la traza del último análisis válido, incluso mientras se edita otro código. No hay persistencia automática ni envío al servidor durante replay.

## Revisión de dependencias

Versiones exactas en `package.json` y `pnpm-lock.yaml`; se comprobaron licencia, requisitos Node y compatibilidad de peers de las bibliotecas principales. React/React DOM 19.3.1, Vite 8.4.1, SWC plugin 4.3.3, React Flow 13.0.3, CodeMirror 6, Ajv 8.20.0, Lucide 1.88.0 y Fontsource 5.3.1. React Flow 13 cambia el callback a `NodeChangeset` y utiliza CSS `color-scheme`; la implementación sigue esas APIs, verificadas en sus tipos/código y en navegador.

React, Vite, SWC plugin, React Flow, CodeMirror y Ajv: MIT. Lucide: ISC. Fuentes: OFL-1.1, con licencias distribuidas en `public/licenses/`. No se añade una biblioteca de animación mientras las transiciones CSS resuelvan la presentación prevista. `pnpm audit --prod --audit-level high` y `pnpm audit --audit-level moderate` no reportaron vulnerabilidades conocidas el 6 de diciembre de 2026; no equivale a una auditoría manual de todo el código de terceros.

El build conserva `@vitejs/plugin-react-swc` y puede reportar la advertencia de la directiva `use no memo` de `react-compiler-runtime`, dependencia de React Flow. ANTLR se empaqueta en un Worker aparte y los validadores se generan durante el desarrollo para servir los artefactos con la política CSP de Caddy.

## Verificación en navegador

Los scripts `scripts/verify-browser.js`, `scripts/verify-analysis.js`, `scripts/verify-ui-ux.js` y `scripts/verify-accessibility.js` se ejecutan con Playwright CLI contra `pnpm preview`. Son funciones para `playwright-cli run-code --filename=...`, no un servidor de mocks. El recorrido de análisis utiliza respuestas HTTP controladas y no demuestra integración Rust. Requieren un navegador Chromium instalado y una sesión CLI abierta; el equipo puede usar el wrapper de su agente o una instalación de Playwright CLI. Las capturas van a `output/playwright/` desde el directorio de ejecución y están excluidas de Git.

`scripts/verify-real-analysis.js` usa el stack real de `dev.sh up` en `http://127.0.0.1:8088`, sin interceptar respuestas HTTP. Prueba dos programas distintos, reemplazo exacto de la traza exportada, primer estado con valores, replay sin otra solicitud, errores reales de rustc, editor único y scroll horizontal en escritorio/móvil. No sustituye pruebas de aislamiento por agotamiento.

La [evidencia de C](../../docs/calidad/avance-c.md) detalla comandos, resultados por criterio y dependencias pendientes. Las tareas solo pueden cerrarse con G1 y revisión cruzada A/B; el estado vive en el [tablero](../../docs/specs/tareas.md).

`scripts/verify-extended-analysis.js` recibe los fixtures de `examples/extended-language/` y prueba árbol, punteros/heap, inspector, tabla, replay, stdin, restauración e importación/exportación contra la API real en 8088. El informe S08 registra el recorrido ejecutado.
