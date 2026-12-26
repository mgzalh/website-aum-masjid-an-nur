import { Link } from "react-router-dom";
import { api } from "../lib/api";
import { ambilLayanan, ambilBerita } from "../lib/endpoints";
import type { Profil } from "../lib/types";
import { useData, useMeta } from "../lib/hooks";
import { tanggal, BELUM } from "../lib/format";
import { ErrorState, EmptyState, Loading } from "../components/States";
import { JadwalRutin } from "../components/JadwalRutin";
import { GaleriMasjid } from "../components/GaleriMasjid";
import { KartuProgram } from "../components/KartuProgram";
import { DaftarAgenda } from "./Agenda";
import { PengingatSholat } from "./JadwalSholat";

export default function Beranda() {
  useMeta("Masjid An-Nur Tanjung Anom", "Program, berita, dan agenda Masjid An-Nur Tanjung Anom di Sukoharjo.");
  const profil = useData<Profil>(() => api<Profil>("/api/profil/"), []);
  const p = profil.data;
  const nama = p?.nama_singkat || "Masjid An-Nur";
  const statistik = p ? ([1, 2, 3] as const).map(n => ({
    label: p[`statistik_${n}_label`],
    nilai: p[`statistik_${n}_nilai`],
  })) : [];

  return (
    <>
      <section className="home-hero" aria-label="Beranda Masjid An-Nur">
        <div className="container hero-layout">
          <div className="hero-copy">
            <p className="place"><span aria-hidden="true">✦</span> Tanjung Anom · Sukoharjo</p>
            <h1 aria-label={p?.nama || "Masjid An-Nur Tanjung Anom"}>{nama.startsWith("Masjid ") ?
              <>Masjid <em>{nama.slice(7)}</em></> : nama}</h1>
            <p className="hero-description">{p?.tagline && p.tagline !== BELUM ? p.tagline :
              "Temukan jadwal kajian, kegiatan jamaah, dan kabar terbaru dari Masjid An-Nur Tanjung Anom."}</p>
            <div className="hero-links">
              <Link className="btn btn-gold" to="/layanan">Jelajahi program <span aria-hidden="true">↗</span></Link>
              <Link className="hero-profile" to="/profil">Kenali masjid <span aria-hidden="true">→</span></Link>
            </div>
          </div>
          <GaleriMasjid utama={p?.gambar_utama} />
        </div>
      </section>

      <section className="container section home-programs">
        <div className="section-head"><h2>Program masjid</h2><Link to="/layanan">Semua program <span aria-hidden="true">↗</span></Link></div>
        <BlokProgram />
      </section>
      <PengingatSholat />
      <section className="news-band">
        <div className="container section">
          <div className="section-head"><h2>Berita terbaru</h2><Link to="/berita">Semua berita <span aria-hidden="true">↗</span></Link></div>
          <BlokBerita />
        </div>
      </section>
      <section className="container section">
        <div className="section-head"><h2>Agenda mendatang</h2><Link to="/agenda">Semua agenda <span aria-hidden="true">↗</span></Link></div>
        <DaftarAgenda waktu="akan-datang" batas={3} kosong="Belum ada agenda khusus mendatang." />
        <details className="weekly-schedule">
          <summary>Jadwal rutin mingguan</summary>
          <JadwalRutin />
        </details>
      </section>
      <section className="container section mosque-summary">
        <div className="section-head"><h2>Tentang masjid</h2><Link to="/profil">Profil masjid <span aria-hidden="true">↗</span></Link></div>
        {profil.loading && <Loading />}
        {profil.error && <ErrorState pesan={profil.error} onCoba={profil.muat} />}
        {p && <><p>{p.tentang && p.tentang !== BELUM ? p.tentang : p.wilayah}</p>
          {statistik.some(s => s.label && s.label !== BELUM || s.nilai && s.nilai !== BELUM)
            ? <dl className="stats">{statistik.map((s, i) =>
              <div className="stat" key={i}><dt>{s.label || BELUM}</dt><dd>{s.nilai || BELUM}</dd></div>)}</dl>
            : <p className="small">Statistik masjid belum tersedia.</p>}</>}
      </section>
    </>
  );
}

function BlokProgram() {
  const { data, loading, error, muat } = useData(async () => (await ambilLayanan()).slice(0, 3), []);
  if (loading) return <Loading />;
  if (error) return <ErrorState pesan={error} onCoba={muat} />;
  if (!data?.length) return <EmptyState>Program masjid belum tersedia.</EmptyState>;
  return <div className="program-grid">{data.map(program => <KartuProgram key={program.id} program={program} />)}</div>;
}

function BlokBerita() {
  const { data, loading, error, muat } = useData(async () => (await ambilBerita(1, "")).results.slice(0, 3), []);
  if (loading) return <Loading />;
  if (error) return <ErrorState pesan={error} onCoba={muat} />;
  if (!data?.length) return <EmptyState>Belum ada berita yang diterbitkan.</EmptyState>;
  return <div className="program-grid">{data.map(b => (
    <Link to={`/berita/${b.slug}`} className="card news-card" key={b.id}>
      {b.gambar && <img src={b.gambar} alt="" loading="lazy" />}
      <time dateTime={b.tanggal}>{tanggal(b.tanggal)}</time>
      <h3>{b.judul}</h3><p>{b.ringkasan}</p>
    </Link>
  ))}</div>;
}
