import { Link } from "react-router-dom";
import { api } from "../lib/api";
import { ambilPengurus } from "../lib/endpoints";
import type { Pengurus, Profil as TipeProfil } from "../lib/types";
import { useData, useMeta } from "../lib/hooks";
import { BELUM, JENIS_LABEL } from "../lib/format";
import { EmptyState, ErrorState, Loading, PageHeader } from "../components/States";

const SEJARAH_MASJID = `Masjid An-Nur Tanjung Anom didirikan pada 27 Desember 1977 sebagai pusat ibadah dan kegiatan keagamaan masyarakat. Seiring perkembangan waktu, perencanaan renovasi besar-besaran mulai dilakukan pada tahun 2018.

Sebagai langkah mewujudkan pembangunan tersebut, pada 5 Desember 2024 dibentuk Panitia Pembangunan Masjid An-Nur. Renovasi besar-besaran mulai dilaksanakan pada akhir tahun 2025 hingga awal tahun 2026 dan masih berlangsung hingga saat ini.

Selama proses renovasi, kegiatan salat lima waktu dan salat Jumat tetap dilaksanakan dengan memanfaatkan area parkir di sebelah masjid sebagai tempat ibadah sementara. Pelaksanaan pembangunan juga menyesuaikan dengan agenda kegiatan keagamaan, dengan memberikan jeda pekerjaan saat perayaan besar seperti Idulfitri dan Iduladha agar jamaah tetap dapat melaksanakan ibadah dengan nyaman.`;

function kelompokJabatan(daftar: Pengurus[]) {
  const kelompok = new Map<string, Pengurus[]>();
  for (const orang of daftar) {
    const kunci = orang.jabatan.trim().toLowerCase();
    const anggota = kelompok.get(kunci);
    if (anggota) anggota.push(orang);
    else kelompok.set(kunci, [orang]);
  }
  return Array.from(kelompok.values());
}

function KartuJabatan({ anggota, periode }: { anggota: Pengurus[]; periode?: string }) {
  return (
    <article className="org-card">
      <h3>{anggota[0].jabatan}</h3>
      <ul>{anggota.map(o => (
        <li key={o.id}>
          {o.foto ? <img src={o.foto} alt="" loading="lazy" /> :
            <span className="org-initial" aria-hidden="true">{o.nama.replace(/^(Bp|Ust|Sdr|Ibu)\.?\s+/i, "").charAt(0)}</span>}
          <span>{o.nama}{!periode && o.periode && <small>{o.periode}</small>}</span>
        </li>
      ))}</ul>
    </article>
  );
}

function BaganPengurus({ daftar }: { daftar: Pengurus[] }) {
  const periode = daftar.every(o => o.periode === daftar[0].periode) ? daftar[0].periode : undefined;
  const kelompok = kelompokJabatan(daftar);
  const jabatan = (g: Pengurus[]) => g[0].jabatan.trim();
  const pimpinan = kelompok.filter(g => /^(wakil\s+)?ketua\b/i.test(jabatan(g)))
    .sort((a, b) => Number(/^wakil/i.test(jabatan(a))) - Number(/^wakil/i.test(jabatan(b))));
  const penasihat = kelompok.filter(g => /penas[ie]hat|pembina/i.test(jabatan(g)));
  const pelaksana = kelompok.filter(g => !pimpinan.includes(g) && !penasihat.includes(g));
  const bidang = pelaksana.filter(g => /^(bidang|seksi)\b/i.test(jabatan(g)));
  const harian = pelaksana.filter(g => !bidang.includes(g));
  const kartu = (g: Pengurus[]) => <KartuJabatan key={g[0].id} anggota={g} periode={periode} />;
  return (
    <div className="org-chart">
      {periode && <p className="org-period">Masa bakti {periode.replace("-", "–")}</p>}
      {pimpinan.map(g => <div className="org-leader" key={g[0].id}>{kartu(g)}</div>)}
      {pelaksana.length > 0 && <div className="org-branches">
        {harian.map(g => <div className="org-branch" key={g[0].id}>{kartu(g)}</div>)}
        {bidang.length > 0 && <div className="org-branch">
          <div className="org-branch-title">Bidang dan Seksi</div>
          <div className="org-units">{bidang.map(kartu)}</div>
        </div>}
      </div>}
      {penasihat.length > 0 && <aside className="org-advisers" aria-label="Penasihat dan pembina">{penasihat.map(kartu)}</aside>}
    </div>
  );
}

