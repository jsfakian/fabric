from django.conf import settings
from django.utils import timezone
from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status as http_status

from .models import WebhookEvent, Partner, Product
from .serializers import PartnerSerializer, ProductSerializer
from .tasks import sync_partners, sync_products, reconcile_nightly, process_webhook_event

@api_view(["GET"])
def health(_request):
    return Response({"status": "ok"})

@api_view(["GET"])
def partners(_request):
    qs = Partner.objects.order_by("-updated_at")[:200]
    return Response(PartnerSerializer(qs, many=True).data)

@api_view(["GET"])
def products(_request):
    qs = Product.objects.order_by("-updated_at")[:200]
    return Response(ProductSerializer(qs, many=True).data)

@api_view(["POST"])
def odoo_webhook(request):
    token = request.headers.get("X-Webhook-Token")
    if token != settings.WEBHOOK_TOKEN:
        return Response({"detail": "Invalid webhook token"}, status=http_status.HTTP_401_UNAUTHORIZED)

    body = request.data or {}
    event = body.get("event", "unknown")
    model = body.get("model")
    ids = body.get("ids", [])
    payload = body.get("payload", body)

    evt = WebhookEvent.objects.create(
        event=event,
        model=model,
        external_ids=ids if isinstance(ids, list) else [],
        payload=payload if isinstance(payload, dict) else {"raw": payload},
        status="received",
    )

    # Process async (so webhook returns quickly + retries are handled)
    task = process_webhook_event.delay(evt.id)

    return Response({"accepted": True, "event_id": evt.id, "task_id": task.id})

@api_view(["POST"])
def manual_sync_partners(_request):
    task = sync_partners.delay(500)
    return Response({"queued": True, "task_id": task.id, "kind": "partners"})

@api_view(["POST"])
def manual_sync_products(_request):
    task = sync_products.delay(500)
    return Response({"queued": True, "task_id": task.id, "kind": "products"})

@api_view(["POST"])
def manual_reconcile(_request):
    task = reconcile_nightly.delay()
    return Response({"queued": True, "task_id": task.id, "kind": "reconcile"})
