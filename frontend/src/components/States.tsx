import type { ReactNode } from "react";

export function Loading({ teks = "Memuat data..." }: { teks?: string }) {
  return (
    <div className="state state-loading" role="status" aria-live="polite">
      <span className="spinner" aria-hidden="true" />
      <span>{teks}</span>
    </div>
  );
}

export function ErrorState({ pesan, onCoba }: { pesan: string; onCoba?: () => void }) {
  return (
    <div className="state state-error" role="alert">
      <p>{pesan}</p>
      {onCoba && <button className="btn btn-outline" onClick={onCoba}>Coba lagi</button>}
    </div>
  );
}

export function EmptyState({ children }: { children: ReactNode }) {
  return <div className="state state-empty">{children}</div>;
}

export function PageHeader({ judul, deskripsi }: { judul: string; deskripsi?: string }) {
  return (
    <section className="page-header">
      <div className="container">
        <h1>{judul}</h1>
        {deskripsi && <p>{deskripsi}</p>}
      </div>
    </section>
  );
}
