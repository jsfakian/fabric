from django.contrib import admin
from django.urls import path, include
from django.http import JsonResponse

def root(request):
    return JsonResponse({
        "service": "bridge",
        "status": "ok",
        "docs": "/api/",
        "admin": "/admin/",
    })

urlpatterns = [
    path("", root),
    path("admin/", admin.site.urls),
    path("api/", include("bridge.urls")),
]

