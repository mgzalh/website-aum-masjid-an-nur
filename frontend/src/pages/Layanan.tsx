import { KartuProgram } from "../components/KartuProgram";
import { Link, useParams } from "react-router-dom";
import { ambilLayanan, ambilLayananDetail } from "../lib/endpoints";
import { useData, useMeta } from "../lib/hooks";
import { EmptyState, ErrorState, Loading, PageHeader } from "../components/States";

export function DaftarLayanan() {
  useMeta("Program masjid | Masjid An-Nur Tanjung Anom", "Daftar program Masjid An-Nur Tanjung Anom.");
  const { data, loading, error, muat } = useData(() => ambilLayanan(), []);
  return (
    <>
      <PageHeader judul="Program masjid" deskripsi="Kajian, pendidikan Al-Qur’an, dan kegiatan jamaah Masjid An-Nur Tanjung Anom." />
      <div className="container section">
        {loading && <Loading />}
        {error && <ErrorState pesan={error} onCoba={muat} />}
        {data && data.length === 0 && <EmptyState>Program masjid belum tersedia.</EmptyState>}
        {data && data.length > 0 && (
          <div className="program-grid">
            {data.map(program => <KartuProgram key={program.id} program={program} />)}
          </div>
        )}
      </div>
    </>
  );
}

export function DetailLayanan() {
  const { slug = "" } = useParams();
  const { data, loading, error, muat } = useData(() => ambilLayananDetail(slug), [slug]);
  useMeta(
    data ? `${data.nama} | Masjid An-Nur Tanjung Anom` : "Program | Masjid An-Nur Tanjung Anom",
    data?.ringkasan ?? "Detail program Masjid An-Nur Tanjung Anom.",
  );

  if (loading) return <Loading />;
  if (error) {
    return error.includes("Tidak dapat") || error.includes("Server")
      ? <ErrorState pesan={error} onCoba={muat} />
      : <EmptyState>Program tidak ditemukan. <Link to="/layanan">Kembali ke daftar program</Link>.</EmptyState>;
  }
  if (!data) return null;
  return (
    <>
      <PageHeader judul={data.nama} deskripsi={data.ringkasan} />
      <article className="container section prose">
        {data.gambar && <img className="cover" src={data.gambar} alt={data.nama} />}
        {data.deskripsi.split("\n").filter(Boolean).map((p, i) => <p key={i}>{p}</p>)}
        <p><Link to="/layanan">← Semua program</Link></p>
      </article>
    </>
  );
}
