#!/usr/bin/env bash
set -euo pipefail
root=$(cd "$(dirname "$0")/../.." && pwd)
command=${1:-help}
part=${2:-all}
usage() {
  cat <<'HELP'
Usage: ./infra/containers/dev.sh COMMAND [all|web|rust]
  up       Build and start the single Rustor container; wait for real analysis readiness.
  build    Build the image (Cargo/pnpm caches are retained).
  down     Stop and remove this Compose stack; keep images and build caches.
  status   Show container state and analysis health.
  logs     Show recent container logs.
Docker Engine + Docker Compose v2 are required (Docker Desktop on macOS).
Web: http://127.0.0.1:8088 (override RUSTOR_WEB_PORT).
The optional web/rust selectors remain aliases: BuildKit reuses unchanged layers.
HELP
}
case "$command" in help|-h|--help) usage; exit 0;; esac
[[ $# -le 2 ]] || { usage; exit 1; }
case "$part" in all|web|rust) ;; *) usage; exit 1;; esac
command -v docker >/dev/null || { echo 'Install/start Docker first.' >&2; exit 1; }
compose=(docker compose --project-directory "$root" -f "$root/compose.yaml")
case "$command" in
  build) "${compose[@]}" build ;;
  up) "${compose[@]}" up --build --detach --wait --wait-timeout 120
      echo "Web: http://127.0.0.1:${RUSTOR_WEB_PORT:-8088}" ;;
  down) "${compose[@]}" down ;;
  status) "${compose[@]}" ps --all; "${compose[@]}" exec -T app /usr/local/bin/rustor-api healthcheck ;;
  logs) "${compose[@]}" logs --tail 80 ;;
  *) usage; exit 1 ;;
esac
