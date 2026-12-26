import { Link } from "react-router-dom";
import type { Layanan } from "../lib/types";

export function KartuProgram({ program }: { program: Layanan }) {
  return (
    <Link className="card program-card" to={`/layanan/${program.slug}`}>
      {program.gambar && <img src={program.gambar} loading="lazy" alt="" />}
      <div className="program-symbols" aria-hidden="true">
        <svg width="30" height="30" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round">
          <path d="M16 8C12 5 7 5 3 6v17c5-1 9 0 13 3 4-3 8-4 13-3V6c-4-1-9-1-13 2Zm0 0v18M7 10c2 0 4 .4 6 1.4M7 14c2 0 4 .4 6 1.4m6-4c2-1 4-1.4 6-1.4m-6 5.4c2-1 4-1.4 6-1.4"/>
        </svg>
        <span>↗</span>
      </div>
      <h3>{program.nama}</h3>
      <p>{program.ringkasan}</p>
    </Link>
  );
}
