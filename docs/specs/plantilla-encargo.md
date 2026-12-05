# Plantilla de encargo a un agente

Copiar y completar para una fila del [tablero](tareas.md). Los campos sin resolver se declaran pendientes; no se rellenan con supuestos que cambien contratos.

```text
Proyecto: Rustor
Tarea: <ID exacto del tablero, por ejemplo C1>
Spec: <ruta a spec.md>
Resultado: <comportamiento observable que debe quedar funcionando>
Criterios asignados: <IDs Sxx-ACxx; todos los de la fila>

Contexto obligatorio:
- README.md y AGENTS.md.
- docs/specs/README.md y la spec asignada.
- <contratos, alcance y fuentes concretas de la spec>.

Dependencias verificadas: <IDs y evidencia de cada una>.
Fixture permitido si falta integración: <ruta y limitación declarada>.
Entradas: <tipos, fixtures y versiones>.
Salidas: <interfaz, artefactos y casos de error>.
Rutas de trabajo: <rutas autorizadas de esta tarea>.
Archivos compartidos reservados: <archivo y editor activo>.
Fuera de alcance: <construcciones y cambios que esta tarea no incluye>.

Verificación:
- <por cada AC: entrada, acción y resultado esperado>.
- <comando existente para ejecutar la comprobación>.
- <caso negativo y comprobación de límites cuando corresponda>.

Entrega:
- Archivos modificados y decisiones locales.
- AC verificados con comando, resultado y evidencia.
- Pruebas no ejecutadas, con motivo; bloqueos y dependencias pendientes.
- Actualización de la fila del tablero, sin cerrar tareas de otros.
```

## Ejemplo: reproductor independiente del backend

```text
Tarea: C1
Spec: docs/specs/006-web-y-reproduccion/spec.md
Criterios: S06-AC01, S06-AC02, S06-AC03.
Dependencia: G1, con esquema y tipos web generados.
Entrada: docs/arquitectura/ejemplos/traza-move.json; fixture manual de diseño.
Salida: editor y reproductor que muestran snapshots por índice.
Rutas: apps/web/ y sus pruebas; no modificar crates ni contratos generados.

Comprobar 0 → final → 0 y selección directa de índices: el snapshot inicial
recuperado es igual y no hay peticiones de análisis durante la navegación.
Mover la cámara no cambia la traza; exportar conserva fuente, hash y snapshots.
No hace falta esperar a B1: este encargo trabaja contra el fixture declarado.
No presentar el fixture como resultado de un compilador o motor implementado.

Entregar evidencias por AC, limitaciones y fila C1 en estado de revisión.
```
