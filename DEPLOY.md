# Desplegar Rustor con Podman y Quadlet

La unidad [rustor.container](infra/quadlet/rustor.container) ejecuta Rustor como un servicio de usuario en Linux. Web, API, supervisor y herramientas de análisis comparten el mismo contenedor. El servicio se administra con systemd; no necesita Compose ni un runner externo.

## Requisitos

- Linux con systemd y Podman **4.9**, con su generador Quadlet instalado.
- Podman rootless configurado para el usuario que administrará el servicio, incluidos sus rangos de UID/GID subordinados.
- cgroups v2 con los controladores de CPU, memoria y PIDs disponibles para ese usuario.
- La imagen `localhost/rustor:local` disponible en su almacenamiento de Podman.

Comprobar desde una sesión de ese usuario:

```sh
podman --version
podman info --format '{{.Host.CgroupsVersion}} {{.Host.CgroupManager}}'
podman image inspect localhost/rustor:local --format '{{.Id}}'
systemctl --user status
```

Se espera `v2 systemd` en la segunda consulta. `Image=` puede apuntar a otra etiqueta disponible. `Pull=never` evita búsquedas o descargas al iniciar el servicio. El almacenamiento de imágenes de `sudo podman` es distinto del del usuario.

## Instalar y arrancar

Desde la raíz de este repositorio:

```sh
quadlet_dir="${XDG_CONFIG_HOME:-$HOME/.config}/containers/systemd"
install -d -m 0755 "$quadlet_dir"
install -m 0644 infra/quadlet/rustor.container "$quadlet_dir/rustor.container"
```

Para que el servicio pueda arrancar al encender el servidor y continúe al cerrar sesión:

```sh
sudo loginctl enable-linger "$(id -un)"
```

Cargar la definición y arrancar:

```sh
systemctl --user daemon-reload
systemctl --user start rustor.service
systemctl --user status rustor.service --no-pager
```

El `.service` lo genera Quadlet. Su arranque automático se declara mediante `WantedBy=default.target` en el `.container`; no se usa `systemctl enable` sobre el servicio generado. `start` espera a que el healthcheck confirme que el worker y la toolchain están listos, hasta un máximo de 120 segundos. La espera usa `ExecStartPost`, porque Quadlet 4.9 no admite `Notify=healthy`.

Comprobar la API y abrir la aplicación desde el servidor:

```sh
curl --fail --silent --show-error http://127.0.0.1:8088/api/v1/health
```

La respuesta debe incluir `"executionMode":"supervised_processes"` y `"executionReady":true`. La interfaz está en <http://127.0.0.1:8088>. `/healthz` solo comprueba que la API responde; para verificar el motor, usar `/api/v1/health`.

## Acceder desde otro equipo

La configuración inicial publica únicamente en loopback. Se puede acceder mediante un túnel SSH; ejecutar este comando en el equipo desde el que se abrirá el navegador, sustituyendo `usuario@servidor`:

```sh
ssh -N -L 18088:127.0.0.1:8088 usuario@servidor
```

Abrir <http://127.0.0.1:18088> en ese equipo.

Para acceso directo en la LAN, cambiar `PublishPort=` en la copia instalada por la dirección privada real del servidor, por ejemplo:

```ini
PublishPort=192.168.1.50:8088:8080
```

Aplicar el cambio con `daemon-reload` y `restart`, y permitir ese puerto en el firewall para la red que lo necesite. Otra opción es mantener loopback y usar un proxy inverso **del host** hacia `http://127.0.0.1:8088`, enviando tanto `/` como `/api/` al mismo origen. Si el proxy también es un contenedor, su loopback es diferente: necesitará una red compartida y acceso al puerto interno `8080` de Rustor.

Rustor está pensado para uso local o controlado y no incorpora autenticación. Para acceso fuera de una red de confianza, poner autenticación y TLS en el proxy. La frontera de aislamiento sigue siendo el contenedor completo, como explica [operación](docs/arquitectura/operacion-backend.md).

## Operación y actualizaciones

```sh
journalctl --user -u rustor.service -n 100 --no-pager
journalctl --user -u rustor.service -f
podman inspect rustor --format '{{.State.Health.Status}}'
systemctl --user restart rustor.service
systemctl --user stop rustor.service
```

Los registros se envían al journal; su retención depende de la configuración del servidor. Tras seis comprobaciones de salud fallidas fuera del período inicial, Podman termina el contenedor y systemd intenta reiniciarlo. La unidad permite cinco arranques en dos minutos para evitar ciclos continuos.

Con una nueva versión de la imagen disponible, ajustar `Image=` si cambia la etiqueta y ejecutar:

```sh
systemctl --user daemon-reload
systemctl --user restart rustor.service
curl --fail --silent --show-error http://127.0.0.1:8088/api/v1/health
```

El reinicio recrea el contenedor con la imagen seleccionada y corta los análisis activos. Para volver a una versión anterior, conservar su imagen, restaurar su referencia en `Image=` y repetir esos comandos. Editar el `.container` instalado, no el `.service` generado.

No se requieren volúmenes persistentes: los trabajos usan `/work` temporal y se descartan al parar. Código, entrada, trazas y distribución se guardan en el navegador y se pueden exportar desde la interfaz. Cambiar de dominio, protocolo o puerto crea otro origen y otro almacenamiento del navegador.

## Recursos y comprobación

