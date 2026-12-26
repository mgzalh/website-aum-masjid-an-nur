import { api } from "../lib/api";
import { ambilPengurus } from "../lib/endpoints";
import type { Pengurus, Profil as TipeProfil } from "../lib/types";
import { useData, useMeta } from "../lib/hooks";
import { BELUM, JENIS_LABEL } from "../lib/format";
import { EmptyState, ErrorState, Loading, PageHeader } from "../components/States";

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
  useMeta("Profil | Masjid An-Nur Tanjung Anom", "Tentang, sejarah, visi, misi, dan susunan pengurus Masjid An-Nur Tanjung Anom.");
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
  const rincian = [["Sejarah", p.sejarah], ["Visi", p.visi], ["Misi", p.misi]];
  const kosong = [...identitas, ["Deskripsi masjid", p.tentang], ...rincian]
    .filter(([, isi]) => !tersedia(isi)).map(([label]) => label.toLowerCase());

  return (
    <>
      <PageHeader judul="Profil" deskripsi={p.nama} />
      <section className="container profile-overview" aria-labelledby="tentang-masjid">
        <div className="profile-intro">
          <div>
            <h2 id="tentang-masjid">Tentang masjid</h2>
            {tersedia(p.tentang) && <p className="profile-text">{p.tentang}</p>}
            <dl className="profile-facts">
              {identitas.filter(([, isi]) => tersedia(isi)).map(([label, isi]) => (
                <div key={label}><dt>{label}</dt><dd>{isi}</dd></div>
              ))}
            </dl>
          </div>
          <img className="profile-photo" src="/images/masjid-an-nur-siang.jpeg"
            alt="Halaman depan Masjid An-Nur Tanjung Anom pada siang hari" />
        </div>
        {rincian.filter(([, isi]) => tersedia(isi)).map(([judul, isi]) => (
          <section className="profile-detail" key={judul}>
            <h3>{judul}</h3>
            {judul === "Misi"
              ? <ol>{isi.split("\n").map(m => m.trim()).filter(Boolean).map((m, i) => <li key={i}>{m}</li>)}</ol>
              : <p className="profile-text">{isi}</p>}
          </section>
        ))}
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
