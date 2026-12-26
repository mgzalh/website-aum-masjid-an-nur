from datetime import timedelta
from decimal import Decimal
from io import BytesIO, StringIO

from django.contrib.auth import get_user_model
from django.core.cache import cache
from django.core.management import call_command
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import override_settings
from django.utils import timezone
from PIL import Image
from rest_framework import status
from rest_framework.test import APITestCase

from .models import Agenda, Berita, BeritaFoto, Layanan, Pesan, Pengurus, Profil


def gambar_palsu(nama="foto.png"):
    buf = BytesIO()
    Image.new("RGB", (10, 10), "green").save(buf, format="PNG")
    return SimpleUploadedFile(nama, buf.getvalue(), content_type="image/png")


class SeedDataPengurusTest(APITestCase):
    def test_seed_pengurus_lengkap_urut_dan_idempotent(self):
        call_command("seed_data", stdout=StringIO())
        pengurus = list(Pengurus.objects.all())

        self.assertEqual(len(pengurus), 12)
        self.assertEqual(pengurus[0].nama, "Bp. Maryanto")
        self.assertEqual(pengurus[0].jabatan, "Penasihat / Pembina")
        self.assertEqual(pengurus[0].periode, "2023-2028")
        self.assertEqual(pengurus[-1].nama, "Sdr. Rifa")

        call_command("seed_data", stdout=StringIO())
        self.assertEqual(Pengurus.objects.count(), 12)


class SeedDataLokasiTest(APITestCase):
    def test_seed_mengisi_alamat_dan_wilayah_dari_maps(self):
        call_command("seed_data", stdout=StringIO())
        profil = Profil.objects.get(pk=1)

        self.assertEqual(
            profil.alamat,
            "Jl. Tj. Anom, Tj. Ongih, Kwarasan, Kec. Grogol, "
            "Kabupaten Sukoharjo, Jawa Tengah 57552",
        )
        self.assertEqual(
            profil.wilayah,
            "Tj. Ongih, Kwarasan, Kecamatan Grogol, Kabupaten Sukoharjo, Jawa Tengah",
        )


class SeedDataAgendaTest(APITestCase):
    def test_seed_menghapus_contoh_agenda_tanggal_untuk_kegiatan_rutin(self):
        contoh_lama = [
            ("TPA", "2026-12-15 16:00:00+07:00"),
            ("TPA", "2026-12-17 16:00:00+07:00"),
            ("TPA", "2026-12-19 16:00:00+07:00"),
            ("Kajian Ibu-Ibu", "2026-12-17 18:15:00+07:00"),
            ("Kajian Bapak-Bapak", "2026-12-18 18:15:00+07:00"),
        ]
        for nama, waktu_str in contoh_lama:
            Agenda.objects.create(nama_kegiatan=nama, waktu_mulai=timezone.datetime.fromisoformat(waktu_str))

        call_command("seed_data", stdout=StringIO())

        self.assertFalse(
            Agenda.objects.filter(nama_kegiatan__in=["TPA", "Kajian Ibu-Ibu", "Kajian Bapak-Bapak"]).exists()
        )
        self.assertTrue(Agenda.objects.filter(nama_kegiatan="Kajian Umum").exists())
        self.assertTrue(Agenda.objects.filter(nama_kegiatan="Kerja Bakti (bulanan)").exists())


@override_settings(MEDIA_ROOT="/tmp/masjid-test-media")
class BaseAPITest(APITestCase):
    def setUp(self):
        cache.clear()  # throttle disimpan di cache; reset agar tiap test mulai dari nol
        Profil.get_instance()
        self.staf = get_user_model().objects.create_user("pengurus", password="rahasia-kuat-123", is_staff=True)
        self.biasa = get_user_model().objects.create_user("jamaah", password="rahasia-kuat-123")

    def login_staf(self):
        res = self.client.post("/api/auth/token/", {"username": "pengurus", "password": "rahasia-kuat-123"})
        self.assertEqual(res.status_code, 200)
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {res.data['access']}")


