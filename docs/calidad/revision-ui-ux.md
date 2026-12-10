# Revisión de frontend y UI/UX — 6 de diciembre de 2026

Editor: Codex para Iván (C). Estado: working tree de `apps/web/`, sin commit. Corrige la implementación inicial a partir de las observaciones de Iván y del [nuevo proyecto de Stitch](https://stitch.google.com/projects/7711864154880023892). No demuestra integración con el compilador ni con el Worker ANTLR, todavía pendientes de A/B.

## Imports

Los imports entre carpetas de `src/` usan `@/`. Solo se permiten relativos de archivos hermanos, como `./Inspector` o `./Inspector.module.css`. TypeScript, Vite y Vitest resuelven el mismo alias. [Reglas para agentes](../../apps/web/AGENTS.md).

Se ejecutó una comprobación negativa temporal con Oxlint: rechazó imports estáticos desde `../parent` y `./folder/module`, reexports desde `../other` y `.`, imports desde `..` e imports dinámicos desde `./folder/lazy`. Se retiraron los archivos de prueba antes de verificar el proyecto. Los imports internos y hermanos del código existente pasan el lint.

## Oxlint y Oxfmt

Oxlint 1.96.0 comprueba las rutas, imports duplicados, miembros ordenados, imports de tipos, reglas de hooks y accesibilidad JSX. Oxfmt 0.81.0 agrupa built-ins, dependencias externas, módulos `@/`, hermanos y estilos, con separación entre grupos. No reordena los imports CSS con efectos secundarios entre sí.

Comandos de la raíz: `pnpm lint`, `pnpm format`, `pnpm format:check`. Se retiraron la dependencia directa y configuración de Prettier. El generador provisional `json-schema-to-typescript` conserva Prettier como dependencia transitiva para el archivo generado; no se utiliza para el formato normal del frontend.

Las nuevas dependencias están fijadas en el lockfile y se revisaron licencia y requisitos de Node: Oxlint/Oxfmt son MIT. El polyfill de `focusgroup` 1.6.0 también es MIT y se carga solo si falta soporte nativo. Ambos comandos de auditoría de pnpm, producción/high y árbol completo/moderate, no reportaron vulnerabilidades conocidas en esta revisión.

## Hooks y separación de responsabilidades

Los [hooks de React](https://react.dev/reference/react/hooks) siguen siendo las APIs para estado, referencias y sincronización con sistemas externos. No requieren una carpeta global. Se extrajo [useTraceSession](../../apps/web/src/features/trace/hooks/useTraceSession.ts), junto a la funcionalidad de trazas: revisiones, solicitudes/cancelación, carga, importación/exportación y navegación de selección. La página compone editor, memoria, inspector y panel de salida. La explicación de memoria y los rangos de declaraciones están separados del render.

## Fidelidad a Stitch

Se consultaron por MCP el sistema y los HTML de Memoria y Vista textual. `designMd` coincide íntegramente con `DESIGN.md`. Se inspeccionó visualmente un render local del HTML de Memoria a 1440 × 1024 y se comparó con la aplicación a la misma resolución. [Procedencia de la referencia](../diseno/referencia-stitch.md).

| Referencia vigente | Aplicación corregida |
| --- | --- |
| Cabecera y reproducción compactas; editor/escena/inspector | Cabecera y pie de 48 px; columnas de 296 px/editor y 340 px/inspector en escritorio. Se retiró el encabezado grande de la escena. |
| Stack y Heap separados; ámbitos con guía vertical | Regiones y títulos distintos, scopes con línea discontinua y layout estable al avanzar. La escena empieza debajo de las herramientas, sin centrar verticalmente el espacio vacío. |
| Descriptor String y bytes del heap | Campos `ptr/len/cap`, bytes con índice y hexadecimal, propietario visible. Las cadenas largas muestran seis bytes iniciales y el número restante; contenido completo en inspector y tabla. |
| Conexiones con punta | Propiedad turquesa curva y préstamo discontinuo azul/lavanda, ambos dirigidos. Las referencias admitidas apuntan al binding, según el contrato. No se dibujan flechas vigentes desde nombres movidos ni recursos liberados. |
| Rust con colores semánticos y línea activa | Keywords/operadores azules, tipos turquesa, strings/números lavanda. Línea ejecutada y gutter destacados; declaración movida/destruida tachada y atenuada. Líneas largas se ajustan al editor. |
| Inspector con pestañas | Propiedades, Relaciones e Historial. Explica qué guarda cada variable, mutabilidad y qué sucede al asignar. Permite seguir un recurso/préstamo y volver a selecciones anteriores. Los eventos del historial llevan al paso real. |
| Consola y diagnósticos diferenciados | Consola contiene stdout; Diagnósticos conserva origen/código/mensaje/rango; Eventos tiene su propia pestaña. Panel plegable y ampliable. Se retiró el checkbox de historial. |

Comparación: [render local del HTML de Stitch](evidencias/stitch-referencia-string.png) y [aplicación, move en paso 2](evidencias/web-escritorio.png). La referencia es un render del HTML descargado, no una imagen proporcionada por el MCP. No se declara equivalencia píxel a píxel.

Adaptaciones explícitas: indicador de demo manual, fuente de traza separada del borrador, importación/exportación y pestaña de eventos requeridos por el producto; controles de zoom/selección, acceso por teclado y disposición apilada en ventanas estrechas. No hay divisor arrastrable de columnas. No se muestran funciones/lifetimes/slicing todavía ausentes del núcleo.

## Claridad de los datos

`String` distingue descriptor y contenido. `len` cuenta bytes UTF-8: la prueba `aé😀` espera siete, no tres caracteres. Move transfiere propiedad sin copiar el buffer. Terminar un préstamo por último uso se distingue de destruir su referencia. El historial relaciona eventos existentes con la asignación mediante los snapshots; no crea eventos nuevos.

El contrato actual no registra `cap`, tamaño del descriptor ni ABI. Se indica **no registrada**, sin deducir capacidad de longitud ni inventar direcciones físicas. B debe acordar y generar cualquier ampliación del contrato; este cambio no lo modifica. Las explicaciones y una alternativa textual acompañan al color y a las flechas.

## Navegación y accesibilidad

Se aplicó [Modern Web Guidance](../../.agents/skills/modern-web-guidance/SKILL.md): pestañas con selección al enfocar y `focusgroup` con fallback condicional; paneles identificados y navegables; adaptación de ventana; foco visible y movimiento reducido. Se verificaron flechas, Inicio/Fin, historial/selección, diálogo y retorno del foco, editor de solo lectura enfocable, y acceso a Analizar entre 320 y 1440 px. También se verificaron salida sin recorte a 700 px de altura y controles táctiles de al menos 44 × 44 px en un contexto móvil con `pointer: coarse`.

La auditoría detectó inicialmente falta de foco en el editor de solo lectura y contraste insuficiente en el estado Movido a 320 px; ambos se corrigieron. La pasada final de axe-core no detectó infracciones con etiquetas WCAG 2 A/AA, 2.1 AA y 2.2 AA en diez estados: memoria de escritorio, fuente de solo lectura, relaciones, historial, diagnósticos, eventos, vista textual, ayuda, móvil 390 px y móvil 320 px.

En móvil se ofrece una vista general ampliable y la tabla textual para leer sin depender del zoom del diagrama. [Captura móvil](evidencias/web-movil.png): viewport 390 × 844; captura final en Chromium headless, sin barra de scroll superpuesta. Los recorridos también se ejecutaron en Chromium con ventana. No se ha realizado una prueba de comprensión con estudiantes sin Rust, una prueba con lector de pantalla ni una verificación en Safari/Firefox. Las comprobaciones automáticas no certifican toda la UX ni la accesibilidad.

## Resultados reproducibles

| Comprobación | Resultado |
| --- | --- |
| `pnpm check`, `pnpm lint`, `pnpm format:check`, `pnpm build` | Correctos. Advertencia conocida de bundler por `use no memo` en una dependencia de React Flow; no se oculta. |
| `pnpm test` | 23 pruebas en tres archivos: límites/contrato, replay, HTTP/cancelación, UTF-8, historial de asignaciones y declaraciones con Unicode/CRLF y nombres iguales. Esta última es una defensa de presentación; no amplía el soporte de shadowing del núcleo. |
| [verify-browser.js](../../apps/web/scripts/verify-browser.js) | 18 comprobaciones: navegación sin HTTP, selección/teclado, flechas, importación/exportación, fallos, préstamo/último uso, diálogo y móvil. Sin errores JS de ejecución; el 503 simulado aparece como error HTTP esperado en consola del navegador. |
| [verify-analysis.js](../../apps/web/scripts/verify-analysis.js) | Seis comprobaciones con dobles HTTP: carga inválida, aceptación atómica, edición, fuente anterior, cancelación y Unicode/CRLF. |
| [verify-ui-ux.js](../../apps/web/scripts/verify-ui-ux.js) | 36 comprobaciones de regiones/campos/bytes/puntas, código, pestañas, relaciones/historial, separación de salidas, movimiento y anchuras 1280/1024/768/390/320 px. |
| [verify-accessibility.js](../../apps/web/scripts/verify-accessibility.js) | Diez estados, cero infracciones detectadas por axe-core. |

Entorno: Node 26.2.0, pnpm 10.24.0, macOS, Chromium de Playwright y build de producción servido en `127.0.0.1:4173`. Ejecutar los scripts de Playwright CLI uno por uno; [instrucciones](../../apps/web/README.md). Las capturas se regeneran con `scripts/capture-design.js`.

Se mantiene pendiente G1, integración real con A/B y revisión cruzada; [estado de tareas](../specs/tareas.md) e [informe general de C](avance-c.md).
