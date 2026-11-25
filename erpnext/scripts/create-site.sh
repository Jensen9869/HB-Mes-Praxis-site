#!/usr/bin/env bash
set -euo pipefail

cd /home/frappe/frappe-bench

warn() {
  echo "WARN: $*" >&2
}

wait_for_tcp() {
  local host="$1"
  local port="$2"

  python - "$host" "$port" <<'PY'
import socket
import sys
import time

host = sys.argv[1]
port = int(sys.argv[2])
deadline = time.time() + 300

while time.time() < deadline:
    try:
        with socket.create_connection((host, port), timeout=2):
            sys.exit(0)
    except OSError:
        time.sleep(2)

print(f"Timed out waiting for {host}:{port}", file=sys.stderr)
sys.exit(1)
PY
}

wait_for_tcp "${DB_HOST}" "${DB_PORT}"
wait_for_tcp "${REDIS_CACHE%%:*}" "${REDIS_CACHE##*:}"
wait_for_tcp "${REDIS_QUEUE%%:*}" "${REDIS_QUEUE##*:}"

for _ in $(seq 1 60); do
  if [ -f sites/common_site_config.json ]; then
    break
  fi
  echo "Waiting for sites/common_site_config.json"
  sleep 2
done

if [ ! -f sites/common_site_config.json ]; then
  echo "common_site_config.json was not created by configurator" >&2
  exit 1
fi

site_config_path="sites/${SITE_NAME}/site_config.json"
resolved_site_host_name="${SITE_HOST_NAME:-}"
site_host_alias=""
site_host_alias_path=""

assets_present() {
  python - <<'PY'
import json
import os
import sys

manifest_path = "sites/assets/assets.json"
required_bundles = {
    "desk.bundle.css",
    "report.bundle.css",
    "erpnext.bundle.css",
    "hrms.bundle.css",
}

if not os.path.isfile(manifest_path):
    print(f"{manifest_path} is missing", file=sys.stderr)
    raise SystemExit(1)

with open(manifest_path, encoding="utf-8") as f:
    assets = json.load(f)

missing = []
for bundle in sorted(required_bundles):
    path = assets.get(bundle)
    if not path:
        missing.append(f"{bundle}: not present in assets.json")
        continue

    normalized_path = path.split("?", 1)[0].lstrip("/")
    if normalized_path.startswith("assets/"):
        normalized_path = normalized_path[len("assets/"):]

    asset_path = os.path.join("sites", "assets", normalized_path)
    if not os.path.isfile(asset_path):
        missing.append(f"{bundle}: {asset_path} is missing")

if missing:
    print("Missing built CSS assets:", file=sys.stderr)
    for item in missing:
        print(f"  - {item}", file=sys.stderr)
    raise SystemExit(1)
PY
}

reset_generated_assets() {
  # The assets volume is persistent. Remove only generated bundles so the
  # manifest and hashed files cannot drift apart after image/app updates.
  rm -rf \
    sites/assets/assets.json \
    sites/assets/frappe/dist \
    sites/assets/erpnext/dist \
    sites/assets/hrms/dist
}

if [ ! -f "${site_config_path}" ]; then
  bench new-site "${SITE_NAME}" \
    --mariadb-user-host-login-scope='%' \
    --admin-password="${ADMIN_PASSWORD}" \
    --db-root-username=root \
    --db-root-password="${DB_ROOT_PASSWORD}" \
    --db-name "${SITE_DB_NAME}" \
    --install-app erpnext
fi

if ! bench --site "${SITE_NAME}" list-apps >/dev/null 2>&1; then
  echo "Site ${SITE_NAME} exists but is not healthy enough for bench commands." >&2
  echo "If this is a partial first boot, remove the persisted site/database volumes and bootstrap again." >&2
  exit 1
fi

if [ -z "${resolved_site_host_name}" ]; then
  resolved_site_host_name="${SERVICE_FQDN_FRONTEND:-${COOLIFY_FQDN:-}}"
fi

if [ -n "${resolved_site_host_name}" ]; then
  host_parse_output="$(python - "${resolved_site_host_name}" <<'PY'
