.PHONY: test
test:
	pytest --cov=bridge --cov-report=term-missing

.PHONY: migrate
migrate:
	python manage.py migrate --noinput

