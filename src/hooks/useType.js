import { useEffect, useState } from 'react';
import { prefersReducedMotion } from '../utils/helpers.js';

/** Typewriter effect: returns `text` revealed one character at a time. */
export default function useType(text, speed = 26) {
  const [output, setOutput] = useState(prefersReducedMotion ? text : '');

  useEffect(() => {
    if (prefersReducedMotion) return undefined;
    let i = 0;
    const timer = setInterval(() => {
      i += 1;
      setOutput(text.slice(0, i));
      if (i >= text.length) clearInterval(timer);
    }, speed);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return output;
}
