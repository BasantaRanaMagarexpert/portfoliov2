import { useMemo } from 'react';
import * as THREE from 'three';
import { B, InstBoxes } from '../parts.jsx';
import { CurtainWall } from './Architecture.jsx';
import { useScene } from '../../store/theme.js';
import { A, OFFICE_END } from './palette.js';
import Merged from './Merged.jsx';
import { facadeTexture, glassTexture } from './textures.js';

/** One shared translucent glass material for all office partitions. */
function useGlass() {
  const scene = useScene();
  const material = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        map: glassTexture(3, 9),
        transparent: true,
        depthWrite: false,
        toneMapped: false,
        side: THREE.DoubleSide,
      }),
    [],
  );
  material.color.set(scene.glass);
  return material;
}

/** A glass wall segment from x0 to x1 at depth z, with silver rails and posts. */
function GlassRun({ x0, x1, z, h = 5, glass, post = 4.2, rotY = 0 }) {
  const len = x1 - x0;
  const n = Math.max(1, Math.round(len / post));
  const posts = useMemo(
    () =>
      Array.from({ length: n + 1 }, (_, i) => ({
        p: [(i * len) / n - len / 2, h / 2, 0],
        s: [0.14, h, 0.16],
      })),
    [n, len, h],
  );
  return (
    <group position={[(x0 + x1) / 2, 0, z]} rotation={[0, rotY, 0]}>
      <mesh position={[0, h / 2, 0]} material={glass} renderOrder={3}>
        <planeGeometry args={[len, h]} />
      </mesh>
      <InstBoxes items={posts} material={A.silver} />
      <B
        s={[len, 0.12, 0.18]}
        p={[0, h, 0]}
        m={A.silverLight}
        castShadow={false}
        receiveShadow={false}
      />
      <B
        s={[len, 0.22, 0.2]}
        p={[0, 0.11, 0]}
        m={A.white}
        castShadow={false}
        receiveShadow={false}
      />
    </group>
  );
}

/** A glass-walled meeting room (open at the top so it reads from above): table, chairs and a wall display. */
function MeetingRoom({ x, z, w = 12, d = 10, glass }) {
  const chairs = useMemo(() => {
    const out = [];
    for (let i = 0; i < 3; i++) {
      const cx = -2 + i * 2;
      out.push({ p: [cx, 0.95, -1.9], r: 0 }, { p: [cx, 0.95, 1.9], r: Math.PI });
    }
    out.push({ p: [-3.8, 0.95, 0], r: Math.PI / 2 }, { p: [3.8, 0.95, 0], r: -Math.PI / 2 });
    return out;
  }, []);
  return (
    <group position={[x, 0, z]}>
      <GlassRun x0={-w / 2} x1={-1.2} z={d / 2} glass={glass} h={5} />
      <GlassRun x0={1.6} x1={w / 2} z={d / 2} glass={glass} h={5} />
      <GlassRun x0={-w / 2} x1={w / 2} z={-d / 2} glass={glass} h={5} />
      <GlassRun x0={-d / 2} x1={d / 2} z={-w / 2} glass={glass} h={5} rotY={Math.PI / 2} />
      <GlassRun x0={-d / 2} x1={d / 2} z={w / 2} glass={glass} h={5} rotY={Math.PI / 2} />
      {/* table */}
      <B s={[6.4, 0.14, 2.6]} p={[0, 2.0, 0]} m={A.wood} castShadow={false} receiveShadow={false} />
      <B
        s={[0.5, 1.95, 1.6]}
        p={[0, 1.0, 0]}
        m={A.silver}
        castShadow={false}
        receiveShadow={false}
      />
      {chairs.map((c, i) => (
        <group key={i} position={c.p} rotation={[0, c.r, 0]}>
          <B s={[1, 0.14, 1]} p={[0, 0, 0]} m={A.chair} castShadow={false} receiveShadow={false} />
          <B
            s={[1, 1.0, 0.12]}
            p={[0, 0.65, 0.45]}
            m={A.chair}
            castShadow={false}
            receiveShadow={false}
          />
          <B
            s={[0.12, 0.9, 0.12]}
            p={[0, -0.5, 0]}
            m={A.silver}
            castShadow={false}
            receiveShadow={false}
          />
        </group>
      ))}
      {/* wall display */}
      <B
        s={[5, 2.6, 0.1]}
        p={[0, 3.2, -d / 2 + 0.2]}
        m={A.screen}
        castShadow={false}
        receiveShadow={false}
      />
      <B
        s={[4.7, 0.05, 0.04]}
        p={[0, 1.95, -d / 2 + 0.27]}
        m={A.blueLine}
        castShadow={false}
        receiveShadow={false}
      />
    </group>
  );
}

