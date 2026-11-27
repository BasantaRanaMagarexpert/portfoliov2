import { B } from '../parts.jsx';
import { M } from '../materials.js';
import Screen from '../Screen.jsx';

export const DESK_Y = 1.55; // height of a desk surface

/** A steel-legged desk. Its origin is the floor point below the centre. */
export function Desk({ w = 3.6, d = 1.8, h = 1.5 }) {
  const x = w / 2 - 0.14;
  const z = d / 2 - 0.14;
  return (
    <group>
      <B s={[w, 0.1, d]} p={[0, h, 0]} m={M.deskTop} rad={0.02} />
      {[
        [-x, z],
        [x, z],
        [-x, -z],
        [x, -z],
      ].map(([lx, lz]) => (
        <B key={`${lx}${lz}`} s={[0.08, h, 0.08]} p={[lx, h / 2, lz]} m={M.deskLeg} />
      ))}
      <B s={[w - 0.3, 0.55, 0.04]} p={[0, h - 0.4, -z]} m={M.deskLeg} />
      <B s={[w - 0.3, 0.06, 0.06]} p={[0, h - 0.12, z]} m={M.deskLeg} />
    </group>
  );
}

/**
 * A monitor whose screen shows the state of device `id`.
 *  p       base position on the desk
 *  stand   false to mount the panel without a base (wall or rack mount)
 */
export function Monitor({
  id,
  p = [0, 0, 0],
  ry = 0,
  w = 2.3,
  h = 1.35,
  variant = 'main',
  seed = 1,
  stand = true,
  tilt = -0.07,
  res = 640,
}) {
  const lift = stand ? 0.62 : 0.02;
  return (
    <group position={p} rotation={[0, ry, 0]}>
      {stand && (
        <>
          <B s={[0.95, 0.05, 0.6]} p={[0, 0.025, 0]} m={M.steelDark} rad={0.015} />
          <B s={[0.16, lift, 0.1]} p={[0, lift / 2, -0.12]} m={M.steelDark} />
        </>
      )}
      <group position={[0, lift + h / 2, 0]} rotation={[tilt, 0, 0]}>
        <B s={[w, h, 0.09]} m={M.bezel} rad={0.03} />
        <Screen id={id} size={[w - 0.12, h - 0.12]} position={[0, 0, 0.047]} variant={variant} seed={seed} res={res} />
      </group>
    </group>
  );
}
