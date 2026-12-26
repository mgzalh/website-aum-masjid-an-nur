import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ErrorState, Loading } from "../components/States";
import { useData, useMeta } from "../lib/hooks";
import { ambilJadwal, hitungMundur, SHOLAT, waktuWib, WILAYAH } from "../lib/jadwalSholat";
import "../styles/jadwalSholat.css";

const formatTanggal = new Intl.DateTimeFormat("id-ID", {
  timeZone: "Asia/Jakarta", dateStyle: "full",
});

function useJamWib() {
  const [sekarang, setSekarang] = useState(Date.now);

  useEffect(() => {
    const perbarui = () => setSekarang(Date.now());
    const timer = window.setInterval(perbarui, 1000);
    document.addEventListener("visibilitychange", perbarui);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", perbarui);
    };
  }, []);
  return { sekarang, ...waktuWib(sekarang) };
}

export function PengingatSholat() {
  const { hariIni, besok, sekarang } = useJamWib();
  const wilayah = WILAYAH[0];
  return (
    <section className="container section" aria-labelledby="pengingat-sholat">
      <div className="section-head">
        <h2 id="pengingat-sholat">Jadwal sholat hari ini</h2>
        <Link to="/jadwal-sholat">Jadwal lengkap <span aria-hidden="true">↗</span></Link>
      </div>
      <p>{wilayah.nama} · {formatTanggal.format(sekarang)} · WIB</p>
      <JadwalHarian key={hariIni} id={wilayah.id} hariIni={hariIni} besok={besok} sekarang={sekarang} />
    </section>
  );
}

export default function JadwalSholat() {
  const [wilayah, setWilayah] = useState(WILAYAH[0]);
  const { sekarang, hariIni, jam, besok } = useJamWib();
  useMeta("Jadwal Sholat | Masjid An-Nur Tanjung Anom",
    "Jadwal sholat hari ini untuk Kabupaten Sukoharjo dan Kota Surakarta, Jawa Tengah, dalam WIB.");

  return (
    <>
      <header className="page-header prayer-header">
        <div className="container">
          <div className="prayer-heading">
            <div>
              <h1>Jadwal Sholat</h1>
              <p>{wilayah.nama}, Jawa Tengah</p>
            </div>
            <div className="prayer-clock">
              <time dateTime={jam}>{jam} <small>WIB</small></time>
              <p>{formatTanggal.format(sekarang)}</p>
            </div>
          </div>
        </div>
      </header>
      <section className="container prayer-section" aria-label="Jadwal sholat hari ini">
        <div className="prayer-toolbar">
          <h2>Waktu sholat hari ini</h2>
          <div className="prayer-switch" role="group" aria-label="Pilih wilayah">
            {WILAYAH.map(item => (
              <button key={item.id} type="button" aria-pressed={item.id === wilayah.id}
                onClick={() => setWilayah(item)}>{item.nama}</button>
            ))}
          </div>
        </div>
        <JadwalHarian key={wilayah.id + hariIni} id={wilayah.id} hariIni={hariIni}
          besok={besok} sekarang={sekarang} />
        <p className="prayer-source">
          Jadwal dari Bimas Islam Kemenag RI melalui{" "}
          <a href="https://api.myquran.com/v3/doc" target="_blank" rel="noopener noreferrer">MyQuran</a>
        </p>
      </section>
    </>
  );
}

type HariProps = { id: string; hariIni: string; besok: string; sekarang: number };

function JadwalHarian({ id, hariIni, besok, sekarang }: HariProps) {
  const { data, loading, error, muat } = useData(() => ambilJadwal(id, hariIni), [id, hariIni]);
  if (loading) return <Loading teks="Memuat jadwal sholat…" />;
  if (!data || error) return <ErrorState pesan={error || "Jadwal belum tersedia."} onCoba={muat} />;

  const berikut = SHOLAT.find(s => Date.parse(`${hariIni}T${data[s.kode]}:00+07:00`) > sekarang);
  return (
    <div className="prayer-grid">
      <div className="prayer-next">
        {berikut
          ? <Penghitung nama={berikut.nama} tanggal={hariIni} waktu={data[berikut.kode]} sekarang={sekarang} />
          : <SubuhBesok id={id} besok={besok} sekarang={sekarang} />}
      </div>
      <div className="prayer-times">
        <ul className="plain-list">
          {SHOLAT.map(({ nama, kode }) => (
            <li key={kode} className={berikut?.kode === kode ? "is-next" : ""}>
              <span>{nama}</span>
              {berikut?.kode === kode && <small>Berikutnya</small>}
              <time dateTime={data[kode]}>{data[kode]}</time>
            </li>
          ))}
        </ul>
        <div className="prayer-dawn">
          <span>Imsak <time dateTime={data.imsak}>{data.imsak}</time></span>
          <span>Terbit <time dateTime={data.terbit}>{data.terbit}</time></span>
        </div>
      </div>
    </div>
  );
}

function SubuhBesok({ id, besok, sekarang }: Omit<HariProps, "hariIni">) {
  const { data, loading, error, muat } = useData(() => ambilJadwal(id, besok), [id, besok]);
  if (loading) return <Loading teks="Memuat waktu Subuh besok…" />;
  if (!data || error) return <ErrorState pesan="Jadwal Subuh besok belum tersedia." onCoba={muat} />;
  return <Penghitung nama="Subuh besok" tanggal={besok} waktu={data.subuh} sekarang={sekarang} />;
}

type PenghitungProps = { nama: string; tanggal: string; waktu: string; sekarang: number };

function Penghitung({ nama, tanggal, waktu, sekarang }: PenghitungProps) {
  return (
    <>
      <div className="prayer-target" aria-live="polite">
        <p>Sholat berikutnya</p>
        <h3>{nama}</h3>
        <time dateTime={`${tanggal}T${waktu}:00+07:00`}>{waktu} WIB</time>
      </div>
      <div className="prayer-countdown">
        <span>Waktu tersisa</span>
        <strong role="timer">{hitungMundur(tanggal, waktu, sekarang)}</strong>
      </div>
    </>
  );
}
