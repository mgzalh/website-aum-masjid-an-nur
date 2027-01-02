/**
 * Klien API. URL backend dibaca dari VITE_API_URL (tidak ditulis di kode).
 *
 * Token JWT dikirim lewat header Authorization: Bearer <token>.
 * Token disimpan di sessionStorage (hilang saat tab ditutup). Lihat README
 * bagian "Penyimpanan token" untuk risiko XSS dan penanganan kedaluwarsa.
 */
const BASE_URL = (import.meta.env.VITE_API_URL ?? "").replace(/\/$/, "");
export const ADMIN_URL = `${BASE_URL}/admin/`;

const KUNCI_ACCESS = "an-nur:access";
const KUNCI_REFRESH = "an-nur:refresh";

export class ApiError extends Error {
  status: number;
  fieldErrors: Record<string, string>;

  constructor(status: number, message: string, fieldErrors: Record<string, string> = {}) {
    super(message);
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

export const sesi = {
  simpan(access: string, refresh: string) {
    sessionStorage.setItem(KUNCI_ACCESS, access);
    sessionStorage.setItem(KUNCI_REFRESH, refresh);
  },
  access: () => sessionStorage.getItem(KUNCI_ACCESS),
  refresh: () => sessionStorage.getItem(KUNCI_REFRESH),
  hapus() {
    sessionStorage.removeItem(KUNCI_ACCESS);
    sessionStorage.removeItem(KUNCI_REFRESH);
  },
  ada: () => Boolean(sessionStorage.getItem(KUNCI_ACCESS)),
};

function pesanDariError(data: unknown, status: number): ApiError {
  const fieldErrors: Record<string, string> = {};
  let message = "Terjadi kesalahan. Silakan coba lagi.";
  if (data && typeof data === "object") {
    const obj = data as Record<string, unknown>;
    if (typeof obj.detail === "string") message = obj.detail;
    for (const [key, value] of Object.entries(obj)) {
      if (key === "detail") continue;
      const teks = Array.isArray(value) ? String(value[0]) : String(value);
      fieldErrors[key] = teks;
    }
    if (Object.keys(fieldErrors).length > 0 && message.startsWith("Terjadi")) {
      message = "Periksa kembali isian formulir.";
    }
  }
  if (status === 429) message = "Terlalu banyak permintaan. Coba lagi beberapa saat lagi.";
  if (status >= 500) message = "Server sedang bermasalah. Coba lagi nanti.";
  return new ApiError(status, message, fieldErrors);
}

const RETRY_DELAYS_MS = [2000, 4000, 8000, 12000];
const RETRYABLE_STATUS = new Set([502, 503, 504]);

function tunggu(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function kirim(path: string, init: RequestInit, dengan_token: boolean): Promise<Response> {
  const headers = new Headers(init.headers);
  if (!(init.body instanceof FormData)) headers.set("Content-Type", "application/json");
  headers.set("Accept", "application/json");
  if (dengan_token && sesi.access()) headers.set("Authorization", `Bearer ${sesi.access()}`);

  const method = (init.method ?? "GET").toUpperCase();
  const bisaUlang = method === "GET" || method === "HEAD";
  const maksUlang = bisaUlang ? RETRY_DELAYS_MS.length : 0;

  for (let percobaan = 0; percobaan <= maksUlang; percobaan++) {
    try {
      const res = await fetch(`${BASE_URL}${path}`, { ...init, headers });
      if (!bisaUlang || !RETRYABLE_STATUS.has(res.status) || percobaan === maksUlang) {
        return res;
      }
    } catch {
      if (init.signal?.aborted || percobaan === maksUlang) {
        throw new ApiError(0, "Tidak dapat terhubung ke server. Periksa koneksi internet Anda atau tunggu sebentar lalu coba lagi.");
      }
    }
    await tunggu(RETRY_DELAYS_MS[percobaan]);
  }
  throw new ApiError(0, "Tidak dapat terhubung ke server. Periksa koneksi internet Anda.");
}

/** Mencoba memperbarui access token memakai refresh token. */
async function segarkanToken(): Promise<boolean> {
  const refresh = sesi.refresh();
  if (!refresh) return false;
  const res = await kirim("/api/auth/token/refresh/", {
    method: "POST",
    body: JSON.stringify({ refresh }),
  }, false);
  if (!res.ok) return false;
  const data = (await res.json()) as { access: string };
  sesi.simpan(data.access, refresh);
  return true;
}

export async function api<T>(
  path: string,
  init: RequestInit = {},
  opsi: { auth?: boolean } = {},
): Promise<T> {
  let res = await kirim(path, init, Boolean(opsi.auth));

  // Token kedaluwarsa: coba refresh satu kali, lalu ulangi permintaan.
  if (res.status === 401 && opsi.auth) {
    const berhasil = await segarkanToken();
    if (berhasil) {
      res = await kirim(path, init, true);
    } else {
      sesi.hapus();
      throw new ApiError(401, "Sesi Anda telah berakhir. Silakan masuk kembali.");
    }
  }

  if (res.status === 204) return undefined as T;
  const data: unknown = await res.json().catch(() => null);
  if (!res.ok) throw pesanDariError(data, res.status);
  return data as T;
}

export const jsonBody = (body: unknown): RequestInit => ({
  method: "POST",
  body: JSON.stringify(body),
});
