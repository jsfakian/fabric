from django.urls import path
from . import views

urlpatterns = [
    path("health/", views.health),
    path("odoo/partners/", views.partners),
    path("odoo/products/", views.products),
    path("webhooks/odoo/", views.odoo_webhook),
    path("sync/partners/", views.manual_sync_partners),
    path("sync/products/", views.manual_sync_products),
    path("sync/reconcile/", views.manual_reconcile),
]

