import * as THREE from 'three';
import { COLORS } from '../theme.js';
import { drawGlyph, starPath } from './glyphs.js';

const FONT = 'Inter, system-ui, -apple-system, "Segoe UI", sans-serif';

function canvasTexture(width, height, draw, { srgb = true, repeat } = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext('2d'), width, height);
  const texture = new THREE.CanvasTexture(canvas);
  if (srgb) texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  if (repeat) {
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(repeat[0], repeat[1]);
  }
  return texture;
}

/** Soft round glow used by sprites and particles. */
export const glowTexture = () =>
  canvasTexture(64, 64, (ctx) => {
    const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.25, 'rgba(255,255,255,0.55)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
  });

/** Dark blurred blob that fakes ambient occlusion under a device. */
export const blobTexture = () =>
  canvasTexture(128, 128, (ctx) => {
    const g = ctx.createRadialGradient(64, 64, 6, 64, 64, 64);
    g.addColorStop(0, 'rgba(0,0,0,0.7)');
    g.addColorStop(0.55, 'rgba(0,0,0,0.35)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
  });

/** Raised-floor tile pattern: thin lines on a transparent background. */
export const floorGridTexture = () =>
  canvasTexture(
    256,
    256,
    (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(169,184,202,0.16)';
      ctx.lineWidth = 2;
      ctx.strokeRect(1, 1, w - 2, h - 2);
      ctx.strokeStyle = 'rgba(0,217,255,0.05)';
      ctx.lineWidth = 1;
      ctx.strokeRect(14, 14, w - 28, h - 28);
    },
    { repeat: [46, 34] },
  );

/** Dark wall panels with fine vertical seams. */
export const wallTexture = () =>
  canvasTexture(
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = '#0B1728';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#0E1D31';
      ctx.fillRect(4, 4, w - 8, h - 8);
      ctx.strokeStyle = 'rgba(169,184,202,0.1)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(2, 0);
      ctx.lineTo(2, h);
      ctx.moveTo(0, h - 2);
      ctx.lineTo(w, h - 2);
      ctx.stroke();
    },
    { repeat: [14, 4] },
  );

/** A text label plate for equipment (rack names, port labels). */
export function labelTexture(text, width = 256, height = 64, { bg = '#0A121D', fg = COLORS.text2, size } = {}) {
  return canvasTexture(width, height, (ctx, w, h) => {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = fg;
    ctx.font = `600 ${size || Math.round(h * 0.5)}px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, w / 2, h / 2 + 1);
  });
}

/** A square decal with one glyph ('star' | 'mail') on a dark plate. */
export const glyphTexture = (kind, color, bg = '#0A121D', size = 128) =>
  canvasTexture(size, size, (ctx, w, h) => {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    drawGlyph(ctx, kind, w / 2, h / 2, Math.min(w, h) * 0.34, color);
  });

/** Five stars in a row on a dark strip: the rating header of the feedback kiosk. */
export const starRowTexture = (color, bg = '#0A121D', width = 512, height = 96) =>
  canvasTexture(width, height, (ctx, w, h) => {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = color;
    const r = h * 0.36;
    const gap = r * 2.5;
    for (let i = 0; i < 5; i++) {
      starPath(ctx, w / 2 + (i - 2) * gap, h / 2 + r * 0.06, r);
      ctx.fill();
    }
  });

export { FONT };
