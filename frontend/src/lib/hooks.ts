import { useCallback, useEffect, useState } from "react";

export interface Status<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
  muat: () => void;
}

/** Mengambil data dengan state loading dan error. */
export function useData<T>(ambil: () => Promise<T>, deps: unknown[]): Status<T> {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [versi, setVersi] = useState(0);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const muat = useCallback(() => setVersi((v) => v + 1), []);

  useEffect(() => {
    let batal = false;
    setLoading(true);
    setError(null);
    ambil()
      .then((hasil) => { if (!batal) setData(hasil); })
      .catch((e: Error) => { if (!batal) setError(e.message); })
      .finally(() => { if (!batal) setLoading(false); });
    return () => { batal = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, versi]);

  return { data, loading, error, muat };
}

/** Judul halaman dan meta description untuk SEO. */
export function useMeta(judul: string, deskripsi: string) {
  useEffect(() => {
    document.title = judul;
    let meta = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (!meta) {
      meta = document.createElement("meta");
      meta.name = "description";
      document.head.appendChild(meta);
    }
    meta.content = deskripsi;
  }, [judul, deskripsi]);
}
