import * as THREE from 'three';
import { COLORS } from '../theme.js';

const std = (color, metalness, roughness, extra = {}) =>
  new THREE.MeshStandardMaterial({ color, metalness, roughness, ...extra });

/**
 * Shared materials. Device.jsx clones the standard ones per device, so lighting up one device
 * on hover never affects another.
 */
export const M = {
  steel: std('#2A384C', 0.78, 0.4), // chassis, dark blue-grey steel
  steelDark: std('#17212F', 0.7, 0.5),
  alu: std('#8C9DB3', 0.88, 0.36), // brushed aluminium
  aluLight: std('#C3CFDF', 0.8, 0.4),
  black: std('#04070C', 0.15, 0.75), // port openings, vents
  plastic: std('#1E2A3A', 0.1, 0.55),
  bezel: std('#05090F', 0.4, 0.35),
  deskTop: std('#1D3049', 0.18, 0.5),
  deskLeg: std('#0F1824', 0.7, 0.45),
  rubber: std('#0A0F16', 0, 0.92),
  cable: std('#1B58B3', 0.1, 0.5), // blue Ethernet jacket
  plug: std('#B9C8DA', 0.1, 0.25, { transparent: true, opacity: 0.88 }),
  glass: std('#0B1728', 0.3, 0.08, { transparent: true, opacity: 0.4 }),
  // unlit materials that stay bright
  trim: new THREE.MeshBasicMaterial({ color: COLORS.cyan, toneMapped: false }),
  trimBlue: new THREE.MeshBasicMaterial({ color: COLORS.blue, toneMapped: false }),
  trimAmber: new THREE.MeshBasicMaterial({ color: COLORS.blue, toneMapped: false }), // feedback kiosk accent (electric blue)
  trimGreen: new THREE.MeshBasicMaterial({ color: COLORS.cyan, toneMapped: false }), // IP phone accent (cyan)
  white: new THREE.MeshBasicMaterial({ color: '#FFFFFF', toneMapped: false }),
  led: new THREE.MeshBasicMaterial({ color: '#FFFFFF', toneMapped: false }),
};

/**
 * Colours of the small status LEDs on the devices. The lab's lights stay in the primary / secondary pair, so a
 * link light is cyan like the cables and the interface. warn and err exist for a real alarm but are not used by
 * any device today (green, amber and red are kept for status text and badges only).
 */
export const LED_COLORS = {
  ok: COLORS.cyan,
  cyan: COLORS.cyan,
  ice: COLORS.ice,
  blue: COLORS.blue,
  warn: COLORS.warn,
  err: COLORS.err,
};
