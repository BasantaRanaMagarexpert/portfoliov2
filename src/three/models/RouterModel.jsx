import { useMemo } from 'react';
import { B, Cyl, LabelPlate, LedBank, Ports, ledRow } from '../parts.jsx';
import { M } from '../materials.js';
import { DESK_Y, Monitor } from './shared.jsx';

const FRONT = 0.675; // front face of the router chassis

/** Enterprise router on a lab bench with a console monitor. Shows Technical Skills. */
export default function RouterModel() {
  const leds = useMemo(
    () => [
      ...ledRow(-1.2, 1.93, FRONT + 0.008, 8, 0.16, (i) => (i === 5 ? 'blue' : 'ok'), (i) => (i % 2 ? 'activity' : 'steady')),
      { p: [0.3, 1.68, FRONT + 0.008], c: 'ok', mode: 'steady' },
    ],
    [],
  );

  return (
    <group>
      {/* bench */}
      <B s={[3.8, 0.1, 1.7]} p={[0, 1.5, 0]} m={M.deskTop} rad={0.02} />
      {[
        [-1.75, -0.7],
        [1.75, -0.7],
        [-1.75, 0.7],
        [1.75, 0.7],
      ].map(([x, z]) => (
        <B key={`${x}${z}`} s={[0.08, 1.5, 0.08]} p={[x, 0.75, z]} m={M.deskLeg} />
      ))}
      <B s={[3.6, 0.06, 1.5]} p={[0, 0.55, 0]} m={M.deskLeg} />

      {/* under the bench: a UPS and a coil of spare cable */}
      <B s={[1.2, 0.4, 1.0]} p={[-1.0, 0.78, 0]} m={M.steelDark} />
      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[1.0, 0.68 + i * 0.07, 0]} rotation={[Math.PI / 2, 0, 0]} material={M.cable}>
          <torusGeometry args={[0.34, 0.035, 8, 28]} />
        </mesh>
      ))}

      {/* router chassis */}
      <B s={[2.0, 0.42, 1.35]} p={[-0.6, 1.76, 0]} m={M.steel} />
      <B s={[2.0, 0.03, 1.35]} p={[-0.6, 1.985, 0]} m={M.aluLight} />
      <B s={[2.0, 0.012, 0.01]} p={[-0.6, 1.95, FRONT + 0.003]} m={M.trim} />
      <Ports x0={-1.17} y={1.83} z={FRONT + 0.006} count={4} step={0.165} rows={2} rowStep={0.15} w={0.12} h={0.09} />
      <Ports x0={0.1} y={1.83} z={FRONT + 0.006} count={2} step={0.15} rows={2} rowStep={0.15} w={0.11} h={0.08} />
      <LabelPlate text="EDGE-RTR-01" size={[0.62, 0.15]} p={[-0.05, 1.68, FRONT + 0.007]} />
      <LedBank leds={leds} deviceId="router" />

      {/* console monitor */}
      <Monitor id="router" p={[1.05, DESK_Y, -0.1]} w={1.7} h={1.05} res={512} />
      <Cyl r={0.04} h={0.2} p={[0.45, DESK_Y + 0.1, 0.5]} m={M.rubber} seg={10} />
    </group>
  );
}
