from rest_framework import serializers

from .models import Agenda, Berita, BeritaFoto, Dokumen, Donasi, MetodeDonasi, Layanan, Pesan, Profil, Pengurus, TautanTerkait


class MetodeDonasiSerializer(serializers.ModelSerializer):
    class Meta:
        model = MetodeDonasi
        fields = ["id", "jenis", "nama", "atas_nama", "nomor", "qris", "petunjuk"]


class DonasiSerializer(serializers.ModelSerializer):
    kategori_label = serializers.CharField(source="get_kategori_display", read_only=True)
    metode = MetodeDonasiSerializer(source="metode_publik", many=True, read_only=True)

    class Meta:
        model = Donasi
        fields = ["id", "judul", "kategori", "kategori_label", "ringkasan", "deskripsi", "gambar",
                  "nama_kontak", "whatsapp", "metode"]


class ProfilSerializer(serializers.ModelSerializer):
    class Meta:
        model = Profil
        exclude = ["id"]


class PengurusSerializer(serializers.ModelSerializer):
    class Meta:
        model = Pengurus
        fields = ["id", "nama", "jabatan", "periode", "foto", "urutan"]


class LayananSerializer(serializers.ModelSerializer):
    class Meta:
        model = Layanan
        fields = ["id", "nama", "slug", "ringkasan", "deskripsi", "gambar", "urutan"]


class BeritaSerializer(serializers.ModelSerializer):
    """Dipakai publik (baca) dan dashboard kelola (CRUD)."""

    class Meta:
        model = Berita
        fields = ["id", "judul", "slug", "ringkasan", "isi", "gambar", "tanggal", "status"]
        read_only_fields = ["slug"]

    def validate_judul(self, value):
        if len(value.strip()) < 5:
            raise serializers.ValidationError("Judul minimal 5 karakter.")
        return value.strip()

    def validate_isi(self, value):
        if len(value.strip()) < 20:
            raise serializers.ValidationError("Isi berita minimal 20 karakter.")
        return value


class BeritaPublikSerializer(serializers.ModelSerializer):
    class Meta:
        model = Berita
        fields = ["id", "judul", "slug", "ringkasan", "isi", "gambar", "tanggal"]


class BeritaFotoSerializer(serializers.ModelSerializer):
    class Meta:
        model = BeritaFoto
        fields = ["id", "gambar", "keterangan", "urutan"]


class BeritaDetailPublikSerializer(BeritaPublikSerializer):
    foto_tambahan = BeritaFotoSerializer(many=True, read_only=True)

    class Meta(BeritaPublikSerializer.Meta):
        fields = BeritaPublikSerializer.Meta.fields + ["foto_tambahan"]


class AgendaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Agenda
        fields = ["id", "nama_kegiatan", "waktu_mulai", "tempat", "tautan_lokasi", "keterangan"]


class PesanBuatSerializer(serializers.ModelSerializer):
    """Validasi formulir kontak dari masyarakat."""

    class Meta:
        model = Pesan
        fields = ["id", "nama", "email", "subjek", "isi"]
        read_only_fields = ["id"]

    def validate_nama(self, value):
        if len(value.strip()) < 3:
            raise serializers.ValidationError("Nama minimal 3 karakter.")
        return value.strip()

    def validate_isi(self, value):
        if len(value.strip()) < 20:
            raise serializers.ValidationError("Pesan minimal 20 karakter.")
        return value.strip()


class PesanKelolaSerializer(serializers.ModelSerializer):
    """Pesan hanya bisa dibaca dan ditandai sudah dibaca dari dashboard."""

    class Meta:
        model = Pesan
        fields = ["id", "nama", "email", "subjek", "isi", "waktu_kirim", "sudah_dibaca"]
        read_only_fields = ["id", "nama", "email", "subjek", "isi", "waktu_kirim"]


class TautanSerializer(serializers.ModelSerializer):
    class Meta:
        model = TautanTerkait
        fields = ["id", "nama", "url", "urutan"]


class DokumenSerializer(serializers.ModelSerializer):
    class Meta:
        model = Dokumen
        fields = ["id", "judul", "keterangan", "berkas", "tanggal", "urutan"]
