import * as THREE from 'three';
import { CAMPUS } from '../../theme.js';

/** Small seeded random generator, so every visit draws exactly the same marble and glass. */
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function canvasTexture(width, height, draw, { repeat, srgb = true } = {}) {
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

/**
 * Light-grey polished marble: 2 x 2 large slabs with soft clouds, fine veining and thin grout lines.
 * One texture covers 2 slabs each way; set `repeat` so a slab comes out about 4 world units wide.
 */
export function marbleTexture(repeat) {
  return canvasTexture(
    1024,
    1024,
    (ctx, W, H) => {
      const rand = rng(11);
      const slab = W / 2;
      const tones = ['#E7EAEE', '#E2E6EB', '#EBEDF0', '#E4E8EC'];
      for (let ty = 0; ty < 2; ty++) {
        for (let tx = 0; tx < 2; tx++) {
          const x0 = tx * slab;
          const y0 = ty * slab;
          ctx.save();
          ctx.beginPath();
          ctx.rect(x0, y0, slab, slab);
          ctx.clip();
          ctx.fillStyle = tones[(tx + ty * 2) % tones.length];
          ctx.fillRect(x0, y0, slab, slab);
          // soft clouds
          for (let i = 0; i < 16; i++) {
            const cx = x0 + rand() * slab;
            const cy = y0 + rand() * slab;
            const r = 70 + rand() * 170;
            const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
            const light = rand() > 0.45;
            g.addColorStop(0, light ? 'rgba(255,255,255,0.30)' : 'rgba(150,162,178,0.13)');
            g.addColorStop(1, 'rgba(255,255,255,0)');
            ctx.fillStyle = g;
            ctx.fillRect(x0, y0, slab, slab);
          }
          // veins: long wandering lines
          for (let v = 0; v < 4; v++) {
            let x = x0 + rand() * slab;
            let y = y0 + (rand() > 0.5 ? 0 : slab);
            let ang = rand() * Math.PI * 2;
            const strong = v < 2;
            ctx.beginPath();
            ctx.moveTo(x, y);
            for (let s = 0; s < 46; s++) {
              ang += (rand() - 0.5) * 0.7;
              x += Math.cos(ang) * 14;
              y += Math.sin(ang) * 14;
              ctx.lineTo(x, y);
            }
            ctx.strokeStyle = strong ? 'rgba(128,142,160,0.20)' : 'rgba(150,162,178,0.12)';
            ctx.lineWidth = strong ? 1.6 : 0.9;
            ctx.stroke();
            ctx.strokeStyle = 'rgba(255,255,255,0.35)';
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
          ctx.restore();
          // grout
          ctx.strokeStyle = 'rgba(176,184,195,0.95)';
          ctx.lineWidth = 3;
          ctx.strokeRect(x0 + 1.5, y0 + 1.5, slab - 3, slab - 3);
          ctx.strokeStyle = 'rgba(255,255,255,0.75)';
          ctx.lineWidth = 1;
          ctx.strokeRect(x0 + 4, y0 + 4, slab - 8, slab - 8);
        }
      }
    },
    { repeat },
  );
}

/**
 * Light reflections on glass: a faint blue-white tint with a few soft diagonal streaks.
 * Drawn once per wall at the wall's own proportions, so the streaks keep their slant.
 */
export function glassTexture(aspect = 8, seed = 3) {
  const H = 256;
  const W = Math.round(H * Math.min(aspect, 12));
  return canvasTexture(W, H, (ctx, w, h) => {
    const rand = rng(seed);
    ctx.fillStyle = 'rgba(190,214,238,0.11)';
    ctx.fillRect(0, 0, w, h);
    const bands = Math.max(5, Math.round(w / 260));
    for (let i = 0; i < bands; i++) {
      const cx = (i + 0.2 + rand() * 0.6) * (w / bands);
      const width = 26 + rand() * 80;
      const alpha = 0.1 + rand() * 0.14;
      ctx.save();
      ctx.translate(cx, h / 2);
      ctx.rotate(0.62);
      const g = ctx.createLinearGradient(-width, 0, width, 0);
      g.addColorStop(0, 'rgba(255,255,255,0)');
      g.addColorStop(0.5, `rgba(255,255,255,${alpha})`);
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.fillRect(-width, -h * 1.5, width * 2, h * 3);
      ctx.restore();
    }
    // a little brighter towards the top, like sky reflected in the pane
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, 'rgba(255,255,255,0.10)');
    sky.addColorStop(0.55, 'rgba(255,255,255,0)');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);
  });
}

/** Brushed silver cabinet door with a fine perforated panel at the top and a vent slot band. */
export function cabinetDoorTexture() {
  return canvasTexture(256, 512, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, w, 0);
    g.addColorStop(0, '#CDD2D9');
    g.addColorStop(0.5, '#E6E9ED');
    g.addColorStop(1, '#C9CED5');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    // brushed grain
    const rand = rng(5);
    for (let i = 0; i < 220; i++) {
      ctx.fillStyle = `rgba(255,255,255,${0.04 + rand() * 0.06})`;
      ctx.fillRect(rand() * w, 0, 1, h);
    }
    // perforated panel
    ctx.fillStyle = 'rgba(70,82,98,0.55)';
    for (let y = 36; y < 150; y += 9) {
      for (let x = 30; x < w - 20; x += 9) {
        ctx.beginPath();
        ctx.arc(x + ((y / 9) % 2) * 4.5, y, 2.1, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    // thin slot band lower down
    ctx.fillStyle = 'rgba(70,82,98,0.35)';
    for (let i = 0; i < 6; i++) ctx.fillRect(34, 330 + i * 12, w - 68, 3);
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineWidth = 3;
    ctx.strokeRect(2, 2, w - 4, h - 4);
  });
}

/** Pale glass tower facade for the distant buildings: a quiet window grid. */
export function facadeTexture(cols, rows) {
  return canvasTexture(
    128,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = '#E9EFF5';
      ctx.fillRect(0, 0, w, h);
      const cw = w / cols;
      const ch = h / rows;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const shade = 0.82 + ((r * 7 + c * 3) % 5) * 0.035;
          ctx.fillStyle = `rgba(${Math.round(150 * shade)},${Math.round(180 * shade)},${Math.round(212 * shade)},0.55)`;
          ctx.fillRect(c * cw + 2, r * ch + 2, cw - 4, ch - 5);
        }
      }
    },
    { repeat: [1, 1] },
  );
}

/** Soft radial falloff used for the blue light pools on the floor and the people's contact shadows. */
export function poolTexture() {
  return canvasTexture(128, 128, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.45, 'rgba(255,255,255,0.45)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });
}

/** Dark soft blob (contact shadow) for people. */
export function shadowTexture() {
  return canvasTexture(64, 64, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, w / 2);
    g.addColorStop(0, 'rgba(40,52,70,0.55)');
    g.addColorStop(0.5, 'rgba(40,52,70,0.22)');
    g.addColorStop(1, 'rgba(40,52,70,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });
}

export { CAMPUS };
