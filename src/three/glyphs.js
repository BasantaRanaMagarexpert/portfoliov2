/**
 * Small vector glyphs painted onto 2D canvases: on the device screens and on the sign decals of
 * the feedback kiosk and the IP phone. Drawn with paths (not text) so they look the same on every
 * device, whatever fonts it has.
 */

function roundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** A five-point star centred on (cx, cy) with outer radius r. Fills the current path. */
export function starPath(ctx, cx, cy, r) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const angle = -Math.PI / 2 + (i * Math.PI) / 5;
    const radius = i % 2 ? r * 0.42 : r;
    const x = cx + Math.cos(angle) * radius;
    const y = cy + Math.sin(angle) * radius;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

/** Draw a glyph ('star' | 'mail') centred on (cx, cy), about 2r wide. */
export function drawGlyph(ctx, kind, cx, cy, r, color, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.lineWidth = r * 0.14;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  if (kind === 'star') {
    starPath(ctx, cx, cy, r);
    ctx.fill();
  } else if (kind === 'mail') {
    const w = r * 1.9;
    const h = r * 1.3;
    roundedRect(ctx, cx - w / 2, cy - h / 2, w, h, r * 0.16);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - w / 2 + r * 0.1, cy - h / 2 + r * 0.14);
    ctx.lineTo(cx, cy + h * 0.1);
    ctx.lineTo(cx + w / 2 - r * 0.1, cy - h / 2 + r * 0.14);
    ctx.stroke();
  }
  ctx.restore();
}
