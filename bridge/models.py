from django.db import models

class SyncRun(models.Model):
    kind = models.CharField(max_length=64)  # e.g. "partners", "products"
    started_at = models.DateTimeField(auto_now_add=True)
    finished_at = models.DateTimeField(null=True, blank=True)
    status = models.CharField(max_length=16, default="running")  # running/success/failed
    details = models.JSONField(default=dict, blank=True)

    def __str__(self):
        return f"{self.kind} [{self.status}] {self.started_at:%Y-%m-%d %H:%M}"

class WebhookEvent(models.Model):
    event = models.CharField(max_length=128)
    model = models.CharField(max_length=128, null=True, blank=True)
    external_ids = models.JSONField(default=list, blank=True)   # list[int]
    payload = models.JSONField(default=dict, blank=True)
    received_at = models.DateTimeField(auto_now_add=True)
    status = models.CharField(max_length=16, default="received")  # received/processed/failed
    processed_at = models.DateTimeField(null=True, blank=True)
    last_error = models.TextField(null=True, blank=True)
    attempts = models.IntegerField(default=0)

class Partner(models.Model):
    odoo_id = models.IntegerField(unique=True)
    name = models.CharField(max_length=255, null=True, blank=True)
    vat = models.CharField(max_length=64, null=True, blank=True)
    email = models.EmailField(null=True, blank=True)
    updated_at = models.DateTimeField(auto_now=True)

class Product(models.Model):
    odoo_id = models.IntegerField(unique=True)
    name = models.CharField(max_length=255, null=True, blank=True)
    default_code = models.CharField(max_length=64, null=True, blank=True)
    list_price = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True)
    updated_at = models.DateTimeField(auto_now=True)

