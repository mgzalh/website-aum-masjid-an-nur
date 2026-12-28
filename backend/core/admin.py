from django.contrib import admin
from django.contrib.admin import AdminSite

from django.conf import settings
from django.utils.html import format_html
from .models import Agenda, Berita, BeritaFoto, Dokumen, Donasi, MetodeDonasi, Layanan, Pengurus, Pesan, Profil, TautanTerkait

AdminSite.site_header = "Admin Masjid An-Nur Tanjung Anom"
AdminSite.site_title = "Admin Website Masjid An-Nur"
AdminSite.index_title = "Pengelolaan Konten"
AdminSite.site_url = settings.FRONTEND_URL


class MetodeDonasiInline(admin.StackedInline):
    model = MetodeDonasi
    extra = 0
    fields = (("jenis", "nama"), "atas_nama", "nomor", "qris", "pratinjau_qris", "petunjuk", ("aktif", "urutan"))
    readonly_fields = ["pratinjau_qris"]

    @admin.display(description="Pratinjau QRIS")
    def pratinjau_qris(self, obj):
        if obj.qris:
            return format_html('<a href="{}" target="_blank" rel="noopener"><img src="{}" alt="Pratinjau QRIS" style="max-width:180px;max-height:220px;object-fit:contain"></a>', obj.qris.url, obj.qris.url)
        return "Simpan untuk melihat gambar yang diunggah."


@admin.register(Donasi)
class DonasiAdmin(admin.ModelAdmin):
    list_display = ["judul", "kategori", "aktif", "urutan", "diperbarui"]
    list_filter = ["aktif", "kategori"]
    list_editable = ["aktif", "urutan"]
    search_fields = ["judul", "ringkasan"]
    fieldsets = (
        ("Tentang program", {"fields": ("judul", "kategori", "ringkasan", "deskripsi", "gambar"),
            "description": "Lengkapi tujuan donasi, lalu tambahkan pilihan pembayaran di bagian bawah."}),
        ("Kontak konfirmasi", {"fields": ("nama_kontak", "whatsapp")}),
        ("Publikasi", {"fields": ("aktif", "urutan")}),
    )
    inlines = [MetodeDonasiInline]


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
