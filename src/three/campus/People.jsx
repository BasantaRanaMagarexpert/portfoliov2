import { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { damp, prefersReducedMotion } from '../../utils/helpers.js';
import { shadowTexture } from './textures.js';

/**
 * A handful of people in the distant office: walking along the corridor, crossing between rooms, standing
 * and talking. They are small articulated figures (hips, knees, shoulders, elbows, spine, head) animated with
 * a real walk cycle, so they move like people instead of sliding. Everything stays behind the lab (z < -15),
 * never in front of the networking equipment.
 *
 * Performance: all figures share 16 instanced meshes (one per body part), colours are per instance, and the pose
 * is computed on the CPU in a few microseconds. Adding a person costs no extra draw call.
 */

// ------------------------------------------------------------------------------------------ the body
// Proportions of an adult, 3.6 units tall (about 7.5 heads): origin on the floor, facing +z.
const THIGH = 0.9;
const SHIN = 0.9;
const ANKLE = 0.14;
const HIP_X = 0.17;
const SHOULDER_X = 0.45;
const SHOULDER_Y = 0.93;
const UPPER = 0.6;
const FORE = 0.55;
const NECK_Y = 1.04;

function buildGeometry() {
  const limb = (r, len, drop) => new THREE.CapsuleGeometry(r, len, 2, 6).translate(0, drop, 0);

  const torsoProfile = [
    [0.0, 0.0],
    [0.33, 0.0],
    [0.35, 0.14],
    [0.31, 0.44],
    [0.37, 0.76],
    [0.42, 0.94],
    [0.34, 1.04],
    [0.13, 1.1],
    [0.0, 1.12],
  ].map(([r, y]) => new THREE.Vector2(r, y));
  const torso = new THREE.LatheGeometry(torsoProfile, 12).scale(1, 1, 0.62);

  const head = mergeGeometries([
    new THREE.SphereGeometry(0.205, 10, 8).scale(0.92, 1.08, 1).translate(0, 0.34, 0.01),
    new THREE.CylinderGeometry(0.07, 0.085, 0.2, 8).translate(0, 0.07, 0),
  ]);
  // hair: a cap over the top of the head (down to the forehead) and a shell round the back, so the face stays clear
  const hair = mergeGeometries([
    new THREE.SphereGeometry(0.222, 12, 7, 0, Math.PI * 2, 0, Math.PI * 0.34)
      .scale(0.95, 1.1, 1.03)
      .translate(0, 0.345, -0.012),
    new THREE.SphereGeometry(0.222, 12, 8, Math.PI, Math.PI, 0, Math.PI * 0.62)
      .scale(0.95, 1.1, 1.03)
      .translate(0, 0.345, -0.012),
  ]);

  return {
    head,
    hair,
    hairLong: new THREE.CapsuleGeometry(0.12, 0.3, 2, 6).scale(1, 1, 0.8).translate(0, 0.14, -0.15),
    torso,
    pelvis: new THREE.SphereGeometry(0.3, 10, 8).scale(1.05, 0.75, 0.8).translate(0, -0.02, 0),
    upper: limb(0.075, UPPER - 0.15, -UPPER / 2),
    fore: limb(0.065, FORE - 0.13, -FORE / 2),
    hand: new THREE.SphereGeometry(0.072, 6, 4).translate(0, -FORE - 0.05, 0),
    thigh: limb(0.125, THIGH - 0.25, -THIGH / 2),
    shin: limb(0.095, SHIN - 0.19, -SHIN / 2),
    foot: new RoundedBoxGeometry(0.2, 0.13, 0.5, 1, 0.04).translate(0, -0.075, 0.12),
  };
}

// Each part type: which geometry, how many instances per person, and which colour it takes.
const PARTS = [
  ['head', 1, 'skin'],
  ['hair', 1, 'hair'],
  ['hairLong', 1, 'hair'],
  ['torso', 1, 'shirt'],
  ['pelvis', 1, 'pants'],
  ['upper', 2, 'shirt'],
  ['fore', 2, 'sleeve'],
  ['hand', 2, 'skin'],
  ['thigh', 2, 'pants'],
  ['shin', 2, 'pants'],
  ['foot', 2, 'shoes'],
];

// ------------------------------------------------------------------------------------------ the cast
const SKIN = ['#F0C8A4', '#D9A47C', '#B87D56', '#8D5A3B', '#F5D5BB', '#6F452E'];
const HAIR = ['#1B1B1D', '#3A2A21', '#5A3E2B', '#8A6A45', '#B9A27A', '#6E6E72'];
// clothing stays inside the navy / steel / ice family; only skin and hair are natural colours
const SHIRT = [
  '#26436B',
  '#F2F4F7',
  '#8FB0D4',
  '#4A5568',
  '#7F9CC0',
  '#2A7FA6',
  '#B5C7DB',
  '#D8DEE6',
];
const PANTS = ['#2B3340', '#3C4656', '#59606B', '#9AA7B8', '#1F2733', '#4A5160'];
const SHOES = ['#2A2F38', '#F2F2F2', '#3A4658'];

const PI = Math.PI;
const hop = (x, z, extra = {}) => ({ x, z, ...extra });

/**
 * The people, in the order they are added as the quality tier allows more. A path is a list of waypoints;
 * people walk it back and forth. A waypoint may `pause` (seconds) and `face` a direction (radians, 0 = towards the
 * camera), and may `talk`. A person with a single waypoint just stands there.
 */
const CAST = [
  // corridor walker, east to west
  {
    speed: 2.5,
    path: [hop(34, -30.4, { pause: 1.5 }), hop(-34, -30.4, { pause: 1.5 })],
    start: 0.3,
  },
  // corridor walker that stops to talk with the next person
  {
    speed: 2.7,
    path: [
      hop(-34, -28.6, { pause: 1 }),
      hop(-3.4, -29.6, { pause: 9, face: PI / 2, talk: true }),
      hop(34, -28.6, { pause: 1 }),
    ],
    start: 0.1,
    bounce: true,
  },
  { speed: 0, path: [hop(-6.2, -29.6, { face: -PI / 2, talk: true })], talkCycle: 1.1 },
  // walks along the lobby, visible between the cabinets
  { speed: 2.3, path: [hop(-22, -17.2, { pause: 1 }), hop(22, -17.2, { pause: 1 })], start: 0.55 },
  // crosses the office along the aisle between the desk rows
  { speed: 2.2, path: [hop(-21, -45.3, { pause: 2 }), hop(22, -45.3, { pause: 2 })], start: 0.4 },
  // two colleagues chatting by the door
  { speed: 0, path: [hop(2.6, -36.4, { face: PI / 2, talk: true })], talkCycle: 0.9 },
  { speed: 0, path: [hop(5.6, -36.0, { face: -PI / 2, talk: true })], talkCycle: 1.3, phase: 2 },
  // leaves a meeting room, goes to the corridor, comes back
  {
    speed: 2.3,
    path: [hop(-11.7, -40, { pause: 4 }), hop(-11.7, -34.8), hop(-15.5, -31.6, { pause: 5 })],
    start: 0.2,
  },
  // presenting in the left meeting room
  { speed: 0, path: [hop(-31.5, -47.2, { face: 0, talk: true })], talkCycle: 0.8, phase: 4 },
];

const rnd = (seed) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};
const pick = (list, r) => list[Math.floor(r() * list.length)];
const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const wrapPi = (a) => Math.atan2(Math.sin(a), Math.cos(a));

