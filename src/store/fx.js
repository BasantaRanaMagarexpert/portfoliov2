import { DEVICES } from '../data/lab.js';

/**
 * Fast-changing values that the 3D scene reads every frame. They are plain mutable
 * objects, so GSAP can animate them without re-rendering React.
 */
export const fx = {
  /** Camera position (p*) and look-at target (t*). The camera rig copies this each frame. */
  cam: { px: 0, py: 12, pz: 24, tx: 0, ty: 1, tz: -1 },
  /** The saved overview view. Closing a device always returns the camera exactly here. */
  overview: { px: 0, py: 12, pz: 24, tx: 0, ty: 1, tz: -1 },
  /** The packet in flight: cable id, direction (1 = device to switch, -1 = switch to device), progress 0-1. */
  leg: { cable: null, dir: 1, p: 0 },
  /** Cables whose leg is finished and which stay lit until the transfer ends: { [cableId]: 1 } */
  lit: {},
  /** Multiplier for cable illumination, faded to 0 at the end of a transfer. */
  fade: 1,
  /** Brief brightness pulses on devices: { [deviceId]: 0-1 } */
  flash: Object.fromEntries(Object.keys(DEVICES).map((id) => [id, 0])),
  /** True while a transfer is running. */
  active: false,
  /** Pointer position in normalised device coordinates, for the subtle camera drift. */
  mouse: { x: 0, y: 0 },
};

export function resetFx() {
  fx.leg.cable = null;
  fx.leg.p = 0;
  fx.lit = {};
  fx.fade = 1;
  fx.active = false;
  Object.keys(fx.flash).forEach((key) => {
    fx.flash[key] = 0;
  });
}
