from django.core.exceptions import ValidationError
from django.db import models
from django.utils import timezone

from .utils import buat_slug_unik
from .validators import validate_berkas_dokumen, validate_format_gambar, validate_ukuran_gambar

BELUM_TERSEDIA = "Belum tersedia"
UNGGAH_GAMBAR = {"upload_to": "gambar/", "blank": True, "null": True,
                 "validators": [validate_ukuran_gambar, validate_format_gambar]}


class BeritaQuerySet(models.QuerySet):
    def terbit(self):
        """Hanya berita berstatus terbit dengan tanggal hari ini atau sebelumnya."""
        return self.filter(status=Berita.Status.TERBIT, tanggal__lte=timezone.localdate())


class Profil(models.Model):
    class Jenis(models.TextChoices):
        PRM = "PRM", "Pimpinan Ranting Muhammadiyah"
        AUM_PENDIDIKAN = "AUM_PENDIDIKAN", "AUM Pendidikan"
        AUM_KESEHATAN = "AUM_KESEHATAN", "AUM Kesehatan"
        AUM_SOSIAL = "AUM_SOSIAL", "AUM Sosial"
        AUM_EKONOMI = "AUM_EKONOMI", "AUM Ekonomi"
        AUM_LAINNYA = "AUM_LAINNYA", "AUM Lainnya"

    nama = models.CharField(max_length=200)
    nama_singkat = models.CharField(max_length=100, blank=True)
    jenis = models.CharField(max_length=30, choices=Jenis.choices, default=Jenis.AUM_LAINNYA)
    organisasi_induk = models.CharField(max_length=200, default=BELUM_TERSEDIA)
    tagline = models.CharField(max_length=255, default=BELUM_TERSEDIA)
    tentang = models.TextField(default=BELUM_TERSEDIA)
    sejarah = models.TextField(default=BELUM_TERSEDIA)
    visi = models.TextField(default=BELUM_TERSEDIA)
    misi = models.TextField(default=BELUM_TERSEDIA, help_text="Satu misi per baris.")
    alamat = models.TextField(default=BELUM_TERSEDIA)
    wilayah = models.CharField(max_length=200, default=BELUM_TERSEDIA)
    telepon = models.CharField(max_length=50, default=BELUM_TERSEDIA)
    email = models.EmailField(blank=True, default="")
    jam_layanan = models.CharField(max_length=255, default=BELUM_TERSEDIA)
    latitude = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)
    longitude = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)
    tautan_peta = models.URLField(blank=True, default="")
    gambar_utama = models.ImageField(**UNGGAH_GAMBAR)
    statistik_1_label = models.CharField(max_length=100, default=BELUM_TERSEDIA)
    statistik_1_nilai = models.CharField(max_length=100, default=BELUM_TERSEDIA)
    statistik_2_label = models.CharField(max_length=100, default=BELUM_TERSEDIA)
    statistik_2_nilai = models.CharField(max_length=100, default=BELUM_TERSEDIA)
    statistik_3_label = models.CharField(max_length=100, default=BELUM_TERSEDIA)
    statistik_3_nilai = models.CharField(max_length=100, default=BELUM_TERSEDIA)
    diperbarui = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "profil"
        verbose_name_plural = "profil"

    def save(self, *args, **kwargs):
        self.pk = 1  # selalu satu baris
        super().save(*args, **kwargs)

    def delete(self, *args, **kwargs):
        raise ValidationError("Profil tidak dapat dihapus.")

    @classmethod
    def get_instance(cls):
        obj, _ = cls.objects.get_or_create(pk=1, defaults={"nama": "Masjid An-Nur Tanjung Anom"})
        return obj

    def __str__(self):
        return self.nama


class Pengurus(models.Model):
    nama = models.CharField(max_length=150)
    jabatan = models.CharField(max_length=150)
    periode = models.CharField(max_length=50, default=BELUM_TERSEDIA)
    foto = models.ImageField(**UNGGAH_GAMBAR)
    urutan = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["urutan", "id"]

    def __str__(self):
        return f"{self.nama} ({self.jabatan})"


