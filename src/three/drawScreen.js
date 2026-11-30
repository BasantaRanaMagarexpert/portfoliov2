import { COLORS } from '../theme.js';
import { SECTIONS } from '../data/sections.js';
import { FONT } from './textures.js';
import { drawGlyph } from './glyphs.js';

/**
 * Draws what a 3D screen shows onto a 2D canvas. Which screen is shown for which
 * state is decided in store/controller.js; this file only paints it.
 */

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

const font = (px, weight = 500) => `${weight} ${px}px ${FONT}`;

function text(ctx, str, x, y, { size, weight = 500, color = COLORS.text, align = 'left', alpha = 1 }) {
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.font = font(size, weight);
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
  ctx.globalAlpha = 1;
}

function background(ctx, w, h, dim = false) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, dim ? '#060E19' : COLORS.bg2);
  g.addColorStop(1, dim ? '#040A12' : COLORS.bg);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

function bar(ctx, x, y, w, h, value, color = COLORS.cyan) {
  ctx.fillStyle = 'rgba(169,184,202,0.18)';
  rr(ctx, x, y, w, h, h / 2);
  ctx.fill();
  if (value > 0) {
    ctx.fillStyle = color;
    rr(ctx, x, y, Math.max(h, w * value), h, h / 2);
    ctx.fill();
  }
}

function spinner(ctx, cx, cy, r, tick, color = COLORS.cyan) {
  ctx.lineWidth = r * 0.22;
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(169,184,202,0.2)';
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = color;
  ctx.beginPath();
  const a = tick * 0.35;
  ctx.arc(cx, cy, r, a, a + Math.PI * 0.6);
  ctx.stroke();
}

function check(ctx, cx, cy, r, color) {
  ctx.fillStyle = color;
  ctx.globalAlpha = 0.18;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.lineWidth = r * 0.14;
  ctx.strokeStyle = color;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = r * 0.18;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.38, cy + r * 0.02);
  ctx.lineTo(cx - r * 0.1, cy + r * 0.3);
  ctx.lineTo(cx + r * 0.42, cy - r * 0.26);
  ctx.stroke();
}

const summaryOf = (title) => (SECTIONS.find((s) => s.label === title) || {}).summary || '';

const STATUS_TEXT = {
  boot: 'Waking display...',
  preparing: 'Preparing data...',
  sending: 'Sending packets...',
  forwarding: 'Forwarding packets...',
  receiving: 'Receiving packets...',
};

/** A pseudo-random line graph, stable for a given seed. Used on the monitoring screens. */
function graph(ctx, x, y, w, h, seed, color) {
  ctx.strokeStyle = 'rgba(169,184,202,0.14)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 3; i++) {
    ctx.beginPath();
    ctx.moveTo(x, y + (h * i) / 3);
    ctx.lineTo(x + w, y + (h * i) / 3);
    ctx.stroke();
  }
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i <= 40; i++) {
    const v = 0.5 + 0.28 * Math.sin(i * 0.4 + seed) + 0.16 * Math.sin(i * 1.3 + seed * 2.1);
    const px = x + (w * i) / 40;
    const py = y + h - v * h;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();
}

/* ---------------------------------------------------------------- variants */

