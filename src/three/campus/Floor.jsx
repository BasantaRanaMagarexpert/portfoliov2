import { useMemo } from 'react';
import * as THREE from 'three';
import { MeshReflectorMaterial } from '@react-three/drei';
import { useScene } from '../../store/theme.js';
import { DEVICES, toWorld } from '../../data/lab.js';
import { HALL } from './palette.js';
import Merged from './Merged.jsx';
import { marbleTexture, poolTexture } from './textures.js';

const FLOOR_W = HALL.half * 2;
const FLOOR_D = HALL.front - HALL.back;
const SLAB = 4; // world units per slab; the texture holds 2 x 2 slabs

/** The lab floor: light-grey polished marble. The mirror reflection is only drawn on the high quality tier. */
export function LabFloor({ reflector }) {
  const scene = useScene();
  const map = useMemo(() => marbleTexture([FLOOR_W / (SLAB * 2), FLOOR_D / (SLAB * 2)]), []);
  return (
    <mesh
      rotation={[-Math.PI / 2, 0, 0]}
      position={[0, 0, (HALL.back + HALL.front) / 2]}
      receiveShadow
    >
      <planeGeometry args={[FLOOR_W, FLOOR_D]} />
      {reflector ? (
        <MeshReflectorMaterial
          map={map}
          color={scene.floor}
          metalness={0}
          roughness={0.42}
          blur={[420, 140]}
          resolution={512}
          mixBlur={1.2}
          mixStrength={1.6}
          mixContrast={1}
          depthScale={0}
          mirror={0}
        />
      ) : (
        <meshStandardMaterial
          map={map}
          color={scene.floor}
          metalness={0}
          roughness={0.3}
          envMapIntensity={0.7}
        />
      )}
    </mesh>
  );
}

/**
 * A soft pool of electric-blue light on the floor under every device: the "subtle blue lighting around the
 * networking equipment". It only reads the device positions, so the devices themselves are untouched.
 */
export function DevicePools() {
  const scene = useScene();
  const map = useMemo(poolTexture, []);
  const pools = useMemo(
    () =>
      Object.values(DEVICES).map((d) => {
        const [cx, , cz] = toWorld(d.id, [
          d.hit ? d.hit.center[0] : 0,
          0,
          d.hit ? d.hit.center[2] : 0,
        ]);
        const w = (d.hit ? d.hit.size[0] : 2.6) * 1.55 + 2.2;
        const l = (d.hit ? d.hit.size[2] : 2.6) * 1.9 + 2.6;
        return { id: d.id, x: cx, z: cz, w, l, rot: d.rot };
      }),
    [],
  );
  const material = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        map,
        transparent: true,
        depthWrite: false,
        toneMapped: false,
      }),
    [map],
  );
  // follows the theme without rebuilding: a brighter, neon pool on the dark floor, a soft one on the white floor
  material.color.set(scene.pool);
  material.opacity = scene.poolOpacity;
  return (
    <Merged>
      {pools.map((p) => (
        <mesh
          key={p.id}
          position={[p.x, 0.006, p.z]}
          rotation={[-Math.PI / 2, 0, p.rot]}
          renderOrder={-2}
          material={material}
        >
          <planeGeometry args={[p.w, p.l]} />
        </mesh>
      ))}
    </Merged>
  );
}

/** Calm, matte floor of the office behind the glass, with a slightly darker carpet area for the workstations. */
export function OfficeFloor({ z0, z1 }) {
  const scene = useScene();
  const map = useMemo(() => marbleTexture([40, 12]), []);
  const w = 220;
  const mid = (z0 + z1) / 2;
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, mid]}>
        <planeGeometry args={[w, Math.abs(z1 - z0)]} />
        <meshStandardMaterial
          map={map}
          color={scene.officeFloor}
          metalness={0}
          roughness={0.5}
          envMapIntensity={0.5}
        />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, -43.5]}>
        <planeGeometry args={[w, 20]} />
        <meshStandardMaterial color={scene.carpet} metalness={0} roughness={0.95} />
      </mesh>
    </group>
  );
}

/** The ground outside the building, fading into the haze. */
export function Ground() {
  const scene = useScene();
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.5, -120]}>
      <planeGeometry args={[800, 600]} />
      <meshBasicMaterial color={scene.ground} />
    </mesh>
  );
}
