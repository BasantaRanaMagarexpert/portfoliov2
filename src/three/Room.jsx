import { useLayoutEffect } from 'react';
import { useThemeMode } from '../store/theme.js';
import Lighting from './campus/Lighting.jsx';
import { DevicePools, Ground, LabFloor, OfficeFloor } from './campus/Floor.jsx';
import { HallWalls, LabCabinets, PendantLights } from './campus/Architecture.jsx';
import Office from './campus/Office.jsx';
import Plants from './campus/Plants.jsx';
import People from './campus/People.jsx';
import { OFFICE_END, applyCampusMaterials } from './campus/palette.js';

/** Indoor plants. `at` is [x, z]. The two in the hall stand in the back corners, well clear of every device. */
const PLANTS = [
  { type: 'ficus', at: [-23.6, -11.6], scale: 0.72 },
  { type: 'ficus', at: [23.6, -11.6], scale: 0.72 },
  { type: 'grass', at: [-24, -4], scale: 0.7 },
  { type: 'grass', at: [24, -4], scale: 0.7 },
  // behind the glass
  { type: 'ficus', at: [-24, -19.5], scale: 1.1 },
  { type: 'ficus', at: [24, -19.5], scale: 1.1 },
  { type: 'grass', at: [-1.5, -19.5], scale: 1 },
  { type: 'ficus', at: [-24, -31], scale: 1 },
  { type: 'ficus', at: [24, -31], scale: 1 },
  { type: 'grass', at: [-5.5, -37], scale: 1 },
  { type: 'grass', at: [6.5, -37], scale: 1 },
  { type: 'ficus', at: [-42, -37], scale: 1 },
  { type: 'ficus', at: [42, -37], scale: 1 },
];

/**
 * The environment around the lab: a premium modern technology campus. The networking laboratory sits in a bright
 * glass-walled hall with polished marble floors; behind the glass is a calm open-plan office with a few people
 * walking and talking in the distance. Nothing here touches the devices, cables, camera or interface.
 *
 * Everything lives in src/three/campus/. Light intensities are at the top of campus/Lighting.jsx.
 */
export default function Room({ quality, shadowSize }) {
  // the shared building materials follow the colour theme (the other parts read it themselves)
  const mode = useThemeMode();
  useLayoutEffect(() => applyCampusMaterials(mode), [mode]);
  return (
    <>
      <Lighting shadowSize={shadowSize} />
      <LabFloor reflector={quality.reflector} />
      <DevicePools />
      <HallWalls />
      <LabCabinets />
      <PendantLights />
      <OfficeFloor z0={-14.9} z1={OFFICE_END} />
      <Office />
      <Plants plants={PLANTS} />
      <People count={quality.people} />
      <Ground />
    </>
  );
}