function makePerson(spec, index) {
  const r = rnd(1000 + index * 37);
  const first = spec.path[0];
  const second = spec.path[1] || first;
  const f = spec.start || 0;
  const shirt = pick(SHIRT, r);
  return {
    spec,
    path: spec.path,
    speed: spec.speed,
    scale: 0.94 + r() * 0.12,
    colors: {
      skin: pick(SKIN, r),
      hair: pick(HAIR, r),
      shirt,
      sleeve: r() > 0.45 ? shirt : null, // null = short sleeves (skin)
      pants: pick(PANTS, r),
      shoes: pick(SHOES, r),
    },
    longHair: r() > 0.55 ? 1 : 0,
    seed: r() * 100,
    x: first.x + (second.x - first.x) * f,
    z: first.z + (second.z - first.z) * f,
    yaw: spec.speed ? Math.atan2(second.x - first.x, second.z - first.z) : first.face || 0,
    i: spec.path.length > 1 ? 1 : 0,
    dir: 1,
    w: 0, // how much it is walking, 0 = standing, 1 = full walk
    phase: spec.phase || r() * 6,
    pause: 0,
    talkTarget: 0,
    talk: 0,
    faceYaw: null,
  };
}

// ------------------------------------------------------------------------------------------ motion
// Gait. Heel strike and toe-off hip/knee angles define one step; the stance hip angle is then solved so the planted
// foot moves backwards at a constant speed (no skating), and the swing is a smooth curve that joins stance with the
// same slope at both ends (no jerk). STRIDE (distance per two steps) follows from those angles.
const HIP_HS = 0.38;
const KNEE_HS = 0.08;
const HIP_TO = -0.4;
const KNEE_TO = 0.43;
const footZ = (hip, knee) => THIGH * Math.sin(hip) + SHIN * Math.sin(hip - knee);
const stanceKnee = (s) =>
  KNEE_HS + 0.12 * Math.sin(PI * Math.min(1, s / 0.45)) + (KNEE_TO - KNEE_HS) * smooth(0.7, 1, s);