class Layanan(models.Model):
    nama = models.CharField(max_length=150)
    slug = models.SlugField(max_length=200, unique=True, blank=True)
    ringkasan = models.CharField(max_length=255)
    deskripsi = models.TextField()
    gambar = models.ImageField(**UNGGAH_GAMBAR)
    urutan = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["urutan", "id"]
        verbose_name = "layanan/program"
        verbose_name_plural = "layanan/program"

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = buat_slug_unik(Layanan, self.nama, self.pk)
        super().save(*args, **kwargs)

    def __str__(self):
        return self.nama


class Berita(models.Model):
    class Status(models.TextChoices):
        DRAF = "DRAF", "Draf"
        TERBIT = "TERBIT", "Terbit"

    judul = models.CharField(max_length=200)
    slug = models.SlugField(max_length=220, unique=True, blank=True)
    ringkasan = models.CharField(max_length=300)
    isi = models.TextField()
    gambar = models.ImageField(**UNGGAH_GAMBAR)
    tanggal = models.DateField(default=timezone.localdate)
    status = models.CharField(max_length=10, choices=Status.choices, default=Status.DRAF)
    dibuat = models.DateTimeField(auto_now_add=True)

    objects = BeritaQuerySet.as_manager()

    class Meta:
        ordering = ["-tanggal", "-id"]
        verbose_name_plural = "berita"

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = buat_slug_unik(Berita, self.judul, self.pk)
        super().save(*args, **kwargs)

    def __str__(self):
        return self.judul


class BeritaFoto(models.Model):
    berita = models.ForeignKey(Berita, on_delete=models.CASCADE, related_name="foto_tambahan")
    gambar = models.ImageField(**UNGGAH_GAMBAR)
    keterangan = models.CharField(max_length=300, blank=True, default="")
    urutan = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["urutan", "id"]
        verbose_name = "foto berita"
        verbose_name_plural = "foto berita"

    def __str__(self):
        return f"Foto {self.berita.judul} ({self.urutan})"


class Agenda(models.Model):
    nama_kegiatan = models.CharField(max_length=200)
    waktu_mulai = models.DateTimeField()
    tempat = models.CharField(max_length=200, default=BELUM_TERSEDIA)
    tautan_lokasi = models.URLField(blank=True, default="")
    keterangan = models.TextField(blank=True, default="")

    class Meta:
        ordering = ["waktu_mulai"]

    def __str__(self):
        return self.nama_kegiatan


class Pesan(models.Model):
    nama = models.CharField(max_length=100)
    email = models.EmailField()
    subjek = models.CharField(max_length=150)
    isi = models.TextField()
    waktu_kirim = models.DateTimeField(auto_now_add=True)
    sudah_dibaca = models.BooleanField(default=False)

    class Meta:
        ordering = ["-waktu_kirim"]

    def __str__(self):
        return f"{self.subjek} dari {self.nama}"


class TautanTerkait(models.Model):
    nama = models.CharField(max_length=150)
    url = models.URLField()
    urutan = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["urutan", "id"]
        verbose_name = "tautan terkait"
        verbose_name_plural = "tautan terkait"

    def __str__(self):
        return self.nama


class Dokumen(models.Model):
    """Unduhan: formulir, panduan, atau laporan yang diunggah pengurus (PDF/Office)."""

    judul = models.CharField(max_length=200)
    keterangan = models.CharField(max_length=300, blank=True, default="")
    berkas = models.FileField(upload_to="dokumen/", validators=[validate_berkas_dokumen])
    tanggal = models.DateField(default=timezone.localdate)
    terbit = models.BooleanField(default=True)
    urutan = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["urutan", "-tanggal", "id"]

    def __str__(self):
        return self.judul
