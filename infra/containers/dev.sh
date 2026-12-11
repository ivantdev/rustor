#!/usr/bin/env bash
# Local Linux development stack. The trusted runner stays on the host.
set -euo pipefail
root=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/../.." && pwd)
cd "$root"
state=${RUSTOR_DEV_DIR:-${XDG_RUNTIME_DIR:-/tmp}/rustor-dev-$(id -u)}
port=${RUSTOR_WEB_PORT:-8088}
network=rustor-dev
api=rustor-dev-api
web=rustor-dev-web
owner=org.rustor.dev.root
runner_bin=$root/infra/artifacts/rustor-runner
job_config=$state/jobs-storage.conf
runner_unit=rustor-dev-runner-$(printf '%s' "$root" | cksum | cut -d' ' -f1).service

die() { echo "$*" >&2; exit 1; }
usage() {
  cat <<'EOF'
Usage: ./infra/containers/dev.sh COMMAND [all|web|rust]
  up [all]      Build and start; web/rust rebuild and replace only that part.
  build [all]   Build only; persistent pnpm/Cargo caches are retained.
  down          Stop this stack and its runner; keep build caches/images.
  status        List containers, runner and API health.
  logs          Show recent API/web logs and the runner log.
Linux + user systemd + rootless Podman + cgroups v2 + curl are required. No sudo.
Web: http://127.0.0.1:8088 (override RUSTOR_WEB_PORT).
EOF
}

