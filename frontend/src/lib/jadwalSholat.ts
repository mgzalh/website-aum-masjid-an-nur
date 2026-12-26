export const WILAYAH = [
  { nama: "Kabupaten Sukoharjo", id: "ec8ce6abb3e952a85b8551ba726a1227" },
  { nama: "Kota Surakarta", id: "57aeee35c98205091e18d1140e9f38cf" },
];

export const SHOLAT = [
  { kode: "subuh", nama: "Subuh" },
  { kode: "dzuhur", nama: "Zuhur" },
  { kode: "ashar", nama: "Asar" },
  { kode: "maghrib", nama: "Magrib" },
  { kode: "isya", nama: "Isya" },
] as const;

type KodeSholat = typeof SHOLAT[number]["kode"];
export type Jadwal = Record<KodeSholat | "imsak" | "terbit", string>;
type Bulanan = Record<string, Jadwal>;

// WIB selalu UTC+7, termasuk ketika pengunjung berada di zona waktu lain.
export function waktuWib(sekarang: number) {
  const wib = new Date(sekarang + 7 * 3600000);
  const hariIni = wib.toISOString().slice(0, 10);
  const jam = wib.toISOString().slice(11, 19);
  wib.setUTCDate(wib.getUTCDate() + 1);
  return { hariIni, jam, besok: wib.toISOString().slice(0, 10) };
}

export function hitungMundur(tanggal: string, waktu: string, sekarang: number) {
  const target = Date.parse(`${tanggal}T${waktu}:00+07:00`);
  const detik = Math.max(0, Math.ceil((target - sekarang) / 1000));
  return [Math.floor(detik / 3600), Math.floor(detik / 60) % 60, detik % 60]
    .map(angka => String(angka).padStart(2, "0")).join(":");
}

async function ambilBulanan(id: string, bulan: string): Promise<Bulanan> {
  const respons = await fetch(`https://api.myquran.com/v3/sholat/jadwal/${id}/${bulan}`, {
    signal: AbortSignal.timeout(12000),
  });
  if (!respons.ok) throw new Error("Permintaan jadwal gagal.");
  const { status, data } = await respons.json();
  if (!status || data?.id !== id || !data.jadwal) throw new Error("Wilayah tidak sesuai.");
  return data.jadwal;
}

// Satu permintaan per wilayah dan bulan, juga saat React memasang ulang komponen.
const cache = new Map<string, Promise<Bulanan>>();

export async function ambilJadwal(id: string, tanggal: string): Promise<Jadwal> {
  const bulan = tanggal.slice(0, 7);
  const kunci = `${id}/${bulan}`;
  const permintaan = cache.get(kunci) ?? ambilBulanan(id, bulan);
  cache.set(kunci, permintaan);
  try {
    const jadwal = (await permintaan)[tanggal];
    const waktu = [jadwal.imsak, jadwal.terbit, ...SHOLAT.map(s => jadwal[s.kode])];
    if (!waktu.every(jam => /^([01]\d|2[0-3]):[0-5]\d$/.test(jam))) {
      throw new Error("Jadwal tidak lengkap.");
    }
    return jadwal;
  } catch {
    cache.delete(kunci);
    throw new Error("Jadwal sholat belum bisa dimuat. Periksa koneksi internet lalu coba lagi.");
  }
}
