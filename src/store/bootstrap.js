import { setState } from './labStore.js';
import { initCamera } from './controller.js';
import { computeViewport } from '../three/views.js';
import { hasWebGL } from '../utils/helpers.js';

/** Runs once before the first render: measures the window and checks WebGL support. */
export function bootstrap() {
  const viewport = computeViewport();
  const webgl = hasWebGL();
  setState(webgl ? { viewport, webgl } : { viewport, webgl, loading: false, phase: 'overview' });
  if (webgl) {
    initCamera();
    // start downloading the 3D scene now, in parallel with rendering the start-up screen
    import('../three/Lab.jsx').catch(() => {}); // a failure is reported by the error boundary when React asks for it
  }
}
