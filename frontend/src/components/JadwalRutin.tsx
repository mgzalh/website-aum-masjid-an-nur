const JADWAL_RUTIN = [
  {
    nama: "TPA",
    hari: "Setiap Selasa, Kamis, dan Sabtu",
    waktu: "Dimulai selepas salat Asar dan berakhir pukul 17.00 WIB",
  },
  {
    nama: "Kajian Umum",
    hari: "Setiap Rabu malam",
    waktu: "Selepas salat Isya",
  },
  {
    nama: "Kajian Ibu-Ibu",
    hari: "Setiap Kamis",
    waktu: "Dimulai selepas salat Magrib dan berakhir setelah materi kajian selesai",
  },
  {
    nama: "Kajian Bapak-Bapak",
    hari: "Setiap Jumat",
    waktu: "Dimulai selepas salat Magrib dan berakhir setelah materi kajian selesai",
  },
];

export function JadwalRutin() {
  return (
    <ul className="agenda-list">
      {JADWAL_RUTIN.map((jadwal) => (
        <li className="agenda-item" key={jadwal.nama}>
          <div className="agenda-rutin-hari"><strong>{jadwal.hari}</strong></div>
          <div>
            <strong>{jadwal.nama}</strong>
            <span>{jadwal.waktu}</span>
            <span>Masjid An-Nur Tanjung Anom</span>
          </div>
        </li>
      ))}
    </ul>
  );
}
