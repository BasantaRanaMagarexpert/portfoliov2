import { useMemo } from 'react';
import { B, Cyl, InstBoxes, LabelPlate, LedBank, Ports, ledRow } from '../parts.jsx';
import { M } from '../materials.js';
import Screen from '../Screen.jsx';

const SERVERS = [1.2, 1.41, 1.62, 1.83, 2.04, 3.72, 3.93];
const FRONT = 1.0; // z of the equipment front plane

/** Enterprise server rack with a pulled-out console showing the About Me section. */
export default function ServerRackModel() {
  const bays = useMemo(() => {
    const items = [];
    SERVERS.forEach((y) => {
      for (let i = 0; i < 8; i++) items.push({ p: [-0.7 + i * 0.17, y, FRONT + 0.004], s: [0.14, 0.1, 0.012] });
    });
    return items;
  }, []);
  const handles = useMemo(
    () => SERVERS.map((y) => ({ p: [0.74, y, FRONT + 0.005], s: [0.22, 0.09, 0.012] })),
    [],
  );
  const slits = useMemo(
    () => Array.from({ length: 6 }, (_, i) => ({ p: [-0.3, 0.9 - i * 0.1, FRONT + 0.004], s: [1.0, 0.025, 0.01] })),
    [],
  );
  const leds = useMemo(() => {
    const list = [];
    SERVERS.forEach((y, i) => {
      list.push({ p: [0.62, y + 0.03, FRONT + 0.012], c: 'ok', mode: 'steady' });
      list.push({ p: [0.62, y - 0.03, FRONT + 0.012], c: i % 3 === 0 ? 'blue' : 'cyan', mode: 'activity' });
    });
    list.push(...ledRow(-0.78, 4.485, FRONT + 0.006, 12, 0.14, (i) => (i % 5 === 4 ? 'blue' : 'ok'), 'activity'));
    list.push({ p: [0.75, 0.9, FRONT + 0.01], c: 'ok', mode: 'steady' });
    return list;
  }, []);

  return (
    <group>
      {/* frame */}
      <B s={[2.1, 0.2, 2.3]} p={[0, 0.1, 0]} m={M.steelDark} />
      {[
        [-0.98, -1.08],
        [0.98, -1.08],
        [-0.98, 1.08],
        [0.98, 1.08],
      ].map(([x, z]) => (
        <B key={`${x}${z}`} s={[0.1, 4.6, 0.1]} p={[x, 2.5, z]} m={M.steelDark} />
      ))}
      <B s={[2.1, 0.1, 2.3]} p={[0, 4.85, 0]} m={M.steelDark} />
      {[-0.5, 0.5].map((x) => (
        <Cyl key={x} r={0.36} h={0.02} p={[x, 4.905, 0]} m={M.black} seg={28} />
      ))}
      <B s={[0.04, 4.6, 2.2]} p={[-1.04, 2.5, 0]} m={M.steelDark} />
      <B s={[0.04, 4.6, 2.2]} p={[1.04, 2.5, 0]} m={M.steelDark} />
      <B s={[2.0, 4.6, 0.04]} p={[0, 2.5, -1.12]} m={M.steelDark} />
      <B s={[0.05, 4.5, 0.06]} p={[-0.9, 2.5, 0.98]} m={M.steelDark} />
      <B s={[0.05, 4.5, 0.06]} p={[0.9, 2.5, 0.98]} m={M.steelDark} />
      <LabelPlate text="SRV-RACK-01" size={[0.9, 0.16]} p={[0, 4.72, 1.1]} />
      <B s={[2.1, 0.03, 0.03]} p={[0, 4.78, 1.1]} m={M.trim} />

      {/* UPS */}
      <B s={[1.78, 0.76, 1.9]} p={[0, 0.68, 0.05]} m={M.steel} />
      <InstBoxes items={slits} material={M.black} />

      {/* servers */}
      {SERVERS.map((y) => (
        <B key={y} s={[1.78, 0.18, 1.9]} p={[0, y, 0.05]} m={M.steel} />
      ))}
      <InstBoxes items={bays} material={M.black} />
      <InstBoxes items={handles} material={M.alu} />

      {/* blanking plate */}
      <B s={[1.78, 0.18, 0.2]} p={[0, 2.25, 0.92]} m={M.black} />

      {/* pulled-out console: tray, keyboard and the screen */}
      <B s={[1.8, 0.1, 1.35]} p={[0, 2.45, 1.45]} m={M.steel} />
      <B s={[1.5, 0.04, 0.5]} p={[0, 2.52, 1.7]} m={M.plastic} />
      <group position={[0, 2.5, 0.85]} rotation={[-0.2, 0, 0]}>
        <B s={[1.8, 1.15, 0.06]} p={[0, 0.575, 0]} m={M.bezel} rad={0.02} />
        <Screen id="rack" size={[1.68, 1.03]} position={[0, 0.575, 0.034]} res={512} />
      </group>

      {/* patch panel and top-of-rack switch */}
      <B s={[1.78, 0.2, 0.3]} p={[0, 4.18, 0.88]} m={M.black} />
      <Ports x0={-0.78} y={4.215} z={1.036} count={12} step={0.14} rows={2} rowStep={0.075} w={0.1} h={0.06} />
      <B s={[1.78, 0.2, 1.2]} p={[0, 4.42, 0.4]} m={M.steel} />
      <Ports x0={-0.8} y={4.43} z={1.004} count={12} step={0.14} w={0.1} h={0.065} />

      <LedBank leds={leds} deviceId="rack" />
    </group>
  );
}