const Z_HS = footZ(HIP_HS, KNEE_HS);
const Z_TO = footZ(HIP_TO, KNEE_TO);
const STRIDE = 2 * (Z_HS - Z_TO);

const TABLE = 48;
const STANCE_HIP = (() => {
  const t = new Float32Array(TABLE + 1);
  for (let i = 0; i <= TABLE; i++) {
    const s = i / TABLE;
    const z = Z_HS + (Z_TO - Z_HS) * s;
    let lo = -1.2;
    let hi = 1.2;
    for (let k = 0; k < 40; k++) {
      const mid = (lo + hi) / 2;
      if (footZ(mid, stanceKnee(s)) < z) lo = mid;
      else hi = mid;
    }
    t[i] = (lo + hi) / 2;
  }
  return t;
})();
const SLOPE_START = (STANCE_HIP[1] - STANCE_HIP[0]) * TABLE; // d(hip)/d(s) at heel strike
const SLOPE_END = (STANCE_HIP[TABLE] - STANCE_HIP[TABLE - 1]) * TABLE; // ... and at toe-off

/** One leg's angles over a walk cycle. phi: 0..2pi. Returns [hip, knee] in radians (hip forward, knee bend). */
function legAngles(phi) {
  const u = (((phi + PI / 2) % (2 * PI)) + 2 * PI) % (2 * PI); // the first half of the cycle is the swing
  if (u < PI) {
    const s = u / PI;
    const s2 = s * s;
    const s3 = s2 * s;
    // cubic Hermite from the toe-off hip to the next heel-strike hip, matching the stance slopes at both ends
    const hip =
      (2 * s3 - 3 * s2 + 1) * HIP_TO +
      (s3 - 2 * s2 + s) * SLOPE_END +
      (-2 * s3 + 3 * s2) * HIP_HS +
      (s3 - s2) * SLOPE_START;
    const sm = s2 * (3 - 2 * s);
    const knee = KNEE_TO * (1 - sm) + KNEE_HS * sm + 0.75 * Math.sin(PI * Math.pow(s, 0.8));
    return [hip, knee];
  }
  const s = (u - PI) / PI;
  const f = s * TABLE;
  const i = Math.min(TABLE - 1, Math.floor(f));
  const hip = STANCE_HIP[i] + (STANCE_HIP[i + 1] - STANCE_HIP[i]) * (f - i);
  return [hip, stanceKnee(s)];
}

