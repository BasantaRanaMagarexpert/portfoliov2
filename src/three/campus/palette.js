import * as THREE from 'three';
import { CAMPUS, SCENE } from '../../theme.js';
import { getTheme } from '../../store/theme.js';

/**
 * Dimensions of the building around the lab, in the same world units as the devices.
 * The lab hall is x -26..26, from the back glass wall (z = -14.9) towards the camera. Behind that wall is the
 * wider office: corridor, meeting rooms and workstations, then a window wall at OFFICE_END.
 */
export const HALL = { half: 26, back: -14.9, front: 72, height: 12 };
export const OFFICE_END = -56;

const std = (color, metalness, roughness, extra = {}) =>
  new THREE.MeshStandardMaterial({ color, metalness, roughness, ...extra });

/** Shared materials of the campus. The lab devices keep their own (src/three/materials.js). */
export const A = {
  // a little self-light stands in for the daylight bounced around a white room
  white: std('#F6F7F8', 0, 0.55, { emissive: '#FFFFFF', emissiveIntensity: 0.22 }),
  wall: std(CAMPUS.coolWhite, 0, 0.8),
  silver: std('#C9CED6', 0.85, 0.3),
  silverLight: std('#EEF0F3', 0.35, 0.42),
  deskTop: std('#EEF2F7', 0, 0.5),
  wood: std('#D3DCE8', 0, 0.55),
  screen: std('#1A222D', 0.3, 0.35),
  chair: std('#8A96A6', 0, 0.85),
  chairDark: std('#3B4656', 0, 0.8),
  sofa: std('#AEB8C6', 0, 0.9),
  pot: std('#F0F3F7', 0, 0.45),
  trunk: std('#5B6778', 0, 0.8), // slate, to sit with the teal foliage
  leaf: std('#FFFFFF', 0, 0.75), // tinted per instance
  blueLine: new THREE.MeshBasicMaterial({ color: SCENE.light.line, toneMapped: false }),
  light: new THREE.MeshBasicMaterial({ color: '#FFFFFF', toneMapped: false }),
};

/**
 * Colours of the shared campus materials for each theme. Light is the bright white campus; dark is the same building
 * at night in deep navy with cyan light strips. The materials are shared objects (merged meshes keep pointing at
 * them), so switching theme just rewrites their colours.
 */
const LOOK = {
  light: {
    white: ['#F6F7F8', '#FFFFFF', 0.22],
    wall: [CAMPUS.coolWhite],
    silver: ['#C9CED6'],
    silverLight: ['#EEF0F3'],
    deskTop: ['#EEF2F7'],
    wood: ['#D3DCE8'],
    screen: ['#1A222D'],
    chair: ['#8A96A6'],
    chairDark: ['#3B4656'],
    sofa: ['#AEB8C6'],
    pot: ['#F0F3F7'],
  },
  dark: {
    white: ['#172942', '#0E2747', 0.5],
    wall: ['#13223A'],
    silver: ['#5F7592'],
    silverLight: ['#8CA1BD'],
    deskTop: ['#1C2E48'],
    wood: ['#243A5C'],
    screen: ['#0A1220'],
    chair: ['#34475F'],
    chairDark: ['#17233A'],
    sofa: ['#2A3D5B'],
    pot: ['#22344D'],
  },
};

export function applyCampusMaterials(mode) {
  const look = LOOK[mode] || LOOK.dark;
  Object.entries(look).forEach(([name, [color, emissive, intensity]]) => {
    const material = A[name];
    if (!material) return;
    material.color.set(color);
    if (emissive) {
      material.emissive.set(emissive);
      material.emissiveIntensity = intensity;
    }
  });
  A.blueLine.color.set(SCENE[mode].line);
}

applyCampusMaterials(getTheme());
