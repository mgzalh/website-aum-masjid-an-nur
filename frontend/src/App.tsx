import { useEffect } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { Layout } from "./components/Layout";
import { ADMIN_URL } from "./lib/api";
import Beranda from "./pages/Beranda";
import Profil from "./pages/Profil";
import { DaftarLayanan, DetailLayanan } from "./pages/Layanan";
import { DaftarBerita, DetailBerita } from "./pages/Berita";
import Agenda from "./pages/Agenda";
import Kontak from "./pages/Kontak";
import NotFound from "./pages/NotFound";
import JadwalSholat from "./pages/JadwalSholat";
import Donasi from "./pages/Donasi";

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Beranda />} />
        <Route path="/profil" element={<Profil />} />
        <Route path="/layanan" element={<DaftarLayanan />} />
        <Route path="/layanan/:slug" element={<DetailLayanan />} />
        <Route path="/berita" element={<DaftarBerita />} />
        <Route path="/berita/:slug" element={<DetailBerita />} />
        <Route path="/agenda" element={<Agenda />} />
        <Route path="/jadwal-sholat" element={<JadwalSholat />} />
        <Route path="/unduhan" element={<Navigate replace to="/jadwal-sholat" />} />
        <Route path="/kontak" element={<Kontak />} />
        <Route path="/donasi" element={<Donasi />} />
        <Route path="/masuk" element={<AdminRedirect />} />
        <Route path="/kelola" element={<AdminRedirect />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}

function AdminRedirect() {
  useEffect(() => { window.location.replace(ADMIN_URL); }, []);
  return <div className="container section"><p>Mengalihkan ke <a href={ADMIN_URL}>halaman admin</a>…</p></div>;
}
