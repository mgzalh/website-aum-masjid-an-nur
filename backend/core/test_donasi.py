from io import StringIO
from tempfile import TemporaryDirectory

from django.contrib.auth import get_user_model
from django.core.exceptions import ValidationError
from django.core.management import call_command
from django.test import override_settings
from rest_framework.test import APITestCase

from .models import Donasi, MetodeDonasi, Profil
from .tests import gambar_palsu


class DonasiTest(APITestCase):
    def setUp(self):
        self.program = Donasi.objects.create(judul="Program uji", ringkasan="Hanya untuk pengujian", aktif=True)

    def test_publik_hanya_menampilkan_program_dan_metode_aktif(self):
        draf = Donasi.objects.create(judul="Draf", ringkasan="Belum terbit")
        aktif = MetodeDonasi.objects.create(donasi=self.program, nama="Bank uji", atas_nama="Penerima uji", nomor="123")
        MetodeDonasi.objects.create(donasi=self.program, nama="Tersembunyi", atas_nama="Uji", nomor="456", aktif=False)
        data = self.client.get("/api/donasi/").data
        self.assertEqual([x["id"] for x in data], [self.program.id])
        self.assertEqual([x["id"] for x in data[0]["metode"]], [aktif.id])
        self.assertEqual(self.client.get(f"/api/donasi/{draf.pk}/").status_code, 404)
        self.assertEqual(self.client.get(f"/api/donasi/{self.program.pk}/").data["metode"][0]["nomor"], "123")

    def test_publik_tidak_bisa_mengubah_data_donasi(self):
        self.assertEqual(self.client.post("/api/donasi/", {"judul": "Baru"}).status_code, 405)
        self.assertEqual(self.client.patch(f"/api/donasi/{self.program.pk}/", {"judul": "Diubah"}).status_code, 405)
        self.assertEqual(self.client.delete(f"/api/donasi/{self.program.pk}/").status_code, 405)

    def test_validasi_metode_dan_kontak(self):
        for jenis, field in [("bank", "nomor"), ("ewallet", "nomor"), ("qris", "qris"), ("lainnya", "petunjuk")]:
            with self.subTest(jenis=jenis), self.assertRaises(ValidationError) as error:
                MetodeDonasi(donasi=self.program, jenis=jenis, nama="Uji", atas_nama="Uji").full_clean()
            self.assertIn(field, error.exception.message_dict)
        self.program.whatsapp = "javascript:alert(1)"
        with self.assertRaises(ValidationError):
            self.program.full_clean()

    @override_settings(STORAGES={
        "default": {"BACKEND": "django.core.files.storage.FileSystemStorage"},
        "staticfiles": {"BACKEND": "django.contrib.staticfiles.storage.StaticFilesStorage"},
    })
    def test_admin_bisa_menambah_qris_dan_api_menampilkan_url_gambar(self):
        staf = get_user_model().objects.create_superuser("penguji", "", "test-password-only")
        self.client.force_login(staf)
        with TemporaryDirectory() as media, override_settings(MEDIA_ROOT=media):
            res = self.client.post("/admin/core/donasi/add/", {
                "judul": "Donasi uji admin", "kategori": "masjid", "ringkasan": "Uji unggah QRIS", "aktif": "on", "urutan": "0",
                "metode-TOTAL_FORMS": "1", "metode-INITIAL_FORMS": "0", "metode-MIN_NUM_FORMS": "0", "metode-MAX_NUM_FORMS": "1000",
                "metode-0-jenis": "qris", "metode-0-nama": "QRIS uji", "metode-0-atas_nama": "Penerima uji",
                "metode-0-qris": gambar_palsu("qris-uji.png"), "metode-0-aktif": "on", "metode-0-urutan": "0", "_save": "Simpan",
            }, format="multipart")
            self.assertEqual(res.status_code, 302)
            program = Donasi.objects.get(judul="Donasi uji admin")
            data = self.client.get(f"/api/donasi/{program.pk}/").data
            self.assertTrue(data["metode"][0]["qris"].startswith("http://testserver/media/"))
            self.assertTrue(program.metode.get().qris.storage.exists(program.metode.get().qris.name))
            self.assertContains(self.client.get("/admin/"), '/admin/core/donasi/')

    def test_admin_menolak_nonstaf(self):
        user = get_user_model().objects.create_user("jamaah", password="test-password-only")
        self.client.force_login(user)
        res = self.client.get("/admin/core/donasi/add/")
        self.assertEqual(res.status_code, 302)
        self.assertIn("/admin/login/", res.url)


class InisialisasiDockerTest(APITestCase):
    def test_restart_tidak_menimpa_profil_yang_sudah_diedit(self):
        call_command("initialize_site", stdout=StringIO())
        profil = Profil.objects.get(pk=1)
        profil.tentang = "Deskripsi yang sudah disunting pengurus."
        profil.save()
        call_command("initialize_site", stdout=StringIO())
        profil.refresh_from_db()
        self.assertEqual(profil.tentang, "Deskripsi yang sudah disunting pengurus.")
