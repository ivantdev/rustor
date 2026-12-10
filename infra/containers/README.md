# Preparación de infraestructura C4

Estos archivos preparan el empaquetado. El cierre de S04-AC04–AC08 requiere imágenes base revisadas por digest y pruebas de contenedores en Linux rootless con cgroups v2. La configuración de los binarios y del runner está en [operación del backend](../../docs/arquitectura/operacion-backend.md).

## Web estática

`web.Containerfile` construye Vite con pnpm/lockfile y los paquetes compartidos. Caddy sirve los artefactos bajo UID 10001. Los argumentos `NODE_IMAGE` y `CADDY_IMAGE` requieren imágenes revisadas por digest con Node.js >=22.22.0 y npm para el build, y Caddy para servir los archivos.

```sh
podman build -f infra/containers/web.Containerfile \
  --build-arg NODE_IMAGE="$RUSTOR_NODE_IMAGE" \
  --build-arg CADDY_IMAGE="$RUSTOR_CADDY_IMAGE" \
  -t localhost/rustor-web:review .
```

`Caddyfile` sirve fuentes locales, devuelve `/healthz` para la web y envía `/api/*` al upstream `api:8080` (configurable con `RUSTOR_API_UPSTREAM`). El health de web no confirma salud del backend. Vite usa el mismo path con proxy a `127.0.0.1:8080`. HTTPS público corresponde al proxy del host, todavía no desplegado. No se activan logs de acceso con fuente o respuestas.

El contenedor web debe correr readonly, sin capacidades, sin socket Podman, con tmpfs `/tmp` de 16 MiB propietario 10001, memoria 128 MiB y 64 PIDs. Su CSP permite estilos inline porque React Flow y CodeMirror los necesitan; no permite scripts inline ni fuentes externas. C4 debe comprobar la CSP con el build servido antes de cerrar.

## API y trabajo de análisis

`api.Containerfile` consume `infra/artifacts/rustor-api` y `job.Containerfile` consume `infra/artifacts/rustor-job`, construidos para la arquitectura y libc de las imágenes base con `Cargo.lock`. La API escucha en el puerto 8080 de la red privada y recibe `RUSTOR_RUNNER_SOCKET` con la ruta al socket montado del runner del host. El runner usa la entrada y salida estándar del job para enviar solicitudes y recibir el resultado.

Las imágenes base `API_RUNTIME_IMAGE` y `RUST_TOOLCHAIN_IMAGE` se suministran por digest tras revisar dependencias y toolchain. La imagen job debe conservar rustc/sysroot legibles por UID 10001 y funcionar con `/work` noexec y readonly fuera de ese tmpfs. Un Containerfile no garantiza esos requisitos: es obligatorio el smoke real con parser, rustc y motor.

La receta fija y todos los presupuestos siguen en [operación](../../docs/arquitectura/operacion-backend.md). B implementa esa receta en el runner; no usar estos archivos como un endpoint de comandos. C4 debe medir CPU, memoria, PIDs, red, mounts, timeout, eliminación, imagen ausente, controladores no delegados y privacidad de logs con los helpers confiables acordados, antes de afirmar aislamiento.

## Unidades y límites de este avance

`../systemd/*.example` son plantillas sin instalar. El ejemplo web publica loopback:8088 y necesita una red rootless con la API y un digest revisado. La instalación debe comprobar que el usuario de la API pueda acceder al socket privado del runner con los mapeos UID/GID y las etiquetas SELinux del host.
