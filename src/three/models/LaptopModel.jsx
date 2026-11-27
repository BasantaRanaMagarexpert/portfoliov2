import { useMemo } from 'react';
import { B, InstBoxes, LedBank } from '../parts.jsx';
import { M } from '../materials.js';
import Screen from '../Screen.jsx';
import { DESK_Y, Desk } from './shared.jsx';

/** A professional laptop on a small desk, wired to the network with an adapter. Shows Education. */
export default function LaptopModel() {
  const baseY = DESK_Y + 0.035;
  const keys = useMemo(() => {
    const items = [];
    for (let r = 0; r < 5; r++) {
      for (let i = 0; i < 13; i++) {
        items.push({ p: [-0.84 + i * 0.14, baseY + 0.045, -0.36 + r * 0.13], s: [0.11, 0.016, 0.1] });
      }
    }
    return items;
  }, [baseY]);
  const leds = useMemo(() => [{ p: [-1.1, DESK_Y + 0.1, 0.34], c: 'ok', mode: 'activity', s: [0.04, 0.04, 0.04] }], []);

  return (
    <group>
      <Desk w={3.0} d={1.5} />

      {/* laptop base, keyboard and trackpad */}
      <B s={[2.0, 0.07, 1.35]} p={[0, baseY, 0.1]} m={M.alu} rad={0.025} />
      <B s={[1.9, 0.012, 0.8]} p={[0, baseY + 0.036, -0.17]} m={M.black} />
      <InstBoxes items={keys} material={M.steelDark} />
      <B s={[0.62, 0.008, 0.38]} p={[0, baseY + 0.038, 0.45]} m={M.steelDark} />

      {/* lid with the screen */}
      <group position={[0, baseY + 0.03, -0.575]} rotation={[-0.27, 0, 0]}>
        <B s={[2.0, 1.3, 0.05]} p={[0, 0.65, 0]} m={M.alu} rad={0.02} />
        <B s={[1.92, 1.22, 0.01]} p={[0, 0.65, 0.027]} m={M.bezel} />
        <Screen id="laptop" size={[1.84, 1.14]} position={[0, 0.65, 0.034]} res={512} />
      </group>

      {/* Ethernet adapter */}
      <B s={[0.22, 0.06, 0.16]} p={[-1.1, DESK_Y + 0.08, 0.25]} m={M.black} />
      <LedBank leds={leds} deviceId="laptop" />

      {/* notebooks */}
      <B s={[0.8, 0.07, 1.0]} p={[1.05, DESK_Y + 0.035, 0.2]} r={[0, 0.2, 0]} m={M.cable} />
      <B s={[0.78, 0.06, 0.98]} p={[1.05, DESK_Y + 0.1, 0.2]} r={[0, 0.12, 0]} m={M.steelDark} />
    </group>
  );
}
