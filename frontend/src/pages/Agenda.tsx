import { ambilAgenda } from "../lib/endpoints";
import { useData, useMeta } from "../lib/hooks";
import { teksOrBelum, waktu } from "../lib/format";
import { EmptyState, ErrorState, Loading, PageHeader } from "../components/States";
import type { Agenda as TipeAgenda } from "../lib/types";
import { JadwalRutin } from "../components/JadwalRutin";

export default function Agenda() {
  useMeta("Agenda | Masjid An-Nur Tanjung Anom", "Jadwal rutin mingguan dan agenda khusus Masjid An-Nur Tanjung Anom.");
  return (
    <>
      <PageHeader judul="Agenda" deskripsi="Jadwal rutin mingguan dan agenda khusus masjid." />
      <div className="container section">
        <h2>Jadwal rutin mingguan</h2>
        <p>Jadwal ini berulang setiap pekan.</p>
        <JadwalRutin />
        <h2>Agenda khusus mendatang</h2>
        <DaftarAgenda waktu="akan-datang" kosong="Belum ada agenda yang akan datang." />
        <h2>Riwayat agenda khusus</h2>
        <DaftarAgenda waktu="selesai" kosong="Belum ada riwayat agenda." />
      </div>
    </>
  );
}

export function DaftarAgenda({ waktu: mode, kosong, batas }: { waktu: "akan-datang" | "selesai"; kosong: string; batas?: number }) {
  const { data, loading, error, muat } = useData<TipeAgenda[]>(() => ambilAgenda(mode), [mode]);
  if (loading) return <Loading />;
  if (error) return <ErrorState pesan={error} onCoba={muat} />;
  if (!data || data.length === 0) return <EmptyState>{kosong}</EmptyState>;
  return (
    <ul className="agenda-list">
      {data.slice(0, batas).map((a) => (
        <li key={a.id} className="agenda-item">
          <time dateTime={a.waktu_mulai}>{waktu(a.waktu_mulai)}</time>
          <div>
            <strong>{a.nama_kegiatan}</strong>
            <span>
              Tempat:{" "}
              {a.tautan_lokasi ? (
                <a href={a.tautan_lokasi} target="_blank" rel="noopener noreferrer">
                  {teksOrBelum(a.tempat)}
                </a>
              ) : (
                teksOrBelum(a.tempat)
              )}
            </span>
            {a.keterangan && <p>{a.keterangan}</p>}
          </div>
        </li>
      ))}
    </ul>
  );
}
