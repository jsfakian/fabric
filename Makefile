.PHONY: test
test:
	pytest --cov=bridge --cov-report=term-missing

.PHONY: migrate
migrate:
	python manage.py migrate --noinput

.PHONY: up-local
up-local:
	docker compose --env-file env/odoo.local.env -f docker-compose.local.yml up -d --build
	docker compose --env-file env/odoo.local.env -f docker-compose.local.yml ps

