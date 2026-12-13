# Fuentes y adaptación de Rustor

`src/{step,mvalue,miri_utils}.rs` procede de Aquascope, commit
`f2d0a06034b86765a91f10b7c8e40ec31ecb87a6`, licencia MIT en `LICENSE-AQUASCOPE`.
Se reutiliza su observador de memoria, sin el servidor ni el frontend upstream.

`vendor/miri` procede de rust-lang/miri, commit
`e88582ada7b20800d4257f13634d4e54b9757a9f`; licencias MIT/Apache-2.0 incluidas.
La adaptación en `shims/files.rs` y `rustor_io.rs` sustituye exclusivamente stdin,
stdout y stderr por buffers acotados en memoria. No habilita comunicación con el host.
Se desactivan features native-lib y genmc del motor.
El shim de pthread_create admite hasta 16 hilos interpretados creados por análisis,
incluido main. El observador usa el scheduler de Miri para bloqueos, join y reloj
virtual; conserva identidades y movimientos por hilo. No crea hilos nativos del
programa del usuario. Cada snapshot muestra la pila del hilo activo; no explora
todas las intercalaciones posibles.

El observador añade IDs por invocación y asignación, límites de instrucciones,
profundidad, tiempo, salida y snapshots. No usa el reemplazo de borrowck de Aquascope:
rustc debe aceptar realmente el programa y `unsafe_code` está prohibido.
Los valores observados son dinámicos y no equivalen a regiones NLL estáticas.
Se resolvieron offsets de campos/variantes mediante layout del compilador,
agruparon pasos por instrucciones HIR y corrigieron las identidades de locales,
movimientos parciales, campos de tamaño cero y enteros de 128 bits. Los nombres
String/Vec de usuarios no se confunden con los tipos incorporados del compilador.
La inspección usa el modo de lectura del observador upstream; el sandbox de seguridad
es el contenedor único y su job supervisado, no Miri. La toolchain está fijada por el manifiesto local.

La captura conserva el prefijo de snapshots al fallar la interpretación, con
mensaje y rango del callsite local cuando está disponible. El job lo convierte
en diagnóstico de ejecución y final interrumpido. No se reanuda la evaluación ni
se simula unwinding; los límites de recursos siguen interrumpiendo sin nueva traza.

El callback emite diagnósticos diferidos y aborta si rustc registró errores, como
el driver upstream de Miri. Repite el control después de la evaluación por las
consultas MIR diferidas. Un fallo del compilador prevalece sobre el resultado del
observador; el job conserva sus diagnósticos aun si el payload está incompleto.

Los locales conservan el tipo concreto informado por rustc (`rustType`) y cada frame
incluye su `threadId`. Las lecturas de observación se ejecutan fuera del historial
de accesos del detector de carreras para no atribuir accesos de la UI al programa;
el detector permanece activo en las instrucciones y sincronizaciones interpretadas.

Correcciones del 12 de diciembre: registro de asignaciones previo al recorrido para grafos cíclicos y aliases, punteros vacíos sin procedencia, layouts/elementos de tamaño dinámico y consumo del contexto de colección únicamente para su buffer. El cálculo incremental de bytes conserva el tamaño del último snapshot para no volver a serializarlo en reemplazos consecutivos. Se documenta el stop de panic de la toolchain fijada sin exponerlo como un error de puntero del observador.
