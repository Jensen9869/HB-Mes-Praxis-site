# ERPNext + HRMS on Coolify

This repository contains a Docker Compose deployment for ERPNext `v15` with the `hrms` app included in the application image.

## Files

- `compose.yaml`: main stack for local Docker Compose and Coolify
- `Dockerfile`: builds a custom `frappe/erpnext` image with `hrms` added
- `apps.json`: records the app/version intent for the custom image
- `.env.example`: environment contract for local use or Coolify variables

## Local run

1. Copy `.env.example` to `.env`
2. Set `DB_ROOT_PASSWORD` and `ADMIN_PASSWORD`
3. Run `docker compose up -d --build`
4. Watch bootstrap logs with `docker compose logs -f configurator create-site`
5. Open `http://localhost:18080`

The site is created automatically on first boot. A restart keeps the database and site data in Docker volumes.

## Coolify

Create a Docker Compose application from this repo and set the variables from `.env.example` in Coolify.

Recommended persistent volumes:

- `/var/lib/mysql`
- `/home/frappe/frappe-bench/sites`
- `/home/frappe/frappe-bench/sites/assets`
- `/home/frappe/frappe-bench/logs`

Set `HTTP_PORT` to a free host port in Coolify. The default in this repo is `18080`, while the container still listens on `8080`.

Set `SITE_HOST_NAME` to the public base URL for the site, including the protocol and any non-default port, for example `https://erpnext-hr.birthdaymessaging.io`.

During bootstrap, the hostname from `SITE_HOST_NAME` is also linked into `sites/` as an alias to `SITE_NAME`, so public-domain requests still resolve correctly when the internal site directory name is different.
Bootstrap also enforces single-site defaults in `common_site_config.json` (`default_site`, `serve_default_site=true`, `dns_multitenant=false`) to avoid host-resolution 404s behind reverse proxies.

Leave `FRAPPE_SITE_NAME_HEADER` empty unless you have a specific routing reason to override it. The compose file defaults it to `SITE_NAME`, which is the correct setting when your internal site directory name differs from the public domain.

If you need explicit CORS/origin configuration, set `ALLOW_CORS` as JSON, for example `["https://erpnext-hr.birthdaymessaging.io"]`.

## Notes

- This setup assumes a single-site deployment.
- `SITE_NAME` is the site folder/internal site identifier. `SITE_HOST_NAME` is the public URL.
- `create-site` is idempotent and skips site creation if the site directory already exists.
- `hrms` is installed after `erpnext` during first-site bootstrap.
- The bootstrap uses `bench install-app hrms --force` so retries do not fail on leftover `Module Def` rows like `HR` after a partial install.
- The stack shares `/home/frappe/frappe-bench/sites/assets` explicitly so built frontend bundles are visible to every service.
- If you deploy `ERP_VERSION=v16.14.0` with `HRMS_VERSION=version-16`, the image pins HRMS to `v16.4.8` because newer HRMS v16 releases expect newer ERPNext 16 schema.
