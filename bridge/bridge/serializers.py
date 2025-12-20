from rest_framework import serializers
from .models import Partner, Product, WebhookEvent

class PartnerSerializer(serializers.ModelSerializer):
    class Meta:
        model = Partner
        fields = ["odoo_id", "name", "vat", "email", "updated_at"]

class ProductSerializer(serializers.ModelSerializer):
    class Meta:
        model = Product
        fields = ["odoo_id", "name", "default_code", "list_price", "updated_at"]

class WebhookEventSerializer(serializers.ModelSerializer):
    class Meta:
        model = WebhookEvent
        fields = ["id", "event", "model", "external_ids", "payload", "received_at", "processed_at"]

