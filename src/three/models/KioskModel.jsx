import { useMemo } from 'react';
import * as THREE from 'three';
import { B, GlyphPlate, InstBoxes, LedBank, Ports } from '../parts.jsx';
import { M } from '../materials.js';
import Screen from '../Screen.jsx';
import { COLORS } from '../../theme.js';

// a five-step rating scale in the lab's own blue-to-cyan ramp (dim = poor, bright = excellent)
const BUTTONS = ['#1D4F9E', '#2468C9', '#318BFF', '#18B6E8', '#00D9FF'].map(
  (color) => new THREE.MeshBasicMaterial({ color, toneMapped: false }),
);
const BUTTON_X = [-0.6, -0.3, 0, 0.3, 0.6];
const BASE_FRONT = 0.65; // front face of the plinth

/**
 * Feedback kiosk: a floor-standing touchscreen with a five-star header and a row of rating
 * buttons on a blue-to-cyan scale, wired to the network from its plinth. Shows the Reviews section.
 */
export default function KioskModel() {
  const slots = useMemo(
    () => BUTTON_X.map((x) => ({ p: [x, 1.2, 0.612], s: [0.26, 0.26, 0.012] })),
    [],
  );
  const leds = useMemo(
    () => [
      { p: [0.3, 0.36, BASE_FRONT + 0.012], c: 'ok', mode: 'steady' },
      { p: [0.38, 0.36, BASE_FRONT + 0.012], c: 'cyan', mode: 'activity' },
      { p: [-0.8, 0.36, BASE_FRONT + 0.012], c: 'blue', mode: 'blink' },
    ],
    [],
  );

  return (
    <group>
      {/* base plate and plinth */}
      <B s={[2.1, 0.12, 1.7]} p={[0, 0.06, 0]} m={M.steelDark} rad={0.03} />
      <B s={[1.7, 0.5, 1.3]} p={[0, 0.37, 0]} m={M.steel} rad={0.04} />
      <B s={[1.7, 0.012, 0.012]} p={[0, 0.5, BASE_FRONT + 0.003]} m={M.trimAmber} />
      <Ports x0={0.55} y={0.3} z={BASE_FRONT + 0.006} count={1} step={0.2} w={0.14} h={0.1} />
      <LedBank leds={leds} deviceId="kiosk" />

      {/* column */}
      <B s={[0.4, 1.3, 0.3]} p={[0, 1.27, -0.1]} m={M.steel} />

      {/* rating shelf with five coloured buttons */}
      <B s={[1.7, 0.36, 0.5]} p={[0, 1.2, 0.35]} m={M.steelDark} rad={0.04} />
      <InstBoxes items={slots} material={M.black} />
      {BUTTON_X.map((x, i) => (
        <mesh
          key={x}
          position={[x, 1.2, 0.625]}
          rotation={[Math.PI / 2, 0, 0]}
          material={BUTTONS[i]}
        >
          <cylinderGeometry args={[0.1, 0.1, 0.05, 18]} />
        </mesh>
      ))}

      {/* touchscreen head, leaning back a little */}
      <group position={[0, 2.95, 0.05]} rotation={[-0.12, 0, 0]}>
        <B s={[1.8, 2.4, 0.18]} m={M.steelDark} rad={0.05} />
        <B s={[1.66, 2.26, 0.03]} p={[0, 0, 0.095]} m={M.bezel} />
        <B s={[1.8, 0.04, 0.2]} p={[0, 1.2, 0]} m={M.trimAmber} />
        <GlyphPlate kind="stars" color={COLORS.cyan} size={[1.5, 0.28]} p={[0, 0.94, 0.112]} />
        <Screen id="kiosk" size={[1.5, 1.7]} position={[0, -0.18, 0.112]} res={512} />
      </group>
    </group>
  );
}
