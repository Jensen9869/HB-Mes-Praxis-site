#!/usr/bin/env bash
# Database backup for BM TeamHub.
#
#   ./deploy/backup.sh
#
# Dumps the MariaDB database to ./backups and (optionally) copies it to an
# S3-compatible bucket (e.g. Cloudflare R2) so backups survive the VPS.
# Backups are independent of the container/host lifecycle by design.
#
# Requirements on the host: gzip, and the AWS CLI when R2_BUCKET is set
# (configure with: aws configure --profile bm-teamhub-backup).
#
# Suggested cron (daily 02:00, backups to R2):
#   0 2 * * * cd /opt/bm-teamhub/backend && ./deploy/backup.sh >> backups/backup.log 2>&1

set -euo pipefail
cd "$(dirname "$0")/.."

ENV_FILE=".env.production"
COMPOSE=(docker compose --env-file "$ENV_FILE")

get_env() { grep -E "^$1=" "$ENV_FILE" | cut -d= -f2- || true; }

DB_NAME="${DB_NAME:-$(get_env DB_NAME)}"
DB_NAME="${DB_NAME:-bm_teamhub}"
DB_PASSWORD="$(get_env DB_PASSWORD)"
R2_ENDPOINT="${R2_ENDPOINT:-$(get_env R2_ENDPOINT)}"
R2_BUCKET="${R2_BUCKET:-$(get_env R2_BUCKET)}"
BACKUP_DIR="${BACKUP_DIR:-./backups}"
STAMP="$(date -u +%Y%m%dT%H%M%SZ)"
FILE="$BACKUP_DIR/bm_teamhub_$STAMP.sql.gz"

mkdir -p "$BACKUP_DIR"

echo "== Dumping database: $DB_NAME =="
"${COMPOSE[@]}" exec -T mariadb \
  mariadb-dump --no-tablespaces --single-transaction \
  -u root -p"$DB_PASSWORD" "$DB_NAME" \
  | gzip > "$FILE"

echo "Backup written: $FILE ($(du -h "$FILE" | cut -f1))"

if [[ -n "$R2_BUCKET" ]]; then
  echo "== Copying offsite to s3://$R2_BUCKET/backups/ =="
  aws s3 cp "$FILE" "s3://$R2_BUCKET/backups/" \
    --endpoint-url "$R2_ENDPOINT" --only-show-errors
fi

echo "== Pruning local backups older than 7 days =="
find "$BACKUP_DIR" -name 'bm_teamhub_*.sql.gz' -mtime +7 -delete

echo "Backup complete."