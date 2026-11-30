import { useMemo } from 'react';
import * as THREE from 'three';
import { B, InstBoxes, LedBank } from '../parts.jsx';
import { useScene } from '../../store/theme.js';
import { A, HALL } from './palette.js';
import Merged from './Merged.jsx';
import { cabinetDoorTexture, glassTexture } from './textures.js';

/**
 * A floor-to-ceiling glass wall: tinted glass with soft reflections, slim silver mullions, a white fascia
 * with a thin blue light line, and a base plinth. It is drawn along local x and faces local +z (the
 * interior), so `rotY` turns it into the left and right walls.
 */
export function CurtainWall({
  length,
  position,
  rotY = 0,
  height = HALL.height,
  bay = 3.25,
  seed = 1,
}) {
  const scene = useScene();
  const glass = useMemo(() => glassTexture(length / (height - 0.4), seed), [length, height, seed]);
  const mullions = useMemo(() => {
    const n = Math.max(2, Math.round(length / bay));
    return Array.from({ length: n + 1 }, (_, i) => ({
      p: [-length / 2 + (i * length) / n, height / 2, 0],
      s: [0.2, height, 0.34],
    }));
  }, [length, height, bay]);
  const glassH = height - 0.4;
  const band = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        transparent: true,
        depthWrite: false,
        toneMapped: false,
      }),
    [],
  );
  band.color.set(scene.band);
  band.opacity = scene.bandOpacity;

  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <mesh position={[0, 0.4 + glassH / 2, 0]} renderOrder={3}>
        <planeGeometry args={[length, glassH]} />
        <meshBasicMaterial map={glass} color={scene.glass} transparent depthWrite={false} toneMapped={false} />
      </mesh>
      <InstBoxes items={mullions} material={A.silverLight} />
      {/* base plinth */}
      <B
        s={[length, 0.4, 0.5]}
        p={[0, 0.2, 0.05]}
        m={A.white}
        castShadow={false}
        receiveShadow={false}
      />
      <B
        s={[length, 0.05, 0.52]}
        p={[0, 0.42, 0.05]}
        m={A.silver}
        castShadow={false}
        receiveShadow={false}
      />
      {/* frosted privacy band across the glass with a thin blue light line under it */}
      <mesh position={[0, 6.0, 0.02]} material={band} renderOrder={4}>
        <planeGeometry args={[length, 0.8]} />
      </mesh>
      <B
        s={[length, 0.045, 0.02]}
        p={[0, 5.57, 0.3]}
        m={A.blueLine}
        castShadow={false}
        receiveShadow={false}
      />
      {/* white fascia and top beam, above the usual view */}
      <B
        s={[length, 1.2, 0.55]}
        p={[0, 10, 0.05]}
        m={A.white}
        castShadow={false}
        receiveShadow={false}
      />
      <B
        s={[length, 0.07, 0.58]}
        p={[0, 9.38, 0.05]}
        m={A.silver}
        castShadow={false}
        receiveShadow={false}
      />
      <B
        s={[length, 0.4, 0.5]}
        p={[0, height - 0.2, 0.05]}
        m={A.white}
        castShadow={false}
        receiveShadow={false}
      />
    </group>
  );
}

/** The three glass walls of the lab hall, plus white corner columns. */
export function HallWalls() {
  const sideLen = HALL.front - HALL.back;
  const sideZ = (HALL.back + HALL.front) / 2;
  return (
    <Merged>
      <CurtainWall length={HALL.half * 2} position={[0, 0, HALL.back]} seed={3} />
      <CurtainWall length={sideLen} position={[-HALL.half, 0, sideZ]} rotY={Math.PI / 2} seed={5} />
      <CurtainWall length={sideLen} position={[HALL.half, 0, sideZ]} rotY={-Math.PI / 2} seed={7} />
      {[-HALL.half, HALL.half].map((x) => (
        <B
          key={x}
          s={[1.1, HALL.height, 1.1]}
          p={[x, HALL.height / 2, HALL.back]}
          m={A.white}
          castShadow={false}
          receiveShadow={false}
        />
      ))}
    </Merged>
  );
}

/**
 * The row of server cabinets along the back wall. Same positions and sizes as before, now in white
 * lacquer with brushed-silver doors, a thin blue light line and the same quiet status lights.
 */
export function LabCabinets() {
  const xs = useMemo(() => Array.from({ length: 11 }, (_, i) => -20 + i * 4), []);
  const bodies = useMemo(() => xs.map((x) => ({ p: [x, 2.6, -13.4], s: [2.1, 5.2, 1.8] })), [xs]);
  const doors = useMemo(() => xs.map((x) => ({ p: [x, 2.6, -12.49], s: [1.8, 4.7, 0.02] })), [xs]);
  const caps = useMemo(() => xs.map((x) => ({ p: [x, 5.23, -13.4], s: [2.16, 0.07, 1.86] })), [xs]);
  const strips = useMemo(
    () => xs.map((x) => ({ p: [x + 0.8, 2.45, -12.47], s: [0.035, 4.2, 0.012] })),
    [xs],
  );
  const leds = useMemo(
    () =>
      xs.flatMap((x, i) => [
        { p: [x - 0.7, 4.8, -12.46], c: 'ok', mode: 'steady' },
        { p: [x - 0.55, 4.8, -12.46], c: i % 4 === 1 ? 'blue' : 'cyan', mode: 'activity' },
      ]),
    [xs],
  );
  const doorMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: cabinetDoorTexture(),
        metalness: 0.55,
        roughness: 0.42,
      }),
    [],
  );
  return (
    <group>
      <Merged>
        <InstBoxes items={bodies} material={A.white} />
        <InstBoxes items={doors} material={doorMat} />
        <InstBoxes items={caps} material={A.silverLight} />
        <InstBoxes items={strips} material={A.blueLine} />
      </Merged>
      <LedBank leds={leds} />
    </group>
  );
}

/** The three hanging light bars that were already in the lab, now white diffusers on silver wires. */
export function PendantLights() {
  return (
    <Merged>
      {[-9, 0, 9].map((x) => (
        <group key={x}>
          <B
            s={[8, 0.1, 0.4]}
            p={[x, 10, -9]}
            m={A.light}
            castShadow={false}
            receiveShadow={false}
          />
          <B
            s={[8.1, 0.05, 0.46]}
            p={[x, 10.08, -9]}
            m={A.silver}
            castShadow={false}
            receiveShadow={false}
          />
          <B
            s={[0.02, 2, 0.02]}
            p={[x - 3.5, 11, -9]}
            m={A.silver}
            castShadow={false}
            receiveShadow={false}
          />
          <B
            s={[0.02, 2, 0.02]}
            p={[x + 3.5, 11, -9]}
            m={A.silver}
            castShadow={false}
            receiveShadow={false}
          />
        </group>
      ))}
    </Merged>
  );
}
