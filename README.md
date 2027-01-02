# Website Masjid An-Nur Tanjung Anom

Website Amal Usaha Muhammadiyah (AUM) berupa masjid, dibangun sebagai **Tugas 2 TIF1336 — Pemrograman Web berbasis Framework** dengan arsitektur terpisah: REST API Django + DRF di `backend/` dan frontend Vite + React + TypeScript di `frontend/`.

> **Keterangan:** Website informasi Masjid An-Nur Tanjung Anom, dikembangkan dalam mata kuliah Pemrograman Web berbasis Framework dan dipersiapkan untuk pengelolaan bersama pengurus masjid.

## Anggota kelompok

1. Muhammad Ghafarel Zidane Al Hakim (`L200240230`)
2. Fawaz Kholifatullah Al Jamharoh (`L200240228`)

## Link website masjid

- **Website Masjid (Frontend):** https://masjidannur.web.id (`https://www.masjidannur.web.id`)
- **Backend API:** https://api.masjidannur.web.id/api/
- **Dokumentasi API (Swagger UI):** https://api.masjidannur.web.id/api/docs/
- **Django Admin:** https://api.masjidannur.web.id/admin/

## Identitas

| Item | Isi |
|---|---|
| Nama | Masjid An-Nur Tanjung Anom |
| Jenis (pilihan model) | AUM Lainnya |
| Organisasi induk | Belum tersedia (diisi setelah terverifikasi) |
| Alamat | Jl. Tj. Anom, Tj. Ongih, Kwarasan, Kec. Grogol, Kabupaten Sukoharjo, Jawa Tengah 57552 |
| Wilayah | Tj. Ongih, Kwarasan, Kecamatan Grogol, Kabupaten Sukoharjo, Jawa Tengah |
| Koordinat | -7.59044, 110.8147815 |
| Tautan lokasi | https://maps.app.goo.gl/AvEP5DgshsXCXfXz7 |

## Tabel data, sumber, dan tanggal pengambilan

