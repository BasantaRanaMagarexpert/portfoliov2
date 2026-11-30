import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useLab } from '../store/labStore.js';
import { DEVICES } from '../data/lab.js';
import { ANIMATED_MODES, drawScreen } from './drawScreen.js';
import { prefersReducedMotion } from '../utils/helpers.js';

const STANDBY = { mode: 'standby', title: '', progress: 0, sent: 0, total: 0 };

/**
 * A screen on a 3D device. It reads what it should show from the store
 * (set by store/controller.js) and paints it onto a canvas texture.
 *
 *  id       device id
 *  size     [width, height] of the screen plane in world units
 *  variant  'main' (full interface) | 'lcd' (small status display) | 'noc' (monitoring graphs)
 */
export default function Screen({ id, size, position, rotation, variant = 'main', seed = 1, res = 512 }) {
  const state = useLab((s) => s.screens[id]) || STANDBY;
  const meta = DEVICES[id];
  const latest = useRef(state);
  const tick = useRef(0);
  const last = useRef(0);
  latest.current = state;

  const { canvas, texture } = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = res;
    c.height = Math.max(32, Math.round((res * size[1]) / size[0]));
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return { canvas: c, texture: t };
  }, [res, size[0], size[1]]); // eslint-disable-line react-hooks/exhaustive-deps

  const paint = () => {
    drawScreen(canvas.getContext('2d'), canvas.width, canvas.height, latest.current, variant, meta, tick.current, seed);
    texture.needsUpdate = true;
  };

  useEffect(() => {
    paint();
    // repaint once the web font has loaded so the text uses Inter
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(paint);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state, canvas]);

  // the web font loads without blocking the page, so it can arrive after the first paint
  useEffect(() => {
    const fonts = document.fonts;
    if (!fonts || !fonts.addEventListener) return undefined;
    fonts.addEventListener('loadingdone', paint);
    return () => fonts.removeEventListener('loadingdone', paint);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [canvas]);

  useEffect(() => () => texture.dispose(), [texture]);

  // spinners and boot bars need a few repaints per second
  useFrame((frame) => {
    if (prefersReducedMotion || !ANIMATED_MODES.includes(latest.current.mode)) return;
    const now = frame.clock.elapsedTime;
    if (now - last.current < 0.08) return;
    last.current = now;
    tick.current += 1;
    paint();
  });

  return (
    <mesh position={position} rotation={rotation}>
      <planeGeometry args={size} />
      <meshBasicMaterial map={texture} toneMapped={false} />
    </mesh>
  );
}
