import { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { A } from './palette.js';

/**
 * Many copies of one geometry in a single draw call. Each item: { p: [x,y,z], s: [x,y,z] | number, ry, rx, rz, color }.
 * Plants are built from hundreds of leaves, so this is what keeps them cheap.
 */
export function InstMesh({ geometry, material, items }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const e = new THREE.Euler();
    const pos = new THREE.Vector3();
    const sc = new THREE.Vector3();
    const c = new THREE.Color();
    let colored = false;
    items.forEach((it, i) => {
      pos.set(it.p[0], it.p[1], it.p[2]);
      if (typeof it.s === 'number') sc.set(it.s, it.s, it.s);
      else sc.set(it.s[0], it.s[1], it.s[2]);
      e.set(it.rx || 0, it.ry || 0, it.rz || 0, 'YXZ');
      q.setFromEuler(e);
      m.compose(pos, q, sc);
      ref.current.setMatrixAt(i, m);
      if (it.color) {
        colored = true;
        ref.current.setColorAt(i, c.set(it.color));
      }
    });
    ref.current.instanceMatrix.needsUpdate = true;
    if (colored && ref.current.instanceColor) ref.current.instanceColor.needsUpdate = true;
  }, [items]);
  return (
    <instancedMesh ref={ref} args={[geometry, material, items.length]} frustumCulled={false} />
  );
}

const rand = (seed) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

// cool teal-sage greens: they sit with the blue and cyan palette instead of competing with it
const GREENS = ['#4C8C86', '#5A9A93', '#3F7D79', '#6AA7A0', '#4E908A', '#79B1AA'];
const BLADES = ['#4B8580', '#5D968F', '#3F7773', '#6DA29B'];

/**
 * Indoor plants in white planters: leafy trees (`ficus`) and upright blade plants (`grass`).
 * All the trunks, leaves, blades and pots of every plant are drawn in four instanced meshes.
 */
export default function Plants({ plants }) {
  const geo = useMemo(
    () => ({
      pot: new THREE.CylinderGeometry(0.85, 0.7, 1.3, 14),
      soil: new THREE.CylinderGeometry(0.78, 0.78, 0.06, 16),
      trunk: new THREE.CylinderGeometry(0.07, 0.13, 1, 8).translate(0, 0.5, 0),
      // a leaf: a flattened, pointed ellipsoid that grows along +z from its stem
      leaf: new THREE.SphereGeometry(1, 6, 4).scale(0.42, 0.09, 1).translate(0, 0, 1),
      // a blade: a thin four-sided spike
      blade: new THREE.ConeGeometry(0.13, 1, 4, 1).scale(1, 1, 0.32).translate(0, 0.5, 0),
    }),
    [],
  );

  const data = useMemo(() => {
    const pots = [];
    const soils = [];
    const trunks = [];
    const leaves = [];
    const blades = [];
    plants.forEach((pl, n) => {
      const r = rand(101 + n * 17);
      const k = pl.scale || 1;
      const [x, z] = pl.at;
      pots.push({ p: [x, 0.65 * k, z], s: k });
      soils.push({ p: [x, 1.3 * k + 0.01, z], s: k });
      if (pl.type === 'grass') {
        for (let i = 0; i < 11; i++) {
          const a = r() * Math.PI * 2;
          const d = r() * 0.4 * k;
          const h = (1.6 + r() * 1.9) * k;
          blades.push({
            p: [x + Math.cos(a) * d, 1.3 * k, z + Math.sin(a) * d],
            s: [k * (0.8 + r() * 0.6), h, k],
            ry: a,
            rx: (r() - 0.5) * 0.32,
            rz: (r() - 0.5) * 0.32,
            color: BLADES[Math.floor(r() * BLADES.length)],
          });
        }
      } else {
        const trunkH = 2.4 * k;
        trunks.push({ p: [x, 1.3 * k, z], s: [k, trunkH, k] });
        const top = 1.3 * k + trunkH;
        for (let i = 0; i < 44; i++) {
          const a = r() * Math.PI * 2;
          const stem = r() * 0.38 * k; // where on the crown the leaf starts
          const y = top - 0.9 * k + r() * 1.9 * k;
          const len = (0.85 + r() * 0.65) * k;
          leaves.push({
            p: [x + Math.cos(a) * stem * 0.6, y, z + Math.sin(a) * stem * 0.6],
            s: [len * 0.9, len, len],
            ry: Math.atan2(Math.cos(a), Math.sin(a)) + (r() - 0.5) * 0.6, // points outwards
            rx: -0.85 + r() * 1.05, // mostly up, some drooping
            color: GREENS[Math.floor(r() * GREENS.length)],
          });
        }
      }
    });
    return { pots, soils, trunks, leaves, blades };
  }, [plants]);

  return (
    <group>
      <InstMesh geometry={geo.pot} material={A.pot} items={data.pots} />
      <InstMesh geometry={geo.soil} material={A.chairDark} items={data.soils} />
      {data.trunks.length > 0 && (
        <InstMesh geometry={geo.trunk} material={A.trunk} items={data.trunks} />
      )}
      {data.leaves.length > 0 && (
        <InstMesh geometry={geo.leaf} material={A.leaf} items={data.leaves} />
      )}
      {data.blades.length > 0 && (
        <InstMesh geometry={geo.blade} material={A.leaf} items={data.blades} />
      )}
    </group>
  );
}
