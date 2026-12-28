from django.utils import timezone
from django.db.models import Q, Prefetch
from rest_framework import mixins, status, viewsets
from rest_framework.exceptions import ValidationError
from rest_framework.filters import SearchFilter
from rest_framework.generics import CreateAPIView, RetrieveAPIView
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

from .models import Agenda, Berita, Dokumen, Donasi, MetodeDonasi, Layanan, Pengurus, Pesan, Profil, TautanTerkait
from .pagination import BeritaPagination
from .permissions import IsStafTerautentikasi
from .serializers import (
    AgendaSerializer,
    DokumenSerializer,
    DonasiSerializer,
    BeritaDetailPublikSerializer,
    BeritaPublikSerializer,
    BeritaSerializer,
    LayananSerializer,
    PengurusSerializer,
    PesanBuatSerializer,
    PesanKelolaSerializer,
    ProfilSerializer,
    TautanSerializer,
)
from .throttles import PesanIPThrottle


class DonasiViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = DonasiSerializer
    permission_classes = [AllowAny]
    pagination_class = None
    queryset = Donasi.objects.filter(aktif=True).prefetch_related(
        Prefetch("metode", queryset=MetodeDonasi.objects.filter(aktif=True), to_attr="metode_publik")
    )


class ProfilView(RetrieveAPIView):
    serializer_class = ProfilSerializer
    permission_classes = [AllowAny]

    def get_object(self):
        return Profil.get_instance()


class PengurusViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Pengurus.objects.all()
    serializer_class = PengurusSerializer
    permission_classes = [AllowAny]
    pagination_class = None


class LayananViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Layanan.objects.all()
    serializer_class = LayananSerializer
    permission_classes = [AllowAny]
    lookup_field = "slug"
    pagination_class = None


class BeritaViewSet(viewsets.ReadOnlyModelViewSet):
    """Publik: hanya berita terbit dengan tanggal tidak di masa depan."""

    serializer_class = BeritaPublikSerializer
    permission_classes = [AllowAny]
    lookup_field = "slug"
    pagination_class = BeritaPagination
    filter_backends = [SearchFilter]
    search_fields = ["judul", "isi"]

    def get_serializer_class(self):
        if self.action == "retrieve":
            return BeritaDetailPublikSerializer
        return BeritaPublikSerializer

    def get_queryset(self):
        return Berita.objects.terbit().prefetch_related("foto_tambahan")


class AgendaViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = AgendaSerializer
    permission_classes = [AllowAny]
    pagination_class = None

    def get_queryset(self):
        now = timezone.now()
        waktu = self.request.query_params.get("waktu")
        qs = Agenda.objects.all()
        if waktu == "akan-datang":
            return qs.filter(waktu_mulai__gte=now).order_by("waktu_mulai")
        if waktu == "selesai":
            return qs.filter(waktu_mulai__lt=now).order_by("-waktu_mulai")
        if waktu is not None:
            raise ValidationError({"waktu": "Nilai harus 'akan-datang' atau 'selesai'."})
        return qs.order_by("waktu_mulai")


class DokumenViewSet(viewsets.ReadOnlyModelViewSet):
    """Publik: hanya dokumen yang ditandai terbit."""

    serializer_class = DokumenSerializer
    permission_classes = [AllowAny]
    pagination_class = None

    def get_queryset(self):
        return Dokumen.objects.filter(terbit=True)


class TautanViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = TautanTerkait.objects.all()
    serializer_class = TautanSerializer
    permission_classes = [AllowAny]
    pagination_class = None


class PesanCreateView(CreateAPIView):
    queryset = Pesan.objects.all()
    serializer_class = PesanBuatSerializer
    permission_classes = [AllowAny]
    throttle_classes = [PesanIPThrottle]
    authentication_classes = []


class KelolaBeritaViewSet(viewsets.ModelViewSet):
    """CRUD berita termasuk draf dan unggah gambar sampul (multipart/form-data)."""

    queryset = Berita.objects.all()
    serializer_class = BeritaSerializer
    permission_classes = [IsStafTerautentikasi]
    parser_classes = [JSONParser, MultiPartParser, FormParser]
    pagination_class = None
    filter_backends = [SearchFilter]
    search_fields = ["judul"]


class KelolaPesanViewSet(mixins.ListModelMixin, mixins.RetrieveModelMixin,
                         mixins.UpdateModelMixin, viewsets.GenericViewSet):
    """Daftar pesan masuk. Satu-satunya perubahan: sudah_dibaca (PATCH)."""

    queryset = Pesan.objects.all()
    serializer_class = PesanKelolaSerializer
    permission_classes = [IsStafTerautentikasi]
    pagination_class = None
    http_method_names = ["get", "patch", "head", "options"]

    def update(self, request, *args, **kwargs):
        kwargs["partial"] = True
        extra = set(request.data.keys()) - {"sudah_dibaca"}
        if extra:
            raise ValidationError({"sudah_dibaca": "Hanya field ini yang dapat diubah."})
        return super().update(request, *args, **kwargs)


class TokenView(TokenObtainPairView):
    permission_classes = [AllowAny]


class TokenRefreshAPIView(TokenRefreshView):
    permission_classes = [AllowAny]
