import { useEffect, useState } from 'react';
import { prefersReducedMotion } from '../utils/helpers.js';

/** Counts up from 0 to `to` with an ease-out curve. */
export default function useCount(to, duration = 1200) {
  const [value, setValue] = useState(prefersReducedMotion ? to : 0);

  useEffect(() => {
    if (prefersReducedMotion) return undefined;
    let raf;
    let start;
    const frame = (time) => {
      start = start || time;
      const k = Math.min(1, (time - start) / duration);
      setValue(Math.round(to * (1 - Math.pow(1 - k, 3))));
      if (k < 1) raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [to, duration]);

  return value;
}
