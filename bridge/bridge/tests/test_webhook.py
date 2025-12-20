import pytest
from django.conf import settings
from bridge.models import WebhookEvent

pytestmark = pytest.mark.django_db

def test_webhook_rejects_without_token(client):
    resp = client.post("/api/webhooks/odoo/", data={"event": "product.updated"}, content_type="application/json")
    assert resp.status_code == 401

def test_webhook_accepts_with_token_and_creates_event(client, settings, monkeypatch):
    # Arrange: ensure token known
    settings.WEBHOOK_TOKEN = "test-token"

    # Avoid actually enqueueing Celery tasks in unit test (we just verify webhook persistence)
    # The view calls process_webhook_event.delay(evt.id). We'll monkeypatch it.
    from bridge import tasks as bridge_tasks

    called = {"count": 0, "evt_id": None}

    def fake_delay(evt_id):
        called["count"] += 1
        called["evt_id"] = evt_id
        class Dummy: id = "dummy-task-id"
        return Dummy()

    monkeypatch.setattr(bridge_tasks.process_webhook_event, "delay", fake_delay)

    # Act
    resp = client.post(
        "/api/webhooks/odoo/",
        data={"event": "product.updated", "model": "product.product", "ids": [1, 2, 3]},
        content_type="application/json",
        **{"HTTP_X_WEBHOOK_TOKEN": "test-token"},
    )

    # Assert
    assert resp.status_code == 200
    body = resp.json()
    assert body["accepted"] is True
    assert WebhookEvent.objects.count() == 1
    evt = WebhookEvent.objects.first()
    assert evt.event == "product.updated"
    assert evt.model == "product.product"
    assert evt.external_ids == [1, 2, 3]
    assert called["count"] == 1
    assert called["evt_id"] == evt.id

