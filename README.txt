RUSTOR
Visualizador de propiedad, préstamos y memoria en Rust

Universidad Nacional de Colombia
Asignatura: Lenguajes de programación
Profesor: Felipe Restrepo

INTEGRANTES

Nelson Ivan Castellanos Betancourt - necastellanosb@unal.edu.co
Juan Camilo Rosero Santisteban - juroseros@unal.edu.co
David Sebastian Hurtado Sanchez - dhurtados@unal.edu.co

1. OBJETIVO

Construimos Rustor para estudiar cómo cambian los valores y las referencias
al ejecutar código Rust. La aplicación permite relacionar cada paso con su
código, ámbitos, stack y asignaciones de heap. Python Tutor es un referente
para la navegación visual de la ejecución.

2. REQUISITOS PARA EJECUTAR

- Docker Engine con Docker Compose v2.
- En macOS se puede usar Docker Desktop, con el motor iniciado.
- Un navegador actualizado.
- Conexión a internet durante la primera construcción para descargar
  dependencias y preparar el compilador.

El contenedor incluye la web, API, supervisor y herramientas de análisis.
No se necesita instalar Rust, Node.js, pnpm o Podman en el host para usarlo.

3. COMPILACIÓN Y ARRANQUE

Descomprimir el ZIP y abrir una terminal dentro de la carpeta Rustor, donde
se encuentran Dockerfile y compose.yaml. Ejecutar:

    docker compose up --build --detach --wait

Este comando construye la aplicación y espera a que el servicio esté listo.
Abrir en el navegador:

    http://localhost:8088

En macOS y Linux también se puede usar:

    ./infra/containers/dev.sh up

La primera construcción prepara Rust y el sysroot MIR, por lo que tarda más.
Las siguientes reutilizan las cachés de Docker. Para ver estado y registros:

    docker compose ps
    docker compose logs --tail 80

Para detener la aplicación sin borrar sus imágenes o cachés:

    docker compose down

Si el puerto está ocupado, en macOS/Linux se puede elegir otro:

    RUSTOR_WEB_PORT=18088 docker compose up --build --detach --wait

En ese caso abrir http://localhost:18088 y conservar RUSTOR_WEB_PORT en los
comandos posteriores. El código y las preferencias guardadas en el navegador
pertenecen a ese origen; cambiar de puerto crea otro espacio de trabajo.

4. USO

1) Escribir código en main.rs o abrir un ejemplo desde el selector.
   Cada ejemplo conserva su propia pestaña, código, entrada y análisis.
2) Si el programa lee stdin, preparar los datos en la pestaña Input.
   La entrada se envía completa y devuelve EOF al agotarse.
3) Pulsar Analizar. Revisar Consola y Diagnósticos en el panel inferior.
4) Usar los controles bajo el editor para avanzar, retroceder o saltar.
   La navegación reproduce estados guardados, sin ejecutar otra vez.
5) Explorar Memoria o Lifetimes. Las tablas se arrastran y recogen de
   forma independiente. El heap tiene una tarjeta por asignación.

Controles del canvas:

    Rueda                Desplazamiento vertical
    Mayús + rueda        Desplazamiento horizontal
    Ctrl o Command + rueda   Zoom alrededor del cursor
    Mayús + clic         Selección de varias tablas

Se pueden desplegar campos y recorrer elementos de colecciones. Desde una
línea ejecutada del editor es posible saltar a sus pasos; si tiene varias
ocurrencias se elige una. Más opciones permite importar y exportar trazas
JSON. Código, stdin, trazas y distribución se guardan en el navegador.

Editar conserva el resultado anterior y pide analizar de nuevo. Un error
de compilación no genera pasos nuevos. Si el programa compila y falla al
interpretarse, se conserva la traza hasta el fallo y se abre el diagnóstico.
Los límites de recursos mantienen su respuesta de límite, sin nueva traza.

5. EJEMPLOS DE ENTRADA Y SALIDA

El selector incluye propiedad, préstamos, tipos, estructuras, ordenamiento,
recursión e hilos. Sus fuentes están en:

    apps/web/src/features/examples/programs/

También se incluyen programas y resultados de referencia en examples/.
Cada caso de examples/language/ contiene input.rs y su expected.json cuando
corresponde. En examples/extended-language/ hay un árbol binario, un árbol
Rc/Weak y programas con stdin.

Scanner con entrada: examples/extended-language/scanner-binary.rs

    Entrada:
    11
    11000100110

    Salida:
    2

6. PRESENTACIÓN

    Presentación RUSTOR.pdf    Diapositivas del equipo para proyectar

Ensayar la exposición y la demostración con el equipo. El PDF de lineamientos
permite hasta 5 minutos de exposición y 3 de demostración. Dejar la aplicación
construida y los ejemplos preparados antes de sustentar.

7. PROCESAMIENTO DEL LENGUAJE

ANTLR y un Visitor procesan el código en el navegador. Las gramáticas .g4
están en packages/language-web/grammar/. El backend usa syn y rustc para
validar la fuente y conservar los diagnósticos reales del compilador.

El núcleo usa un motor didáctico propio sobre el AST. Los programas ampliados
usan MIR/Miri y un observador adaptado de Aquascope. El backend devuelve
snapshots que el frontend valida y reproduce localmente. La web utiliza
React, TypeScript, CodeMirror y React Flow; la API usa Rust, Axum y Tokio.

Procedencia y licencias del código reutilizado:

    tools/mir-runtime/UPSTREAM.md
    packages/language-web/grammar/PROVENANCE.md

8. ALCANCE

Rustor cubre un subconjunto de Rust y casos probados con funciones, structs,
impl, recursión, referencias, colecciones, Box, Rc, Weak, RefCell e hilos
interpretados. No admite todo Rust ni todas las APIs de la biblioteca estándar.

El programa analizado no puede instalar crates, usar red, acceder a archivos
del host, crear procesos o ejecutar unsafe/FFI. Existen límites de tiempo,
instrucciones, memoria y tamaño de traza. El contenedor está previsto para
uso local o controlado; los trabajos comparten la frontera de aislamiento.

Las ubicaciones son simbólicas. En MIR, Lifetimes muestra valores observados,
no las regiones NLL exactas de rustc. Cada snapshot registra la pila del hilo
activo y no explora todas las planificaciones. Un panic interrumpe el análisis
en el primer fallo; no se simula ejecución posterior ni unwinding.

9. DESARROLLO Y VERIFICACIÓN

Para modificar y comprobar el código fuera del contenedor se fijan:

    Rust 1.98.1
    Node.js 22.22.0
    pnpm 12.29.0

El runtime MIR usa nightly-2026-05-01, preparado dentro de Docker.
Desde la raíz del proyecto:

    pnpm install --frozen-lockfile
    pnpm check
    pnpm lint
    pnpm format:check
    pnpm build
    cargo test --workspace --locked

Las pruebas de sockets, supervisión y aislamiento requieren Linux.
Los scripts HTTP de infra/containers/ verifican la aplicación ya levantada.
Por ejemplo, con Python 3 y el puerto predeterminado:

    RUSTOR_VERIFY_URL=http://127.0.0.1:8088 python3 infra/containers/verify-extended.py
    RUSTOR_VERIFY_URL=http://127.0.0.1:8088 python3 infra/containers/verify-interrupted.py

README.md contiene capturas y enlaces. docs/README.md reúne la arquitectura,
los contratos y la evidencia. infra/containers/README.md explica la operación.