La unidad conserva el perfil de [compose.yaml](compose.yaml): UID/GID `10001:10001`, raíz de solo lectura, capabilities vacías, `no-new-privileges`, init, 2 CPU, 2 GiB de RAM sin swap adicional, 256 PIDs y `/work` de 128 MiB en tmpfs con `noexec,nodev,nosuid`. En Podman, `U` asigna ese tmpfs al usuario y grupo del contenedor, con modo `0700`; no se pasan `uid=` ni `gid=` a `Tmpfs=`, porque el parser de Podman 4.9 los rechaza. CPU, memoria, swap y opciones de parada se pasan mediante `PodmanArgs`, compatibles con 4.9, en lugar de claves de versiones posteriores de Quadlet. Podman dispone de 25 segundos para parar; systemd concede 35 para completar la parada y retirada del contenedor. Los límites de análisis y admisión se describen en [operación](docs/arquitectura/operacion-backend.md#presupuestos-efectivos).

Para verificar los límites efectivos una vez arrancado:

```sh
podman exec rustor /bin/sh -c 'cat /sys/fs/cgroup/memory.max /sys/fs/cgroup/memory.swap.max /sys/fs/cgroup/cpu.max /sys/fs/cgroup/pids.max; stat -c "%u:%g %a" /work'
```

Se esperan `2147483648`, `0`, una cuota de CPU igual al doble de su período, `256` y `10001:10001 700`, respectivamente. Si el host rechaza aplicar cuotas, revisar la delegación de cgroups del usuario antes de arrancar con otro perfil.

Con Python 3, desde el repositorio, se pueden comprobar los análisis reales mediante HTTP:

```sh
RUSTOR_VERIFY_URL=http://127.0.0.1:8088 python3 infra/containers/verify-analysis.py
RUSTOR_VERIFY_URL=http://127.0.0.1:8088 python3 infra/containers/verify-extended.py
```

Estos dos scripts no dependen de Compose. `verify-container.py` y `verify-lifecycle.py` sí inspeccionan el despliegue Docker Compose y no se usan para este servicio.

## Si no arranca

| Síntoma | Comprobación |
| --- | --- |
| `rustor.service` no existe | Revisar ubicación, versión de Podman y errores del generador con el comando inferior. |
| No se encuentra la imagen | Comprobar `Image=` con `podman image inspect` como el mismo usuario, sin `sudo`. |
| `unknown mount option "uid=10001"` | Sustituir la línea `Tmpfs=` por la indicada debajo, conservando `User=10001` y `Group=10001`. |
| No conecta con el bus de usuario | Usar una sesión del usuario del servicio y comprobar que su gestor systemd esté activo. |
| Puerto ocupado | Cambiar el puerto de host en `PublishPort=` y reiniciar; no cambiar el interno `8080`. |
| Falla por memoria, CPU o PIDs | Revisar cgroups v2, controladores y delegación con `podman info` y el journal. |
| No pasa a `healthy` | Consultar el journal y `podman inspect rustor`; no basta con que responda `/healthz`. |
| Se alcanzó el límite de reinicios | Corregir la causa y ejecutar `systemctl --user reset-failed rustor.service` antes de arrancarlo. |

Si se instaló la versión inicial de la unidad, editar su copia en `${XDG_CONFIG_HOME:-$HOME/.config}/containers/systemd/rustor.container` y reemplazar **toda** la línea `Tmpfs=` por:

```ini
Tmpfs=/work:rw,nosuid,nodev,noexec,size=128m,mode=0700,U
```

Así se sustituyen tanto `uid=10001` como `gid=10001`. Conservar la etiqueta de `Image=` y los puertos configurados. Después:

```sh
systemctl --user daemon-reload
systemctl --user reset-failed rustor.service
systemctl --user restart rustor.service
systemctl --user status rustor.service --no-pager
podman exec rustor /bin/sh -ec 'stat -c "%u:%g %a" /work; test -w /work'
```

La última comprobación debe mostrar `10001:10001 700` y terminar sin error. No hace falta reconstruir la imagen para esta corrección. Que `--dryrun` acepte el Quadlet solo valida la generación de systemd: no sustituye el arranque real ni la comprobación de montajes y permisos.

Para revisar solamente la definición de Rustor sin arrancar contenedores:

```sh
QUADLET_UNIT_DIRS="${XDG_CONFIG_HOME:-$HOME/.config}/containers/systemd" \
  /usr/lib/systemd/system-generators/podman-system-generator --user --dryrun
```

La ruta del generador puede variar según la distribución. Ese comando muestra todas las unidades de la carpeta indicada; para aislar Rustor, copiar únicamente `rustor.container` a una carpeta temporal y usarla como `QUADLET_UNIT_DIRS`. Para comprobar además el servicio generado, usar `systemd-analyze --user --generators=true verify rustor.service` si la versión de systemd lo admite.

## Si usas unidades de sistema

La guía anterior usa Quadlet rootless. Si administras los contenedores desde `/etc/containers/systemd/`, instalar allí `rustor.container`, cambiar `WantedBy=default.target` por `WantedBy=multi-user.target` y utilizar `sudo systemctl` sin `--user`. En ese caso, imagen e inspecciones pertenecen al almacenamiento de `sudo podman`, los logs se consultan con `sudo journalctl -u rustor.service` y no se necesita linger. `User=10001` y `Group=10001` permanecen en la sección `[Container]`: indican el usuario del proceso dentro del contenedor.

Referencia: [manual de Quadlet 4.9](https://docs.podman.io/en/v4.9.0/markdown/podman-systemd.unit.5.html), [montajes y límites de Podman 4.9](https://docs.podman.io/en/v4.9.0/markdown/podman-run.1.html#mount-type-type-type-specific-option) y [conversión de U a UID/GID en tmpfs](https://github.com/containers/podman/blob/v4.9.0/libpod/container_internal_common.go#L334-L338).