/** Rows of benching desks with monitors and chairs, each part type drawn in one instanced mesh. */
function Workstations() {
  const parts = useMemo(() => {
    const tops = [];
    const legs = [];
    const stands = [];
    const monitors = [];
    const seats = [];
    const backs = [];
    const columns = [];
    const centres = [];
    [-40.8, -49.6].forEach((zc) => [-13, 0, 13].forEach((xc) => centres.push([xc, zc])));
    centres.forEach(([xc, zc]) => {
      [-1, 1].forEach((side) => {
        const dz = zc + side * 0.95;
        tops.push({ p: [xc, 1.55, dz], s: [4.6, 0.12, 1.7] });
        legs.push(
          { p: [xc - 2.2, 0.78, dz], s: [0.1, 1.56, 1.5] },
          { p: [xc + 2.2, 0.78, dz], s: [0.1, 1.56, 1.5] },
        );
        [-1.1, 1.1].forEach((ox) => {
          stands.push({ p: [xc + ox, 1.85, dz + side * 0.45], s: [0.12, 0.6, 0.12] });
          // side -1 sits on the far row: its screens face the camera
          monitors.push({ p: [xc + ox, 2.5, dz + side * 0.45], s: [1.7, 1.0, 0.07] });
          const sz = dz + side * 1.6;
          seats.push({ p: [xc + ox, 0.98, sz], s: [1, 0.14, 1] });
          backs.push({ p: [xc + ox, 1.55, sz + side * 0.45], s: [1, 1.05, 0.12] });
          columns.push({ p: [xc + ox, 0.48, sz], s: [0.12, 0.9, 0.12] });
        });
      });
    });
    return { tops, legs, stands, monitors, seats, backs, columns };
  }, []);
  return (
    <group>
      <InstBoxes items={parts.tops} material={A.deskTop} />
      <InstBoxes items={parts.legs} material={A.silver} />
      <InstBoxes items={parts.stands} material={A.silver} />
      <InstBoxes items={parts.monitors} material={A.screen} />
      <InstBoxes items={parts.seats} material={A.chair} />
      <InstBoxes items={parts.backs} material={A.chair} />
      <InstBoxes items={parts.columns} material={A.silver} />
    </group>
  );
}

/** Long white light fixtures hanging above the corridor and the workstation rows. */
function Fixtures() {
  const bars = useMemo(() => {
    const items = [];
    [-20, 0, 20].forEach((x) => items.push({ p: [x, 5.6, -30.3], s: [11, 0.1, 0.45] }));
    [-40.8, -49.6].forEach((z) =>
      [-13, 0, 13].forEach((x) => items.push({ p: [x, 5.6, z], s: [9, 0.1, 0.45] })),
    );
    return items;
  }, []);
  const rims = useMemo(
    () =>
      bars.map((b) => ({
        p: [b.p[0], b.p[1] + 0.09, b.p[2]],
        s: [b.s[0] + 0.1, 0.05, b.s[2] + 0.06],
      })),
    [bars],
  );
  return (
    <group>
      <InstBoxes items={bars} material={A.light} />
      <InstBoxes items={rims} material={A.silver} />
    </group>
  );
}

/** A long low bench and a round side table in the lobby strip right behind the lab's glass wall. */
function Lobby() {
  return (
    <group>
      {[-12, 12].map((x) => (
        <group key={x} position={[x, 0, -19.5]}>
          <B
            s={[8, 0.9, 1.7]}
            p={[0, 0.45, 0]}
            m={A.white}
            castShadow={false}
            receiveShadow={false}
          />
          <B
            s={[8.1, 0.18, 1.8]}
            p={[0, 0.95, 0]}
            m={A.sofa}
            castShadow={false}
            receiveShadow={false}
          />
          <B
            s={[8.1, 0.9, 0.35]}
            p={[0, 1.45, 0.75]}
            m={A.sofa}
            castShadow={false}
            receiveShadow={false}
          />
        </group>
      ))}
    </group>
  );
}

/** Faint pale towers beyond the far window wall: the "campus" outside, kept low in contrast. */
function Skyline() {
  const scene = useScene();
  const towers = useMemo(
    () => [
      { x: -90, z: -120, w: 22, h: 46, c: 4, r: 12 },
      { x: -48, z: -150, w: 26, h: 70, c: 5, r: 18 },
      { x: -8, z: -110, w: 20, h: 34, c: 4, r: 9 },
      { x: 30, z: -140, w: 28, h: 60, c: 6, r: 16 },
      { x: 72, z: -118, w: 22, h: 40, c: 4, r: 10 },
      { x: 112, z: -150, w: 24, h: 52, c: 5, r: 14 },
      { x: -125, z: -160, w: 30, h: 58, c: 6, r: 15 },
    ],
    [],
  );
  const mats = useMemo(
    () =>
      towers.map((t) => {
        const tex = facadeTexture(t.c, t.r);
        return new THREE.MeshBasicMaterial({ map: tex });
      }),
    [towers],
  );
  mats.forEach((m) => m.color.set(scene.skyline));
  return (
    <group>
      {towers.map((t, i) => (
        <mesh key={i} position={[t.x, t.h / 2 - 0.5, t.z]} material={mats[i]}>
          <boxGeometry args={[t.w, t.h, t.w]} />
        </mesh>
      ))}
    </group>
  );
}

/** The office behind the lab's glass wall, with its own window wall and a quiet skyline beyond it. */
export default function Office() {
  const glass = useGlass();
  return (
    <>
      <Merged>
        <Lobby />
        {/* corridor / office divider with two door openings */}
        <GlassRun x0={-60} x1={-13} z={-33.8} glass={glass} h={5} />
        <GlassRun x0={-10.5} x1={13} z={-33.8} glass={glass} h={5} />
        <GlassRun x0={16} x1={60} z={-33.8} glass={glass} h={5} />
        <MeetingRoom x={-30} z={-43.5} glass={glass} />
        <MeetingRoom x={30} z={-43.5} glass={glass} />
        <Workstations />
        <Fixtures />
        <CurtainWall length={150} position={[0, 0, OFFICE_END]} seed={11} bay={3.75} />
      </Merged>
      <Skyline />
    </>
  );
}
