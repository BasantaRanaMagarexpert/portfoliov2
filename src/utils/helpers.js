export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export const rnd = (min, max) => min + Math.random() * (max - min);

export const randInt = (min, max) => Math.floor(rnd(min, max + 1));

export const prefersReducedMotion =
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion:reduce)').matches;

/** Scale an animation time (seconds). Reduced-motion visitors get much shorter movements. */
export const T = (seconds) => (prefersReducedMotion ? Math.min(seconds * 0.15, 0.35) : seconds);

/** True on narrow or touch-first screens, where the 3D scene is simplified. */
export const isLowPower = () =>
  typeof window !== 'undefined' &&
  (window.innerWidth < 760 ||
    (typeof window.matchMedia === 'function' && window.matchMedia('(pointer:coarse)').matches));

/** Check once whether the browser can create a WebGL context. */
export function hasWebGL() {
  try {
    const canvas = document.createElement('canvas');
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch (error) {
    return false;
  }
}

/** Frame-rate independent smoothing: moves `current` towards `target`. */
export const damp = (current, target, lambda, dt) =>
  current + (target - current) * (1 - Math.exp(-lambda * dt));
