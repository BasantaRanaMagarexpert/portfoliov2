import { useLayoutEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { getState } from '../store/labStore.js';
import { fx } from '../store/fx.js';
import { fovFor } from './views.js';
import { damp, prefersReducedMotion } from '../utils/helpers.js';

/**
 * Applies the camera state held in `fx.cam` every frame. GSAP animates `fx.cam`
 * (see store/controller.js), so this component never decides where the camera goes.
 * In the overview it adds a very small pointer-driven drift that settles back to zero.
 */
export default function CameraRig() {
  const camera = useThree((s) => s.camera);
  const width = useThree((s) => s.size.width);
  const height = useThree((s) => s.size.height);
  const drift = useRef({ x: 0, y: 0 });

  useLayoutEffect(() => {
    camera.fov = fovFor(width / height);
    camera.updateProjectionMatrix();
  }, [camera, width, height]);

  useFrame((state, dt) => {
    const wantsDrift = getState().phase === 'overview' && !prefersReducedMotion;
    drift.current.x = damp(drift.current.x, wantsDrift ? state.pointer.x * 0.7 : 0, 3, dt);
    drift.current.y = damp(drift.current.y, wantsDrift ? state.pointer.y * 0.35 : 0, 3, dt);
    const c = fx.cam;
    camera.position.set(c.px + drift.current.x, c.py + drift.current.y, c.pz);
    camera.lookAt(c.tx, c.ty, c.tz);
  });

  return null;
}
