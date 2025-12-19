from django.contrib import admin
from .models import Partner, Product, SyncRun, WebhookEvent

@admin.register(Partner)
class PartnerAdmin(admin.ModelAdmin):
    list_display = ("odoo_id", "name", "vat", "email", "updated_at")
    search_fields = ("name", "vat", "email")

@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ("odoo_id", "name", "default_code", "list_price", "updated_at")
    search_fields = ("name", "default_code")

@admin.register(SyncRun)
class SyncRunAdmin(admin.ModelAdmin):
    list_display = ("kind", "status", "started_at", "finished_at")

@admin.register(WebhookEvent)
class WebhookEventAdmin(admin.ModelAdmin):
    list_display = ("event", "model", "received_at", "processed_at")

