from django.contrib import admin
from django.contrib.admin import AdminSite

from .models import Agenda, Berita, BeritaFoto, Dokumen, Layanan, Pengurus, Pesan, Profil, TautanTerkait

AdminSite.site_header = "Admin Masjid An-Nur Tanjung Anom"
AdminSite.site_title = "Admin Website Masjid An-Nur"
AdminSite.index_title = "Pengelolaan Konten"


@admin.register(Profil)
class ProfilAdmin(admin.ModelAdmin):
    list_display = ["nama", "jenis", "organisasi_induk", "wilayah", "diperbarui"]
    search_fields = ["nama", "nama_singkat", "wilayah"]
    list_filter = ["jenis"]
    fieldsets = (
        ("Identitas", {"fields": ("nama", "nama_singkat", "jenis", "organisasi_induk", "tagline")}),
        ("Deskripsi & sejarah masjid", {"fields": ("tentang", "sejarah")}),
        ("Kontak & lokasi", {"fields": ("alamat", "wilayah", "telepon", "email", "jam_layanan",
                                        "latitude", "longitude", "tautan_peta")}),
        ("Gambar & statistik", {"fields": ("gambar_utama",
                                           ("statistik_1_label", "statistik_1_nilai"),
                                           ("statistik_2_label", "statistik_2_nilai"),
                                           ("statistik_3_label", "statistik_3_nilai"))}),
    )

    def has_add_permission(self, request):
        return not Profil.objects.exists()

    def has_delete_permission(self, request, obj=None):
        return False


@admin.register(Pengurus)
class PengurusAdmin(admin.ModelAdmin):
    list_display = ["nama", "jabatan", "periode", "urutan"]
    list_editable = ["urutan"]
    search_fields = ["nama", "jabatan"]
    list_filter = ["periode"]


@admin.register(Layanan)
class LayananAdmin(admin.ModelAdmin):
    list_display = ["nama", "slug", "urutan"]
    list_editable = ["urutan"]
    search_fields = ["nama", "ringkasan", "deskripsi"]
    prepopulated_fields = {"slug": ("nama",)}


@admin.register(Berita)
class BeritaAdmin(admin.ModelAdmin):
    class FotoInline(admin.TabularInline):
        model = BeritaFoto
        extra = 0

    list_display = ["judul", "tanggal", "status", "slug"]
    list_filter = ["status", "tanggal"]
    search_fields = ["judul", "ringkasan", "isi"]
    prepopulated_fields = {"slug": ("judul",)}
    date_hierarchy = "tanggal"
    list_editable = ["status"]
    inlines = [FotoInline]


@admin.register(Agenda)
class AgendaAdmin(admin.ModelAdmin):
    list_display = ["nama_kegiatan", "waktu_mulai", "tempat"]
    list_filter = ["waktu_mulai"]
    search_fields = ["nama_kegiatan", "tempat", "keterangan"]
    date_hierarchy = "waktu_mulai"
    fields = ["nama_kegiatan", "waktu_mulai", "tempat", "tautan_lokasi", "keterangan"]


@admin.register(Pesan)
class PesanAdmin(admin.ModelAdmin):
    """Pesan masuk bersifat baca-saja di admin."""

    list_display = ["subjek", "nama", "email", "waktu_kirim", "sudah_dibaca"]
    list_filter = ["sudah_dibaca", "waktu_kirim"]
    search_fields = ["nama", "email", "subjek", "isi"]
    date_hierarchy = "waktu_kirim"
    readonly_fields = ["nama", "email", "subjek", "isi", "waktu_kirim", "sudah_dibaca"]

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False

    def has_delete_permission(self, request, obj=None):
        return False


@admin.register(TautanTerkait)
class TautanAdmin(admin.ModelAdmin):
    list_display = ["nama", "url", "urutan"]
    list_editable = ["urutan"]
    search_fields = ["nama", "url"]


@admin.register(Dokumen)
class DokumenAdmin(admin.ModelAdmin):
    list_display = ["judul", "tanggal", "terbit", "urutan"]
    list_editable = ["terbit", "urutan"]
    list_filter = ["terbit", "tanggal"]
    search_fields = ["judul", "keterangan"]
    date_hierarchy = "tanggal"
