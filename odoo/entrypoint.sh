#!/bin/sh
set -eu

# Render template -> real config inside container
envsubst < /etc/odoo/odoo.conf.template > /etc/odoo/odoo.conf

# Optional: show first lines for debugging
echo "Rendered /etc/odoo/odoo.conf:"
head -n 20 /etc/odoo/odoo.conf

exec /entrypoint.sh "$@"

