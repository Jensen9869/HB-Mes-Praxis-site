#!/usr/bin/env bash
set -euo pipefail

cd /home/frappe/frappe-bench

mkdir -p sites logs
ls -1 apps > sites/apps.txt

bench set-config -g db_host "${DB_HOST}"
bench set-config -gp db_port "${DB_PORT}"
bench set-config -g redis_cache "redis://${REDIS_CACHE}"
bench set-config -g redis_queue "redis://${REDIS_QUEUE}"
bench set-config -g redis_socketio "redis://${REDIS_SOCKETIO}"
bench set-config -gp socketio_port "${SOCKETIO_PORT}"