function drawMain(ctx, w, h, st, meta, tick) {
  const u = w / 512; // unit scale
  const mode = st.mode;

  if (mode === 'standby' || !mode) {
    background(ctx, w, h, true);
    // devices with their own identity (kiosk, phone) show their glyph above the name
    if (meta.glyph) drawGlyph(ctx, meta.glyph, w / 2, h * 0.3, 30 * u, COLORS.cyan, 0.55);
    text(ctx, meta.name, w / 2, h * 0.46, { size: 22 * u, weight: 600, color: COLORS.text2, align: 'center', alpha: 0.55 });
    ctx.fillStyle = COLORS.cyan;
    ctx.globalAlpha = 0.3;
    ctx.fillRect(w / 2 - 22 * u, h * 0.56, 44 * u, 2 * u);
    ctx.globalAlpha = 1;
    text(ctx, 'Standby', w / 2, h * 0.66, { size: 13 * u, color: COLORS.text2, align: 'center', alpha: 0.4 });
    return;
  }

  background(ctx, w, h);
  // title bar
  ctx.fillStyle = COLORS.panel;
  ctx.fillRect(0, 0, w, 30 * u);
  ctx.fillStyle = COLORS.cyan;
  ctx.beginPath();
  ctx.arc(16 * u, 15 * u, 4 * u, 0, Math.PI * 2);
  ctx.fill();
  text(ctx, 'Portfolio OS', 30 * u, 15.5 * u, { size: 12 * u, weight: 600, color: COLORS.text2 });
  text(ctx, meta.host, w - 14 * u, 15.5 * u, { size: 11 * u, color: COLORS.text2, align: 'right', alpha: 0.8 });

  if (mode === 'active') {
    text(ctx, st.title, 28 * u, h * 0.34, { size: 40 * u, weight: 700 });
    text(ctx, summaryOf(st.title), 28 * u, h * 0.34 + 38 * u, { size: 15 * u, color: COLORS.text2 });
    // placeholder interface blocks
    for (let i = 0; i < 3; i++) {
      const bx = 28 * u + i * 150 * u;
      ctx.fillStyle = COLORS.panel;
      rr(ctx, bx, h * 0.62, 136 * u, 70 * u, 8 * u);
      ctx.fill();
      ctx.fillStyle = i === 0 ? COLORS.cyan : COLORS.text2;
      ctx.globalAlpha = i === 0 ? 0.9 : 0.35;
      ctx.fillRect(bx + 12 * u, h * 0.62 + 14 * u, 52 * u, 5 * u);
      ctx.globalAlpha = 0.22;
      ctx.fillStyle = COLORS.text2;
      ctx.fillRect(bx + 12 * u, h * 0.62 + 30 * u, 100 * u, 4 * u);
      ctx.fillRect(bx + 12 * u, h * 0.62 + 42 * u, 76 * u, 4 * u);
      ctx.globalAlpha = 1;
    }
    ctx.fillStyle = COLORS.ok;
    ctx.beginPath();
    ctx.arc(30 * u, h - 18 * u, 4 * u, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, `Connected  ${meta.ip}`, 42 * u, h - 17.5 * u, { size: 12 * u, color: COLORS.text2 });
    return;
  }

  if (mode === 'success') {
    check(ctx, w / 2, h * 0.4, 38 * u, COLORS.ok);
    text(ctx, 'Data transfer successful', w / 2, h * 0.68, { size: 24 * u, weight: 700, align: 'center' });
    text(ctx, `${st.total} packets received`, w / 2, h * 0.68 + 28 * u, { size: 14 * u, color: COLORS.text2, align: 'center' });
    return;
  }

  // working states: boot, preparing, sending, forwarding, receiving
  spinner(ctx, w / 2, h * 0.36, 26 * u, tick);
  text(ctx, STATUS_TEXT[mode] || '', w / 2, h * 0.64, { size: 24 * u, weight: 700, align: 'center' });
  const value =
    mode === 'sending' || mode === 'receiving'
      ? (st.progress || 0) / 100
      : mode === 'boot'
        ? Math.min(1, tick / 14)
        : mode === 'forwarding'
          ? 0.5
          : (tick % 20) / 20;
  bar(ctx, w * 0.2, h * 0.76, w * 0.6, 8 * u, value);
  if ((mode === 'sending' || mode === 'receiving') && st.total) {
    text(ctx, `${st.sent} / ${st.total} packets`, w / 2, h * 0.76 + 26 * u, { size: 13 * u, color: COLORS.text2, align: 'center' });
  }
  if (mode === 'boot' && st.title) {
    text(ctx, `Loading ${st.title}`, w / 2, h * 0.76 + 26 * u, { size: 13 * u, color: COLORS.text2, align: 'center' });
  }
}

/** Small wide LCD: one status line and one label. */
function drawLcd(ctx, w, h, st, meta) {
  const u = h / 100;
  const live = st.mode && st.mode !== 'standby';
  ctx.fillStyle = live ? '#0B1A2B' : '#050B14';
  ctx.fillRect(0, 0, w, h);
  text(ctx, meta.host, 10 * u, 22 * u, { size: 17 * u, weight: 600, color: COLORS.text2, alpha: live ? 1 : 0.5 });
  let line = 'Standby';
  let color = COLORS.text2;
  if (st.mode === 'active') {
    line = st.title;
    color = COLORS.text;
  } else if (st.mode === 'success') {
    line = 'Transfer successful';
    color = COLORS.ok;
  } else if (STATUS_TEXT[st.mode]) {
    line = STATUS_TEXT[st.mode];
    color = COLORS.cyan;
  }
  text(ctx, line, 10 * u, 58 * u, { size: 24 * u, weight: 700, color, alpha: live ? 1 : 0.45 });
  const value = st.mode === 'sending' || st.mode === 'receiving' ? (st.progress || 0) / 100 : live ? 1 : 0;
  bar(ctx, 10 * u, 82 * u, w - 20 * u, 6 * u, value, st.mode === 'success' ? COLORS.ok : COLORS.cyan);
}

/** Side monitors of the workstation: live-looking monitoring graphs. */
function drawNoc(ctx, w, h, st, meta, tick, seed) {
  const u = w / 512;
  const live = st.mode && st.mode !== 'standby';
  background(ctx, w, h, !live);
  ctx.globalAlpha = live ? 1 : 0.55;
  text(ctx, 'Link utilisation', 20 * u, 30 * u, { size: 15 * u, weight: 600, color: COLORS.text2 });
  graph(ctx, 20 * u, 50 * u, w - 40 * u, h * 0.32, seed, COLORS.cyan);
  text(ctx, 'Latency', 20 * u, h * 0.56 + 6 * u, { size: 15 * u, weight: 600, color: COLORS.text2 });
  graph(ctx, 20 * u, h * 0.56 + 24 * u, w - 40 * u, h * 0.28, seed + 2, COLORS.blue);
  ctx.globalAlpha = 1;
}

export function drawScreen(ctx, w, h, st, variant, meta, tick = 0, seed = 1) {
  ctx.clearRect(0, 0, w, h);
  if (variant === 'lcd') drawLcd(ctx, w, h, st, meta);
  else if (variant === 'noc') drawNoc(ctx, w, h, st, meta, tick, seed);
  else drawMain(ctx, w, h, st, meta, tick);
}

export const ANIMATED_MODES = ['boot', 'preparing', 'sending', 'forwarding', 'receiving'];
