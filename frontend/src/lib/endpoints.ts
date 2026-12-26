import { api } from "./api";
import type { Agenda, Berita, Halaman, Layanan, Pengurus } from "./types";

/** Endpoint berpagination dan tidak berpagination dibaca dengan cara yang sama. */
export async function daftar<T>(path: string): Promise<T[]> {
  const hasil = await api<T[] | Halaman<T>>(path);
  return Array.isArray(hasil) ? hasil : hasil.results;
}

export const ambilLayanan = () => daftar<Layanan>("/api/layanan/");
export const ambilLayananDetail = (slug: string) => api<Layanan>(`/api/layanan/${slug}/`);
export const ambilPengurus = () => daftar<Pengurus>("/api/pengurus/");
export const ambilAgenda = (waktu: "akan-datang" | "selesai") => daftar<Agenda>(`/api/agenda/?waktu=${waktu}`);

export async function ambilBerita(page: number, q: string) {
  const params = new URLSearchParams({ page: String(page) });
  if (q.trim()) params.set("search", q.trim());
  return api<Halaman<Berita>>(`/api/berita/?${params.toString()}`);
}

export const ambilBeritaDetail = (slug: string) => api<Berita>(`/api/berita/${slug}/`);

