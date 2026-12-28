import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { api } from "../lib/api";
import { useData, useMeta } from "../lib/hooks";
import { ErrorState, Loading } from "../components/States";
import "../styles/donasi.css";

interface Metode {
  id: number; jenis: string; nama: string; atas_nama: string;
  nomor: string; qris: string | null; petunjuk: string;
}
interface ProgramDonasi {
  id: number; judul: string; kategori_label: string; ringkasan: string;
  deskripsi: string; gambar: string | null; nama_kontak: string; whatsapp: string; metode: Metode[];
}

function Pembayaran({ metode }: { metode: Metode }) {
  const [pesan, setPesan] = useState("");
  async function salin() {
    try {
      await navigator.clipboard.writeText(metode.nomor);
      setPesan("Nomor berhasil disalin.");
    } catch {
      setPesan("Belum bisa menyalin otomatis. Pilih dan salin nomor di atas.");
    }
  }
  return (
    <section className="donasi-payment" aria-labelledby={`metode-${metode.id}`}>
      <div className="donasi-method-label">{metode.jenis === "qris" ? "Pindai & berbagi" : metode.jenis === "ewallet" ? "Dompet digital" : metode.jenis === "bank" ? "Transfer bank" : "Pilihan pembayaran"}</div>
      <h4 id={`metode-${metode.id}`}>{metode.nama}</h4>
      <p className="donasi-recipient">Atas nama <strong>{metode.atas_nama}</strong></p>
      {metode.qris && <>
        <a className="donasi-qr" href={metode.qris} target="_blank" rel="noopener noreferrer" aria-label={`Buka gambar QRIS ${metode.nama}`}>
          <img src={metode.qris} alt={`QRIS ${metode.nama}, atas nama ${metode.atas_nama}`} loading="lazy" />
        </a>
        <a className="donasi-qr-link" href={metode.qris} target="_blank" rel="noopener noreferrer">Buka gambar QRIS ↗</a>
      </>}
      {metode.nomor && <div className="donasi-account"><span>{metode.nomor}</span><button type="button" onClick={salin}>Salin nomor</button></div>}
      {pesan && <p className="donasi-copy-status" role="status">{pesan}</p>}
      {metode.petunjuk && <p className="donasi-instructions">{metode.petunjuk}</p>}
    </section>
  );
}

