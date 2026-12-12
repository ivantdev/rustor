# Revisión de la entrega parcial de Luna

**Nota de cierre posterior:** este documento registra la entrega parcial revisada. La implementación y las correcciones posteriores están en [evidencia de integración](evidencia-integracion.md); no describe el estado final del stack.

11 de diciembre de 2026. Revisor: Codex. Árbol de trabajo local sobre `b476815`, sin commit de entrega aislado; se revisaron los cambios S08 de Luna conservando los cambios anteriores. Resultado: **no aprobada como implementación completa de S08**. El transporte/UI de stdin es un avance parcial; el recorrido requerido no funciona todavía.

## Hallazgos

### P1 — El runtime MIR y los tipos de usuario no están integrados

`crates/job/src/lib.rs` sigue llamando al adaptador SynLanguage/AST y al motor 0.1. Ante cualquier stdin no vacío devuelve `stdin_not_supported_by_model` antes de parsear/compilar. No existe el adaptador de ejecución MIR, stdin virtual, lectura hasta EOF ni representación general de ADT/frames recursivos. El árbol y un segundo tipo del usuario no se han ejecutado con el candidato. Afecta S08-AC02–06/08/10.

El build `--no-run` de Aquascope es evidencia útil, pero no completa la prueba de viabilidad. Visibilidad privada, acoplamiento a rustc, stdout silenciado y acumulación de pasos eran costes de adaptación identificados en el plan; no demuestran por sí solos una imposibilidad técnica o un rechazo de permisos. Hay que realizar esa adaptación o documentar una incompatibilidad concreta que obligue a reconsiderar el componente.

### P1 — Falta integración y transición del contrato con el despliegue

La web nueva envía siempre 0.2 (`apps/web/src/features/analysis/client.ts`), mientras que el servicio activo sigue en 0.1. Se comprobó desde un preview temporal de la web nueva, reenviando el POST exacto al Caddy existente: HTTP 400 `invalid_request`, incluso con stdin vacío y la demo válida. El navegador muestra «La solicitud no cumple el contrato del servicio». Actualizar solo el frontend rompe Analizar; la entrega no incluye un recorrido real del stack nuevo.

Además, la API nueva fija la versión de respuesta a la constante 0.2 aunque acepte una petición 0.1. Aceptar la entrada antigua no garantiza que un cliente antiguo pueda leer la respuesta; la negociación/política de transición necesita pruebas explícitas. No se sustituyó el despliegue durante esta revisión.

### P2 — La regresión de navegador ya no pasa con el contrato nuevo

`apps/web/scripts/verify-analysis.js:20` continúa devolviendo un envelope 0.1 sin `stdinSha256`. El consumidor nuevo lo rechaza; el script expira esperando «Análisis completo» y la UI muestra «La respuesta no cumple el contrato para esta revisión de código». Hay también selectores antiguos de «Restaurar código anterior» frente al botón nuevo «Restaurar análisis anterior». No está cubierto por `pnpm check`.

Reproducción: ejecutar la función del script existente con Playwright/Brave contra preview del bundle nuevo. Se usó `/tmp/rustor-luna-review.cjs`, que solo cambia la URL a 4174 y recoge estado de la UI; no se alteraron los mocks del script. No se presenta este doble HTTP como prueba del backend.

### P2 — El campo stdin no conserva CRLF al editar

La textarea de `WorkspacePage.tsx` normaliza los saltos de línea de su valor DOM y onChange almacena ese valor. `fill('á\r\n')` en el navegador deja `á\n` y el contador muestra 3 bytes en lugar de 4. Esto incumple la conservación exacta de CRLF del plan y puede cambiar el número de bytes observado por read_line. El transporte sí conserva un string que llegue ya construido, pero esa prueba no cubre la edición real. Hay que preservar el texto o definir/documentar una política explícita de finales de línea sin prometer exactitud que la UI no ofrece.

## Comprobaciones repetidas

- `cargo test --workspace --locked --offline`: pasó con sockets locales autorizados; permanece la omisión intencional del proceso auxiliar del compilador. Primer intento en sandbox falló al crear sockets, no por código de la aplicación.
- `pnpm check`: tipos correctos, 254 pruebas pasadas y la omisión preexistente de U+00A0. Primer intento necesitó acceso autorizado a la base/caché de pnpm fuera del sandbox. El host avisó Node 22.15 frente al mínimo 22.22.
- `pnpm contracts:check`: artefactos generados reproducibles.
- `python3 infra/containers/verify-analysis.py`: servicio existente saludable, perfil verificado, move 5 snapshots, préstamos 21 y E0382 real. Esta imagen sigue siendo la anterior; no verifica la ampliación.
- Playwright/Brave, perfil temporal y preview de bundle en 4174: reprodujo fallo del script de análisis, normalización CRLF y HTTP 400 de la web 0.2 con el backend activo 0.1. El preview se detuvo al finalizar.
- `git diff --check`: pasó.

No se ejecutaron Aquascope/árbol/stdin dinámico ni un smoke del nuevo worker: no hay integración que ejercitar. No se repitieron build/lint/formato de Luna; no hubo cambios de código durante la revisión. No se anuncia cierre de ningún AC de ejecución, seguridad o visualización ampliada.

## Trabajo para la siguiente entrega

Completar primero una prueba real del intérprete con el árbol y stdin virtual acotado; después integrar contrato/versiones, salida, snapshots y visualización, y ejecutar el recorrido por Podman. Corregir y ampliar los scripts de navegador para stdin, respuestas superadas, restauración de ambos textos y transición 0.1/0.2. Mantener el servicio actual hasta verificar el reemplazo, sin relajar el perfil de aislamiento.
