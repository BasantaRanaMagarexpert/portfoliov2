import { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { LED_COLORS, M } from './materials.js';
import { glyphTexture, labelTexture, starRowTexture } from './textures.js';
import { fx } from '../store/fx.js';
import { prefersReducedMotion } from '../utils/helpers.js';

/** A box. `s` = size, `p` = position, `r` = rotation, `m` = material, `rad` rounds the edges. */
export function B({ s, p = [0, 0, 0], r, m = M.steel, rad, ...rest }) {
  if (rad) {
    return (
      <RoundedBox args={s} radius={rad} smoothness={3} position={p} rotation={r} material={m} {...rest} />
    );
  }
  return (
    <mesh position={p} rotation={r} material={m} {...rest}>
      <boxGeometry args={s} />
    </mesh>
  );
}

/** A cylinder along the y axis. */
export function Cyl({ r = 0.1, h = 1, p = [0, 0, 0], rot, m = M.steel, seg = 20, ...rest }) {
  return (
    <mesh position={p} rotation={rot} material={m} {...rest}>
      <cylinderGeometry args={[r, r, h, seg]} />
    </mesh>
  );
}

/** Many identical-material boxes drawn in a single call: ports, drive bays, vents, keys. */
export function InstBoxes({ items, material = M.black }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const matrix = new THREE.Matrix4();
    const quat = new THREE.Quaternion();
    const pos = new THREE.Vector3();
    const scale = new THREE.Vector3();
    items.forEach((item, i) => {
      pos.set(item.p[0], item.p[1], item.p[2]);
      scale.set(item.s[0], item.s[1], item.s[2]);
      matrix.compose(pos, quat, scale);
      ref.current.setMatrixAt(i, matrix);
    });
    ref.current.instanceMatrix.needsUpdate = true;
  }, [items]);
  return (
    <instancedMesh ref={ref} args={[null, null, items.length]} material={material} frustumCulled={false}>
      <boxGeometry args={[1, 1, 1]} />
    </instancedMesh>
  );
}

/** A row of RJ45-style sockets: frame plus a dark opening. Returns the instance lists. */
export function portItems({ x0, y, z, count, step, rows = 1, rowStep = 0.15, w = 0.13, h = 0.095 }) {
  const frames = [];
  const holes = [];
  for (let r = 0; r < rows; r++) {
    for (let i = 0; i < count; i++) {
      const x = x0 + i * step;
      const yy = y - r * rowStep;
      frames.push({ p: [x, yy, z], s: [w + 0.02, h + 0.02, 0.012] });
      holes.push({ p: [x, yy, z + 0.006], s: [w - 0.02, h - 0.025, 0.012] });
    }
  }
  return { frames, holes };
}

export function Ports(props) {
  const { frames, holes } = useMemo(() => portItems(props), [props]);
  return (
    <>
      <InstBoxes items={frames} material={M.alu} />
      <InstBoxes items={holes} material={M.black} />
    </>
  );
}

const fract = (v) => v - Math.floor(v);

/**
 * Tiny status LEDs in a single draw call. Each LED has a colour and a mode:
 *  steady | blink | activity | dim
 * Passing a deviceId lets the LEDs brighten whenever that device flashes during a transfer.
 */
export function LedBank({ leds, deviceId }) {
  const ref = useRef(null);
  const info = useRef([]);
  const acc = useRef(0);

  useLayoutEffect(() => {
    const matrix = new THREE.Matrix4();
    const quat = new THREE.Quaternion();
    const pos = new THREE.Vector3();
    const scale = new THREE.Vector3();
    info.current = leds.map((led) => ({
      base: new THREE.Color(LED_COLORS[led.c || 'ok']),
      mode: led.mode || 'steady',
      phase: Math.random() * 100,
      speed: 0.7 + Math.random() * 1.8,
    }));
    leds.forEach((led, i) => {
      pos.set(led.p[0], led.p[1], led.p[2]);
      scale.set(led.s ? led.s[0] : 0.035, led.s ? led.s[1] : 0.025, led.s ? led.s[2] : 0.015);
      matrix.compose(pos, quat, scale);
      ref.current.setMatrixAt(i, matrix);
      ref.current.setColorAt(i, info.current[i].base);
    });
    ref.current.instanceMatrix.needsUpdate = true;
    ref.current.instanceColor.needsUpdate = true;
  }, [leds]);

  const tmp = useMemo(() => new THREE.Color(), []);
  useFrame((state, dt) => {
    acc.current += dt;
    if (acc.current < 0.07 || !ref.current) return;
    acc.current = 0;
    const t = state.clock.elapsedTime;
    const flash = (deviceId && fx.flash[deviceId]) || 0;
    for (let i = 0; i < info.current.length; i++) {
      const led = info.current[i];
      let level = 1;
      if (prefersReducedMotion) level = led.mode === 'dim' ? 0.4 : 0.85;
      else if (led.mode === 'blink') level = Math.sin(t * led.speed + led.phase) > 0.15 ? 1 : 0.18;
      else if (led.mode === 'activity') level = fract(Math.sin(Math.floor(t * 7 + led.phase) * 12.9898) * 43758.5453) > 0.45 ? 1 : 0.2;
      else if (led.mode === 'dim') level = 0.4;
      level = Math.min(1.5, level + flash * 0.7);
      tmp.copy(led.base).multiplyScalar(level);
      ref.current.setColorAt(i, tmp);
    }
    ref.current.instanceColor.needsUpdate = true;
  });

  return (
    <instancedMesh ref={ref} args={[null, null, leds.length]} material={M.led} frustumCulled={false}>
      <boxGeometry args={[1, 1, 1]} />
    </instancedMesh>
  );
}

/** A small printed label plate. */
export function LabelPlate({ text, size = [0.8, 0.2], p = [0, 0, 0], r, bg, fg, px = 256 }) {
  const map = useMemo(
    () => labelTexture(text, px, Math.round((px * size[1]) / size[0]), { bg, fg }),
    [text, size, bg, fg, px],
  );
  return (
    <mesh position={p} rotation={r}>
      <planeGeometry args={size} />
      <meshBasicMaterial map={map} toneMapped={false} />
    </mesh>
  );
}

/** A decal showing a glyph ('star' | 'mail') or, with kind="stars", a row of five stars. */
export function GlyphPlate({ kind, color, size = [0.4, 0.4], p = [0, 0, 0], r, bg }) {
  const map = useMemo(
    () => (kind === 'stars' ? starRowTexture(color, bg) : glyphTexture(kind, color, bg)),
    [kind, color, bg],
  );
  return (
    <mesh position={p} rotation={r}>
      <planeGeometry args={size} />
      <meshBasicMaterial map={map} toneMapped={false} />
    </mesh>
  );
}

/** Convenience: evenly spaced LED positions in a row. */
export const ledRow = (x0, y, z, count, step, c = 'ok', mode = 'blink') =>
  Array.from({ length: count }, (_, i) => ({ p: [x0 + i * step, y, z], c: typeof c === 'function' ? c(i) : c, mode: typeof mode === 'function' ? mode(i) : mode }));
