import { useMemo } from 'react';
import { B, InstBoxes, LedBank, Ports } from '../parts.jsx';
import { M } from '../materials.js';
import { DESK_Y, Desk, Monitor } from './shared.jsx';

/** Monitoring workstation: three monitors, keyboard, mini PC and a status light. Shows Experience, Reviews and Contact. */
export default function WorkstationModel() {
  const keys = useMemo(() => {
    const items = [];
    for (let r = 0; r < 4; r++) {
      for (let i = 0; i < 11; i++) {
        items.push({ p: [-0.7 + i * 0.1, DESK_Y + 0.045, 0.43 + r * 0.085], s: [0.08, 0.016, 0.07] });
      }
    }
    return items;
  }, []);
  const leds = useMemo(
    () => [
      { p: [-2.4, DESK_Y + 0.62, -0.55], c: 'blue', mode: 'dim', s: [0.13, 0.13, 0.13] },
      { p: [-2.4, DESK_Y + 0.46, -0.55], c: 'ice', mode: 'dim', s: [0.13, 0.13, 0.13] },
      { p: [-2.4, DESK_Y + 0.3, -0.55], c: 'ok', mode: 'steady', s: [0.13, 0.13, 0.13] },
      { p: [1.9, DESK_Y + 0.2, 0.962], c: 'ok', mode: 'steady' },
      { p: [1.8, DESK_Y + 0.2, 0.962], c: 'cyan', mode: 'activity' },
    ],
    [],
  );

  return (
    <group>
      <Desk w={5.4} d={1.9} />

      {/* three monitors: the centre one shows the open section */}
      <Monitor id="monitor" p={[0, DESK_Y, -0.35]} w={2.3} h={1.35} />
      <Monitor id="monitor" p={[-1.95, DESK_Y, -0.1]} ry={0.5} w={1.6} h={1.0} variant="noc" seed={1} res={512} />
      <Monitor id="monitor" p={[1.95, DESK_Y, -0.1]} ry={-0.5} w={1.6} h={1.0} variant="noc" seed={3.5} res={512} />

      {/* keyboard and mouse */}
      <B s={[1.2, 0.04, 0.42]} p={[-0.2, DESK_Y + 0.02, 0.55]} m={M.plastic} rad={0.012} />
      <InstBoxes items={keys} material={M.steelDark} />
      <B s={[0.18, 0.05, 0.28]} p={[0.65, DESK_Y + 0.025, 0.55]} m={M.plastic} rad={0.02} />

      {/* mini PC with the network port */}
      <B s={[0.7, 0.3, 0.7]} p={[1.6, DESK_Y + 0.15, 0.6]} m={M.steel} rad={0.02} />
      <Ports x0={1.6} y={1.66} z={0.956} count={1} step={0.2} w={0.14} h={0.1} />

      {/* status tower light */}
      <B s={[0.05, 0.3, 0.05]} p={[-2.4, DESK_Y + 0.15, -0.55]} m={M.steelDark} />
      <LedBank leds={leds} deviceId="monitor" />
    </group>
  );
}
