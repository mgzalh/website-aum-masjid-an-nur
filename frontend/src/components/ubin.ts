// Proyeksi kartu dan kurva gerak dari contoh Canvas "Slice by Slice".
export function flipAngle(progress: number) {
  const q = progress - 1;
  return Math.PI * (1 + 1.55 * q * q * q + 0.55 * q * q);
}

export function drawTile(ctx: CanvasRenderingContext2D, image: HTMLCanvasElement,
  x: number, y: number, w: number, h: number, angle: number, horizontal: boolean, direction: number) {
  const length = horizontal ? w : h;
  const cross = horizontal ? h : w;
  const camera = 3 * length;
  const project = (offset: number) => {
    const scale = camera / (camera + offset * Math.sin(angle) * direction);
    return { pos: offset * Math.cos(angle) * scale, half: cross * scale / 2 };
  };
  const cx = x + w / 2, cy = y + h / 2;
  const strips = 16;
  for (let i = 0; i < strips; i++) {
    const a = project(length * (i / strips - 0.5));
    const b = project(length * ((i + 1) / strips - 0.5));
    const extent = a.half + b.half;
    const pos = Math.min(a.pos, b.pos);
    const span = Math.abs(b.pos - a.pos) + 0.35;
    if (horizontal) {
      ctx.drawImage(image, x + i * w / strips, y, w / strips, h, cx + pos, cy - extent / 2, span, extent);
    } else {
      ctx.drawImage(image, x, y + i * h / strips, w, h / strips, cx - extent / 2, cy + pos, extent, span);
    }
  }
  const a = project(-length / 2), b = project(length / 2);
  const corners = horizontal
    ? [[a.pos, -a.half], [b.pos, -b.half], [b.pos, b.half], [a.pos, a.half]]
    : [[-a.half, a.pos], [-b.half, b.pos], [b.half, b.pos], [a.half, a.pos]];
  ctx.fillStyle = `rgba(6,6,8,${Math.abs(Math.sin(angle)) * 0.62})`;
  ctx.beginPath();
  corners.forEach(([dx, dy], i) => i ? ctx.lineTo(cx + dx, cy + dy) : ctx.moveTo(cx + dx, cy + dy));
  ctx.closePath();
  ctx.fill();
}