| Data | Nilai di website | Sumber | Tanggal | Status |
|---|---|---|---|---|
| Nama masjid | Masjid An-Nur Tanjung Anom | Data tugas dari dosen / Google Maps | 14 Desember 2026 | Terverifikasi (nama & lokasi) |
| Alamat & wilayah | Jl. Tj. Anom, Tj. Ongih, Kwarasan, Kec. Grogol, Sukoharjo 57552 | Google Maps | 20 Desember 2026 | Terverifikasi |
| Koordinat | -7.59044, 110.8147815 | Google Maps | 14 Desember 2026 | Terverifikasi |
| Jadwal sholat | Kabupaten Sukoharjo dan Kota Surakarta, WIB | [MyQuran v3](https://api.myquran.com/v3/doc), data Bimas Islam Kemenag RI | 25 Desember 2026 | Jadwal bulanan diambil dari API, tanggal dan hitung mundur mengikuti WIB |
| Tautan Persyarikatan | muhammadiyah.or.id | Situs resmi Persyarikatan Muhammadiyah | 14 Desember 2026 | Tautan umum |
| Jadwal rutin (TPA, Kajian Ibu-Ibu, Kajian Bapak-Bapak) | Ditampilkan di Beranda & Agenda | Diberikan oleh pengguna | 20 Desember 2026 | Jadwal mingguan tetap |
| Agenda khusus awal (Kajian Umum, Kerja Bakti) | Ditampilkan di Agenda | Diberikan oleh pengguna (instruksi tugas) | 14 Desember 2026 | Agenda bertanggal |
| Tentang, sejarah, visi, misi | Belum tersedia | — | — | Perlu wawancara pengurus |
| Alamat lengkap, telepon, email, jam layanan | Belum tersedia | — | — | Perlu data resmi |
| Organisasi induk | Belum tersedia | — | — | Perlu verifikasi |
| Susunan pengurus masa bakti 2023–2028 | Ditampilkan di Profil | Diberikan oleh pengguna | 20 Desember 2026 | Data dari pengguna |
| Tiga statistik penting | Belum tersedia | — | — | Perlu data resmi |
| Foto masjid (hero) | Belum ada | — | — | Perlu izin pengurus |
| Foto pengurus | Belum ada | — | — | Perlu izin pengurus |

Data yang belum tersedia sengaja tidak dikarang. Pengurus dapat melengkapinya melalui Django Admin di backend (`http://localhost:8000/admin/` untuk lokal), juga bisa dibuka melalui ikon gembok di footer. Halaman kelola dan login frontend sudah dihapus; alamat lama `/kelola` dan `/masuk` mengalihkan ke Django Admin.

> **[PERLU DIISI]** Nama pengurus yang memberi izin (jika ada data atau foto yang diperoleh dari pengurus secara langsung). Lembar izin bertanda tangan dikumpulkan terpisah melalui Google Classroom, bukan di repo ini.

**Kode yang digunakan ulang dari Tugas 1 (PCM Kottabarat, `pcm-django`):**

| Bagian di proyek ini | Asal | Keterangan |
|---|---|---|
| `backend/templates/admin/base_site.html` | `templates/admin/base_site.html` di `pcm-django` | Tema admin Django, dipakai ulang dengan penyesuaian |
| `backend/static/admin/css/admin_green.css` | `static/website/css/admin_green.css` di `pcm-django` | Palet hijau diubah ke warna emerald masjid |
| Ikon gembok di footer (`.admin-lock-btn`, `frontend/src/components/Layout.tsx`) | `templates/website/base.html` di `pcm-django` | Pola yang sama, ditulis ulang dalam React |
| Pola `Dokumen` (unduhan) | `website/models.py` di `pcm-django` | Model ditulis ulang untuk API DRF |

Selain bagian di atas, seluruh kode dibuat untuk tugas ini.

## Arsitektur

```
 Browser (HP / desktop)
   │  HTML, CSS, JS (Vite build)            ┌────────────────────────────────────────┐
   ├──────────────────────────────────────► │ Frontend (React + Router)              │
   │  https://masjidannur.web.id            │ Vercel (produksi) / nginx (Docker)     │
   │  JSON via fetch()                      └────────────────────────────────────────┘
   │  Authorization: Bearer <JWT>
   ▼
 ┌────────────────────────────────────────┐   media/gambar   ┌───────────────────────────────┐
 │ API Django 6 + DRF                   │ ───────────────► │ Media: Supabase Storage (S3)  │
 │ Vercel sin1 (api.masjidannur.web.id)   │                  │ via django-storages (prod) /  │
 │ WhiteNoise, CORS, JWT, drf-spectacular │                  │ named volume (Docker lokal)   │
 └────────────────────────────────────────┘                  └───────────────────────────────┘
   │  ORM
   ▼
 ┌────────────────────────────────────────┐
 │ PostgreSQL 17                          │
 │ Supabase Singapore (produksi/bersama)  │
 │ Docker PostgreSQL 17 / SQLite (lokal)  │
 └────────────────────────────────────────┘
```

Browser memanggil frontend (`https://masjidannur.web.id`), lalu frontend memanggil API melalui URL dari `VITE_API_URL`. API hanya mengizinkan origin frontend lewat `CORS_ALLOWED_ORIGINS`.

## Struktur proyek

```
backend/
  config/            settings.py (env), urls.py, wsgi.py
  core/              models, serializers, views, permissions, throttles,
                     pagination, admin, tests (15 pengujian), exceptions
  core/management/commands/seed_data.py
  Dockerfile, .dockerignore, .env.example, pyproject.toml, uv.lock
frontend/
  src/               App.tsx, pages/, components/, lib/ (api, hooks, format)
  Dockerfile, nginx.conf, .dockerignore, .env.example, package.json, package-lock.json
compose.yaml
README.md
```

## Menjalankan di laptop (tanpa Docker)

Prasyarat: Python 3.12+, [uv](https://docs.astral.sh/uv/), Node.js LTS.

**Backend**

```bash
cd backend
cp .env.example .env              # isi SECRET_KEY bila perlu
uv sync                           # memasang dependensi dari uv.lock
uv run python manage.py migrate
uv run python manage.py seed_data # aman diulang, tidak menggandakan data
uv run python manage.py createsuperuser   # akun untuk Django Admin
uv run python manage.py runserver        # http://localhost:8000
uv run python manage.py test core        # 15 pengujian
```

**Frontend**

```bash
cd frontend
cp .env.example .env              # VITE_API_URL=http://localhost:8000
npm ci
npm run dev                       # http://localhost:3000 (atau 5173)
npm run build                     # hasil di frontend/dist
```

## Menjalankan dengan Docker

Panduan langkah demi langkah, pengisian donasi, pilihan port, dan pemeriksaan database: **[Panduan Docker & admin](docs/PANDUAN_DOCKER.md)**. Database kosong kini diisi otomatis saat pertama dijalankan; restart mempertahankan suntingan admin.

```bash
docker compose up --build
```

Setelah ketiga layanan berjalan, buka terminal kedua di folder proyek:

```bash
docker compose exec api uv run python manage.py seed_data
docker compose exec api uv run python manage.py createsuperuser
```

- Frontend: http://localhost:3000
- API: http://localhost:8000/api/
- Dokumentasi: http://localhost:8000/api/docs/
- Admin: http://localhost:8000/admin/

Layanan: `db` (PostgreSQL 17 dengan healthcheck dan named volume `db-data`), `api` (Gunicorn, `migrate` otomatis saat start, volume `media-data`), dan `web` (nginx, multi-stage build). Data dan gambar tetap ada setelah `docker compose down` lalu `up` karena memakai named volume. Hapus volume hanya dengan `docker compose down -v`.

### Mengecek database dan layanan

Jalankan perintah Docker dari folder yang berisi `compose.yaml`. Docker Desktop harus terpasang dan berjalan. Jika `docker` tidak dikenali, buka kembali terminal setelah pemasangan.

```powershell
docker compose ps
docker compose logs --tail=50 api db web
docker compose exec api python manage.py showmigrations
```

`ps` memperlihatkan status dan port layanan; `logs` menunjukkan aktivitas/kesalahan; `[X]` di `showmigrations` menandakan perubahan struktur database sudah diterapkan. Di Docker Desktop, buka **Containers**, pilih proyek, lalu pilih `web`, `api`, atau `db` untuk melihat log masing-masing.

Untuk membaca tabel PostgreSQL langsung:

```powershell
docker compose exec db psql -U masjid -d masjid
```

Di dalam `psql`, ketik `\dt` untuk daftar tabel, `SELECT id, nama FROM core_profil;` untuk identitas masjid, lalu `\q` untuk keluar. Port PostgreSQL hanya dipakai antar-container dan tidak dibuka ke laptop.

Tanpa Docker dan tanpa `DATABASE_URL`, Django memakai file `backend/db.sqlite3`. Untuk memastikan jenis database dari folder `backend`:

```powershell
uv run python manage.py shell -c "from django.db import connection; print(connection.vendor); print(connection.introspection.table_names())"
```

Data paling mudah dilihat/diedit lewat Django Admin. **SQLite lokal dan PostgreSQL Docker adalah dua database berbeda**: isi, unggahan, dan akun admin lokal tidak otomatis ikut masuk ke Docker. `seed_data` mengisi data awal di database yang sedang dipakai; `createsuperuser` membuat akun pada database tersebut. Jangan gunakan `docker compose down -v` jika ingin mempertahankan data karena opsi `-v` menghapus volume.

## Endpoint API

Semua endpoint berada di `/api/`.

| Method | URL | Keterangan |
|---|---|---|
| GET | `/api/profil/` | Profil organisasi (satu objek) |
| GET | `/api/pengurus/` | Daftar pengurus, urut sesuai `urutan` |
| GET | `/api/layanan/` | Daftar layanan/program |
| GET | `/api/layanan/<slug>/` | Detail layanan |
| GET | `/api/berita/` | Berita terbit, 6 per halaman, `?page=`, `?search=` (judul dan isi) |
| GET | `/api/berita/<slug>/` | Detail berita terbit (draf/masa depan → 404) |
| GET | `/api/agenda/?waktu=akan-datang` | Agenda mendatang, urut terdekat |
| GET | `/api/agenda/?waktu=selesai` | Agenda terlaksana, urut terbaru |
| GET | `/api/tautan/` | Tautan terkait |
| GET | `/api/donasi/` dan `/api/donasi/<id>/` | Program donasi aktif dengan metode pembayaran aktif (QRIS, bank, dompet digital, lainnya). Publik hanya baca; pengaturan melalui Django Admin |
| GET | `/api/unduhan/` | Dokumen unduhan yang ditandai terbit (PDF/Office, maks. 10 MB saat diunggah) |
| POST | `/api/pesan/` | Kirim pesan kontak. 201 bila valid, 400 bila tidak valid, 429 bila lebih dari 5 per jam per IP |
| POST | `/api/auth/token/` | Login staf, mengembalikan `access` dan `refresh` |
| POST | `/api/auth/token/refresh/` | Memperbarui access token |
| GET/POST/PATCH/PUT/DELETE | `/api/kelola/berita/` dan `/api/kelola/berita/<id>/` | CRUD berita termasuk draf, unggah gambar `multipart/form-data`. Staf saja |
| GET/PATCH | `/api/kelola/pesan/` dan `/api/kelola/pesan/<id>/` | Daftar pesan dan penandaan `sudah_dibaca`. Staf saja. Pesan tidak dapat dibuat atau diubah isinya |
| GET | `/api/schema/` | Skema OpenAPI |
| GET | `/api/docs/` | Swagger UI |

Respons 401 bila tidak ada token, 403 bila bukan staf. URL gambar berupa URL absolut.

## Daftar environment variable

| Variabel | Contoh | Keterangan |
|---|---|---|
| `SECRET_KEY` | (acak, panjang) | Wajib di produksi. Jangan di-commit |
| `DEBUG` | `False` | `True` di laptop, `False` di produksi |
| `ALLOWED_HOSTS` | `api.domain-anda.id` | Domain API, dipisah koma |
| `CSRF_TRUSTED_ORIGINS` | `https://api.domain-anda.id` | Diperlukan untuk login admin |
| `CORS_ALLOWED_ORIGINS` | `https://domain-anda.id` | Domain frontend saja. Tidak memakai `CORS_ALLOW_ALL_ORIGINS` |
| `DATABASE_URL` | `postgres://user:pass@host:5432/db` | Kosong = SQLite |
| `MEDIA_ROOT` | `/app/media` | Folder unggahan (volume) |
| `SERVE_MEDIA` | `True` / `False` | Django menyajikan `/media/`. Produksi sebaiknya `False` dan memakai object storage |
| `SECURE_SSL_REDIRECT` | `True` | Redirect ke HTTPS di produksi |
| `SECURE_HSTS_SECONDS` | `31536000` | Aktifkan setelah HTTPS stabil |
| `MAX_UPLOAD_BYTES` | `2097152` | Batas ukuran gambar (2 MB) |
| `JWT_ACCESS_MENIT`, `JWT_REFRESH_HARI` | `30`, `1` | Masa berlaku token |
| `VITE_API_URL` (frontend) | `https://api.domain-anda.id` | URL API. Ditanam saat build |

Contoh lengkap ada di `backend/.env.example` dan `frontend/.env.example`. Tidak ada nilai rahasia di repositori.

## Penyimpanan token, risiko XSS, dan token kedaluwarsa

- **Tempat penyimpanan.** Access dan refresh token disimpan di `sessionStorage` browser (`frontend/src/lib/api.ts`). Token ikut hilang saat tab ditutup dan tidak dibagikan antartab. Token dikirim di header `Authorization: Bearer`, bukan cookie, karena frontend dan API berada di domain berbeda.
- **Risiko XSS.** Setiap skrip yang berhasil dijalankan di halaman (misalnya dari HTML yang tidak aman) dapat membaca `sessionStorage` dan mencuri token. Mitigasi di proyek ini: React meng-escape isi teks secara otomatis, tidak memakai `dangerouslySetInnerHTML`, nginx mengirim `X-Content-Type-Options: nosniff`, dan frontend hanya memuat skrip dari domainnya sendiri. Batas risiko tetap ada, sehingga pengurus perlu memakai perangkat yang aman.
- **Alternatif yang lebih aman.** Refresh token dapat dipindah ke cookie `HttpOnly` + `Secure` + `SameSite` dengan endpoint refresh di domain API. Ini belum diterapkan karena tugas meminta token di header.
- **Token kedaluwarsa.** Klien API menyediakan refresh satu kali untuk permintaan bertoken. Jika refresh gagal, token dihapus dan permintaan menghasilkan pesan "Sesi Anda telah berakhir". Halaman login dan kelola frontend sudah dihapus; pengelolaan website sekarang memakai sesi/cookie Django Admin. Endpoint JWT tetap tersedia bagi klien API.

## Keamanan lain

- Validasi input di serializer (panjang minimal judul, isi, pesan; format email).
- Gambar dibatasi 2 MB dan hanya JPG, PNG, atau WEBP. Validasi dilakukan di backend.
- Formulir kontak dibatasi 5 pesan per jam per IP (`PesanIPThrottle`).
- Permission khusus `IsStafTerautentikasi`. Endpoint kelola tidak dapat diakses publik.
- Pesan masuk bersifat baca-saja di Django Admin.
- Profil hanya satu baris dan tidak dapat dihapus.

## Akun demo staf

Akun demo **tidak disimpan di GitHub**. Akun dibuat lokal dengan `createsuperuser` atau diberikan secara terpisah kepada dosen. Kata sandi tidak dicantumkan di repositori ini.

## Deployment, domain, DNS, dan platform

Website sudah dideploy ke produksi dan aktif melalui HTTPS:

| Komponen | Platform & Konfigurasi | Alasan Memilih Platform | Status |
|---|---|---|---|
| **Frontend** | **Vercel** (Root Directory `frontend/`, preset Vite, rewrite SPA di `frontend/vercel.json`) | Build Vite otomatis tiap push ke `main`, CDN cepat, gratis, dan sertifikat SSL custom domain otomatis | Aktif (`https://masjidannur.web.id`) |
| **Backend** | **Vercel Python / Django** (Root Directory `backend/`, `uv.lock`, `backend/vercel.json`, region Singapore `sin1`) | Tidak ada jeda tidur (*sleep*) seperti Render Free, satu platform dengan frontend, build `uv` & `collectstatic` otomatis | Aktif (`https://api.masjidannur.web.id`) |
| **Database** | **Supabase PostgreSQL** (region `ap-southeast-1` Singapore) | Menyediakan PostgreSQL terkelola gratis dan sekaligus terintegrasi dengan object storage S3 | Aktif |
| **Media** | **Supabase Storage (S3)** bucket publik `media` via `django-storages` + `boto3` | File gambar/QRIS dan dokumen tetap permanen setelah redeploy (fungsi serverless bersifat stateless) | Aktif |

**URL Produksi:**

- **Frontend:** `https://masjidannur.web.id` (redirect `308` ke `https://www.masjidannur.web.id`; URL cadangan Vercel: `https://masjid-an-nur-six.vercel.app`)
- **Backend API:** `https://api.masjidannur.web.id/api/` *(URL bawaan Vercel: `https://masjid-an-nur-api.vercel.app/api/`)*
- **Swagger UI (`/api/docs/`):** `https://api.masjidannur.web.id/api/docs/`
- **Django Admin:** `https://api.masjidannur.web.id/admin/`

**Domain dan Tabel Record DNS:**

- **Registrar:** Dewabiz (registrar resmi PANDI)
- **Domain:** `masjidannur.web.id` (terdaftar 29 Desember 2026 – 29 Desember 2027)

| Tipe | Nama / Host | Nilai / Target | TTL | Fungsi |
|---|---|---|---|---|
| `A` | `masjidannur.web.id` (`@`) | `216.198.79.1` | `3600` | Redirect domain apex ke `www.masjidannur.web.id` (Vercel) |
| `CNAME` | `www.masjidannur.web.id` (`www`) | `01f2f5c8f4f260a0.vercel-dns-017.com.` | `3600` | Frontend produksi di Vercel (HTTPS aktif) |
| `CNAME` | `api.masjidannur.web.id` (`api`) | `903998d85c075e71.vercel-dns-017.com.` | `3600` | Subdomain API backend di Vercel (`sin1`) |

**Catatan media produksi.** Pada Docker lokal, gambar dapat disimpan di volume (`SERVE_MEDIA=True`). Pada produksi (Vercel), variabel `AWS_STORAGE_BUCKET_NAME`, `AWS_S3_ENDPOINT_URL`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, dan `AWS_S3_CUSTOM_DOMAIN` diisi di dashboard platform sehingga Django otomatis memakai `S3Storage` (`django-storages`) ke bucket publik `media` di Supabase Storage dan mengatur `SERVE_MEDIA=False`.

## Status pengerjaan

**Sudah berfungsi dan diuji**

- Backend: model, serializer, ViewSet dan Router, pagination, pencarian, filter agenda, permission, throttling, JWT, drf-spectacular, Django Admin dengan tema hijau, `seed_data` yang idempotent, dan modul Unduhan.
- Pengujian: 27 test lulus (`uv run python manage.py test core`), termasuk publikasi donasi, validasi metode, unggah QRIS lewat admin, dan inisialisasi yang mempertahankan data lama.
- Frontend: seluruh halaman publik (Beranda, Profil, Program, Berita, Agenda, Jadwal Sholat, Donasi, Kontak). Pengelolaan konten menggunakan Django Admin melalui ikon gembok di footer. `npm run build` berhasil. Donasi mendukung salin nomor, QRIS ukuran asli, dan kontak WhatsApp dari data admin; tidak memproses transaksi otomatis.
- CI: GitHub Actions menjalankan `manage.py check`, tes backend, dan build frontend pada setiap push.
- Docker: [pengujian GitHub Actions berhasil](https://github.com/mgzalh/website-aum-masjid-an-nur/actions/runs/52202882359) dari checkout bersih dan juga telah diverifikasi langsung secara lokal di Docker Desktop (`db`, `api`, `web` berstatus healthy, `uv run python manage.py seed_data`, API/halaman web, CSS admin dengan `DEBUG=False`, proses non-root, serta persistensi data setelah `down` lalu `up` tanpa menghapus volume).
- Deployment & domain: frontend aktif via HTTPS di `https://masjidannur.web.id` (`https://www.masjidannur.web.id`, Vercel) dan backend API/Admin aktif via HTTPS di `https://api.masjidannur.web.id` (`https://masjid-an-nur-api.vercel.app`, Vercel `sin1`) dengan database PostgreSQL Supabase dan penyimpanan media permanen Supabase Storage (S3 via `django-storages`).

**Belum dikerjakan atau belum diverifikasi**

- Sinkronisasi berita otomatis seperti `sync_news` di PCM belum dibuat. Berita diisi melalui Django Admin.
- Foto masjid dan foto pengurus belum ada. Gambar hanya boleh diisi dari sumber yang memiliki izin dan wajib dikreditkan.
- Data tentang, sejarah, visi, misi, kontak, jam layanan, dan statistik belum tersedia dan perlu diperoleh dari pengurus.
- Organisasi induk tetap "Belum tersedia" sampai terverifikasi.

## Lisensi dan atribusi

- Website informasi Masjid An-Nur Tanjung Anom, dikembangkan dalam mata kuliah Pemrograman Web berbasis Framework.
