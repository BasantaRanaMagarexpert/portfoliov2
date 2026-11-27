import { useMemo } from 'react';
import { B, InstBoxes, LedBank, Ports } from '../parts.jsx';
import { M } from '../materials.js';
import { DESK_Y, Desk, Monitor } from './shared.jsx';

/** Main desktop: desk, monitor, keyboard, mouse and a tower PC. Shows the Home section. */
export default function DesktopModel() {
  const keys = useMemo(() => {
    const items = [];
    for (let r = 0; r < 4; r++) {
      for (let i = 0; i < 12; i++) {
        items.push({ p: [-0.97 + i * 0.1, DESK_Y + 0.045, 0.43 + r * 0.095], s: [0.08, 0.016, 0.075] });
      }
    }
    return items;
  }, []);
  const vents = useMemo(
    () => Array.from({ length: 8 }, (_, i) => ({ p: [1.5, 2.9 - i * 0.085, 0.857], s: [0.6, 0.02, 0.006] })),
    [],
  );
  const leds = useMemo(
    () => [
      { p: [1.78, 3.2, 0.858], c: 'ok', mode: 'steady', s: [0.05, 0.05, 0.012] },
      { p: [1.66, 3.2, 0.858], c: 'cyan', mode: 'activity', s: [0.05, 0.05, 0.012] },
    ],
    [],
  );

  return (
    <group>
      <Desk w={3.8} d={1.8} />
      <Monitor id="desktop" p={[-0.45, DESK_Y, -0.2]} />

      {/* keyboard and mouse */}
      <B s={[1.3, 0.04, 0.46]} p={[-0.45, DESK_Y + 0.02, 0.55]} m={M.plastic} rad={0.012} />
      <InstBoxes items={keys} material={M.steelDark} />
      <B s={[0.2, 0.05, 0.3]} p={[0.5, DESK_Y + 0.025, 0.55]} m={M.plastic} rad={0.02} />

      {/* tower PC */}
      <B s={[0.85, 1.8, 1.7]} p={[1.5, DESK_Y + 0.9, 0]} m={M.steel} rad={0.04} />
      <B s={[0.7, 1.55, 0.02]} p={[1.5, DESK_Y + 0.95, 0.855]} m={M.steelDark} />
      <InstBoxes items={vents} material={M.black} />
      <B s={[0.02, 1.2, 0.02]} p={[1.15, DESK_Y + 0.95, 0.865]} m={M.trim} />
      <Ports x0={1.25} y={1.95} z={0.862} count={1} step={0.2} w={0.14} h={0.1} />
      <LedBank leds={leds} deviceId="desktop" />
    </group>
  );
}
