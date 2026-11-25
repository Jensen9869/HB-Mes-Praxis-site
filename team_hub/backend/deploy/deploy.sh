#!/usr/bin/env bash
# Zero-downtime rolling deploy for the BM TeamHub backend.
#
#   ./deploy/deploy.sh
#
# Requirements:
#   - Docker + Docker Compose v2 on the host
#   - backend/.env.production filled in (see .env.production.example)
#   - nginx already running (certs in place) - run ./deploy/init-ssl.sh first
#
# How it works:
#   1. Builds the new image.
#   2. Applies pending DB migrations with a one-shot container (new image).
#   3. Recreates backend-a, waits for its health check to pass.
#   4. Recreates backend-b, waits for its health check to pass.
#   nginx routes to whichever instance is healthy, so requests keep flowing.

set -euo pipefail
cd "$(dirname "$0")/.."

ENV_FILE=".env.production"
COMPOSE=(docker compose --env-file "$ENV_FILE")

wait_healthy() {
  local service="$1" i status
  for i in $(seq 1 60); do
    status="$("${COMPOSE[@]}" ps --format '{{.Status}}' "$service" 2>/dev/null || true)"
    if [[ "$status" == *healthy* ]]; then
      echo "  -> $service is healthy"
      return 0
    fi
    sleep 2
  done
  echo "  -> $service did not become healthy (last status: ${status:-unknown})" >&2
  return 1
}

if [[ ! -f "$ENV_FILE" ]]; then
  echo "Missing $ENV_FILE - copy .env.production.example and fill it in." >&2
  exit 1
fi

echo "== Building image =="
"${COMPOSE[@]}" build backend-a

echo "== Applying database migrations =="
"${COMPOSE[@]}" run --rm --no-deps backend-a npm run db:migrate

echo "== Ensuring infrastructure (mariadb, nginx) is up =="
"${COMPOSE[@]}" up -d mariadb nginx

echo "== Rolling backend-a =="
"${COMPOSE[@]}" up -d --no-deps backend-a
wait_healthy backend-a

echo "== Rolling backend-b =="
"${COMPOSE[@]}" up -d --no-deps backend-b
wait_healthy backend-b

echo "== Reloading nginx =="
"${COMPOSE[@]}" exec -T nginx nginx -s reload

echo "Deploy complete. https://$(grep -E '^PUBLIC_BASE_URL=' "$ENV_FILE" | cut -d= -f2-)"