function tersedia(teks: string) {
  return Boolean(teks?.trim()) && teks.trim().toLowerCase() !== BELUM.toLowerCase();
}

export default function Profil() {
  useMeta("Profil | Masjid An-Nur Tanjung Anom", "Deskripsi, sejarah, dan susunan pengurus Masjid An-Nur Tanjung Anom.");
  const profil = useData<TipeProfil>(() => api<TipeProfil>("/api/profil/"), []);
  const pengurus = useData(() => ambilPengurus(), []);

  if (profil.loading) return <Loading />;
  if (profil.error) return <ErrorState pesan={profil.error} onCoba={profil.muat} />;
  const p = profil.data!;
  const identitas = [
    ["Jenis organisasi", JENIS_LABEL[p.jenis] ?? p.jenis],
    ["Organisasi induk", p.organisasi_induk],
    ["Wilayah", p.wilayah],
  ];
  const kosong = identitas
    .filter(([, isi]) => !tersedia(isi)).map(([label]) => label.toLowerCase());
  const sejarah = tersedia(p.sejarah) ? p.sejarah : SEJARAH_MASJID;

  return (
    <>
      <PageHeader judul="Profil" deskripsi={p.nama} />
      <section className="container profile-overview" aria-labelledby="tentang-masjid">
        <div className="profile-intro">
          <div>
            <h2 id="tentang-masjid">Deskripsi masjid</h2>
            <p className="profile-text">{tersedia(p.tentang) ? p.tentang : "Deskripsi masjid belum tersedia."}</p>
            <dl className="profile-facts">
              {identitas.filter(([, isi]) => tersedia(isi)).map(([label, isi]) => (
                <div key={label}><dt>{label}</dt><dd>{isi}</dd></div>
              ))}
            </dl>
          </div>
          <img className="profile-photo" src="/images/masjid-an-nur-siang.jpeg"
            alt="Halaman depan Masjid An-Nur Tanjung Anom pada siang hari" />
        </div>
        <section className="profile-detail">
          <h3>Sejarah masjid</h3>
          {sejarah.split(/\n\s*\n/).filter(Boolean).map((paragraf, index) => (
            <p className="profile-text" key={index}>{paragraf}</p>
          ))}
        </section>
        <aside className="profile-donation" aria-labelledby="dukungan-renovasi">
          <div>
            <span className="profile-donation-eyebrow">Dukung pembangunan</span>
            <h3 id="dukungan-renovasi">Mari lanjutkan renovasi Masjid An-Nur</h3>
            <p>Salurkan dukungan melalui halaman donasi. QRIS dan pilihan pembayaran tersedia di sana.</p>
          </div>
          <Link className="btn btn-primary profile-donation-link" to="/donasi">
            Donasi via QRIS <span aria-hidden="true">↗</span>
          </Link>
        </aside>
        {kosong.length > 0 && <p className="profile-note">Belum tersedia: {kosong.join(", ")}.</p>}
      </section>
      <section className="container org-section" aria-labelledby="susunan-pengurus">
        <h2 id="susunan-pengurus">Susunan pengurus</h2>
        {pengurus.loading && <Loading />}
        {pengurus.error && <ErrorState pesan={pengurus.error} onCoba={pengurus.muat} />}
        {pengurus.data && pengurus.data.length === 0 && (
          <EmptyState>Susunan pengurus belum tersedia.</EmptyState>
        )}
        {pengurus.data && pengurus.data.length > 0 && (
          <BaganPengurus daftar={pengurus.data} />
        )}
      </section>
    </>
  );
}
