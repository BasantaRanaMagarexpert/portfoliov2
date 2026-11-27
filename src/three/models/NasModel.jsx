import { useMemo } from 'react';
import { B, InstBoxes, LabelPlate, LedBank, Ports } from '../parts.jsx';
import { M } from '../materials.js';
import Screen from '../Screen.jsx';
import { Monitor } from './shared.jsx';

const FRONT = 0.7;

/** Network storage: rack NAS, expansion unit and a tower NAS on a shelf. Shows Certifications. */
export default function NasModel() {
  const bays = useMemo(() => {
    const items = [];
    [1.52, 0.585].forEach((y) => {
      for (let i = 0; i < 8; i++) items.push({ p: [-1.35 + i * 0.17, y, FRONT + 0.004], s: [0.15, 0.24, 0.012] });
    });
    // tower NAS: four vertical bays
    for (let i = 0; i < 4; i++) items.push({ p: [-0.5, 2.28 + i * 0.2, 0.604], s: [0.56, 0.16, 0.012] });
    return items;
  }, []);
  const leds = useMemo(() => {
    const list = [];
    for (let i = 0; i < 8; i++) {
      list.push({ p: [-1.35 + i * 0.17, 1.675, FRONT + 0.01], c: 'ok', mode: i % 3 === 0 ? 'activity' : 'steady' });
      list.push({ p: [-1.35 + i * 0.17, 0.74, FRONT + 0.01], c: 'cyan', mode: 'activity' });
    }
    for (let i = 0; i < 4; i++) list.push({ p: [-0.18, 2.28 + i * 0.2, 0.61], c: i === 2 ? 'warn' : 'ok', mode: 'blink' });
    return list;
  }, []);

  return (
    <group>
      {/* shelf unit */}
      {[-1.55, 0.55].flatMap((x) =>
        [-0.75, 0.75].map((z) => <B key={`${x}${z}`} s={[0.07, 2.8, 0.07]} p={[x, 1.4, z]} m={M.steelDark} />),
      )}
      {[0.3, 1.2, 2.1].map((y) => (
        <B key={y} s={[2.2, 0.05, 1.65]} p={[-0.5, y, 0]} m={M.steelDark} />
      ))}

      {/* expansion unit (bottom) and rack NAS (middle) */}
      <B s={[1.9, 0.5, 1.4]} p={[-0.5, 0.555, 0]} m={M.steel} />
      <B s={[1.9, 0.5, 1.4]} p={[-0.5, 1.475, 0]} m={M.steel} />
      <B s={[1.9, 0.02, 1.4]} p={[-0.5, 1.735, 0]} m={M.aluLight} />
      <Ports x0={-1.1} y={1.3} z={FRONT + 0.006} count={2} step={0.17} w={0.12} h={0.09} />
      <LabelPlate text="NAS-01" size={[0.5, 0.14]} p={[-0.2, 1.3, FRONT + 0.007]} />
      <Screen id="nas" size={[0.5, 0.2]} position={[0.12, 1.5, FRONT + 0.008]} variant="lcd" res={256} />

      {/* tower NAS (top) */}
      <B s={[0.75, 1.0, 1.2]} p={[-0.5, 2.625, 0]} m={M.steel} rad={0.03} />
      <B s={[0.7, 0.9, 0.01]} p={[-0.5, 2.625, 0.602]} m={M.steelDark} />
      <InstBoxes items={bays} material={M.black} />
      <LedBank leds={leds} deviceId="nas" />

      {/* console cart with monitor */}
      <B s={[1.9, 0.08, 1.2]} p={[1.65, 1.1, 0.1]} m={M.deskTop} />
      {[
        [0.8, -0.4],
        [2.5, -0.4],
        [0.8, 0.6],
        [2.5, 0.6],
      ].map(([x, z]) => (
        <B key={`${x}${z}`} s={[0.07, 1.1, 0.07]} p={[x, 0.55, z]} m={M.deskLeg} />
      ))}
      <Monitor id="nas" p={[1.65, 1.14, 0.0]} w={1.6} h={1.0} res={512} />
    </group>
  );
}
