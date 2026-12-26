from django.conf import settings
from django.contrib import admin
from django.urls import include, path, re_path
from django.views.static import serve

from core.urls import urlpatterns as api_patterns

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/", include(api_patterns)),
]

if settings.DEBUG or settings.SERVE_MEDIA:
    # Dipakai untuk pengembangan dan demo Docker. Produksi sebaiknya memakai object storage
    # (lihat README bagian Media produksi) dan mengatur SERVE_MEDIA=False.
    urlpatterns.append(
        re_path(r"^media/(?P<path>.*)$", serve, {"document_root": settings.MEDIA_ROOT})
    )
