import { useState, type FormEvent } from "react";
import { api, ApiError, jsonBody } from "../lib/api";
import { useData, useMeta } from "../lib/hooks";
import type { Profil } from "../lib/types";
import { teksOrBelum } from "../lib/format";
import { ErrorState, Loading, PageHeader } from "../components/States";

const KOSONG = { nama: "", email: "", subjek: "", isi: "" };
const KONTAK_TELEPON = [
  { nama: "Bapak Didik Suradi, SE", nomor: "081329164406" },
  { nama: "Bapak Bangun Mulya Wijaya", nomor: "08122629443" },
  { nama: "Bapak Ribudiyanto", nomor: "08122644966" },
  { nama: "Bapak Didik Sugiyarto", nomor: "082137703200" },
];

export default function Kontak() {
  useMeta("Kontak | Masjid An-Nur Tanjung Anom", "Alamat, jam layanan, dan formulir pesan untuk Masjid An-Nur Tanjung Anom.");
  const profil = useData<Profil>(() => api<Profil>("/api/profil/"), []);
  const [form, setForm] = useState(KOSONG);
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [pesan, setPesan] = useState<{ tipe: "sukses" | "error"; teks: string } | null>(null);
  const [mengirim, setMengirim] = useState(false);

  const ubah = (k: keyof typeof KOSONG) => (e: { target: { value: string } }) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const kirim = async (e: FormEvent) => {
    e.preventDefault();
    setErrs({});
    setPesan(null);
    setMengirim(true);
    try {
      await api("/api/pesan/", jsonBody(form));
      setForm(KOSONG);
      setPesan({ tipe: "sukses", teks: "Terima kasih, pesan Anda telah terkirim. Pengurus akan menghubungi Anda bila diperlukan." });
    } catch (err) {
      if (err instanceof ApiError) {
        setErrs(err.fieldErrors);
        setPesan({ tipe: "error", teks: err.message });
      } else {
        setPesan({ tipe: "error", teks: "Pesan gagal dikirim." });
      }
    } finally {
      setMengirim(false);
    }
  };

  const p = profil.data;
  return (
    <>
      <PageHeader judul="Kontak" deskripsi="Hubungi pengurus masjid atau kirim pesan melalui formulir." />
      <div className="container section two-col">
        <div>
          {profil.loading && <Loading />}
          {profil.error && <ErrorState pesan={profil.error} onCoba={profil.muat} />}
          {p && (
            <div className="contact-card">
              <h2>Alamat & jam layanan</h2>
              <p>{teksOrBelum(p.alamat)}</p>
              <p><strong>Wilayah:</strong> {teksOrBelum(p.wilayah)}</p>
              <p><strong>Jam layanan:</strong> {teksOrBelum(p.jam_layanan)}</p>
              <p><strong>Telepon:</strong></p>
              <ul className="plain-list">
                {KONTAK_TELEPON.map(({ nama, nomor }) => (
                  <li key={nomor}>{nama}: <a href={`tel:${nomor}`}>{nomor}</a></li>
                ))}
              </ul>
              {p.latitude && p.longitude && (
                <div className="map">
                  <iframe
                    title="Peta lokasi Masjid An-Nur Tanjung Anom"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    src={`https://www.google.com/maps?q=${p.latitude},${p.longitude}&z=17&output=embed`}
                  />
                </div>
              )}
              {p.tautan_peta && <p><a href={p.tautan_peta} target="_blank" rel="noopener noreferrer">Buka di Google Maps</a></p>}
            </div>
          )}
        </div>

        <form className="form card" onSubmit={kirim} noValidate>
          <h2>Kirim pesan</h2>
          {pesan && (
            <div className={pesan.tipe === "sukses" ? "alert alert-success" : "alert alert-error"} role={pesan.tipe === "error" ? "alert" : "status"}>
              {pesan.teks}
            </div>
          )}
          <Field id="nama" label="Nama" value={form.nama} onChange={ubah("nama")} error={errs.nama} />
          <Field id="email" label="Email" type="email" value={form.email} onChange={ubah("email")} error={errs.email} />
          <Field id="subjek" label="Subjek" value={form.subjek} onChange={ubah("subjek")} error={errs.subjek} />
          <div className="field">
            <label htmlFor="isi">Pesan</label>
            <textarea id="isi" rows={5} value={form.isi} onChange={ubah("isi")} aria-invalid={Boolean(errs.isi)} />
            {errs.isi && <span className="field-error">{errs.isi}</span>}
          </div>
          <button className="btn btn-primary" type="submit" disabled={mengirim}>
            {mengirim ? "Mengirim..." : "Kirim pesan"}
          </button>
        </form>
      </div>
    </>
  );
}

function Field(props: {
  id: string; label: string; value: string; error?: string; type?: string;
  onChange: (e: { target: { value: string } }) => void;
}) {
  return (
    <div className="field">
      <label htmlFor={props.id}>{props.label}</label>
      <input id={props.id} type={props.type ?? "text"} value={props.value} onChange={props.onChange}
        aria-invalid={Boolean(props.error)} />
      {props.error && <span className="field-error">{props.error}</span>}
    </div>
  );
}
