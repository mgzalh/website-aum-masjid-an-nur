import { useState } from "react";

export const MAKS_GAMBAR_BYTES = 2 * 1024 * 1024;
const FORMAT = ["image/jpeg", "image/png", "image/webp"];

/** Validasi sisi klien. Validasi utama tetap dilakukan di backend. */
export function validasiGambar(file: File): string | null {
  if (!FORMAT.includes(file.type)) return "Format gambar harus JPG, PNG, atau WEBP.";
  if (file.size > MAKS_GAMBAR_BYTES) return "Ukuran gambar maksimal 2 MB.";
  return null;
}

export function PilihGambar({ onPilih, saat }: { onPilih: (f: File | null) => void; saat?: string | null }) {
  const [pesan, setPesan] = useState<string | null>(null);
  return (
    <div className="field">
      <label>Gambar sampul (opsional, JPG/PNG/WEBP, maks. 2 MB)</label>
      <input
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={(e) => {
          const file = e.target.files?.[0] ?? null;
          if (file) {
            const err = validasiGambar(file);
            if (err) { setPesan(err); onPilih(null); e.target.value = ""; return; }
          }
          setPesan(null);
          onPilih(file);
        }}
      />
      {pesan && <span className="field-error">{pesan}</span>}
      {saat && <img className="preview" src={saat} alt="Gambar saat ini" />}
    </div>
  );
}
