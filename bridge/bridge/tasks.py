import asyncio
from celery import shared_task
from django.conf import settings
from django.db import transaction
from django.utils import timezone

from .models import Partner, Product, SyncRun, WebhookEvent
from .odoo_client import OdooClient

def _run(coro):
    return asyncio.run(coro)

def _odoo():
    return OdooClient(
        url=settings.ODOO_URL,
        db=settings.ODOO_DB,
        user=settings.ODOO_USER,
        password=settings.ODOO_PASSWORD,
    )

@shared_task(name="bridge.sync_partners")
def sync_partners(limit: int = 200):
    run = SyncRun.objects.create(kind="partners")

    async def _job():
        odoo = _odoo()
        rows = await odoo.search_read(
            model="res.partner",
            domain=[["is_company", "=", True]],
            fields=["id", "name", "vat", "email"],
            limit=limit,
        )
        upserts = 0
        for r in rows:
            Partner.objects.update_or_create(
                odoo_id=r["id"],
                defaults={"name": r.get("name"), "vat": r.get("vat"), "email": r.get("email")},
            )
            upserts += 1
        return upserts

    try:
        count = _run(_job())
        run.status = "success"
        run.details = {"upserted": count}
    except Exception as e:
        run.status = "failed"
        run.details = {"error": str(e)}
        raise
    finally:
        run.finished_at = timezone.now()
        run.save()

    return run.details

@shared_task(name="bridge.sync_products")
def sync_products(limit: int = 200):
    run = SyncRun.objects.create(kind="products")

    async def _job():
        odoo = _odoo()
        rows = await odoo.search_read(
            model="product.product",
            domain=[],
            fields=["id", "name", "default_code", "list_price"],
            limit=limit,
        )
        upserts = 0
        for r in rows:
            Product.objects.update_or_create(
                odoo_id=r["id"],
                defaults={
                    "name": r.get("name"),
                    "default_code": r.get("default_code"),
                    "list_price": r.get("list_price") or None,
                },
            )
            upserts += 1
        return upserts

    try:
        count = _run(_job())
        run.status = "success"
        run.details = {"upserted": count}
    except Exception as e:
        run.status = "failed"
        run.details = {"error": str(e)}
        raise
    finally:
        run.finished_at = timezone.now()
        run.save()

    return run.details


@shared_task(name="bridge.process_webhook_event", bind=True, max_retries=5, default_retry_delay=30)
def process_webhook_event(self, webhook_event_id: int):
    """
    Takes one WebhookEvent row and processes it.
    Retries with Celery if transient failure occurs.
    """
    evt = WebhookEvent.objects.get(id=webhook_event_id)
    evt.attempts += 1
    evt.save(update_fields=["attempts"])

    try:
        # Decide what to do based on event/model.
        # For simplicity, we trigger targeted sync jobs.
        # Later you can optimize: fetch only the ids etc.
        if evt.event in ("partner.updated",) or evt.model == "res.partner":
            sync_partners.delay(200)
        elif evt.event in ("product.updated", "stock.changed") or evt.model in ("product.product", "stock.move"):
            sync_products.delay(200)

        evt.status = "processed"
        evt.processed_at = timezone.now()
        evt.last_error = None
        evt.save(update_fields=["status", "processed_at", "last_error"])
        return {"processed": True, "id": evt.id}

    except Exception as e:
        evt.status = "failed"
        evt.last_error = str(e)
        evt.save(update_fields=["status", "last_error"])
        # Retry with backoff-ish
        raise self.retry(exc=e)


@shared_task(name="bridge.retry_unprocessed_webhooks")
def retry_unprocessed_webhooks(batch_size: int = 50):
    """
    Periodic: pick failed/received events and re-enqueue processing.
    """
    qs = WebhookEvent.objects.filter(status__in=["received", "failed"]).order_by("received_at")[:batch_size]
    queued = 0
    for evt in qs:
        process_webhook_event.delay(evt.id)
        queued += 1
    return {"queued": queued}


@shared_task(name="bridge.reconcile_nightly")
def reconcile_nightly():
    """
    Periodic: nightly consistency pull. Great safety net when a webhook was missed.
    You can expand to include stock quantities, invoices, etc.
    """
    results = {}
    results["partners"] = sync_partners.delay(1000).id
    results["products"] = sync_products.delay(1000).id
    return {"queued": True, "tasks": results}