from urllib.parse import urlparse
import sys

value = (sys.argv[1] or "").strip()
if not value:
    print("|")
    raise SystemExit(0)

# Coolify can pass comma-separated FQDN values; use the first.
value = value.split(",")[0].strip()
if not value:
    print("|")
    raise SystemExit(0)

if "://" not in value:
    value = f"https://{value}"

parsed = urlparse(value)
host = parsed.hostname or ""
if not host:
    print("|")
    raise SystemExit(0)

scheme = parsed.scheme or "https"
port = f":{parsed.port}" if parsed.port else ""
normalized = f"{scheme}://{host}{port}"
print(f"{normalized}|{host}")
PY
)"
  resolved_site_host_name="${host_parse_output%%|*}"
  site_host_alias="${host_parse_output#*|}"

  if [ -n "${site_host_alias}" ] && [ "${site_host_alias}" != "${SITE_NAME}" ]; then
    site_host_alias_path="sites/${site_host_alias}"

    # Host aliasing is best-effort. Never fail bootstrap for alias edge cases.
    if [ -L "${site_host_alias_path}" ]; then
      ln -sfn "${SITE_NAME}" "${site_host_alias_path}" || warn "Could not update symlink ${site_host_alias_path}"
    elif [ -d "${site_host_alias_path}" ]; then
      if [ -f "${site_host_alias_path}/site_config.json" ]; then
        echo "Host alias path ${site_host_alias_path} is an existing site; leaving as-is."
      else
        warn "Host alias path ${site_host_alias_path} exists as a directory; leaving as-is."
      fi
    elif [ -e "${site_host_alias_path}" ]; then
      warn "Host alias path ${site_host_alias_path} exists and is not a directory/symlink; leaving as-is."
    else
      ln -sfn "${SITE_NAME}" "${site_host_alias_path}" || warn "Could not create symlink ${site_host_alias_path}"
    fi
  fi
fi

# Write site config directly so origin/site-host routing always converges.
python - "${site_config_path}" "${resolved_site_host_name}" "${ALLOW_CORS:-}" <<'PY'
import json
import os
import sys

path, host_name, allow_cors_raw = sys.argv[1], sys.argv[2], sys.argv[3]

with open(path, encoding="utf-8") as f:
    data = json.load(f)

if host_name:
    data["host_name"] = host_name

if allow_cors_raw:
    try:
        data["allow_cors"] = json.loads(allow_cors_raw)
    except json.JSONDecodeError:
        data["allow_cors"] = allow_cors_raw
elif host_name:
    data["allow_cors"] = [host_name]

with open(path, "w", encoding="utf-8") as f:
    json.dump(data, f, indent=2, sort_keys=True)
    f.write("\n")
PY

# Single-site hardening in common config for reverse-proxy deployments.
python - "sites/common_site_config.json" "${SITE_NAME}" <<'PY'
import json
import sys

path, site_name = sys.argv[1], sys.argv[2]

with open(path, encoding="utf-8") as f:
    data = json.load(f)

data["default_site"] = site_name
data["serve_default_site"] = True
data["dns_multitenant"] = False

with open(path, "w", encoding="utf-8") as f:
    json.dump(data, f, indent=2, sort_keys=True)
    f.write("\n")
PY

bench --site "${SITE_NAME}" migrate

if ! bench --site "${SITE_NAME}" list-apps | grep -qx 'hrms'; then
  # HRMS can leave module defs behind on a partial bootstrap retry.
  # Use --force so duplicate module records do not abort installation.
  bench --site "${SITE_NAME}" install-app hrms --force
  bench --site "${SITE_NAME}" migrate
fi

# The sites/assets volume hides prebuilt image assets and can retain stale
# hashed bundles. Refresh generated assets before the frontend serves them.
reset_generated_assets
bench build
if ! assets_present; then
  warn "Expected CSS bundles are missing after build. Re-running bench build."
  reset_generated_assets
  bench build
fi
if ! assets_present; then
  echo "Expected CSS bundles still missing in sites/assets after rebuild." >&2
  exit 1
fi
bench --site "${SITE_NAME}" clear-cache

bench use "${SITE_NAME}"