class PublikEndpointTest(BaseAPITest):
    def test_semua_endpoint_publik_merespons_200(self):
        Layanan.objects.create(nama="Pengajian Rutin", ringkasan="Kajian mingguan", deskripsi="Kajian rutin.")
        for url in ["/api/profil/", "/api/pengurus/", "/api/layanan/", "/api/berita/",
                    "/api/agenda/", "/api/agenda/?waktu=akan-datang", "/api/agenda/?waktu=selesai",
                    "/api/tautan/", "/api/schema/", "/api/docs/"]:
            with self.subTest(url=url):
                self.assertEqual(self.client.get(url).status_code, 200)

    def test_profil_singleton_tidak_bisa_dihapus(self):
        with self.assertRaises(Exception):
            Profil.get_instance().delete()
        self.assertEqual(Profil.objects.count(), 1)

    def test_detail_layanan_berdasarkan_slug(self):
        Layanan.objects.create(nama="Pengajian Rutin", ringkasan="x", deskripsi="y")
        self.assertEqual(self.client.get("/api/layanan/pengajian-rutin/").status_code, 200)
        self.assertEqual(self.client.get("/api/layanan/tidak-ada/").status_code, 404)

    def test_filter_agenda_berdasarkan_waktu(self):
        now = timezone.now()
        Agenda.objects.create(nama_kegiatan="Nanti", waktu_mulai=now + timedelta(days=3))
        Agenda.objects.create(nama_kegiatan="Lalu", waktu_mulai=now - timedelta(days=3))
        akan = self.client.get("/api/agenda/?waktu=akan-datang").data
        selesai = self.client.get("/api/agenda/?waktu=selesai").data
        self.assertEqual([a["nama_kegiatan"] for a in akan], ["Nanti"])
        self.assertEqual([a["nama_kegiatan"] for a in selesai], ["Lalu"])
        self.assertEqual(self.client.get("/api/agenda/?waktu=salah").status_code, 400)


class BeritaPublikTest(BaseAPITest):
    def test_detail_berita_memuat_foto_tambahan_dengan_keterangan(self):
        berita = Berita.objects.create(
            judul="Kurban Masjid An-Nur",
            ringkasan="Kegiatan kurban di masjid.",
            isi="Jamaah dan panitia bergotong royong dalam kegiatan kurban.",
            status=Berita.Status.TERBIT,
            tanggal=timezone.localdate(),
        )
        BeritaFoto.objects.create(
            berita=berita,
            gambar=gambar_palsu(),
            keterangan="Jamaah membantu pengolahan daging kurban.",
        )

        response = self.client.get(f"/api/berita/{berita.slug}/")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.data["foto_tambahan"]), 1)
        self.assertEqual(
            response.data["foto_tambahan"][0]["keterangan"],
            "Jamaah membantu pengolahan daging kurban.",
        )
        self.assertTrue(response.data["foto_tambahan"][0]["gambar"].startswith("http://testserver/"))

    def test_draf_dan_tanggal_masa_depan_tidak_tampil(self):
        Berita.objects.create(judul="Berita Terbit", ringkasan="r", isi="Isi berita yang cukup panjang.",
                              status=Berita.Status.TERBIT, tanggal=timezone.localdate())
        Berita.objects.create(judul="Berita Draf", ringkasan="r", isi="Isi berita yang cukup panjang.",
                              status=Berita.Status.DRAF, tanggal=timezone.localdate())
        Berita.objects.create(judul="Berita Masa Depan", ringkasan="r", isi="Isi berita yang cukup panjang.",
                              status=Berita.Status.TERBIT, tanggal=timezone.localdate() + timedelta(days=5))

        judul = [b["judul"] for b in self.client.get("/api/berita/").data["results"]]
        self.assertEqual(judul, ["Berita Terbit"])
        self.assertEqual(self.client.get("/api/berita/berita-draf/").status_code, 404)
        self.assertEqual(self.client.get("/api/berita/berita-masa-depan/").status_code, 404)

    def test_pagination_6_per_halaman_dan_pencarian(self):
        for i in range(8):
            Berita.objects.create(judul=f"Kegiatan {i}", ringkasan="r", isi="Isi berita yang cukup panjang.",
                                  status=Berita.Status.TERBIT, tanggal=timezone.localdate())
        Berita.objects.create(judul="Kajian Khusus", ringkasan="r", isi="Membahas tafsir.",
                              status=Berita.Status.TERBIT, tanggal=timezone.localdate())
        halaman1 = self.client.get("/api/berita/").data
        self.assertEqual(len(halaman1["results"]), 6)
        self.assertEqual(halaman1["count"], 9)
        cari = self.client.get("/api/berita/?search=tafsir").data
        self.assertEqual(cari["count"], 1)

    def test_slug_otomatis_tetap_unik(self):
        a = Berita.objects.create(judul="Pengajian Ahad", ringkasan="r", isi="Isi berita yang cukup panjang.")
        b = Berita.objects.create(judul="Pengajian Ahad", ringkasan="r", isi="Isi berita yang cukup panjang.")
        self.assertEqual(a.slug, "pengajian-ahad")
        self.assertEqual(b.slug, "pengajian-ahad-2")


