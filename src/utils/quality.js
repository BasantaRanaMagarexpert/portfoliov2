import { isLowPower } from './helpers.js';

/**
 * Quality tiers for the 3D scene. The lab starts on the tier that suits the device and then
 * steps down on its own if the frame rate stays low (see src/three/Lab.jsx).
 *
 *  dpr         pixel ratio range for the canvas (the biggest single cost on high-resolution screens)
 *  shadows     false | 'percentage' | 'soft'. The shadow map is drawn once, because the lab is static.
 *  shadowSize  resolution of that one shadow map
 *  reflector   true draws the mirror floor, which renders the whole scene a second time every frame
 *  antialias   multisampling. It can only be chosen when the canvas is created.
 *  sparkles    number of dust particles (no longer drawn: the bright campus has no dust)
 *  people      how many of the people in the distant office are drawn (src/three/campus/People.jsx)
 *
 * Shadows and antialiasing follow the tier the lab *started* on, because changing them later would
 * recompile every material. Stepping down at run time only changes the pixel ratio, the mirror
 * floor and the dust, which can all be switched without a hitch.
 */
export const TIERS = ['high', 'medium', 'low', 'minimal'];

export const QUALITY = {
  high: {
    dpr: [1, 1.5],
    shadows: 'soft',
    shadowSize: 2048,
    reflector: true,
    antialias: true,
    sparkles: 70,
    people: 9,
  },
  medium: {
    dpr: [1, 1.25],
    shadows: 'percentage',
    shadowSize: 1024,
    reflector: false,
    antialias: true,
    sparkles: 40,
    people: 6,
  },
  low: {
    dpr: [1, 1.25],
    shadows: false,
    shadowSize: 512,
    reflector: false,
    antialias: false,
    sparkles: 25,
    people: 4,
  },
  minimal: {
    dpr: [1, 1],
    shadows: false,
    shadowSize: 512,
    reflector: false,
    antialias: false,
    sparkles: 12,
    people: 2,
  },
};

/** The next tier down, or the same one when there is nothing lower. */
export const lowerTier = (tier, steps = 1) =>
  TIERS[Math.min(TIERS.length - 1, TIERS.indexOf(tier) + steps)];

/**
 * Pick the starting tier. Visiting the site with `?quality=high|medium|low|minimal` forces one tier
 * and turns the automatic step-down off, which is handy for testing and comparing.
 * Returns { tier, locked }.
 */
export function detectQuality() {
  const forced = new URLSearchParams(window.location.search).get('quality');
  if (TIERS.includes(forced)) return { tier: forced, locked: true };

  const nav = window.navigator;
  const cores = nav.hardwareConcurrency || 4;
  const memory = nav.deviceMemory || 8; // GB, only reported by Chromium browsers
  const saveData = !!(nav.connection && nav.connection.saveData);

  if (isLowPower() || cores <= 2 || memory <= 2 || saveData) return { tier: 'low', locked: false };
  if (cores <= 4 && memory <= 4) return { tier: 'medium', locked: false };
  return { tier: 'high', locked: false };
}
