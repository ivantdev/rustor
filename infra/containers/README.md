# Preparación de infraestructura C4

Estos archivos preparan el empaquetado. No se han construido ni ejecutado contenedores y no demuestran S04-AC04–AC08. Faltan los binarios Linux y su protocolo/configuración de B, la toolchain fijada con A y pruebas en Linux rootless con cgroups v2. La VM local de Podman estaba apagada al consultar; no se inicia automáticamente.

## Web estática

`web.Containerfile` construye Vite con pnpm/lockfile y sirve los artefactos con Caddy, bajo UID 10001. Node solo existe en el build. Requiere argumentos `NODE_IMAGE` y `CADDY_IMAGE` con imágenes revisadas por digest que incluyan Node 26/npm y Caddy respectivamente. Verificar sus versiones y licencias antes de fijar los digests del despliegue. No hay tags ni digests inventados.

```sh
podman build -f infra/containers/web.Containerfile \
  --build-arg NODE_IMAGE="$RUSTOR_NODE_IMAGE" \
  --build-arg CADDY_IMAGE="$RUSTOR_CADDY_IMAGE" \
  -t localhost/rustor-web:review .
```

`Caddyfile` sirve fuentes locales, devuelve `/healthz` para la web y envía `/api/*` al upstream `api:8080` (configurable con `RUSTOR_API_UPSTREAM`). El health de web no confirma salud del backend. Vite usa el mismo path con proxy a `127.0.0.1:8080`. HTTPS público corresponde al proxy del host, todavía no desplegado. No se activan logs de acceso con fuente o respuestas.

El contenedor web debe correr readonly, sin capacidades, sin socket Podman, con tmpfs `/tmp` de 16 MiB propietario 10001, memoria 128 MiB y 64 PIDs. Su CSP permite estilos inline porque React Flow y CodeMirror los necesitan; no permite scripts inline ni fuentes externas. C4 debe comprobar la CSP con el build servido antes de cerrar.

## API y trabajo de análisis

`api.Containerfile` consume `infra/artifacts/rustor-api`; `job.Containerfile` consume `infra/artifacts/rustor-job`. Esas rutas son entradas de empaquetado propuestas, no binarios existentes. A/B deben entregar binarios Linux reproducibles con `Cargo.lock` y confirmar arquitectura/libc, puerto API 8080, configuración del socket y stdin del job. El runner permanece en el host. No se define una unidad del runner con variables o flags ficticios antes de que B concrete su interfaz.

Las imágenes base `API_RUNTIME_IMAGE` y `RUST_TOOLCHAIN_IMAGE` se suministran por digest tras revisar dependencias y toolchain. La imagen job debe conservar rustc/sysroot legibles por UID 10001 y funcionar con `/work` noexec y readonly fuera de ese tmpfs. Un Containerfile no garantiza esos requisitos: es obligatorio el smoke real con parser, rustc y motor.

La receta fija y todos los presupuestos siguen en [operación](../../docs/arquitectura/operacion-backend.md). B implementa esa receta en el runner; no usar estos archivos como un endpoint de comandos. C4 debe medir CPU, memoria, PIDs, red, mounts, timeout, eliminación, imagen ausente, controladores no delegados y privacidad de logs con los helpers confiables acordados, antes de afirmar aislamiento.

## Unidades y límites de este avance

`../systemd/*.example` son plantillas sin instalar. El ejemplo web solo publica loopback:8088, necesita una red rootless compartida con la API (sin jobs en ella) y un digest real. La API no monta el socket del motor; el montaje del socket privado del runner queda pendiente del protocolo, mapeos UID/GID y etiquetas SELinux que B concrete. Ningún ejemplo elimina controles para funcionar.
