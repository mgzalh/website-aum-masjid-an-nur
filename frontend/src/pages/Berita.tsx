import { useEffect, useState, type FormEvent } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { ambilBerita, ambilBeritaDetail } from "../lib/endpoints";
import { useData, useMeta } from "../lib/hooks";
import { tanggal } from "../lib/format";
import { EmptyState, ErrorState, Loading, PageHeader } from "../components/States";
import { Pagination } from "../components/Pagination";

const PER_HALAMAN = 6;

export function DaftarBerita() {
  useMeta("Berita | Masjid An-Nur Tanjung Anom", "Berita dan kegiatan terbaru Masjid An-Nur Tanjung Anom.");
  const [params, setParams] = useSearchParams();
  const halaman = Math.max(1, Number(params.get("page") ?? "1") || 1);
  const q = params.get("q") ?? "";
  const [cari, setCari] = useState(q);

  useEffect(() => setCari(q), [q]);

  const { data, loading, error, muat } = useData(() => ambilBerita(halaman, q), [halaman, q]);

  const kirim = (e: FormEvent) => {
    e.preventDefault();
    const next = new URLSearchParams();
    if (cari.trim()) next.set("q", cari.trim());
    setParams(next);
  };

  const pindah = (p: number) => {
    const next = new URLSearchParams(params);
    next.set("page", String(p));
    setParams(next);
  };

  return (
    <>
      <PageHeader judul="Berita" deskripsi="Kabar dan kegiatan terbaru dari masjid." />
      <div className="container section">
        <form className="search" role="search" onSubmit={kirim}>
          <label htmlFor="cari-berita" className="sr-only">Cari berita</label>
          <input id="cari-berita" type="search" placeholder="Cari judul atau isi berita..." value={cari}
            onChange={(e) => setCari(e.target.value)} />
          <button className="btn btn-primary" type="submit">Cari</button>
        </form>

        {loading && <Loading />}
        {error && <ErrorState pesan={error} onCoba={muat} />}
        {data && data.results.length === 0 && (
          <EmptyState>{q ? `Tidak ada berita dengan kata kunci "${q}".` : "Belum ada berita yang diterbitkan."}</EmptyState>
        )}
        {data && data.results.length > 0 && (
          <>
            <div className="grid-3">
              {data.results.map((b) => (
                <Link to={`/berita/${b.slug}`} className="card" key={b.id}>
                  {b.gambar && <img src={b.gambar} alt="" loading="lazy" />}
                  <time dateTime={b.tanggal}>{tanggal(b.tanggal)}</time>
                  <h3>{b.judul}</h3>
                  <p>{b.ringkasan}</p>
                </Link>
              ))}
            </div>
            <Pagination halaman={halaman} total={data.count} perHalaman={PER_HALAMAN} onChange={pindah} />
          </>
        )}
      </div>
    </>
  );
}

export function DetailBerita() {
  const { slug = "" } = useParams();
  const { data, loading, error, muat } = useData(() => ambilBeritaDetail(slug), [slug]);
  useMeta(
    data ? `${data.judul} | Masjid An-Nur Tanjung Anom` : "Berita | Masjid An-Nur Tanjung Anom",
    data?.ringkasan ?? "Berita Masjid An-Nur Tanjung Anom.",
  );

  if (loading) return <Loading />;
  if (error) {
    return error.includes("Tidak dapat") || error.includes("Server")
      ? <ErrorState pesan={error} onCoba={muat} />
      : <EmptyState>Berita tidak ditemukan. <Link to="/berita">Kembali ke daftar berita</Link>.</EmptyState>;
  }
  if (!data) return null;
  return (
    <>
      <article className="container section prose">
        <p className="eyebrow"><time dateTime={data.tanggal}>{tanggal(data.tanggal)}</time></p>
        <h1>{data.judul}</h1>
        {data.gambar && <img className="cover" src={data.gambar} alt={data.judul} />}
        {data.isi.split("\n").filter(Boolean).map((p, i) => <p key={i}>{p}</p>)}
        {data.foto_tambahan.length > 0 && (
          <section className="news-gallery" aria-labelledby="galeri-berita">
            <h2 id="galeri-berita">Dokumentasi kegiatan di Masjid An-Nur</h2>
            <div className="news-gallery-grid">
              {data.foto_tambahan.map((foto) => (
                <figure key={foto.id}>
                  <img src={foto.gambar} alt={foto.keterangan} loading="lazy" />
                  {foto.keterangan && <figcaption>{foto.keterangan}</figcaption>}
                </figure>
              ))}
            </div>
          </section>
        )}
        <p><Link to="/berita">← Semua berita</Link></p>
      </article>
      <BeritaLainnya sekarang={data.slug} />
    </>
  );
}

function BeritaLainnya({ sekarang }: { sekarang: string }) {
  const { data, loading, error } = useData(
    async () => (await ambilBerita(1, "")).results.filter((b) => b.slug !== sekarang).slice(0, 3),
    [sekarang],
  );
  if (loading) return null;
  if (error || !data || data.length === 0) return null;
  return (
    <section className="container section">
      <h2>Berita lainnya</h2>
      <div className="grid-3">
        {data.map((b) => (
          <Link to={`/berita/${b.slug}`} className="card" key={b.id}>
            <time dateTime={b.tanggal}>{tanggal(b.tanggal)}</time>
            <h3>{b.judul}</h3>
            <p>{b.ringkasan}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}
