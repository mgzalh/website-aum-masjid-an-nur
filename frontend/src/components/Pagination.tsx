interface Props {
  halaman: number;
  total: number;
  perHalaman: number;
  onChange: (halaman: number) => void;
}

export function Pagination({ halaman, total, perHalaman, onChange }: Props) {
  const jumlah = Math.max(1, Math.ceil(total / perHalaman));
  if (jumlah <= 1) return null;
  return (
    <nav className="pagination" aria-label="Navigasi halaman">
      <button className="btn btn-outline" disabled={halaman <= 1} onClick={() => onChange(halaman - 1)}>
        ← Sebelumnya
      </button>
      <span>Halaman {halaman} dari {jumlah}</span>
      <button className="btn btn-outline" disabled={halaman >= jumlah} onClick={() => onChange(halaman + 1)}>
        Berikutnya →
      </button>
    </nav>
  );
}
