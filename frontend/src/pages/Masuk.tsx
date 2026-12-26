import { useState, type FormEvent } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { api, ApiError, jsonBody, sesi } from "../lib/api";
import { useMeta } from "../lib/hooks";
import { PageHeader } from "../components/States";

interface TokenResponse { access: string; refresh: string }

export default function Masuk() {
  useMeta("Masuk pengurus | Masjid An-Nur Tanjung Anom", "Halaman masuk untuk pengurus Masjid An-Nur Tanjung Anom.");
  const navigate = useNavigate();
  const location = useLocation();
  const dari = (location.state as { dari?: string } | null)?.dari ?? "/kelola";
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [pesan, setPesan] = useState<string | null>(
    (location.state as { pesan?: string } | null)?.pesan ?? null,
  );
  const [mengirim, setMengirim] = useState(false);

  if (sesi.ada()) return <Navigate to="/kelola" replace />;

  const kirim = async (e: FormEvent) => {
    e.preventDefault();
    setPesan(null);
    if (!username.trim() || !password) {
      setPesan("Nama pengguna dan kata sandi wajib diisi.");
      return;
    }
    setMengirim(true);
    try {
      const token = await api<TokenResponse>("/api/auth/token/", jsonBody({ username, password }));
      sesi.simpan(token.access, token.refresh);
      navigate(dari, { replace: true });
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) setPesan("Nama pengguna atau kata sandi salah.");
      else setPesan(err instanceof Error ? err.message : "Gagal masuk.");
    } finally {
      setMengirim(false);
    }
  };

  return (
    <>
      <PageHeader judul="Masuk pengurus" deskripsi="Khusus pengurus masjid untuk mengelola konten website." />
      <div className="container section narrow">
        <form className="form card" onSubmit={kirim} noValidate>
          {pesan && <div className="alert alert-error" role="alert">{pesan}</div>}
          <div className="field">
            <label htmlFor="username">Nama pengguna</label>
            <input id="username" autoComplete="username" value={username} onChange={(e) => setUsername(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="password">Kata sandi</label>
            <input id="password" type="password" autoComplete="current-password" value={password}
              onChange={(e) => setPassword(e.target.value)} />
          </div>
          <button className="btn btn-primary" type="submit" disabled={mengirim}>
            {mengirim ? "Memproses..." : "Masuk"}
          </button>
        </form>
      </div>
    </>
  );
}
