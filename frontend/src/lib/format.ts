export const tanggal = (iso: string, opsi: Intl.DateTimeFormatOptions = {}) =>
  new Date(iso).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric", ...opsi });

export const waktu = (iso: string) =>
  new Date(iso).toLocaleString("id-ID", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" });

export const BELUM = "Belum tersedia";
export const teksOrBelum = (v: string | null | undefined) => (v && v.trim() ? v : BELUM);

export const JENIS_LABEL: Record<string, string> = {
  PRM: "Pimpinan Ranting Muhammadiyah",
  AUM_PENDIDIKAN: "AUM Pendidikan",
  AUM_KESEHATAN: "AUM Kesehatan",
  AUM_SOSIAL: "AUM Sosial",
  AUM_EKONOMI: "AUM Ekonomi",
  AUM_LAINNYA: "AUM Lainnya",
};
