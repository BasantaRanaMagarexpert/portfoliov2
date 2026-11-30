import { useSyncExternalStore } from 'react';

/**
 * A tiny external store for everything the 3D lab and the interface share.
 * It works without a provider, can be read inside the 3D render loop with getState(),
 * and components subscribe to just the slice they need with useLab(selector).
 *
 *  loading         true until the 3D scene has rendered its first frames
 *  phase           intro | overview | focusing | viewing | transferring | returning
 *  webgl           false when the browser cannot show the 3D scene
 *  viewport        { vw, vh, aspect, layout } layout is 'side' (panel on the right) or 'sheet'
 *  selectedDevice  id of the opened device, or null for the overview
 *  section         id of the portfolio section shown in the panel, or null
 *  hoveredDevice   id of the device under the pointer
 *  panelVisible    whether the device interface is shown
 *  panelMounted    whether the panel is still in the page (it stays until its exit animation ends)
 *  transfer        data about the running transfer, or null
 *  screens         { [deviceId]: { mode, title, progress, sent, total } } what each screen shows
 */
const initial = {
  loading: true,
  phase: 'intro',
  webgl: true,
  viewport: { vw: 1280, vh: 720, aspect: 16 / 9, layout: 'side' },
  selectedDevice: null,
  section: null,
  hoveredDevice: null,
  panelVisible: false,
  panelMounted: false,
  transfer: null,
  screens: {},
};

let state = initial;
const listeners = new Set();

export const getState = () => state;

export function setState(patch) {
  const next = typeof patch === 'function' ? patch(state) : patch;
  state = { ...state, ...next };
  listeners.forEach((listener) => listener());
}

export const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

/** Subscribe to a slice of the store. The selector must return a primitive or a stable reference. */
export function useLab(selector) {
  return useSyncExternalStore(
    subscribe,
    () => selector(state),
    () => selector(initial),
  );
}

/** Phases in which the visitor may hover and click devices. */
export const isInteractivePhase = (phase) => phase === 'overview' || phase === 'viewing';