const _q = new THREE.Quaternion();
const _e = new THREE.Euler();
const _v = new THREE.Vector3();
const _one = new THREE.Vector3(1, 1, 1);
const _s = new THREE.Vector3();
/** out = translation * rotation (yaw, pitch, roll order). */
function local(out, x, y, z, rx = 0, ry = 0, rz = 0) {
  _e.set(rx, ry, rz, 'YXZ');
  _q.setFromEuler(_e);
  _v.set(x, y, z);
  return out.compose(_v, _q, _one);
}

const M = {
  root: new THREE.Matrix4(),
  pelvis: new THREE.Matrix4(),
  torso: new THREE.Matrix4(),
  torsoDraw: new THREE.Matrix4(),
  head: new THREE.Matrix4(),
  a: new THREE.Matrix4(),
  b: new THREE.Matrix4(),
  c: new THREE.Matrix4(),
  d: new THREE.Matrix4(),
  zero: new THREE.Matrix4().makeScale(0, 0, 0),
};

/** Walks, turns, pauses and talks: updates the person's position, heading and walk blend. */
function simulate(p, dt) {
  const wp = p.path[p.i];
  let wTarget = p.speed ? 1 : 0;
  let heading = p.yaw;

  if (p.pause > 0) {
    p.pause -= dt;
    wTarget = 0;
    if (p.faceYaw !== null) heading = p.faceYaw;
  } else if (p.path.length > 1) {
    const dx = wp.x - p.x;
    const dz = wp.z - p.z;
    const dist = Math.hypot(dx, dz);
    if (dist < 0.3) {
      if (wp.pause) {
        p.pause = wp.pause;
        p.faceYaw = wp.face !== undefined ? wp.face : null;
        p.talkTarget = wp.talk ? 1 : 0;
        wTarget = 0;
      } else {
        p.talkTarget = 0;
      }
      // next waypoint: back and forth along the list
      if (p.i + p.dir >= p.path.length || p.i + p.dir < 0) p.dir = -p.dir;
      p.i += p.dir;
    } else {
      heading = Math.atan2(dx, dz);
      if (wp.pause && dist < 2.4) wTarget = Math.max(0.04, dist / 2.4); // slow down to stop
      p.talkTarget = 0;
    }
  } else {
    const wp0 = p.path[0];
    if (wp0.face !== undefined) heading = wp0.face;
    p.talkTarget = wp0.talk ? 1 : 0;
  }

  const turn = Math.abs(wrapPi(heading - p.yaw));
  p.yaw += wrapPi(heading - p.yaw) * (1 - Math.exp(-(p.speed ? 5 : 3) * dt));
  p.w = damp(p.w, wTarget, wTarget > p.w ? 2.2 : 4.5, dt);
  if (p.speed && p.pause <= 0 && p.path.length > 1) {
    const v = p.speed * p.w * (turn > 0.8 ? 0.45 : 1);
    p.x += Math.sin(p.yaw) * v * dt;
    p.z += Math.cos(p.yaw) * v * dt;
  }
  p.phase += (dt * 2 * PI * p.speed * p.w) / STRIDE;
  p.talk = damp(p.talk, p.talkTarget, 2.5, dt);
}

