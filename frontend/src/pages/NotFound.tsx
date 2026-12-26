import { Link } from "react-router-dom";
import { useMeta } from "../lib/hooks";

export default function NotFound() {
  useMeta("Halaman tidak ditemukan | Masjid An-Nur Tanjung Anom", "Halaman yang Anda cari tidak tersedia.");
  return (
    <div className="container section center">
      <h1>404</h1>
      <p>Halaman yang Anda cari tidak ditemukan.</p>
      <Link className="btn btn-primary" to="/">Kembali ke beranda</Link>
    </div>
  );
}
