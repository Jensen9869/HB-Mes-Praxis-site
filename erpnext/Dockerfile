ARG ERP_VERSION=v15.100.0
FROM frappe/erpnext:${ERP_VERSION}

ARG HRMS_VERSION=version-15
ARG SOCKETIO_PORT=9000

USER root
COPY scripts /opt/erpnext-bootstrap
RUN chmod +x /opt/erpnext-bootstrap/*.sh
USER frappe

WORKDIR /home/frappe/frappe-bench
RUN set -eux; \
    hrms_ref="${HRMS_VERSION}"; \
    if [ "${ERP_VERSION}" = "v16.14.0" ] && [ "${hrms_ref}" = "version-16" ]; then \
      # ERPNext v16.14.0 predates the Accounts Settings repost table used by newer HRMS v16.
      hrms_ref="v16.4.8"; \
    fi; \
    mkdir -p sites logs; \
    bench set-config -gp socketio_port "${SOCKETIO_PORT}"; \
    bench get-app --branch "${hrms_ref}" https://github.com/frappe/hrms.git; \
    bench build