command=${1:-help}
part=${2:-all}
case "$command" in help|-h|--help) usage; exit 0;; esac
[[ $# -le 2 ]] || die 'Too many arguments.'
case "$part" in all|web|rust) ;; *) usage; exit 1;; esac
case "$command" in up|build|down|status|logs) ;; *) usage; exit 1;; esac
[[ $(uname -s) == Linux ]] || die 'Run this stack inside Linux (the jobs require cgroups v2).'
[[ "$state" == /* && "$state" != *','* ]] || die 'RUSTOR_DEV_DIR must be absolute and contain no commas.'
[[ "$port" =~ ^[0-9]+$ ]] && ((port >= 1024 && port <= 65535)) || die 'Invalid RUSTOR_WEB_PORT.'
command -v podman >/dev/null || die 'Install Podman first.'
[[ $(podman info --format '{{.Host.Security.Rootless}}') == true ]] || die 'Use rootless Podman without sudo.'
mkdir -p -m 700 "$state" "$state/socket" "$root/infra/artifacts"
[[ $(stat -c %u "$state") == $(id -u) ]] || die 'The runtime directory belongs to another user.'
chmod 700 "$state" "$state/socket"

build_target() {
  podman build --layers --skip-unused-stages --network "${RUSTOR_BUILD_NETWORK:-host}" \
    --target "$1" -t "localhost/rustor-$1:dev" .
}

build() {
  if [[ "$part" != web ]]; then
    build_target api
    build_target job
    # Atomic replacement also works when the previous runner is still running.
    local staging
    staging=$(mktemp -d "$root/infra/artifacts/.runner.XXXXXX")
    if ! podman build --layers --skip-unused-stages --network "${RUSTOR_BUILD_NETWORK:-host}" --target runner-export \
      --output "type=local,dest=$staging" .; then
      rm -rf -- "$staging"
      return 1
    fi
    chmod 755 "$staging/rustor-runner"
    mv -f -- "$staging/rustor-runner" "$runner_bin"
    rmdir -- "$staging"
  fi
  if [[ "$part" != rust ]]; then build_target web; fi
}

runner_alive() {
  [[ -f "$state/runner.pid" ]] || return 1
  local pid exe
  read -r pid < "$state/runner.pid"
  [[ "$pid" =~ ^[0-9]+$ ]] || return 1
  exe=$(readlink "/proc/$pid/exe" 2>/dev/null) || return 1
  [[ "$exe" == "$runner_bin" || "$exe" == "$runner_bin (deleted)" ]] && kill -0 "$pid" 2>/dev/null
}

stop_runner() {
  if [[ $(systemctl --user show "$runner_unit" --property=LoadState --value 2>/dev/null) == loaded ]]; then
    [[ $(systemctl --user show "$runner_unit" --property=Description --value) == "Rustor local runner ($root)" ]] \
      || die "Service $runner_unit does not belong to this checkout."
    systemctl --user stop "$runner_unit"
  fi
  if runner_alive; then
    local pid
    read -r pid < "$state/runner.pid"
    kill -TERM "$pid"
    for ((attempt=0; attempt<200; attempt++)); do
      runner_alive || break
      sleep 0.1
    done
    runner_alive && die 'Runner did not stop; inspect runner.log before retrying.'
  fi
  rm -f -- "$state/runner.pid"
}

remove_container() {
  if podman container exists "$1"; then
    [[ $(podman inspect --format "{{index .Config.Labels \"$owner\"}}" "$1") == "$root" ]] \
      || die "Container $1 does not belong to this checkout."
    podman stop --time 20 "$1" >/dev/null
    podman rm "$1" >/dev/null
  fi
}

ensure_network() {
  if podman network exists "$network"; then
    [[ $(podman network inspect --format "{{index .Labels \"$owner\"}}" "$network") == "$root" ]] \
      || die "Network $network does not belong to this checkout."
  else
    podman network create --label "$owner=$root" "$network" >/dev/null
  fi
}

toml_path() {
  local value=$1
  value=${value//\\/\\\\}
  value=${value//\"/\\\"}
  value=${value//$'\n'/\\n}
  value=${value//$'\r'/\\r}
  value=${value//$'\t'/\\t}
  printf '"%s"' "$value"
}

ensure_job_store() {
  local shared_images driver
  shared_images=$(podman info --format '{{.Store.GraphRoot}}')
  driver=$(podman info --format '{{.Store.GraphDriverName}}')
  [[ "$driver" == overlay ]] || die 'The local jobs store requires Podman overlay storage.'
  mkdir -p -m 700 "$root/infra/artifacts/jobs-storage" "$state/jobs-runroot"
  # Independent container metadata avoids exhausting auto IDs when another
  # application reserves the entire subuid range in the user's default store.
  # The additional image store is read-only: builds keep using their existing cache.
  {
    printf '[storage]\ndriver = "overlay"\ngraphroot = '
    toml_path "$root/infra/artifacts/jobs-storage"
    printf '\nrunroot = '
    toml_path "$state/jobs-runroot"
    printf '\n[storage.options]\nadditionalimagestores = ['
    toml_path "$shared_images"
    printf ']\n'
  } > "$job_config"
  chmod 600 "$job_config"
  CONTAINERS_STORAGE_CONF="$job_config" podman info --format '{{.Store.GraphRoot}}' >/dev/null
}

start_rust() {
  remove_container "$api"
  stop_runner
  ensure_job_store
  local digest pid
  digest=$(podman image inspect localhost/rustor-job:dev --format '{{.Digest}}')
  [[ "$digest" =~ ^sha256:[0-9a-f]{64}$ ]] || die 'Job image has no manifest digest.'
  systemd-run --user --quiet --collect --unit="$runner_unit" --service-type=exec \
    --description="Rustor local runner ($root)" \
    --property="WorkingDirectory=$root" \
    --property="StandardOutput=append:$state/runner.log" --property=StandardError=inherit \
    --property=KillMode=mixed --property=TimeoutStopSec=20s \
    --setenv="CONTAINERS_STORAGE_CONF=$job_config" \
    --setenv="RUSTOR_RUNNER_SOCKET=$state/socket/runner.sock" \
    --setenv="RUSTOR_JOB_IMAGE=localhost/rustor-job@$digest" \
    "$runner_bin"
  pid=$(systemctl --user show "$runner_unit" --property=MainPID --value)
  [[ "$pid" =~ ^[1-9][0-9]*$ ]] || die 'Runner service did not start.'
  echo "$pid" > "$state/runner.pid"
  for ((attempt=0; attempt<100; attempt++)); do
    kill -0 "$pid" 2>/dev/null || { cat "$state/runner.log" >&2; die 'Runner could not start.'; }
    if runner_alive && [[ -S "$state/socket/runner.sock" ]]; then break; fi
    sleep 0.1
  done
  [[ -S "$state/socket/runner.sock" ]] || die 'Runner socket did not become available.'
  # A bounded keep-id namespace gives the API access to this user's socket.
  # Job namespace allocations live in their separate container metadata store.
  podman run -d --name "$api" --label "$owner=$root" --pull=never \
    --network "$network" --network-alias api \
    --userns=keep-id:uid=10001,gid=10001,size=16384 \
    --read-only --cap-drop=ALL --security-opt=no-new-privileges \
    --memory=128m --pids-limit=64 \
    --log-driver=k8s-file --log-opt=max-size=1mb \
    --volume "$state/socket:/run/rustor:rw,z" \
    --env RUSTOR_RUNNER_SOCKET=/run/rustor/runner.sock \
    localhost/rustor-api:dev >/dev/null
}

start_web() {
  remove_container "$web"
  podman run -d --name "$web" --label "$owner=$root" --pull=never \
    --network "$network" --publish "127.0.0.1:$port:8080" \
    --read-only --cap-drop=ALL --security-opt=no-new-privileges \
    --mount type=tmpfs,destination=/tmp,rw,nodev,nosuid,noexec,tmpfs-size=16m,tmpfs-mode=0700,U=true \
    --memory=128m --pids-limit=64 \
    --log-driver=k8s-file --log-opt=max-size=1mb \
    localhost/rustor-web:dev >/dev/null
}

health() {
  local status=0
  local retries=${1:-3}
  curl --fail-with-body --silent --show-error --max-time 5 --retry-max-time 45 \
    --retry "$retries" --retry-connrefused --retry-delay 1 \
    "http://127.0.0.1:$port/api/v1/health" || status=$?
  echo
  return "$status"
}

case "$command" in
  build) build ;;
  up)
    command -v curl >/dev/null || die 'Install curl first.'
    command -v systemd-run >/dev/null && command -v systemctl >/dev/null \
      || die 'The local runner requires systemd-run and the user systemd manager.'
    if [[ "$part" != all ]]; then
      [[ $(podman inspect --format '{{.State.Running}}' "$web" 2>/dev/null) == true \
        && $(podman inspect --format '{{.State.Running}}' "$api" 2>/dev/null) == true ]] \
        || die 'Run dev.sh up first before updating a single part.'
    fi
    build
    ensure_network
    # Fail before starting a host runner if rootless networking is unavailable.
    podman run --rm --pull=never --network "$network" --read-only --cap-drop=ALL \
      --security-opt=no-new-privileges --entrypoint /bin/true localhost/rustor-api:dev \
      || die 'Rootless network failed. Check /dev/net/tun and the host networking setup.'
    if [[ "$part" != web ]]; then start_rust; fi
    if [[ "$part" != rust ]]; then start_web; fi
    echo "Web: http://127.0.0.1:$port"
    health 40 || die 'Services started but API is unavailable. Run dev.sh logs for details.'
    ;;
  down)
    remove_container "$web"
    remove_container "$api"
    stop_runner
    # Keep the network for the next start; never prune unrelated resources.
    ;;
  status)
    podman ps -a --filter "label=$owner=$root"
    if [[ -f "$job_config" ]]; then
      CONTAINERS_STORAGE_CONF="$job_config" podman ps -a --filter label=org.rustor.job=0.1
    fi
    if runner_alive; then echo 'Runner: running'; else echo 'Runner: stopped'; fi
    health
    ;;
  logs)
    for name in "$api" "$web"; do
      if podman container exists "$name"; then podman logs --tail 30 "$name"; fi
    done
    if [[ -f "$state/runner.log" ]]; then tail -n 40 "$state/runner.log"; fi
    ;;
esac
