import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { api } from "../lib/api";
import type { Profil, Tautan } from "../lib/types";
import { useData } from "../lib/hooks";
import { BELUM } from "../lib/format";

const MENU = [
  { to: "/", label: "Beranda" },
  { to: "/profil", label: "Profil" },
  { to: "/layanan", label: "Program" },
  { to: "/berita", label: "Berita" },
  { to: "/agenda", label: "Agenda" },
  { to: "/jadwal-sholat", label: "Jadwal Sholat" },
  { to: "/kontak", label: "Kontak" },
];

export function Layout() {
  const [menuBuka, setMenuBuka] = useState(false);
  const menuRef = useRef<HTMLElement>(null);
  const [penanda, setPenanda] = useState({ left: 0, width: 0, top: 0, height: 0 });
  const location = useLocation();

  function tandaiMenu(link: HTMLElement | null) {
    if (!link) return;
    setPenanda({ left: link.offsetLeft, top: link.offsetTop, width: link.offsetWidth, height: link.offsetHeight });
  }
  function tandaiAktif() {
    tandaiMenu(menuRef.current?.querySelector<HTMLElement>('a[aria-current="page"]') ?? null);
  }
  useLayoutEffect(() => {
    const menu = menuRef.current;
    if (!menu) return;
    const perbarui = () => {
      const aktif = menu.querySelector<HTMLElement>('a[aria-current="page"]');
      if (aktif) tandaiMenu(aktif);
      else setPenanda({ left: 0, top: 0, width: 0, height: 0 });
    };
    perbarui();
    const observer = new ResizeObserver(perbarui);
    observer.observe(menu);
    menu.querySelectorAll("a").forEach(link => observer.observe(link));
    return () => observer.disconnect();
  }, [location.pathname, menuBuka]);

  useEffect(() => {
    setMenuBuka(false);
    window.scrollTo(0, 0);
  }, [location.pathname]);

  return (
    <div className="app">
      <header className="navbar floating-navbar" onKeyDown={event => {
        if (event.key === "Escape") {
          setMenuBuka(false);
          menuRef.current?.parentElement?.querySelector<HTMLButtonElement>(".menu-toggle")?.focus();
        }
      }}>
        <div className="container navbar-inner">
          <Link to="/" className="brand" aria-label="Beranda Masjid An-Nur">
            <span className="brand-mark" aria-hidden="true">☪</span>
            <span className="brand-text">
              <strong>Masjid An-Nur</strong>
              <small>Tanjung Anom</small>
            </span>
          </Link>
          <button
            className="menu-toggle"
            aria-expanded={menuBuka}
            aria-controls="menu-utama"
            onClick={() => setMenuBuka((v) => !v)}
          >
            {menuBuka ? "Tutup" : "Menu"}
          </button>
          <nav ref={menuRef} id="menu-utama" className={`nav-links ${menuBuka ? "open" : ""}`} aria-label="Menu utama"
            onMouseLeave={tandaiAktif} onBlur={event => {
              if (!event.currentTarget.contains(event.relatedTarget)) tandaiAktif();
            }}>
            <span className="nav-indicator" aria-hidden="true" style={{
              transform: `translate(${penanda.left}px, ${penanda.top}px)`,
              width: penanda.width, height: penanda.height,
            }} />
            {MENU.map((m) => (
              <NavLink onMouseEnter={event => tandaiMenu(event.currentTarget)}
                onFocus={event => tandaiMenu(event.currentTarget)}
                onClick={() => setMenuBuka(false)} key={m.to} to={m.to} end={m.to === "/"}>{m.label}</NavLink>
            ))}
          </nav>
        </div>
      </header>

      <main className="main">
        <Outlet />
      </main>

      <Footer />
    </div>
  );
}

function Footer() {
  const { data: profil } = useData<Profil>(() => api<Profil>("/api/profil/"), []);
  const { data: tautan } = useData<Tautan[]>(
    async () => {
      const hasil = await api<Tautan[] | { results: Tautan[] }>("/api/tautan/");
      return Array.isArray(hasil) ? hasil : hasil.results;
    },
    [],
  );

  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <h3>Masjid An-Nur Tanjung Anom</h3>
          <p>{profil?.alamat && profil.alamat !== BELUM ? profil.alamat : "Alamat: " + BELUM}</p>
          <p>Telepon: {profil?.telepon ?? BELUM}</p>
        </div>
        <div>
          <h3>Tautan terkait</h3>
          <ul className="plain-list">
            {(tautan ?? []).map((t) => (
              <li key={t.id}><a href={t.url} target="_blank" rel="noopener noreferrer">{t.nama}</a></li>
            ))}
            {tautan && tautan.length === 0 && <li>{BELUM}</li>}
          </ul>
        </div>
        <div>
          <h3>Logo & atribusi</h3>
          <div className="logo-muhammadiyah">
            <img
              src="https://commons.wikimedia.org/wiki/Special:FilePath/Muhammadiyah.svg"
              alt="Logo Muhammadiyah"
              width="56"
              height="56"
              loading="lazy"
            />
          </div>
          <p className="small">
            Logo Muhammadiyah: K. H. Siradj Dahlan, vektor oleh Hibensis, via Wikimedia Commons,
            lisensi CC BY-SA 4.0
          </p>
        </div>
      </div>
      <div className="container footer-note">
        <p>
          Website ini dibuat untuk tugas kuliah Pemrograman Web berbasis Framework, bukan website resmi
          Masjid An-Nur Tanjung Anom.
        </p>
        <div className="footer-copyright-row">
          <p className="small">© {new Date().getFullYear()} · Dibuat dengan Django REST Framework dan React.</p>
          <Link to="/masuk" className="admin-lock-btn" title="Masuk ke dashboard pengurus" aria-label="Masuk ke dashboard pengurus">
            <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
          </Link>
        </div>
      </div>
    </footer>
  );
}
