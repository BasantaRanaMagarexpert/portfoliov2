import { useMemo } from 'react';
import { B, Cyl, GlyphPlate, InstBoxes, LedBank, Ports } from '../parts.jsx';
import { M } from '../materials.js';
import Screen from '../Screen.jsx';
import { COLORS } from '../../theme.js';
import { DESK_Y, Desk, Monitor } from './shared.jsx';

/**
 * IP phone: a desk phone with handset, keypad and LCD, a wall display on a pole, a headset on its
 * stand and an Ethernet box that feeds the phone. Shows the Contact section.
 */
export default function PhoneModel() {
  const keys = useMemo(() => {
    const items = [];
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 3; c++) {
        items.push({ p: [0.3 + c * 0.17, 0.155, 0.02 + r * 0.14], s: [0.13, 0.03, 0.1] });
      }
    }
    return items;
  }, []);
  const leds = useMemo(
    () => [
      { p: [1.4, DESK_Y + 0.155, 0.556], c: 'ok', mode: 'steady' },
      { p: [1.31, DESK_Y + 0.155, 0.556], c: 'cyan', mode: 'activity' },
      { p: [0.36, DESK_Y + 0.215, 0.7], c: 'ok', mode: 'blink', s: [0.05, 0.03, 0.03] },
    ],
    [],
  );

  return (
    <group>
      <Desk w={3.4} d={1.8} />
      <B s={[3.4, 0.03, 0.03]} p={[0, 1.62, 0.9]} m={M.trimGreen} />

      {/* the desk phone */}
      <group position={[0.2, DESK_Y, 0.2]} scale={1.15}>
        <B s={[1.5, 0.14, 1.05]} p={[0, 0.07, 0]} m={M.steel} rad={0.04} />
        <B s={[1.5, 0.34, 0.4]} p={[0, 0.17, -0.33]} m={M.steel} rad={0.04} />
        <InstBoxes items={keys} material={M.steelDark} />
        <group position={[0.1, 0.34, -0.12]} rotation={[-0.5, 0, 0]}>
          <B s={[1.1, 0.34, 0.04]} m={M.bezel} />
          <Screen id="phone" size={[1.0, 0.26]} position={[0, 0, 0.022]} variant="lcd" res={256} />
        </group>
        {/* handset resting in its cradle */}
        <B s={[0.34, 0.14, 1.25]} p={[-0.95, 0.34, 0.05]} m={M.plastic} rad={0.06} />
        <B s={[0.36, 0.24, 0.3]} p={[-0.95, 0.27, -0.5]} m={M.plastic} rad={0.06} />
        <B s={[0.36, 0.24, 0.3]} p={[-0.95, 0.27, 0.6]} m={M.plastic} rad={0.06} />
        <B s={[0.5, 0.2, 0.3]} p={[-0.95, 0.1, -0.4]} m={M.steelDark} />
      </group>

      {/* headset on its stand */}
      <Cyl r={0.2} h={0.04} p={[-1.4, DESK_Y + 0.02, -0.1]} m={M.steelDark} seg={20} />
      <Cyl r={0.03} h={0.6} p={[-1.4, DESK_Y + 0.3, -0.1]} m={M.alu} seg={10} />
      <mesh
        position={[-1.4, DESK_Y + 0.62, -0.1]}
        rotation={[0, Math.PI / 2, 0]}
        material={M.plastic}
      >
        <torusGeometry args={[0.22, 0.035, 8, 22, Math.PI]} />
      </mesh>
      <B s={[0.1, 0.2, 0.16]} p={[-1.62, DESK_Y + 0.55, -0.1]} m={M.plastic} rad={0.03} />
      <B s={[0.1, 0.2, 0.16]} p={[-1.18, DESK_Y + 0.55, -0.1]} m={M.plastic} rad={0.03} />

      {/* a letter lying on the desk */}
      <GlyphPlate
        kind="mail"
        color={COLORS.cyan}
        size={[0.5, 0.5]}
        p={[-1.15, DESK_Y + 0.006, 0.55]}
        r={[-Math.PI / 2, 0, 0]}
      />

      {/* Ethernet box that feeds the phone */}
      <B s={[0.5, 0.2, 0.4]} p={[1.4, DESK_Y + 0.1, 0.35]} m={M.steel} rad={0.02} />
      <Ports x0={1.4} y={DESK_Y + 0.1} z={0.556} count={1} step={0.2} w={0.14} h={0.1} />
      <LedBank leds={leds} deviceId="phone" />

      {/* wall display on a pole: the contact screen */}
      <B s={[0.5, 0.1, 0.35]} p={[0, DESK_Y + 0.05, -0.72]} m={M.steelDark} />
      <B s={[0.12, 1.1, 0.1]} p={[0, DESK_Y + 0.6, -0.8]} m={M.steel} />
      <Monitor
        id="phone"
        p={[0, 2.62, -0.72]}
        stand={false}
        w={2.3}
        h={1.35}
        tilt={-0.1}
        res={640}
      />
    </group>
  );
}
