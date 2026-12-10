# Rustor web — parte C

Frontend de Iván (C), con Vite, React, SWC y TypeScript estricto. El diseño sigue [Stitch](https://stitch.google.com/projects/7711864154880023892), [DESIGN.md](../../DESIGN.md) y [S06](../../docs/specs/006-web-y-reproduccion/spec.md).

## Ejecutar

Desde la raíz del repositorio, con Node >=22.12 y pnpm 10.24.0:

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Abrir `http://127.0.0.1:5173`. `pnpm check`, `pnpm test` y `pnpm build` verifican tipos, reglas de navegación/contrato/HTTP y build. `pnpm preview` sirve el build en `http://127.0.0.1:4173`.

`pnpm lint` ejecuta Oxlint 1.96.0 y `pnpm format` / `pnpm format:check` usan Oxfmt 0.81.0 (MIT). No se usa Prettier como herramienta de formato del frontend. `json-schema-to-typescript` conserva su dependencia transitiva de Prettier para el archivo generado; este queda fuera del formato normal, al igual que los fixtures.

Los imports de otras carpetas de `src/` usan `@/`; solo se permiten relativos de archivos hermanos (`./Archivo`). Oxlint rechaza también imports dinámicos y reexports que incumplan esa regla. Oxfmt agrupa built-ins, dependencias externas, módulos `@/`, hermanos y estilos; Oxlint ordena miembros. Los imports CSS con efectos secundarios mantienen su orden de cascada. Alias configurado en TypeScript, Vite y Vitest. Las reglas para agentes están en [AGENTS.md](AGENTS.md).

La web arranca con una **demo manual**. Las demos no compilan ni ejecutan Rust. «Analizar» envía únicamente fuente, revisión y versión de contrato a `/api/v1/analyze`; el proxy de desarrollo apunta a `127.0.0.1:8080`. El servidor Rust todavía debe implementarse por B; no existe un servidor Node alternativo ni una respuesta falsa habilitada en producción. El lexer/parser ANTLR de A2 aún no está conectado; CodeMirror solo aporta edición y resaltado.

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
  features/analysis/          Cliente HTTP, diagnósticos y puerto Worker para A2
  integrations/contracts/     Adaptador provisional de consumo hasta G1
  fixtures/                   Trazas manuales, identificadas como demos
  styles/                     Variables de diseño y estilos globales
scripts/                      Generación de tipos y recorridos Playwright CLI
public/licenses/              Licencias OFL de las fuentes distribuidas
```

Los estilos de componentes usan CSS Modules. Las variables de diseño viven en `styles/tokens.css`. El diagrama usa nodos DOM/conexiones SVG con layout determinista; no se utiliza Canvas nativo, Tailwind ni MUI. Las fuentes se empaquetan localmente con Fontsource; no hay dependencias de Google Fonts en tiempo de ejecución. Las transiciones usan CSS y respetan reducción de movimiento del sistema y el control manual. Los hooks siguen siendo la API de React para estado y efectos: se organizan junto a su funcionalidad; no hay una carpeta global vacía ni hooks que dupliquen estado derivado. Las pestañas usan `focusgroup` con detección de soporte y carga condicional de `@microsoft/focusgroup-polyfill` 1.6.0 (MIT).

## Lectura de memoria

Stack y Heap son regiones separadas. Un `String` muestra su descriptor (`ptr`, `len`, `cap`) y sus bytes aparte; `len` cuenta UTF-8 y `cap` aparece como **no registrada**. Las ubicaciones son simbólicas, sin asumir ABI ni tamaño de puntero. Move invalida el nombre anterior, sin borrar el código ni copiar los bytes del heap. La escena muestra seis bytes iniciales por asignación y cuántos faltan; el contenido completo está en el inspector y la tabla. El inspector explica el estado y ofrece Propiedades, Relaciones e Historial navegable. Consola contiene solo stdout; Diagnósticos y Eventos tienen pestañas propias. La vista textual deriva del mismo snapshot.

## Límites de integración y acuerdos para A/B

- **G1 (B):** falta `packages/contracts-web` generado desde Rust. Para poder revisar C sin esperar, `integrations/contracts/trace.schema.json` adapta el contrato documental 0.1. `trace.generated.ts` se genera desde ese JSON, no se mantiene manualmente. `pnpm --filter @rustor/web contracts:generate` lo regenera. Esta copia es provisional: al llegar G1, sustituir esos imports/esquema por el paquete generado, comparar fixtures y retirar el adaptador local. No editar las dos fuentes en paralelo.
- **A2 (A):** `features/analysis/language-port.ts` define el puerto para el Worker real. Acordar el framing `{source, clientRevision}` y el resultado normalizado/diagnósticos, integrar el paquete de A, validar respuestas y filtrar revisiones antes de publicar resultados. No se ha generado ni simulado ANTLR en esta tarea. S06-AC05 permanece pendiente.
- **B1/B2/B3 (B):** el cliente usa `/api/v1/analyze`, valida envelope, revisión, hash UTF-8, schema e invariantes. Acepta únicamente trazas completas; no interpreta Rust ni inventa estados. Las pruebas HTTP usan dobles de test explícitos. Falta verificar el recorrido con el servicio real y cancelación hasta el contenedor.
- **C4:** ver [preparación de contenedores](../../infra/containers/README.md). El frontend está preparado para servir estático y usar API bajo el mismo origen. Faltan imágenes/digests reales y binarios de A/B para cerrar aislamiento.

Editar mantiene una copia de fuente asociada a la traza anterior. Cada edición invalida solicitudes pendientes; un resultado superado no reemplaza la traza. Navegar solo cambia el cursor; selección y cámara no modifican snapshots congelados. La importación valida tamaño, schema, hash y coherencia antes de sustituir datos; importar no autentica el origen. La exportación conserva la fuente exacta y toda la traza. No hay persistencia automática ni envío al servidor durante replay.

## Revisión de dependencias

Versiones exactas en `package.json` y `pnpm-lock.yaml`; se comprobaron licencia, requisitos Node y compatibilidad de peers de las bibliotecas principales. React/React DOM 19.3.1, Vite 8.4.1, SWC plugin 4.3.3, React Flow 13.0.3, CodeMirror 6, Ajv 8.20.0, Lucide 1.88.0 y Fontsource 5.3.1. React Flow 13 cambia el callback a `NodeChangeset` y utiliza CSS `color-scheme`; la implementación sigue esas APIs, verificadas en sus tipos/código y en navegador.

React, Vite, SWC plugin, React Flow, CodeMirror y Ajv: MIT. Lucide: ISC. Fuentes: OFL-1.1, con licencias distribuidas en `public/licenses/`. No se añade una biblioteca de animación mientras las transiciones CSS resuelvan la presentación prevista. `pnpm audit --prod --audit-level high` y `pnpm audit --audit-level moderate` no reportaron vulnerabilidades conocidas el 6 de diciembre de 2026; no equivale a una auditoría manual de todo el código de terceros.

Vite 8 recomienda su otro plugin de React; se conserva `@vitejs/plugin-react-swc` por la decisión explícita de usar SWC. El build informa una directiva `use no memo` de `react-compiler-runtime` (dependencia de React Flow); es una advertencia del bundler, con comportamiento del diagrama comprobado en Chromium. No se ocultan advertencias. El bloque del editor mide ~416 kB minificado/~138 kB gzip; el diagrama tiene un chunk aparte (~145/~51 kB) y comparte código con la entrada (~395/~127 kB). El polyfill condicional ocupa ~18/~6 kB. Son tamaños de build, no mediciones de Web Vitals.

## Verificación en navegador

Los scripts `scripts/verify-browser.js`, `scripts/verify-analysis.js`, `scripts/verify-ui-ux.js` y `scripts/verify-accessibility.js` se ejecutan con Playwright CLI contra `pnpm preview`. Son funciones para `playwright-cli run-code --filename=...`, no un servidor de mocks. El recorrido de análisis utiliza respuestas HTTP controladas y no demuestra integración Rust. Requieren un navegador Chromium instalado y una sesión CLI abierta; el equipo puede usar el wrapper de su agente o una instalación de Playwright CLI. Las capturas van a `output/playwright/` desde el directorio de ejecución y están excluidas de Git.

La [evidencia de C](../../docs/calidad/avance-c.md) detalla comandos, resultados por criterio y dependencias pendientes. Las tareas solo pueden cerrarse con G1 y revisión cruzada A/B; el estado vive en el [tablero](../../docs/specs/tareas.md).
