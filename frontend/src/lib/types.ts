export interface Profil {
  nama: string;
  nama_singkat: string;
  jenis: string;
  organisasi_induk: string;
  tagline: string;
  tentang: string;
  sejarah: string;
  visi: string;
  misi: string;
  alamat: string;
  wilayah: string;
  telepon: string;
  email: string;
  jam_layanan: string;
  latitude: string | null;
  longitude: string | null;
  tautan_peta: string;
  gambar_utama: string | null;
  statistik_1_label: string;
  statistik_1_nilai: string;
  statistik_2_label: string;
  statistik_2_nilai: string;
  statistik_3_label: string;
  statistik_3_nilai: string;
}

export interface Pengurus {
  id: number;
  nama: string;
  jabatan: string;
  periode: string;
  foto: string | null;
  urutan: number;
}

export interface Layanan {
  id: number;
  nama: string;
  slug: string;
  ringkasan: string;
  deskripsi: string;
  gambar: string | null;
  urutan: number;
}

export interface Berita {
  id: number;
  judul: string;
  slug: string;
  ringkasan: string;
  isi: string;
  gambar: string | null;
  tanggal: string;
  foto_tambahan: FotoBerita[];
  status?: "DRAF" | "TERBIT";
}

export interface FotoBerita {
  id: number;
  gambar: string;
  keterangan: string;
  urutan: number;
}

export interface Agenda {
  id: number;
  nama_kegiatan: string;
  waktu_mulai: string;
  tempat: string;
  tautan_lokasi: string;
  keterangan: string;
}

export interface Tautan {
  id: number;
  nama: string;
  url: string;
  urutan: number;
}

export interface Pesan {
  id: number;
  nama: string;
  email: string;
  subjek: string;
  isi: string;
  waktu_kirim: string;
  sudah_dibaca: boolean;
}

export interface Halaman<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

