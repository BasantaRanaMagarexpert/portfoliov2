import { useMemo } from 'react';
import { B, LabelPlate, LedBank, Ports, ledRow } from '../parts.jsx';
import { M } from '../materials.js';
import Screen from '../Screen.jsx';
import { Monitor } from './shared.jsx';

const FRONT = 0.7; // front face of the switch
const portX = (i) => -0.92 + i * 0.165;

/** Cisco-style 24-port switch in a two-post relay rack, with a status display on top. Shows Projects. */
export default function CoreSwitchModel() {
  const patchLeds = useMemo(() => ledRow(-1.25, 1.42, 0.765, 16, 0.165, 'ok', 'activity'), []);
  const leds = useMemo(
    () => [
      ...ledRow(portX(0), 2.115, FRONT + 0.008, 12, 0.165, (i) => (i % 7 === 3 ? 'warn' : 'ok'), (i) => (i % 3 === 0 ? 'steady' : 'activity')),
      ...ledRow(portX(0), 1.785, FRONT + 0.008, 12, 0.165, 'ok', 'activity'),
      { p: [-1.4, 2.12, FRONT + 0.008], c: 'ok', mode: 'steady' },
      { p: [-1.32, 2.12, FRONT + 0.008], c: 'cyan', mode: 'blink' },
      { p: [0.45, 0.5, 0.66], c: 'ok', mode: 'steady' },
    ],
    [],
  );

  return (
    <group>
      {/* two-post relay rack */}
      <B s={[3.2, 0.08, 1.7]} p={[0, 0.04, 0]} m={M.steelDark} />
      {[
        [-1.5, -0.7],
        [1.5, -0.7],
        [-1.5, 0.7],
        [1.5, 0.7],
      ].map(([x, z]) => (
        <B key={`${x}${z}`} s={[0.1, 2.9, 0.1]} p={[x, 1.53, z]} m={M.steelDark} />
      ))}
      <B s={[3.2, 0.08, 1.7]} p={[0, 2.98, 0]} m={M.steelDark} />

      {/* power unit, cable management and patch panel */}
      <B s={[2.9, 0.6, 1.3]} p={[0, 0.4, 0]} m={M.steel} />
      <B s={[2.9, 0.16, 0.4]} p={[0, 0.95, 0.55]} m={M.black} />
      <B s={[2.9, 0.3, 0.3]} p={[0, 1.25, 0.6]} m={M.black} />
      <Ports x0={-1.25} y={1.3} z={0.755} count={16} step={0.165} rows={2} rowStep={0.12} w={0.12} h={0.08} />
      <LedBank leds={patchLeds} deviceId="switch" />
      <B s={[2.9, 0.16, 0.4]} p={[0, 1.58, 0.55]} m={M.black} />

      {/* the switch */}
      <B s={[2.9, 0.42, 1.3]} p={[0, 1.95, 0.05]} m={M.steel} />
      <B s={[2.9, 0.03, 1.3]} p={[0, 2.175, 0.05]} m={M.aluLight} />
      <B s={[2.9, 0.012, 0.01]} p={[0, 2.155, FRONT + 0.003]} m={M.trim} />
      <Ports x0={portX(0)} y={2.03} z={FRONT + 0.006} count={12} step={0.165} rows={2} rowStep={0.16} w={0.12} h={0.09} />
      <Ports x0={1.08} y={2.03} z={FRONT + 0.006} count={3} step={0.14} rows={2} rowStep={0.16} w={0.11} h={0.08} />
      <LabelPlate text="CORE-SW-01" size={[0.62, 0.15]} p={[-1.17, 2.05, FRONT + 0.007]} />
      <Screen id="switch" size={[0.62, 0.22]} position={[-1.17, 1.85, FRONT + 0.008]} variant="lcd" res={256} />
      <LedBank leds={leds} deviceId="switch" />

      {/* status display on top */}
      <B s={[0.16, 0.4, 0.12]} p={[0, 3.2, -0.1]} m={M.steelDark} />
      <Monitor id="switch" p={[0, 3.36, -0.05]} stand={false} w={2.4} h={1.35} tilt={-0.12} res={640} />
    </group>
  );
}
