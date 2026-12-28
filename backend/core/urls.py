from django.urls import include, path
from drf_spectacular.views import SpectacularAPIView, SpectacularSwaggerView
from rest_framework.routers import DefaultRouter

from . import views

router = DefaultRouter(trailing_slash=True)
router.register("donasi", views.DonasiViewSet, basename="donasi")
router.register("pengurus", views.PengurusViewSet, basename="pengurus")
router.register("layanan", views.LayananViewSet, basename="layanan")
router.register("berita", views.BeritaViewSet, basename="berita")
router.register("agenda", views.AgendaViewSet, basename="agenda")
router.register("tautan", views.TautanViewSet, basename="tautan")
router.register("unduhan", views.DokumenViewSet, basename="unduhan")

kelola = DefaultRouter(trailing_slash=True)
kelola.register("berita", views.KelolaBeritaViewSet, basename="kelola-berita")
kelola.register("pesan", views.KelolaPesanViewSet, basename="kelola-pesan")

urlpatterns = [
    path("profil/", views.ProfilView.as_view(), name="profil"),
    path("pesan/", views.PesanCreateView.as_view(), name="pesan"),
    path("auth/token/", views.TokenView.as_view(), name="token"),
    path("auth/token/refresh/", views.TokenRefreshAPIView.as_view(), name="token-refresh"),
    path("kelola/", include(kelola.urls)),
    path("schema/", SpectacularAPIView.as_view(), name="schema"),
    path("docs/", SpectacularSwaggerView.as_view(url_name="schema"), name="docs"),
    path("", include(router.urls)),
]