class PesanKontakTest(BaseAPITest):
    def test_pesan_valid_tersimpan_201(self):
        res = self.client.post("/api/pesan/", {
            "nama": "Budi Santoso", "email": "budi@example.com",
            "subjek": "Tanya jadwal", "isi": "Mohon informasi jadwal kajian mingguan.",
        }, format="json")
        self.assertEqual(res.status_code, 201)
        self.assertEqual(Pesan.objects.count(), 1)
        self.assertFalse(Pesan.objects.get().sudah_dibaca)

    def test_pesan_tidak_valid_400_dengan_error_per_field(self):
        res = self.client.post("/api/pesan/", {"nama": "Bu", "email": "bukan-email",
                                               "subjek": "x", "isi": "pendek"}, format="json")
        self.assertEqual(res.status_code, 400)
        self.assertIn("email", res.data)
        self.assertIn("isi", res.data)

    def test_throttle_maksimal_5_pesan_per_jam(self):
        data = {"nama": "Budi Santoso", "email": "budi@example.com",
                "subjek": "Tanya", "isi": "Mohon informasi jadwal kajian mingguan."}
        codes = [self.client.post("/api/pesan/", data, format="json").status_code for _ in range(6)]
        self.assertEqual(codes[:5], [201] * 5)
        self.assertEqual(codes[5], 429)


class KelolaTest(BaseAPITest):
    def test_kelola_tanpa_token_401(self):
        self.assertEqual(self.client.get("/api/kelola/berita/").status_code, 401)
        self.assertEqual(self.client.get("/api/kelola/pesan/").status_code, 401)

    def test_non_staf_403(self):
        res = self.client.post("/api/auth/token/", {"username": "jamaah", "password": "rahasia-kuat-123"})
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {res.data['access']}")
        self.assertEqual(self.client.get("/api/kelola/berita/").status_code, 403)

    def test_staf_bisa_buat_berita_termasuk_draf_dengan_gambar(self):
        self.login_staf()
        with override_settings(MEDIA_ROOT="/tmp/masjid-test-media"):
            res = self.client.post("/api/kelola/berita/", {
                "judul": "Kegiatan Baru", "ringkasan": "Ringkasan", "isi": "Isi kegiatan yang cukup panjang.",
                "status": "DRAF", "tanggal": timezone.localdate().isoformat(),
                "gambar": gambar_palsu(),
            }, format="multipart")
        self.assertEqual(res.status_code, 201, res.data)
        self.assertTrue(res.data["gambar"].startswith("http://testserver/"))
        self.assertEqual(Berita.objects.get().status, Berita.Status.DRAF)

    def test_pesan_kelola_hanya_bisa_ditandai_sudah_dibaca(self):
        self.login_staf()
        p = Pesan.objects.create(nama="Budi", email="b@example.com", subjek="S", isi="Isi pesan yang panjang sekali.")
        res = self.client.patch(f"/api/kelola/pesan/{p.id}/", {"sudah_dibaca": True}, format="json")
        self.assertEqual(res.status_code, 200)
        p.refresh_from_db()
        self.assertTrue(p.sudah_dibaca)
        res = self.client.patch(f"/api/kelola/pesan/{p.id}/", {"isi": "diubah"}, format="json")
        self.assertEqual(res.status_code, 400)

    def test_gambar_terlalu_besar_ditolak(self):
        self.login_staf()
        with override_settings(MAX_UPLOAD_BYTES=10):
            res = self.client.post("/api/kelola/berita/", {
                "judul": "Judul Uji", "ringkasan": "r", "isi": "Isi berita yang cukup panjang.",
                "gambar": gambar_palsu(), "status": "DRAF", "tanggal": timezone.localdate().isoformat(),
            }, format="multipart")
        self.assertEqual(res.status_code, 400)
        self.assertIn("gambar", res.data)


class UnduhanTest(BaseAPITest):
    def _dokumen(self, judul, terbit, nama="formulir.pdf"):
        from django.core.files.uploadedfile import SimpleUploadedFile
        from .models import Dokumen
        return Dokumen.objects.create(
            judul=judul, terbit=terbit,
            berkas=SimpleUploadedFile(nama, b"%PDF-1.4 uji", content_type="application/pdf"),
        )

    def test_unduhan_publik_hanya_yang_terbit(self):
        self._dokumen("Formulir Terbit", True)
        self._dokumen("Formulir Tersembunyi", False)
        data = self.client.get("/api/unduhan/").data
        self.assertEqual([d["judul"] for d in data], ["Formulir Terbit"])
        self.assertTrue(data[0]["berkas"].startswith("http://testserver/"))

    def test_berkas_tidak_didukung_ditolak(self):
        from django.core.exceptions import ValidationError
        from django.core.files.uploadedfile import SimpleUploadedFile
        from .validators import validate_berkas_dokumen
        with self.assertRaises(ValidationError):
            validate_berkas_dokumen(SimpleUploadedFile("virus.exe", b"x"))