/** Writes the 16 body-part matrices of one person into the instanced meshes. */
function pose(p, t, meshes, n) {
  const { w } = p;
  const b = smooth(0.03, 0.6, w); // walk <-> stand blend
  const sd = p.seed;
  const sway = Math.sin(t * 0.7 + sd);
  const breathe = Math.sin(t * 1.6 + sd);

  // talk level: a speaker gestures in bursts, the listener nods
  const cycle = p.spec.talkCycle || 1;
  const speaking = p.talk * smooth(-0.35, 0.35, Math.sin(t * 0.38 * cycle + sd * 1.7));
  const listening = p.talk * (1 - speaking);

  // legs
  const leg = [0, 1].map((k) => {
    const [hipW, kneeW] = legAngles(p.phase + k * PI);
    const hipI = k === 0 ? 0.03 + 0.02 * sway : -0.04 - 0.02 * sway;
    const kneeI = k === 0 ? 0.03 : 0.1;
    const hip = hipI + (hipW - hipI) * b;
    const knee = kneeI + (kneeW - kneeI) * b;
    const drop = THIGH * Math.cos(hip) + SHIN * Math.cos(hip - knee) + ANKLE;
    return { hip, knee, drop };
  });
  const py = Math.max(leg[0].drop, leg[1].drop);

  const sl = Math.sin(p.phase) * b; // left leg phase, shapes the arms and spine
  const twist = 0.13 * sl;
  const roll = 0.035 * sl + 0.02 * sway * (1 - b);
  const lean = 0.03 + 0.05 * b;

  _s.set(p.scale, p.scale, p.scale);
  _v.set(p.x, 0, p.z);
  _e.set(0, p.yaw, 0, 'YXZ');
  _q.setFromEuler(_e);
  M.root.compose(_v, _q, _s);

  local(M.a, 0.03 * sl + 0.02 * sway * (1 - b), py, 0, 0, -twist * 0.6, roll);
  M.pelvis.multiplyMatrices(M.root, M.a);
  local(M.a, 0, 0.04, 0, lean, twist, -roll * 0.5);
  M.torso.multiplyMatrices(M.pelvis, M.a);
  // breathing: the drawn torso is slightly stretched, the arms do not follow it
  _s.set(1, 1 + 0.008 * breathe, 1);
  M.torsoDraw.copy(M.torso).scale(_s);

  const look = 0.3 * Math.sin(t * 0.37 + sd) * Math.sin(t * 0.23 + sd * 2);
  local(
    M.a,
    0,
    NECK_Y,
    0,
    0.05 + 0.1 * listening * Math.sin(t * 1.9 + sd) + 0.04 * speaking * Math.sin(t * 2.3),
    -twist * 0.9 + look * (1 - b) * (1 - p.talk * 0.7),
    0,
  );
  M.head.multiplyMatrices(M.torso, M.a);

  const set = (name, i, matrix) => meshes[name].setMatrixAt(i, matrix);
  set('head', n, M.head);
  set('hair', n, M.head);
  set('hairLong', n, p.longHair ? M.head : M.zero);
  set('torso', n, M.torsoDraw);
  set('pelvis', n, M.pelvis);

  [0, 1].forEach((k) => {
    const side = k === 0 ? 1 : -1; // +x is the person's left
    const idx = n * 2 + k;
    const { hip, knee } = leg[k];

    // legs
    local(M.a, side * HIP_X, 0, 0, -hip, 0, 0);
    M.b.multiplyMatrices(M.pelvis, M.a); // thigh
    set('thigh', idx, M.b);
    local(M.a, 0, -THIGH, 0, knee, 0, 0);
    M.c.multiplyMatrices(M.b, M.a); // shin
    set('shin', idx, M.c);
    local(M.a, 0, -SHIN, 0, hip - knee, 0, 0);
    M.d.multiplyMatrices(M.c, M.a); // foot
    set('foot', idx, M.d);

    // arms swing against the leg on the same side
    const armPhase = Math.sin(p.phase + k * PI);
    const swing = -0.42 * armPhase * b;
    const walkElbow = 0.18 + 0.32 * Math.max(0, -armPhase) * b;
    let shoulder = (0.04 + 0.02 * breathe) * (1 - b) + swing;
    let elbow = 0.14 * (1 - b) + walkElbow * b;
    let abduct = 0.07 * side;
    if (k === 1 && speaking > 0.02) {
      // the speaker gestures with the right hand
      const g = Math.sin(t * 2.1 + sd) * 0.5 + Math.sin(t * 3.3 + sd) * 0.3;
      shoulder += speaking * (0.55 + 0.25 * g);
      elbow += speaking * (1.0 + 0.3 * g);
      abduct += speaking * -0.12;
    } else if (k === 0 && speaking > 0.02) {
      shoulder += speaking * 0.18 * Math.sin(t * 1.3 + sd);
      elbow += speaking * 0.5;
    }
    local(M.a, side * SHOULDER_X, SHOULDER_Y, 0, -shoulder, 0, abduct);
    M.b.multiplyMatrices(M.torso, M.a); // upper arm
    set('upper', idx, M.b);
    local(M.a, 0, -UPPER, 0, -elbow, 0, 0);
    M.c.multiplyMatrices(M.b, M.a); // forearm
    set('fore', idx, M.c);
    set('hand', idx, M.c);
  });
}

