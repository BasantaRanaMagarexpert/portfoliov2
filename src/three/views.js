import { DEVICES } from '../data/lab.js';

/** Pure camera maths. A view is { px, py, pz, tx, ty, tz }: position and look-at target. */

const rad = (deg) => (deg * Math.PI) / 180;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

/** Wide phones get a wider field of view so the whole lab still fits. */
export const fovFor = (aspect) => (aspect < 1 ? 52 : 36);

const OVERVIEW_TARGET = [0, 1.0, -1.0];
const OVERVIEW_ELEVATION = rad(27);

const polar = (target, azimuth, elevation, dist) => [
  target[0] + Math.sin(azimuth) * Math.cos(elevation) * dist,
  target[1] + Math.sin(elevation) * dist,
  target[2] + Math.cos(azimuth) * Math.cos(elevation) * dist,
];

const view = (pos, target) => ({
  px: pos[0],
  py: pos[1],
  pz: pos[2],
  tx: target[0],
  ty: target[1],
  tz: target[2],
});

export function overviewDistance(aspect) {
  const t = Math.tan(rad(fovFor(aspect) / 2));
  return clamp(17.6 / (t * Math.max(aspect, 0.3)), 24, 80);
}

/** The cinematic overview: the whole laboratory from the front, slightly above. */
export function overviewFor({ aspect }) {
  const dist = overviewDistance(aspect);
  return view(polar(OVERVIEW_TARGET, 0, OVERVIEW_ELEVATION, dist), OVERVIEW_TARGET);
}

/** Where the opening shot starts before it glides into the overview. */
export function introFor(viewport) {
  const o = overviewFor(viewport);
  return { ...o, px: o.px - 11, py: o.py + 5, pz: o.pz - 2, tx: o.tx - 2, ty: o.ty };
}

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a) => {
  const l = Math.hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};

/** Camera basis for a view: forward, right, up. */
function basis(v) {
  const fwd = unit(sub([v.tx, v.ty, v.tz], [v.px, v.py, v.pz]));
  const right = unit(cross(fwd, [0, 1, 0]));
  return { fwd, right, up: cross(right, fwd) };
}

/** The eight corners of a device's click box in world space. */
function boxCorners(deviceId) {
  const d = DEVICES[deviceId];
  const [w, h, dep] = d.hit.size;
  const [cx, cy, cz] = d.hit.center;
  const c = Math.cos(d.rot);
  const s = Math.sin(d.rot);
  const out = [];
  [-1, 1].forEach((sx) =>
    [-1, 1].forEach((sy) =>
      [-1, 1].forEach((sz) => {
        const lx = cx + (sx * w) / 2;
        const lz = cz + (sz * dep) / 2;
        out.push([d.pos[0] + lx * c + lz * s, cy + (sy * h) / 2, d.pos[1] - lx * s + lz * c]);
      }),
    ),
  );
  return out;
}

/** Where a set of world points lands on screen, as a box in normalised device coordinates. */
function screenExtent(v, aspect, points) {
  const { fwd, right, up } = basis(v);
  const t = Math.tan(rad(fovFor(aspect) / 2));
  const pos = [v.px, v.py, v.pz];
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  points.forEach((p) => {
    const rel = sub(p, pos);
    const z = Math.max(dot(rel, fwd), 0.1);
    const x = dot(rel, right) / (z * t * aspect);
    const y = dot(rel, up) / (z * t);
    minX = Math.min(minX, x);
    maxX = Math.max(maxX, x);
    minY = Math.min(minY, y);
    maxY = Math.max(maxY, y);
  });
  return { minX, maxX, minY, maxY };
}

/**
 * Frames a device so that all of it sits inside the part of the screen that the interface panel
 * leaves free: left of the panel on desktops, above the bottom sheet on phones.
 * It starts from the device's preferred camera angle and then adjusts distance and aim until the
 * projected device fits that area.
 */
export function focusViewFor(deviceId, { aspect, layout, vw }) {
  const d = DEVICES[deviceId];
  const f = d.focus;
  const t = Math.tan(rad(fovFor(aspect) / 2));

  let region;
  if (layout === 'side') {
    const panel = Math.min(780, vw * 0.55) + 24;
    const freeRight = -1 + 2 * (1 - panel / vw);
    region = { x0: -0.94, x1: freeRight - 0.06, y0: -0.88, y1: 0.8 };
  } else {
    region = { x0: -0.94, x1: 0.94, y0: 0.3, y1: 0.84 };
  }

  const center = [d.pos[0], f.height, d.pos[1]];
  const azimuth = d.rot + rad(f.yaw);
  const pitch = rad(f.pitch);
  const corners = boxCorners(deviceId);
  const rx = (region.x0 + region.x1) / 2;
  const ry = (region.y0 + region.y1) / 2;

  let dist = f.dist;
  let sr = 0; // aim shift along the camera's right axis
  let su = 0; // aim shift along the camera's up axis
  let current = null;

  for (let i = 0; i < 9; i++) {
    const pos = polar(center, azimuth, pitch, dist);
    const base = view(pos, center);
    const { right, up } = basis(base);
    const target = [
      center[0] + right[0] * sr + up[0] * su,
      center[1] + right[1] * sr + up[1] * su,
      center[2] + right[2] * sr + up[2] * su,
    ];
    current = view(pos, target);
    const e = screenExtent(current, aspect, corners);
    const needX = (e.maxX - e.minX) / (region.x1 - region.x0);
    const needY = (e.maxY - e.minY) / (region.y1 - region.y0);
    const need = Math.max(needX, needY);

    // zoom: grow when it does not fit, shrink back towards the preferred distance when there is room
    const next = clamp(dist * clamp(need * 1.02, 0.85, 1.5), f.dist * 0.85, f.dist * 2.6);
    // aim: slide the target so the device is centred in the free area
    sr += ((e.minX + e.maxX) / 2 - rx) * dist * t * aspect;
    su += ((e.minY + e.maxY) / 2 - ry) * dist * t;
    dist = next;
  }
  return current;
}

/** A closer view that keeps every device on the route (source, switch, destination) in frame. */
export function transferViewFor(ids, { aspect }) {
  const pts = ids.map((id) => DEVICES[id].pos);
  const cx = pts.reduce((s, p) => s + p[0], 0) / pts.length;
  const cz = pts.reduce((s, p) => s + p[1], 0) / pts.length;
  const ex = Math.max(...pts.map((p) => Math.abs(p[0] - cx))) + 3.6;
  const ez = Math.max(...pts.map((p) => Math.abs(p[1] - cz))) + 3.4;
  const t = Math.tan(rad(fovFor(aspect) / 2));
  const dist = clamp(
    Math.max(ex / (t * aspect), (ez * Math.sin(OVERVIEW_ELEVATION) + 3.6) / t, 14) * 1.1,
    14,
    overviewDistance(aspect),
  );
  const target = [cx, 1.2, cz];
  return view(polar(target, 0, rad(30), dist), target);
}

/** Read the window size and decide which interface layout to use. */
export function computeViewport() {
  const vw = window.innerWidth || 1280;
  const vh = window.innerHeight || 720;
  const aspect = vw / vh;
  return { vw, vh, aspect, layout: vw < 860 || aspect < 1 ? 'sheet' : 'side' };
}
