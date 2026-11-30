import * as THREE from 'three';
import { DEVICES, SPOKES, toWorld, dirToWorld } from '../data/lab.js';
import { setCableLength } from '../store/cableLength.js';

/**
 * Builds the 3D curve of every Ethernet cable. A curve starts at the device port (u = 0),
 * drops to the floor, runs along the floor around the other equipment, and rises into its
 * port on the switch (u = 1). The same curves drive the cable meshes, the glowing
 * illumination and the travelling data packet, so all three always agree.
 */

const SWITCH_FRONT = 0.72;
const cache = {};

export function getCable(id) {
  if (!cache[id]) cache[id] = buildCable(id);
  return cache[id];
}

function buildCable(id) {
  const d = DEVICES[id];
  const index = SPOKES.indexOf(id);
  const floorY = 0.06 + index * 0.012; // slightly different heights so crossing cables never flicker

  // device end
  const port = toWorld(id, d.port.at);
  const [dx, dz] = dirToWorld(id, d.port.out);
  const dl = Math.hypot(dx, dz) || 1;
  const out = [port[0] + (dx / dl) * 0.4, port[1], port[2] + (dz / dl) * 0.4];
  const exit = toWorld(id, [d.port.exit[0], 0, d.port.exit[1]]);
  const drop = [exit[0], (port[1] + floorY) * 0.5, exit[2]];
  const floor = [exit[0], floorY, exit[2]];

  // switch end
  const [hx, hy] = d.hubPort;
  const hubPort = toWorld('switch', [hx, hy, SWITCH_FRONT]);
  const hubOut = toWorld('switch', [hx, hy - 0.04, 1.2]);
  const [fx, fz] = d.hubFloor;
  const hubDrop = [hx, (hy + floorY) * 0.42, 1.2 + (fz - 1.2) * 0.42];
  const hubFloor = [fx, floorY, fz];

  const points = [
    port,
    out,
    drop,
    floor,
    ...d.route.map(([x, z]) => [x, floorY, z]),
    hubFloor,
    hubDrop,
    hubOut,
    hubPort,
  ].map((p) => new THREE.Vector3(p[0], p[1], p[2]));

  // smooth it, keep it above the floor, then resample so the arc length is even
  const rough = new THREE.CatmullRomCurve3(points, false, 'centripetal');
  const samples = rough.getPoints(Math.max(80, Math.round(rough.getLength() * 8)));
  samples.forEach((p) => {
    if (p.y < floorY) p.y = floorY;
  });
  const curve = new THREE.CatmullRomCurve3(samples, false, 'catmullrom', 0.5);
  curve.arcLengthDivisions = 800;

  const length = curve.getLength();
  setCableLength(id, length);

  return {
    id,
    curve,
    length,
    floorY,
    startPoint: curve.getPointAt(0),
    endPoint: curve.getPointAt(1),
    startTangent: curve.getTangentAt(0),
    endTangent: curve.getTangentAt(1),
  };
}
