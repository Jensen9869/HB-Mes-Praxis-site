#!/usr/bin/env bash
# Obtain a Let's Encrypt certificate for the BM TeamHub domain.
#
#   ./deploy/init-ssl.sh example.com admin@example.com
#
# Requirements:
#   - The domain must resolve to this VPS.
#   - nginx must be running (it serves /.well-known/acme-challenge/ on port 80).
#
# This script can be re-run any time to renew certificates (--keep-until-expiring).
# A cron renewal like the one below keeps certificates fresh:
#   0 3 1,15 * * /opt/bm-teamhub/backend/deploy/init-ssl.sh example.com admin@example.com

set -euo pipefail
cd "$(dirname "$0")/.."

DOMAIN="${1:?Usage: ./deploy/init-ssl.sh <domain> [contact-email]}"
EMAIL="${2:-}"
if [[ -n "$EMAIL" ]]; then
  EMAIL_FLAGS="--email $EMAIL"
else
  EMAIL_FLAGS="--register-unsafely-without-email"
fi

mkdir -p certs/www

echo "== Requesting certificate for $DOMAIN =="
docker run --rm \
  -v "$PWD/certs:/etc/letsencrypt" \
  -v "$PWD/certs/www:/var/www/certbot" \
  certbot/certbot certonly \
  --webroot -w /var/www/certbot -d "$DOMAIN" \
  $EMAIL_FLAGS --agree-tos --no-eff-email --keep-until-expiring

echo "== Installing certs for nginx =="
cp -L "certs/live/$DOMAIN/fullchain.pem" certs/fullchain.pem
cp -L "certs/live/$DOMAIN/privkey.pem" certs/privkey.pem

echo "== Reloading nginx =="
docker compose --env-file .env.production exec -T nginx nginx -s reload || true

echo "Certificate installed."