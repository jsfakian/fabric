# Fabric — A production-grade integration fabric for ERP systems

## Introduction

Fabric is a production-ready integration platform that extends Odoo Community with a modern, scalable and maintainable backend architecture.

The project introduces a clean separation of concerns between:

Odoo, which remains the system of record for accounting, inventory and core business data, and

a Django-based integration layer, responsible for orchestration, automation, synchronization, and external integrations.

Instead of embedding complex business logic inside Odoo's monolithic codebase, Fabric enables teams to build and evolve business intelligence, automation workflows and integrations outside Odoo, using standard Python tooling, modern DevOps practices and well-tested architectural patterns.

The result is an ERP-centric architecture that is simpler to operate, easier to extend, and safer to evolve over time.

## Value Proposition

1. Decouple business logic from ERP internals

Customizing Odoo directly often leads to:

* brittle upgrades,
* hard-to-test code,
* tight coupling to Odoo internals.

Fabric eliminates this risk by keeping Odoo focused on what it does best, while moving volatile and evolving logic into an external service with full control over design, testing and deployment.

2. Production-grade integration hub

Fabric is not a script or a one-off connector. It is a full integration hub featuring:

* persistent storage (PostgreSQL),
* background processing (Celery),
* retries and reconciliation,
* observability via admin UI and logs.

This makes integrations reliable by design, even in the presence of network failures or missed events.

3. Event-driven but safe by default

The platform combines:

* Webhooks for near real-time updates,
* Manual sync for operational control,
* Scheduled reconciliation jobs as a safety net.

This hybrid approach ensures data consistency without relying on a single failure-prone mechanism.

1. Identical local and production environments

With Docker, Nginx reverse proxy and environment-based configuration:

* developers run the exact same architecture on their laptops,
* production deployment requires minimal changes,
* bugs caused by "works on my machine" disappear.

5. Designed for growth and innovation

Because Fabric is a standalone backend, it becomes the natural place to add:

* AI/ML pipelines,
* forecasting and optimization,
* BI dashboards,
* integrations with banks, marketplaces, government APIs (e.g. MyDATA).

All without destabilizing the ERP core.

6. Testable, observable and CI-friendly

The project includes:

* automated tests,
* database-backed job tracking,
* GitHub Actions CI,
* admin-level visibility into sync runs and webhook processing.

This brings software engineering discipline into ERP-centric systems, which are traditionally difficult to test and monitor.

## Overview

This project provides a production-ready integration layer between Odoo Community and custom services, built with:

* Django + Django REST Framework
* PostgreSQL
* Celery + Redis
* Nginx reverse proxy
* Docker & Docker Compose

### Design goals

* Odoo remains the system of record
* Business logic, integrations, automation live outside Odoo
* Same architecture for local development and production
* Easy migration from laptop → server

## Architecture

```
                ┌───────────────┐
                │    Browser    │
                └───────┬───────┘
                        │
                ┌───────▼───────┐
                │     Nginx     │
                │ Reverse Proxy │
                └───┬─────┬─────┘
                    │     │
     odoo.localhost  │     │  bridge.localhost
     erp.domain.gr   │     │  bridge.domain.gr
                    │     │
           ┌────────▼─┐ ┌─▼────────┐
           │   Odoo    │ │  Django  │
           │ Community│ │  Bridge  │
           └────┬─────┘ └────┬─────┘
                │              │
          ┌─────▼─────┐  ┌────▼─────┐
          │ Postgres  │  │ Postgres │
          │ (Odoo)    │  │ (Bridge) │
          └───────────┘  └──────────┘
                               │
                         ┌─────▼─────┐
                         │  Celery   │
                         │  + Redis  │
                         └───────────┘

```

## Components

### Odoo = ERP Core / Source of Truth

* Partners
* Products
* Orders
* Accounting

### Django bridge = Integration & Control Layer

* Webhooks
* Scheduled sync
* External APIs
* Business orchestration
* MyData / third party systems / BI

## Features

### Odoo Community

* Dockerized Odoo 17
* PostgreSQL database
* Extra addons support
* Reverse-proxy ready (proxy_mode = True)

### Django Bridge

* REST API for synced data
* Admin UI (Django admin)
* Persistent mirror of Odoo data
* Webhook receiver
* Manual sync endpoints
* Scheduled background jobs

### Sync Strategy (Robust & Safe)

* Webhooks (primary, near real-time)
* Manual sync (on demand)
* Scheduled safety net
* retry failed/missed webhooks
* nightly reconciliation

### Background Jobs

* Celery workers
* Celery beat (scheduled jobs)
* Redis broker/backend

### Reverse Proxy

* Nginx
* 2 virtual hosts
  * Odoo → odoo.localhost / erp.domain.gr
  * Bridge → bridge.localhost / bridge.domain.gr

### Testing & CI

* Pytest + pytest-django
* PostgreSQL & Redis in CI
* GitHub Actions workflow

## Run locally

1. Edit host file

```
127.0.0.1 odoo.localhost
127.0.0.1 bridge.localhost
```

2. Run the stack

```
docker compose -f docker-compose.local.yml up --build
```

1. Access

```
| Service      | URL                                                              |
| ------------ | ---------------------------------------------------------------- |
| Odoo         | [http://odoo.localhost](http://odoo.localhost)                   |
| Bridge API   | [http://bridge.localhost/api/](http://bridge.localhost/api/)     |
| Bridge Admin | [http://bridge.localhost/admin/](http://bridge.localhost/admin/) |
```

Create Django admin user:

```
docker compose exec bridge python manage.py createsuperuser
```

## Sync & Webhooks

### Webhook endpoint

```
POST /api/webhooks/odoo/
Header: X-Webhook-Token
```

Example:

```
{
  "event": "product.updated",
  "model": "product.product",
  "ids": [1, 2, 3]
}
```

Manual sync endpoints

```
| Action            | Endpoint                    |
| ----------------- | --------------------------- |
| Sync partners     | `POST /api/sync/partners/`  |
| Sync products     | `POST /api/sync/products/`  |
| Nightly reconcile | `POST /api/sync/reconcile/` |
```

## Scheduled jobs

Handled by django-celery-beat:

```
| Job                   | Schedule              |
| --------------------- | --------------------- |
| Retry failed webhooks | Every 5 minutes       |
| Nightly reconcile     | 02:30 (Europe/Athens) |
```

All executions are logged in:

* SyncRun
* WebhookEvent

## Tests

Run locally:

```
pip install -r requirements-dev.txt
pytest
```

Tests cover:

* health endpoint
* webhook validation & persistence
* manual sync endpoints
* database models (smoke tests)

## GitHub Actions (CI)

On every push / PR:

* PostgreSQL service
* Redis service
* Django migrations
* Pytest + coverage

Workflow file:

```
.github/workflows/tests.yml
```

## Production deployment (2 vhosts + HTTPS)

### Domains (example)

* erp.domain.gr → Odoo
* bridge.domain.gr → Django bridge

### Production stack

```
docker compose -f docker-compose.prod.yml up -d
```

* Nginx with TLS (Let's Encrypt)
* Certbot auto-renewal
* Same containers as local
* No exposed DB ports