// ------------------------------------------------------------------------------------------ component
export default function People({ count = 8 }) {
  const geo = useMemo(buildGeometry, []);
  const material = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: 0.82, metalness: 0 }),
    [],
  );
  const people = useMemo(() => CAST.slice(0, count).map(makePerson), [count]);
  const refs = useRef({});
  const shadowRef = useRef(null);
  const shadowMap = useMemo(shadowTexture, []);
  const shadowMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        map: shadowMap,
        transparent: true,
        depthWrite: false,
        toneMapped: false,
        opacity: 0.85,
      }),
    [shadowMap],
  );
  const shadowGeo = useMemo(() => new THREE.PlaneGeometry(2.4, 2.4).rotateX(-Math.PI / 2), []);

  // colours never change
  useLayoutEffect(() => {
    const c = new THREE.Color();
    PARTS.forEach(([name, per, role]) => {
      const mesh = refs.current[name];
      if (!mesh) return;
      people.forEach((p, n) => {
        const hex = role === 'sleeve' ? p.colors.sleeve || p.colors.skin : p.colors[role];
        for (let k = 0; k < per; k++) mesh.setColorAt(n * per + k, c.set(hex));
      });
      mesh.instanceColor.needsUpdate = true;
    });
  }, [people]);

  const shadowM = useMemo(() => new THREE.Matrix4(), []);
  const draw = (t, dt) => {
    const meshes = refs.current;
    people.forEach((p, n) => {
      if (dt > 0) simulate(p, dt);
      pose(p, t, meshes, n);
      _v.set(p.x, 0.02, p.z);
      _s.set(p.scale, 1, p.scale);
      shadowM.compose(_v, _q.identity(), _s);
      shadowRef.current.setMatrixAt(n, shadowM);
    });
    PARTS.forEach(([name]) => {
      meshes[name].instanceMatrix.needsUpdate = true;
    });
    shadowRef.current.instanceMatrix.needsUpdate = true;
  };

  // People who prefer reduced motion get the same figures standing still.
  const drawn = useRef(false);
  useFrame((state, delta) => {
    if (prefersReducedMotion) {
      if (!drawn.current) {
        drawn.current = true;
        draw(0, 0);
      }
      return;
    }
    draw(state.clock.elapsedTime, Math.min(delta, 0.05));
  });

  return (
    <group>
      {PARTS.map(([name, per]) => (
        <instancedMesh
          key={name}
          ref={(el) => {
            refs.current[name] = el;
          }}
          args={[geo[name], material, people.length * per]}
          frustumCulled={false}
        />
      ))}
      <instancedMesh
        ref={shadowRef}
        args={[shadowGeo, shadowMat, people.length]}
        frustumCulled={false}
        renderOrder={-1}
      />
    </group>
  );
}
