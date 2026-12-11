# Fuentes y adaptación de Rustor

`src/{step,mvalue,miri_utils}.rs` procede de Aquascope, commit
`f2d0a06034b86765a91f10b7c8e40ec31ecb87a6`, licencia MIT en `LICENSE-AQUASCOPE`.
Se reutiliza su observador de memoria, sin el servidor ni el frontend upstream.

`vendor/miri` procede de rust-lang/miri, commit
`e88582ada7b20800d4257f13634d4e54b9757a9f`; licencias MIT/Apache-2.0 incluidas.
La adaptación en `shims/files.rs` y `rustor_io.rs` sustituye exclusivamente stdin,
stdout y stderr por buffers acotados en memoria. No habilita comunicación con el host.
Se desactivan features native-lib y genmc del motor.
El shim de pthread_create rechaza concurrencia, fuera del modelo de visualización
de un hilo, antes de crear hilos interpretados que el observador no programa.

El observador añade IDs por invocación y asignación, límites de instrucciones,
profundidad, tiempo, salida y snapshots. No usa el reemplazo de borrowck de Aquascope:
rustc debe aceptar realmente el programa y `unsafe_code` está prohibido.
Los valores observados son dinámicos y no equivalen a regiones NLL estáticas.
Se resolvieron offsets de campos/variantes mediante layout del compilador,
agruparon pasos por instrucciones HIR y corrigieron las identidades de locales,
movimientos parciales, campos de tamaño cero y enteros de 128 bits. Los nombres
String/Vec de usuarios no se confunden con los tipos incorporados del compilador.
La inspección usa el modo de lectura del observador upstream; el sandbox de seguridad
es el job Podman, no Miri. La toolchain está fijada por el manifiesto local.
