"""Mengisi data awal yang TERVERIFIKASI. Aman dijalankan berulang (idempotent).

Memuat: nama masjid, lokasi, koordinat, jenis AUM, tautan resmi Muhammadiyah,
susunan pengurus, layanan/program rutin, jadwal rutin mingguan, dan agenda khusus.

Data yang belum tersedia (tentang, sejarah, visi, misi, statistik, foto)
dibiarkan "Belum tersedia" agar diisi pengurus melalui dashboard atau Django Admin.
"""
from decimal import Decimal

from django.core.management.base import BaseCommand
from django.utils import timezone

from core.models import BELUM_TERSEDIA, Agenda, Layanan, Pengurus, Profil, TautanTerkait

SUMBER_LOKASI = (
    "Google Maps: Jl. Tj. Anom, Tj. Ongih, Kwarasan, Kec. Grogol, "
    "Kabupaten Sukoharjo, Jawa Tengah 57552 (koordinat -7.59044, 110.8147815)"
)
TAUTAN_MAPS = "https://maps.app.goo.gl/AvEP5DgshsXCXfXz7"
ALAMAT_MASJID = (
    "Jl. Tj. Anom, Tj. Ongih, Kwarasan, Kec. Grogol, "
    "Kabupaten Sukoharjo, Jawa Tengah 57552"
)
WILAYAH_MASJID = "Tj. Ongih, Kwarasan, Kecamatan Grogol, Kabupaten Sukoharjo, Jawa Tengah"
TEMPAT = f"Masjid An-Nur, {ALAMAT_MASJID}"

TAUTAN_RESMI = [
    {"nama": "Persyarikatan Muhammadiyah (pusat)", "url": "https://muhammadiyah.or.id", "urutan": 1},
]

# Susunan pengurus masa bakti 2023–2028 — data diberikan oleh pengguna.
PENGURUS_DATA = [
    {"nama": "Bp. Maryanto", "jabatan": "Penasihat / Pembina", "urutan": 1},
    {"nama": "Bp. H. Muh. Husein", "jabatan": "Penasihat / Pembina", "urutan": 2},
    {"nama": "Bp. Suradi", "jabatan": "Ketua", "urutan": 3},
    {"nama": "Ust. Deka Mujahidin", "jabatan": "Wakil Ketua", "urutan": 4},
    {"nama": "Didik S.", "jabatan": "Sekretaris", "urutan": 5},
    {"nama": "Respati Sarwono", "jabatan": "Sekretaris", "urutan": 6},
    {"nama": "Bp. Bangun Mulya Wijaya", "jabatan": "Bendahara", "urutan": 7},
    {"nama": "Ust. Feri Adrianto", "jabatan": "Bidang Pendidikan & Dakwah", "urutan": 8},
    {"nama": "Bp. Rudianto", "jabatan": "Bidang Sosial Masyarakat", "urutan": 9},
    {"nama": "Ibu Hj. Husein", "jabatan": "Bidang Nissa", "urutan": 10},
    {"nama": "Sdr. Barel", "jabatan": "Bidang Kepemudaan", "urutan": 11},
    {"nama": "Sdr. Rifa", "jabatan": "Bidang Kepemudaan", "urutan": 12},
]

# Layanan/program rutin — data diberikan oleh pengguna, bukan dikarang
LAYANAN_DATA = [
    {
        "nama": "Kajian Umum",
        "ringkasan": "Kajian rutin setiap Rabu malam, selepas salat Isya.",
        "deskripsi": (
            "Kajian Umum diselenggarakan setiap Rabu malam selepas salat Isya. "
            "Kegiatan berakhir setelah materi kajian selesai. "
            "Kajian terbuka untuk seluruh jamaah dan masyarakat umum di Masjid An-Nur Tanjung Anom."
        ),
        "urutan": 1,
    },
    {
        "nama": "Kajian Ibu-Ibu",
        "ringkasan": "Kajian rutin setiap Kamis selepas salat Magrib.",
        "deskripsi": (
            "Kajian Ibu-Ibu dimulai setiap Kamis selepas salat Magrib. "
            "Kegiatan berakhir setelah materi kajian selesai. "
            "Kegiatan diperuntukkan bagi ibu-ibu jamaah Masjid An-Nur Tanjung Anom."
        ),
        "urutan": 2,
    },
    {
        "nama": "Kajian Bapak-Bapak",
        "ringkasan": "Kajian rutin setiap Jumat selepas salat Magrib.",
        "deskripsi": (
            "Kajian Bapak-Bapak dimulai setiap Jumat selepas salat Magrib. "
            "Kegiatan berakhir setelah materi kajian selesai. "
            "Kegiatan diperuntukkan bagi bapak-bapak jamaah Masjid An-Nur Tanjung Anom."
        ),
        "urutan": 3,
    },
    {
        "nama": "TPA (Taman Pendidikan Al-Qur'an)",
        "ringkasan": (
            "Pendidikan Al-Qur'an untuk anak-anak setiap Selasa, Kamis, dan Sabtu, "
            "setelah salat Asar hingga pukul 17.00 WIB."
        ),
        "deskripsi": (
            "TPA dimulai setiap Selasa, Kamis, dan Sabtu selepas salat Asar, lalu berakhir pukul 17.00 WIB. "
            "Kegiatan berlangsung di Masjid An-Nur Tanjung Anom dan terbuka bagi anak-anak di lingkungan Tanjung Anom."
        ),
        "urutan": 4,
    },
    {
        "nama": "Kerja Bakti",
        "ringkasan": "Kerja bakti bersama satu kali setiap bulan pada hari Ahad.",
        "deskripsi": (
            "Kerja bakti dilaksanakan satu kali setiap bulan pada hari Ahad, mulai pukul 07.00 WIB, "
            "di masjid dan halaman Masjid An-Nur Tanjung Anom. Kegiatan terbuka bagi jamaah dan warga sekitar. "
            "Tanggal pelaksanaan setiap bulan akan diumumkan oleh pengurus."
        ),
        "urutan": 5,
    },
]

