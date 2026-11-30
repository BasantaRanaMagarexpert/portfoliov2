import { useCallback, useEffect, useRef, useState } from 'react';

const MIN = 1;
const MAX = 5;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

/**
 * Shows an image uncropped and lets visitors zoom in to inspect it: mouse wheel, pinch, double-click or the
 * buttons to zoom; drag (or the arrow keys) to move around once zoomed in. The image file itself is never altered.
 */
export default function ZoomImage({ src, alt }) {
  const [view, setView] = useState({ z: 1, x: 0, y: 0 });
  const stage = useRef(null);
  const pointers = useRef(new Map());
  const gesture = useRef(null);
  const current = useRef(view);
  current.current = view;

  /** Keep the picture covering the stage: no panning past its edges. */
  const fit = useCallback((z, x, y) => {
    const box = stage.current ? stage.current.getBoundingClientRect() : { width: 0, height: 0 };
    const mx = (box.width * (z - 1)) / 2;
    const my = (box.height * (z - 1)) / 2;
    return { z, x: clamp(x, -mx, mx), y: clamp(y, -my, my) };
  }, []);

  /** Zoom to `next`, keeping the point under (cx, cy) where it is. */
  const zoomAt = useCallback(
    (next, cx, cy) => {
      setView((v) => {
        const z = clamp(next, MIN, MAX);
        const box = stage.current.getBoundingClientRect();
        const px = (cx ?? box.left + box.width / 2) - box.left - box.width / 2;
        const py = (cy ?? box.top + box.height / 2) - box.top - box.height / 2;
        const k = z / v.z;
        return fit(z, px - (px - v.x) * k, py - (py - v.y) * k);
      });
    },
    [fit],
  );

  // the wheel listener must not be passive, or the page would scroll while zooming
  useEffect(() => {
    const node = stage.current;
    const onWheel = (event) => {
      event.preventDefault();
      zoomAt(
        current.current.z * (event.deltaY < 0 ? 1.18 : 1 / 1.18),
        event.clientX,
        event.clientY,
      );
    };
    node.addEventListener('wheel', onWheel, { passive: false });
    return () => node.removeEventListener('wheel', onWheel);
  }, [zoomAt]);

  const onPointerDown = (event) => {
    try {
      stage.current.setPointerCapture(event.pointerId);
    } catch (error) {
      /* the pointer already ended */
    }
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (pointers.current.size === 1)
      gesture.current = { kind: 'pan', x: event.clientX, y: event.clientY, vx: view.x, vy: view.y };
    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      gesture.current = { kind: 'pinch', d: Math.hypot(a.x - b.x, a.y - b.y) || 1, z: view.z };
    }
  };
  const onPointerMove = (event) => {
    if (!pointers.current.has(event.pointerId)) return;
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    const g = gesture.current;
    if (!g) return;
    if (g.kind === 'pinch' && pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      zoomAt(g.z * (Math.hypot(a.x - b.x, a.y - b.y) / g.d), (a.x + b.x) / 2, (a.y + b.y) / 2);
    } else if (g.kind === 'pan' && view.z > 1) {
      setView(fit(view.z, g.vx + event.clientX - g.x, g.vy + event.clientY - g.y));
    }
  };
  const onPointerUp = (event) => {
    pointers.current.delete(event.pointerId);
    gesture.current = null;
    if (pointers.current.size === 1) {
      const [rest] = [...pointers.current.values()];
      gesture.current = { kind: 'pan', x: rest.x, y: rest.y, vx: view.x, vy: view.y };
    }
  };
  const onKeyDown = (event) => {
    const step = 60;
    const keys = {
      '+': () => zoomAt(view.z * 1.3),
      '=': () => zoomAt(view.z * 1.3),
      '-': () => zoomAt(view.z / 1.3),
      0: () => setView({ z: 1, x: 0, y: 0 }),
      ArrowLeft: () => setView(fit(view.z, view.x + step, view.y)),
      ArrowRight: () => setView(fit(view.z, view.x - step, view.y)),
      ArrowUp: () => setView(fit(view.z, view.x, view.y + step)),
      ArrowDown: () => setView(fit(view.z, view.x, view.y - step)),
    };
    if (keys[event.key]) {
      event.preventDefault();
      keys[event.key]();
    }
  };

  const zoomed = view.z > 1.001;
  return (
    <div className="zi">
      <div
        ref={stage}
        className={`zi-stage${zoomed ? ' is-zoomed' : ''}`}
        tabIndex={0}
        role="group"
        aria-label={`${alt}. Zoomable: use plus and minus to zoom, arrow keys to move, 0 to reset.`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onDoubleClick={(event) =>
          zoomed ? setView({ z: 1, x: 0, y: 0 }) : zoomAt(2.5, event.clientX, event.clientY)
        }
        onKeyDown={onKeyDown}
      >
        <img
          src={src}
          alt={alt}
          draggable={false}
          style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.z})` }}
        />
      </div>
      <div className="zi-bar" role="toolbar" aria-label="Zoom controls">
        <button
          type="button"
          onClick={() => zoomAt(view.z / 1.4)}
          disabled={view.z <= MIN}
          aria-label="Zoom out"
        >
          −
        </button>
        <output aria-live="polite">{Math.round(view.z * 100)}%</output>
        <button
          type="button"
          onClick={() => zoomAt(view.z * 1.4)}
          disabled={view.z >= MAX}
          aria-label="Zoom in"
        >
          +
        </button>
        <button
          type="button"
          onClick={() => setView({ z: 1, x: 0, y: 0 })}
          disabled={!zoomed}
          className="zi-reset"
        >
          Reset
        </button>
      </div>
      <p className="zi-hint">Scroll or pinch to zoom · drag to move · double-click to zoom in</p>
    </div>
  );
}
