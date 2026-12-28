# Menjalankan Masjid An-Nur dengan Docker

Docker membungkus aplikasi beserta kebutuhannya. Proyek ini menjalankan tiga layanan:

| Layanan | Tugas | Penyimpanan |
|---|---|---|
| `web` | Menampilkan website React melalui nginx | Hasil build frontend |
| `api` | Menjalankan Django, REST API, dan halaman admin | Gambar unggahan di volume `media-data` |
| `db` | Menyimpan profil, berita, program donasi, rekening, dan pengguna | PostgreSQL 17 di volume `db-data` |

File gambar QRIS berada di `media-data`; informasi program dan nama berkasnya berada di PostgreSQL. Kedua volume tetap ada saat container dihentikan atau dibuat ulang.

Konfigurasi sudah [lulus pengujian Docker di GitHub](https://github.com/mgzalh/website-aum-masjid-an-nur/actions/runs/52202882359) maupun verifikasi lokal di Docker Desktop: build bersih, PostgreSQL, CSS admin dengan `DEBUG=False`, proses non-root, dan persistensi data setelah container dibuat ulang.

## Menjalankan pertama kali

1. Buka Docker Desktop dan tunggu mesinnya siap.
2. Buka PowerShell di folder proyek yang berisi `compose.yaml`.
3. Jalankan:

```powershell
docker compose up -d --build --wait
```

Build pertama mengunduh image dan dependensi. Migrasi database berjalan otomatis, kemudian data awal masjid diisi **hanya jika database masih kosong**. Menyalakan ulang tidak menimpa suntingan pengurus. Program donasi/rekening/QRIS tidak diisi dengan data contoh.

Pada hasil clone baru tanpa `.env`, alamatnya:

- Website: http://localhost:3000
- Donasi: http://localhost:3000/donasi
- Admin: http://localhost:8000/admin/
- Dokumentasi API: http://localhost:8000/api/docs/

Buat akun admin sekali pada database Docker yang baru:

```powershell
docker compose exec api python manage.py createsuperuser
```

Masukkan nama pengguna, email (boleh kosong), dan sandi di terminal. Sandi tidak tampil saat diketik. Akun tidak disimpan dalam kode atau GitHub.

## Jika port sudah dipakai

Salin `.env.example` di folder utama menjadi `.env`, lalu isi:

```dotenv
WEB_PORT=3001
API_PORT=8001
```

Jalankan ulang `docker compose up -d --build --wait`. Website menjadi http://localhost:3001 dan admin menjadi http://localhost:8001/admin/. URL API frontend otomatis mengikuti port ini. Jika `VITE_API_URL` diatur secara terpisah, sesuaikan juga nilainya. Perubahan URL frontend memerlukan build ulang.

Pada laptop pengerjaan, port alternatif ini dipilih agar tidak berbenturan dengan server pengembangan di 3000/8000. Periksa `.env` lokal untuk port yang sedang digunakan. File `.env` tidak diunggah ke GitHub.

## Mengelola donasi

1. Buka admin → **Program donasi** → **Tambah** (atau kartu **Donasi & infak**).
2. Isi judul, kategori, ringkasan, deskripsi, dan foto program jika ada.
3. Isi kontak WhatsApp resmi yang boleh ditampilkan, jika diperlukan.
4. Di **Metode pembayaran donasi**, klik **Tambahkan … lagi**. Satu program boleh memiliki beberapa metode.
5. Pilih jenis dan nama penyedia. Isi nama penerima serta nomor rekening/HP, atau unggah gambar QRIS asli. Untuk metode lain, tuliskan petunjuknya.
6. Gambar menerima JPG/PNG/WEBP maksimal 2 MB. Simpan untuk melihat pratinjau QRIS.
7. Centang **Aktif** pada program dan metode yang ingin ditampilkan, kemudian simpan.

Data yang dinonaktifkan tidak muncul di API publik maupun halaman Donasi. Jamaah bisa menyalin nomor, membuka QRIS ukuran asli, dan menghubungi pengurus. Website menyediakan informasi pembayaran; transaksi dilakukan di aplikasi bank/dompet digital dan konfirmasi ditangani pengurus.

## Melihat status dan database

```powershell
docker compose ps
docker compose logs --tail=50 api db web
docker compose exec api python manage.py showmigrations
docker compose exec api python manage.py shell -c "from django.db import connection; print(connection.vendor)"
```

Ketiga layanan seharusnya `Up` / `healthy`, migrasi bertanda `[X]`, dan jenis database `postgresql`. Di Docker Desktop → **Containers**, buka grup proyek untuk melihat tiga layanan dan lognya.

Data paling mudah dilihat/diedit lewat admin. Untuk melihat tabel langsung:

```powershell
docker compose exec db psql -U masjid -d masjid
```

Di dalam `psql`:

```sql
\dt
SELECT id, judul, aktif FROM core_donasi;
SELECT id, nama, jenis, aktif FROM core_metodedonasi;
\q
```

PostgreSQL tidak dibuka ke port publik laptop; akses melalui layanan `db` ini.

## Berbagi database antar-laptop (Neon / Supabase)

Secara bawaan, `compose.yaml` memakai database PostgreSQL lokal di masing-masing laptop (`db-data`), sehingga perubahan lewat Admin tidak ikut terkirim lewat GitHub. Agar dua anggota kelompok melihat dan mengedit database yang sama:

1. Buat satu database PostgreSQL gratis di **Neon** atau **Supabase** (cukup satu orang yang membuat).
2. Salin connection string PostgreSQL-nya (format `postgresql://...` atau `postgres://...`, sertakan `?sslmode=require`; pada Supabase, gunakan mode **Session** / port `5432` atau URL langsung).
3. Di laptop masing-masing, salin `.env.example` menjadi `.env` di folder utama proyek lalu isi baris:
   ```dotenv
   DATABASE_URL=postgres://USER:PASSWORD@HOST:5432/DBNAME?sslmode=require
   ```
   Bagikan nilai `DATABASE_URL` itu kepada rekan tim lewat chat pribadi. **Jangan pernah meng-commit `.env` atau menaruh `DATABASE_URL` di GitHub.**
4. Jalankan ulang `docker compose up -d --wait`. Layanan `api` otomatis menjalankan migrasi dan `seed_data` awal ke database bersama tersebut, dan akun `createsuperuser` cukup dibuat sekali untuk dipakai bersama.

Jika `DATABASE_URL` tidak diisi (seperti pada hasil clone bersih), Docker otomatis kembali memakai container `db` PostgreSQL lokal. Catatan: gambar yang diunggah lewat Admin (QRIS/foto berita) masih disimpan di volume lokal laptop pengunggah sampai object storage produksi diintegrasikan.

## Mematikan dan menyalakan kembali

```powershell
docker compose stop
docker compose start --wait
```

Untuk menerapkan perubahan kode:

```powershell
docker compose up -d --build --wait
```

`docker compose down` menghapus container/jaringan, tetapi mempertahankan data pada named volume. **Jangan tambahkan `-v` jika ingin mempertahankan data**, karena opsi tersebut menghapus volume database dan unggahan.

## Jika gagal berjalan

| Pesan/kondisi | Langkah |
|---|---|
| `docker` tidak dikenali | Pastikan Docker Desktop terpasang, lalu buka terminal baru. |
| Tidak terhubung ke Docker engine | Jalankan Docker Desktop dan tunggu status berjalan. |
| `port is already allocated` | Pakai port alternatif di `.env`, lalu build ulang. |
| `input/output error`, `read-only file system`, atau disk penuh | Periksa ruang drive tempat Docker menyimpan disk. Di Docker Desktop → Settings → Resources → Advanced, lokasi disk dapat dipindahkan ke drive yang lapang. Jangan menghapus disk `.vhdx` atau reset data. |
| API tidak sehat | Lihat `docker compose logs --tail=100 api db`; periksa migrasi dan koneksi database. |
| Data lokal tidak muncul | SQLite lokal dan PostgreSQL Docker adalah database berbeda. Data, akun, dan media tidak tersalin otomatis. |

Panduan lokasi disk: [dokumentasi Docker untuk WSL](https://docs.docker.com/desktop/features/wsl/).

## Batas konfigurasi ini

`compose.yaml` ditujukan untuk demo di laptop dengan HTTP dan port yang hanya terbuka di `127.0.0.1`. Admin dijalankan dengan `DEBUG=False`, WhiteNoise menyajikan CSS/JS, dan cookie HTTP diizinkan khusus demo lokal. Untuk server publik perlu domain/HTTPS, rahasia sendiri, cookie secure, origin/host yang sesuai, dan penyimpanan media produksi.

Nilai bawaan kunci/database di Compose hanya untuk demo hasil clone. `.env` dapat mengatur `DJANGO_SECRET_KEY` dan `POSTGRES_PASSWORD` sendiri; jangan di-commit. Mengganti password setelah volume PostgreSQL dibuat tidak otomatis mengubah password pengguna di database tersebut.

Konfigurasi mengikuti [Bagian C ketentuan tugas](https://github.com/tif1336/2026-tugas2-membangun-website-prm-aum-dengan-drf#bagian-c--docker). Catatan cakupan tugas: dashboard React `/masuk` dan `/kelola` sebelumnya dihapus atas permintaan pengguna dan kini dialihkan ke Django Admin; itu berbeda dari persyaratan dashboard token pada Bagian B2. Menjalankan Docker tidak menggantikan persyaratan deployment/domain pada Bagian D.
