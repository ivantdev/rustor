# Runtime MIR de Rustor

Este workspace separado se compila con `nightly-2026-05-01`. El workspace raíz sigue usando Rust estable. Fuentes, licencias y adaptaciones se describen en [UPSTREAM.md](UPSTREAM.md).

El Dockerfile prepara primero rustc-dev/Miri/sysroot (`mir-toolchain`), después el ejecutable (`mir-build`) y lo incorpora al job. Para usar la integración:

```sh
./infra/containers/dev.sh up rust
RUSTOR_VERIFY_GROUP=core python3 infra/containers/verify-extended.py
```

El job aplica la política de capacidades, prepara `/work/main.rs` y `/work/stdin.json` y llama a este ejecutable con entorno/flags fijos. La ejecución del usuario es interpretada; no se genera un binario nativo. La stdin del protocolo permanece separada del buffer del programa. Al terminar se emite JSON, nunca salida del programa directamente al protocolo.

No ejecutar programas de usuarios mediante el binario directamente en el host: la política de compilación y la frontera de seguridad están en el job supervisado dentro del contenedor único. Miri no es un sandbox. Las sondas que cambian el entrypoint solo admiten fixtures confiables y no son una API pública.

La lectura del observador produce valores y punteros dinámicos; no exporta permisos NLL generales. rustc conserva su borrow checker real. Los límites de evaluación, salida y memoria se mantienen en [operación](../../docs/arquitectura/operacion-backend.md) y la evidencia del recorrido en [S08](../../docs/specs/008-lenguaje-ampliado/evidencia-integracion.md).

Para explorar colecciones se capturan todos los elementos dentro de los presupuestos del observador (10 000 nodos, profundidad 64, plazo y tamaño total de traza). La UI pagina la lectura localmente; no se recortan arrays a 12 valores. Una captura que excede estos presupuestos devuelve un límite de análisis explícito.

El observador registra cada asignación antes de recorrer sus campos para conservar aliases y ciclos Rc/Weak. Los punteros sin asignación de colecciones vacías no se desreferencian. `str`/slices conservan su rango y desplazamiento y se captura la asignación de respaldo completa, incluso cuando se descubre desde una cola vacía de un iterador; el tipo de buffer de una colección no se propaga a las asignaciones de sus elementos. El presupuesto MIR es 63 MiB, con traza pública de 64 MiB y 2 s de evaluación. La regresión real se ejecuta con `RUSTOR_VERIFY_GROUP=observer python3 infra/containers/verify-extended.py`.

Los frames incluyen ámbitos léxicos activos (`for`, `while`, `loop`, `if` y bloques explícitos) y cada local conserva su ámbito de declaración. Los IDs incluyen la invocación para distinguir recursión; no representan regiones NLL. Los campos son opcionales para poder importar trazas anteriores.

Los locales incluyen `rustType` con el tipo concreto de rustc y los frames `threadId`.
El scheduler interpreta hasta 16 hilos creados por análisis (incluido main), con
`spawn`, `join` y sincronización de Miri. Se captura la pila del hilo activo;
una ausencia durante la ejecución de otro hilo no implica que el binding haya
terminado. Las lecturas del observador no se añaden al historial del detector de
carreras, que sigue activo para el programa. La regresión con hilos, tipos y Scanner
se ejecuta con `RUSTOR_VERIFY_URL=http://127.0.0.1:18088 python3 infra/containers/verify-documents.py`.

Un fallo de ejecución conserva las observaciones completadas y el diagnóstico en la
misma traza. El final indica interrupción y repite la última memoria observada,
con la salida real acumulada; no ejecuta cleanup ni inventa liberaciones después
del fallo. Los errores de compilación y los límites duros mantienen sus respuestas
sin nueva traza. La regresión HTTP es `python3 infra/containers/verify-interrupted.py`.
La toolchain fijada identifica un panic en la frontera `rust_begin_unwind`; informa
la terminación y el rango fuente disponible, sin prometer recuperar su payload.

Se emiten los diagnósticos diferidos de rustc al entrar y salir del callback de
análisis. Un error del compilador tiene prioridad sobre cualquier payload MIR:
por ejemplo, `let v = [0]; v[1];` se rechaza con `unconditional_panic`, sin traza
aceptada ni error interno del servicio. Un índice dinámico o una autorización
explícita de ese lint en la fuente permite comprobar el fallo en ejecución.
