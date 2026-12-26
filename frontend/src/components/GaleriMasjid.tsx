import { useEffect, useRef, useState } from "react";
import { drawTile, flipAngle } from "./ubin";

const FOTO = [
  { src: "/images/background-masjid.jpeg", judul: "Kubah saat senja" },
  { src: "/images/masjid-an-nur-siang.jpeg", judul: "Halaman masjid di siang hari" },
  { src: "/images/interior-masjid.jpeg", judul: "Di dalam ruang salat" },
  { src: "/images/masjid-an-nur-senja.jpeg", judul: "Gerbang menjelang malam" },
];

const COLS = 5;
const ROWS = 6;
const DURATION = 360;

// Setiap foto dipotong sekali sehingga semua ubin memakai skala yang sama.
function crop(photo: HTMLImageElement, width: number, height: number) {
  const surface = document.createElement("canvas");
  surface.width = width;
  surface.height = height;
  const scale = Math.max(width / photo.naturalWidth, height / photo.naturalHeight);
  const w = photo.naturalWidth * scale;
  const h = photo.naturalHeight * scale;
  surface.getContext("2d")!.drawImage(photo, (width - w) / 2, (height - h) / 2, w, h);
  return surface;
}

export function GaleriMasjid({ utama }: { utama?: string | null }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const control = useRef<(direction: number, col?: number, row?: number) => void>(() => {});
  const [active, setActive] = useState(0);
  const [available, setAvailable] = useState(false);
  const first = utama || FOTO[0].src;
  const [firstSrc, setFirstSrc] = useState(first);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d", { alpha: false });
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let index = 0;
    let frame = 0;
    let disposed = false;
    let lastCell = -1;
    let turningPage = false;
    const images: HTMLImageElement[] = [];
    let crops: HTMLCanvasElement[] = [];
    setActive(0);
    setAvailable(false);
    setFirstSrc(first);

    function stop() {
      cancelAnimationFrame(frame);
      if (ctx && crops[index]) {
        ctx.drawImage(crops[index], 0, 0);
        canvas.style.opacity = "1";
      } else {
        canvas.style.opacity = "0";
      }
      turningPage = false;
    }

    function resize() {
      stop();
      if (!ctx || !images.length) return;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.max(1, Math.round(canvas.clientWidth * ratio));
      const height = Math.max(1, Math.round(canvas.clientHeight * ratio));
      canvas.width = width;
      canvas.height = height;
      crops = images.map(image => crop(image, width, height));
      stop();
    }

    function animate(from: number, to: number, col: number, row: number, hover: boolean) {
      stop();
      if (!ctx || !crops.length || reduced.matches) return;
      const context = ctx;
      turningPage = !hover;
      canvas.style.opacity = "1";
      const start = performance.now();
      function paint(now: number) {
        const elapsed = now - start;
        context.drawImage(crops[from], 0, 0);
        const moving: Array<() => void> = [];
        let finished = true;
        for (let r = 0; r < ROWS; r++) {
          for (let c = 0; c < COLS; c++) {
            if (hover && (c !== col || r !== row)) continue;
            const dc = c - col, dr = r - row;
            const delay = hover ? 0 : Math.hypot(dc, dr) * 52;
            const t = (elapsed - delay) / DURATION;
            const progress = hover ? Math.min(t, 2 - t) : Math.min(t, 1);
            const x = Math.round(c * canvas.width / COLS);
            const y = Math.round(r * canvas.height / ROWS);
            const w = Math.round((c + 1) * canvas.width / COLS) - x;
            const h = Math.round((r + 1) * canvas.height / ROWS) - y;
            if (t < (hover ? 2 : 1)) finished = false;
            if (progress <= 0) continue;
            if (progress >= 1) {
              context.drawImage(crops[to], x, y, w, h, x, y, w, h);
              continue;
            }
            context.fillStyle = "#163b34";
            context.fillRect(x, y, w, h);
            const theta = flipAngle(progress);
            const back = theta >= Math.PI / 2;
            const horizontal = hover ? (c + r) % 2 === 0 : Math.abs(dc) >= Math.abs(dr);
            const direction = Math.sign(horizontal ? dc : dr) || 1;
            moving.push(() => drawTile(context, crops[back ? to : from], x, y, w, h,
              back ? Math.PI - theta : theta, horizontal, back ? -direction : direction));
          }
        }
        moving.forEach(draw => draw());
        if (finished) stop();
        else frame = requestAnimationFrame(paint);
      }
      paint(start);
    }

    control.current = (direction, col = 2, row = 3) => {
      const previous = index;
      index = (index + direction + FOTO.length) % FOTO.length;
      setActive(index);
      animate(previous, index, col, row, false);
    };
    function hover(event: PointerEvent) {
      if (event.pointerType !== "mouse" || turningPage || reduced.matches || !crops.length) return;
      const box = canvas.getBoundingClientRect();
      const c = Math.floor((event.clientX - box.left) / box.width * COLS);
      const r = Math.floor((event.clientY - box.top) / box.height * ROWS);
      if (r * COLS + c === lastCell) return;
      lastCell = r * COLS + c;
      animate(index, (index + 1) % FOTO.length, c, r, true);
    }
    const leave = () => { lastCell = -1; };
    const loadImage = (src: string) => new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = src;
    });
    Promise.all(FOTO.map((foto, i) => i === 0
      ? loadImage(first).catch(() => loadImage(FOTO[0].src))
      : loadImage(foto.src))).then(loaded => {
      if (disposed) return;
      images.push(...loaded);
      setFirstSrc(loaded[0].src);
      resize();
      setAvailable(true);
    }).catch(() => { /* Foto utama tetap terlihat bila berkas galeri gagal dimuat. */ });
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    canvas.addEventListener("pointermove", hover);
    canvas.addEventListener("pointerleave", leave);
    reduced.addEventListener("change", stop);
    return () => {
      disposed = true;
      stop();
      observer.disconnect();
      canvas.removeEventListener("pointermove", hover);
      canvas.removeEventListener("pointerleave", leave);
      reduced.removeEventListener("change", stop);
    };
  }, [first]);

  const caption = active === 0 && utama && firstSrc !== FOTO[0].src && !firstSrc.endsWith(FOTO[0].src)
    ? "Masjid An-Nur Tanjung Anom" : FOTO[active].judul;
  return (
    <div className="gallery" role="region" aria-label="Galeri foto masjid">
      <figure className="stamp">
        <button type="button" className="stamp-photo" disabled={!available} aria-label="Tampilkan foto berikutnya"
          onClick={event => {
            const box = event.currentTarget.getBoundingClientRect();
            if (!event.detail) return control.current(1);
            control.current(1, Math.floor((event.clientX - box.left) / box.width * COLS),
              Math.floor((event.clientY - box.top) / box.height * ROWS));
          }}>
          <img src={active === 0 ? firstSrc : FOTO[active].src} alt={caption} />
          <canvas ref={canvasRef} aria-hidden="true" />
        </button>
        <figcaption aria-live="polite"><span>{caption}</span><small>0{active + 1} / 0{FOTO.length}</small></figcaption>
      </figure>
      <div className="gallery-controls">
        <button type="button" disabled={!available} onClick={() => control.current(-1)} aria-label="Foto sebelumnya">←</button>
        <span>Galeri masjid</span>
        <button type="button" disabled={!available} onClick={() => control.current(1)} aria-label="Foto berikutnya">→</button>
      </div>
    </div>
  );
}
