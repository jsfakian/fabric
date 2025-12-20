import pytest
from bridge.models import SyncRun

pytestmark = pytest.mark.django_db

def test_manual_sync_products_queues_task(client, monkeypatch):
    # The endpoint calls sync_products.delay(...)
    from bridge import tasks as bridge_tasks

    def fake_delay(limit):
        class Dummy: id = "dummy-task-id"
        return Dummy()

    monkeypatch.setattr(bridge_tasks.sync_products, "delay", fake_delay)

    resp = client.post("/api/sync/products/")
    assert resp.status_code == 200
    body = resp.json()
    assert body["queued"] is True
    assert body["kind"] == "products"
    assert "task_id" in body

def test_syncrun_model_smoke():
    # simple DB smoke test
    SyncRun.objects.create(kind="products", status="running")
    assert SyncRun.objects.count() == 1

