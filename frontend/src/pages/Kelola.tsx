import { useEffect, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { api, ApiError, sesi } from "../lib/api";
import { useData, useMeta } from "../lib/hooks";
import type { Berita, Halaman, Pesan } from "../lib/types";
import { tanggal, waktu } from "../lib/format";
import { EmptyState, ErrorState, Loading, PageHeader } from "../components/States";
import { PilihGambar } from "../components/BerkasGambar";

type Notif = { tipe: "sukses" | "error"; teks: string };

const FORM_KOSONG = { id: null as number | null, judul: "", ringkasan: "", isi: "", tanggal: new Date().toISOString().slice(0, 10), status: "DRAF" as "DRAF" | "TERBIT" };

export default function Kelola() {
  useMeta("Dashboard pengurus | Masjid An-Nur Tanjung Anom", "Dashboard pengurus untuk mengelola berita dan pesan masuk.");
  const navigate = useNavigate();
  const [notif, setNotif] = useState<Notif | null>(null);
  const [dipilih, setDipilih] = useState<Berita | null>(null);

  const berita = useData(async () => {
    const h = await api<Halaman<Berita> | Berita[]>("/api/kelola/berita/", {}, { auth: true });
    return Array.isArray(h) ? h : h.results;
  }, []);
  const pesan = useData(() => api<Pesan[]>("/api/kelola/pesan/", {}, { auth: true }), []);

  // Sesi berakhir: kembali ke halaman masuk dengan pesan yang jelas.
  useEffect(() => {
    const err = berita.error ?? pesan.error;
    if (err && err.includes("Sesi Anda")) {
      navigate("/masuk", { replace: true, state: { pesan: err, dari: "/kelola" } });
    }
  }, [berita.error, pesan.error, navigate]);

  const keluar = () => {
    sesi.hapus();
    navigate("/masuk", { replace: true, state: { pesan: "Anda telah keluar." } });
  };

  const belumDibaca = pesan.data?.filter((p) => !p.sudah_dibaca).length ?? 0;

  return (
    <>
      <PageHeader judul="Dashboard pengurus" deskripsi="Kelola berita dan baca pesan masuk dari masyarakat." />
      <div className="container section">
        <div className="toolbar">
          <span className="badge">{belumDibaca} pesan belum dibaca</span>
          <button className="btn btn-outline" onClick={keluar}>Keluar</button>
        </div>

        {notif && <div className={`alert ${notif.tipe === "sukses" ? "alert-success" : "alert-error"}`} role="status">{notif.teks}</div>}

        <div className="dashboard-grid">
          <section className="card">
            <FormBerita key={dipilih?.id ?? "baru"} awal={dipilih}
              onBatal={() => setDipilih(null)}
              onSelesai={(teks) => { setNotif({ tipe: "sukses", teks }); setDipilih(null); berita.muat(); }}
              onError={(teks) => setNotif({ tipe: "error", teks })} />
          </section>

          <section className="card">
            <h2>Daftar berita</h2>
            {berita.loading && <Loading />}
            {berita.error && !berita.error.includes("Sesi Anda") && <ErrorState pesan={berita.error} onCoba={berita.muat} />}
            {berita.data && berita.data.length === 0 && <EmptyState>Belum ada berita. Tambahkan berita pertama.</EmptyState>}
            {berita.data && berita.data.length > 0 && (
              <TabelBerita items={berita.data} onHapus={async (b) => {
                if (!window.confirm(`Hapus berita "${b.judul}"?`)) return;
                try {
                  await api(`/api/kelola/berita/${b.id}/`, { method: "DELETE" }, { auth: true });
                  setNotif({ tipe: "sukses", teks: "Berita berhasil dihapus." });
                  berita.muat();
                } catch (e) {
                  setNotif({ tipe: "error", teks: e instanceof Error ? e.message : "Gagal menghapus." });
                }
              }} onUbah={(b) => { setDipilih(b); window.scrollTo({ top: 0, behavior: "smooth" }); }} />
            )}
          </section>
        </div>

        <section className="card">
          <h2>Pesan masuk</h2>
          {pesan.loading && <Loading />}
          {pesan.error && !pesan.error.includes("Sesi Anda") && <ErrorState pesan={pesan.error} onCoba={pesan.muat} />}
          {pesan.data && pesan.data.length === 0 && <EmptyState>Belum ada pesan masuk.</EmptyState>}
          {pesan.data && pesan.data.length > 0 && (
            <ul className="message-list">
              {pesan.data.map((p) => (
                <li key={p.id} className={p.sudah_dibaca ? "" : "unread"}>
                  <div className="message-head">
                    <strong>{p.subjek}</strong>
                    <span className={`pill ${p.sudah_dibaca ? "pill-read" : "pill-unread"}`}>
                      {p.sudah_dibaca ? "Sudah dibaca" : "Belum dibaca"}
                    </span>
                  </div>
                  <small>{p.nama} · {p.email} · {waktu(p.waktu_kirim)}</small>
                  <p>{p.isi}</p>
                  {!p.sudah_dibaca && (
                    <button className="btn btn-small" onClick={async () => {
                      try {
                        await api(`/api/kelola/pesan/${p.id}/`, { method: "PATCH", body: JSON.stringify({ sudah_dibaca: true }) }, { auth: true });
                        pesan.muat();
                      } catch (e) {
                        setNotif({ tipe: "error", teks: e instanceof Error ? e.message : "Gagal memperbarui pesan." });
                      }
                    }}>Tandai sudah dibaca</button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}

function TabelBerita({ items, onHapus, onUbah }: { items: Berita[]; onHapus: (b: Berita) => void; onUbah: (b: Berita) => void }) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr><th>Judul</th><th>Tanggal</th><th>Status</th><th>Aksi</th></tr>
        </thead>
        <tbody>
          {items.map((b) => (
            <tr key={b.id}>
              <td>{b.judul}</td>
              <td>{tanggal(b.tanggal)}</td>
              <td><span className={`pill ${b.status === "TERBIT" ? "pill-read" : "pill-draft"}`}>{b.status === "TERBIT" ? "Terbit" : "Draf"}</span></td>
              <td className="actions">
                <button className="btn btn-small" onClick={() => onUbah(b)}>Ubah</button>
                <button className="btn btn-small btn-danger" onClick={() => onHapus(b)}>Hapus</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function FormBerita({ awal, onSelesai, onError, onBatal }: {
  awal: Berita | null;
  onSelesai: (teks: string) => void;
  onError: (teks: string) => void;
  onBatal: () => void;
}) {
  const [form, setForm] = useState(() => awal
    ? { id: awal.id, judul: awal.judul, ringkasan: awal.ringkasan, isi: awal.isi, tanggal: awal.tanggal,
        status: (awal.status ?? "DRAF") as "DRAF" | "TERBIT" }
    : FORM_KOSONG);
  const [gambar, setGambar] = useState<File | null>(null);
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [menyimpan, setMenyimpan] = useState(false);
  const [gambarSaatIni] = useState<string | null>(awal?.gambar ?? null);

  const reset = () => { setForm(FORM_KOSONG); setGambar(null); setErrs({}); onBatal(); };

  const simpan = async (e: FormEvent) => {
    e.preventDefault();
    setErrs({});
    setMenyimpan(true);
    const path = form.id ? `/api/kelola/berita/${form.id}/` : "/api/kelola/berita/";
    const metode = form.id ? "PATCH" : "POST";
    try {
      if (gambar) {
        const data = new FormData();
        data.append("judul", form.judul);
        data.append("ringkasan", form.ringkasan);
        data.append("isi", form.isi);
        data.append("tanggal", form.tanggal);
        data.append("status", form.status);
        data.append("gambar", gambar);
        await api(path, { method: metode, body: data }, { auth: true });
      } else {
        await api(path, { method: metode, body: JSON.stringify({
          judul: form.judul, ringkasan: form.ringkasan, isi: form.isi, tanggal: form.tanggal, status: form.status,
        }) }, { auth: true });
      }
      onSelesai(form.id ? "Berita berhasil diperbarui." : "Berita berhasil ditambahkan.");
    } catch (err) {
      if (err instanceof ApiError && Object.keys(err.fieldErrors).length) setErrs(err.fieldErrors);
      onError(err instanceof Error ? err.message : "Gagal menyimpan berita.");
    } finally {
      setMenyimpan(false);
    }
  };

  const field = (k: "judul" | "ringkasan" | "tanggal") => ({
    id: `b-${k}`,
    value: form[k],
    onChange: (e: { target: { value: string } }) => setForm((f) => ({ ...f, [k]: e.target.value })),
  });

  return (
    <form onSubmit={simpan} noValidate className="form">
      <h2>{form.id ? "Ubah berita" : "Tambah berita"}</h2>
      <div className="field">
        <label htmlFor="b-judul">Judul</label>
        <input {...field("judul")} aria-invalid={Boolean(errs.judul)} />
        {errs.judul && <span className="field-error">{errs.judul}</span>}
      </div>
      <div className="field">
        <label htmlFor="b-ringkasan">Ringkasan</label>
        <input {...field("ringkasan")} aria-invalid={Boolean(errs.ringkasan)} />
        {errs.ringkasan && <span className="field-error">{errs.ringkasan}</span>}
      </div>
      <div className="field">
        <label htmlFor="b-isi">Isi</label>
        <textarea id="b-isi" rows={6} value={form.isi} aria-invalid={Boolean(errs.isi)}
          onChange={(e) => setForm((f) => ({ ...f, isi: e.target.value }))} />
        {errs.isi && <span className="field-error">{errs.isi}</span>}
      </div>
      <div className="field-row">
        <div className="field">
          <label htmlFor="b-tanggal">Tanggal</label>
          <input id="b-tanggal" type="date" value={form.tanggal} onChange={(e) => setForm((f) => ({ ...f, tanggal: e.target.value }))} />
        </div>
        <div className="field">
          <label htmlFor="b-status">Status</label>
          <select id="b-status" value={form.status} onChange={(e) => setForm((f) => ({ ...f, status: e.target.value as "DRAF" | "TERBIT" }))}>
            <option value="DRAF">Draf</option>
            <option value="TERBIT">Terbit</option>
          </select>
        </div>
      </div>
      <PilihGambar onPilih={setGambar} saat={gambarSaatIni} />
      {errs.gambar && <span className="field-error">{errs.gambar}</span>}
      <div className="form-actions">
        <button className="btn btn-primary" type="submit" disabled={menyimpan}>
          {menyimpan ? "Menyimpan..." : form.id ? "Simpan perubahan" : "Simpan berita"}
        </button>
        {form.id && <button className="btn btn-outline" type="button" onClick={reset}>Batal ubah</button>}
      </div>
    </form>
  );
}