# Agenda khusus awal — jadwal bertanggal; kegiatan rutin ditampilkan sebagai jadwal mingguan.
# Waktu menggunakan zona waktu WIB (Asia/Jakarta) sesuai lokasi masjid.
AGENDA_DATA = [
    {
        "nama_kegiatan": "Kajian Umum",
        "waktu_mulai": "2026-12-16 19:30:00+07:00",
        "tempat": TEMPAT,
        "tautan_lokasi": TAUTAN_MAPS,
        "keterangan": "Setelah salat Isya.",
    },
    {
        "nama_kegiatan": "Kerja Bakti (bulanan)",
        "waktu_mulai": "2026-12-20 07:00:00+07:00",
        "tempat": TEMPAT,
        "tautan_lokasi": TAUTAN_MAPS,
        "keterangan": "Kerja bakti bulanan, mulai pukul 07.00 WIB.",
    },
]

# Hapus hanya entri contoh berulang yang sebelumnya dibuat seed_data.
AGENDA_RUTIN_LAMA = [
    ("TPA", "2026-12-15 16:00:00+07:00"),
    ("TPA", "2026-12-17 16:00:00+07:00"),
    ("TPA", "2026-12-19 16:00:00+07:00"),
    ("Kajian Ibu-Ibu", "2026-12-17 18:15:00+07:00"),
    ("Kajian Bapak-Bapak", "2026-12-18 18:15:00+07:00"),
]


class Command(BaseCommand):
    help = "Mengisi data awal terverifikasi Masjid An-Nur (aman diulang)."

    def handle(self, *args, **options):
        # --- Profil ---
        profil, dibuat = Profil.objects.update_or_create(
            pk=1,
            defaults={
                "nama": "Masjid An-Nur Tanjung Anom",
                "nama_singkat": "Masjid An-Nur",
                "jenis": Profil.Jenis.AUM_LAINNYA,
                "organisasi_induk": BELUM_TERSEDIA,
                "tagline": BELUM_TERSEDIA,
                "alamat": ALAMAT_MASJID,
                "wilayah": WILAYAH_MASJID,
                "latitude": Decimal("-7.590440"),
                "longitude": Decimal("110.814782"),
                "tautan_peta": "https://www.google.com/maps/place/Masjid+An-Nur+Tanjung+Anom/@-7.59044,110.8122066,707m/data=!3m2!1e3!4b1!4m6!3m5!1s0x2e7a160c944f0187:0x19727b5ed35de286!8m2!3d-7.59044!4d110.8147815",
            },
        )
        self.stdout.write(f"Profil {'dibuat' if dibuat else 'diperbarui'}: {profil.nama} ({SUMBER_LOKASI})")

        # --- Susunan pengurus (idempotent: cocokkan nama) ---
        for item in PENGURUS_DATA:
            pengurus, baru = Pengurus.objects.update_or_create(
                nama=item["nama"],
                defaults={
                    "jabatan": item["jabatan"],
                    "periode": "2023-2028",
                    "urutan": item["urutan"],
                },
            )
            self.stdout.write(
                f"Pengurus {'ditambahkan' if baru else 'diperbarui'}: "
                f"{pengurus.nama} — {pengurus.jabatan}"
            )

        # --- Tautan terkait ---
        for item in TAUTAN_RESMI:
            _, baru = TautanTerkait.objects.update_or_create(url=item["url"], defaults=item)
            self.stdout.write(f"Tautan {'ditambahkan' if baru else 'sudah ada'}: {item['nama']}")

        # --- Layanan/program rutin ---
        for item in LAYANAN_DATA:
            _, baru = Layanan.objects.update_or_create(
                nama=item["nama"],
                defaults={k: v for k, v in item.items() if k != "nama"},
            )
            self.stdout.write(f"Layanan {'ditambahkan' if baru else 'sudah ada'}: {item['nama']}")

        # --- Hapus contoh berulang lama, lalu seed agenda khusus ---
        for nama_kegiatan, waktu_str in AGENDA_RUTIN_LAMA:
            waktu_mulai = timezone.datetime.fromisoformat(waktu_str)
            jumlah, _ = Agenda.objects.filter(
                nama_kegiatan=nama_kegiatan,
                waktu_mulai=waktu_mulai,
            ).delete()
            if jumlah:
                self.stdout.write(f"Agenda rutin bertanggal lama dihapus: {nama_kegiatan}")

        # --- Agenda khusus (idempotent: cocokkan nama_kegiatan + waktu_mulai) ---
        for item in AGENDA_DATA:
            waktu_mulai = timezone.datetime.fromisoformat(item["waktu_mulai"])
            _, baru = Agenda.objects.update_or_create(
                nama_kegiatan=item["nama_kegiatan"],
                waktu_mulai=waktu_mulai,
                defaults={
                    "tempat": item["tempat"],
                    "tautan_lokasi": item["tautan_lokasi"],
                    "keterangan": item["keterangan"],
                },
            )
            self.stdout.write(
                f"Agenda {'ditambahkan' if baru else 'sudah ada'}: "
                f"{item['nama_kegiatan']} ({waktu_mulai.strftime('%d %b %Y %H:%M')})"
            )

        self.stdout.write(self.style.SUCCESS(
            "Seed selesai. Data lain (statistik, foto, tentang, sejarah, visi, misi) "
            "belum tersedia dan diisi pengurus melalui dashboard atau Django Admin."
        ))