export default function Donasi() {
  useMeta("Donasi & infak | Masjid An-Nur Tanjung Anom", "Informasi program donasi, infak, dan pilihan pembayaran Masjid An-Nur Tanjung Anom.");
  const { data, loading, error, muat } = useData(() => api<ProgramDonasi[]>("/api/donasi/"), []);
  const [params, setParams] = useSearchParams();
  const pilihan = data?.find(p => String(p.id) === params.get("program")) ?? data?.[0];
  const wa = pilihan?.whatsapp.replace(/\D/g, "").replace(/^0/, "62");

  return <>
    <section className="donasi-hero">
      <div className="container donasi-hero-grid">
        <div><span className="donasi-eyebrow">Donasi & infak</span><h1>Satu niat baik.<br /><em>Banyak manfaat.</em></h1>
          <p>Salurkan dukungan melalui QRIS atau rekening BSI. Rincian program dan pilihan pembayaran lainnya tersedia di bawah.</p>
          <a className="btn donasi-cta" href="#program-donasi">Lihat program donasi <span aria-hidden="true">↗</span></a>
        </div>
        <div className="donasi-hero-payments" aria-label="Pilihan pembayaran donasi">
          <figure className="donasi-payment-poster donasi-payment-poster-qris">
            <figcaption><span>PINDAI & BERBAGI</span><strong>Donasi melalui QRIS</strong></figcaption>
            <img src="/images/qris-annur.png" alt="Kode QRIS Masjid An-Nur Tanjung Anom" />
          </figure>
          <figure className="donasi-payment-poster donasi-payment-poster-bank">
            <figcaption><span>TRANSFER BANK</span><strong>Rekening BSI Masjid An-Nur</strong></figcaption>
            <img src="/images/rekening-bsi-annur.png" alt="Informasi kontak pengurus dan rekening BSI Masjid An-Nur Tanjung Anom" />
            <p className="donasi-bank-account"><strong>No. Rekening BSI: 6465656555</strong><span>Atas nama Masjid An-Nur Tanjung Anom</span></p>
          </figure>
        </div>
      </div>
    </section>
    <div className="container section" id="program-donasi">
      <div className="donasi-section-heading"><span className="donasi-eyebrow">Ruang berbagi</span><h2>Pilih tujuan kebaikan Anda</h2><p>Informasi program dan rekening dikelola oleh pengurus masjid.</p></div>
      {loading && <Loading teks="Memuat program donasi…" />}
      {error && <ErrorState pesan={error} onCoba={muat} />}
      {!loading && !error && data?.length === 0 && <div className="donasi-empty"><span aria-hidden="true">✦</span><h3>Program donasi khusus belum tersedia</h3><p>Anda tetap dapat menyalurkan infak melalui QRIS atau rekening BSI yang tertera di atas. Untuk informasi lebih lanjut, silakan hubungi pengurus.</p><Link className="btn btn-outline" to="/kontak">Hubungi pengurus ↗</Link></div>}
      {!loading && !error && pilihan && <div className="donasi-layout">
        <aside className="donasi-programs" aria-label="Pilih program donasi">
          {data?.map((program, index) => <button type="button" key={program.id} className={`donasi-program ${pilihan.id === program.id ? "selected" : ""}`} aria-pressed={pilihan.id === program.id} onClick={() => setParams({ program: String(program.id) }, { preventScrollReset: true })}>
            <span className="donasi-program-number">{String(index + 1).padStart(2, "0")} <span>{program.kategori_label}</span></span>
            <strong>{program.judul}</strong><span className="donasi-program-summary">{program.ringkasan}</span><span className="donasi-program-action">{pilihan.id === program.id ? "Sedang dipilih" : "Lihat pilihan pembayaran"} <span aria-hidden="true">↗</span></span>
          </button>)}
        </aside>
        <article className="donasi-detail" key={pilihan.id} aria-label={`Detail ${pilihan.judul}`}>
          {pilihan.gambar && <img className="donasi-cover" src={pilihan.gambar} alt={pilihan.judul} />}
          <span className="donasi-eyebrow">{pilihan.kategori_label}</span><h2>{pilihan.judul}</h2>
          <p className="donasi-summary">{pilihan.ringkasan}</p>
          {pilihan.deskripsi && <div className="donasi-description">{pilihan.deskripsi.split("\n").filter(Boolean).map((paragraf, i) => <p key={i}>{paragraf}</p>)}</div>}
          <div className="donasi-payment-heading"><h3>Pilihan pembayaran</h3><p>Pastikan nama penerima sesuai sebelum menyelesaikan pembayaran.</p></div>
          {pilihan.metode.length ? <div className="donasi-methods">{pilihan.metode.map(metode => <Pembayaran key={metode.id} metode={metode} />)}</div> : <p className="donasi-pending">Pilihan pembayaran untuk program ini belum tersedia. Silakan hubungi pengurus.</p>}
          {wa && <div className="donasi-contact"><div><strong>Ingin bertanya atau konfirmasi?</strong><p>{pilihan.nama_kontak || "Pengurus masjid"}</p></div><a className="btn btn-outline" href={`https://wa.me/${wa}?text=${encodeURIComponent(`Assalamu'alaikum, saya ingin bertanya / konfirmasi donasi untuk ${pilihan.judul}.`)}`} target="_blank" rel="noopener noreferrer">Hubungi via WhatsApp ↗</a></div>}
          <p className="donasi-footnote">Pembayaran dilakukan melalui aplikasi bank atau dompet digital Anda. Website ini tidak mencatat atau mengonfirmasi transaksi secara otomatis.</p>
        </article>
      </div>}
      <ol className="donasi-steps"><li><span>01</span><div><h3>Pilih program</h3><p>Temukan tujuan donasi yang ingin Anda dukung.</p></div></li><li><span>02</span><div><h3>Salurkan kebaikan</h3><p>Gunakan QRIS, rekening, atau metode yang tersedia.</p></div></li><li><span>03</span><div><h3>Simpan bukti</h3><p>Simpan bukti pembayaran untuk konfirmasi kepada pengurus.</p></div></li></ol>
    </div>
  </>;
}
