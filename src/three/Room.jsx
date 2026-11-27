import { useMemo } from 'react';
import { Environment, Lightformer, MeshReflectorMaterial, Sparkles } from '@react-three/drei';
import { COLORS } from '../theme.js';
import { B, InstBoxes, LedBank } from './parts.jsx';
import { M } from './materials.js';
import { floorGridTexture, wallTexture } from './textures.js';

/**
 * The laboratory itself: dark reflective floor, panelled walls, a row of blank server cabinets,
 * soft blue and cyan lighting and a little atmospheric dust.
 * Light intensities are gathered at the top of the file so they are easy to tune.
 */
const LIGHT = {
  hemisphere: 0.55,
  key: 2.0,
  rim: 0.9,
  accent: 70,
};

function Lighting({ lowPower }) {
  return (
    <>
      <hemisphereLight args={['#7FA6DB', COLORS.bg, LIGHT.hemisphere]} />
      <directionalLight
        position={[9, 18, 12]}
        intensity={LIGHT.key}
        color="#D6E6FF"
        castShadow={!lowPower}
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-20}
        shadow-camera-right={20}
        shadow-camera-top={16}
        shadow-camera-bottom={-16}
        shadow-camera-near={1}
        shadow-camera-far={60}
        shadow-bias={-0.0004}
        shadow-normalBias={0.04}
      />
      <directionalLight position={[-12, 9, -16]} intensity={LIGHT.rim} color={COLORS.blue} />
      <pointLight position={[-9, 5.5, -11]} intensity={LIGHT.accent} distance={28} color={COLORS.cyan} />
      <pointLight position={[9, 5.5, -11]} intensity={LIGHT.accent} distance={28} color={COLORS.blue} />
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={1.1} color="#9FC4FF" position={[0, 9, 0]} rotation-x={Math.PI / 2} scale={[24, 10, 1]} />
        <Lightformer form="rect" intensity={0.9} color={COLORS.cyan} position={[-14, 4, -2]} rotation-y={Math.PI / 2} scale={[12, 3, 1]} />
        <Lightformer form="rect" intensity={0.9} color={COLORS.blue} position={[14, 4, -2]} rotation-y={-Math.PI / 2} scale={[12, 3, 1]} />
        <Lightformer form="rect" intensity={0.6} color="#FFFFFF" position={[0, 5, 14]} rotation-y={Math.PI} scale={[20, 4, 1]} />
      </Environment>
    </>
  );
}

function Floor({ lowPower }) {
  const grid = useMemo(floorGridTexture, []);
  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -4]} receiveShadow>
        <planeGeometry args={[64, 46]} />
        {lowPower ? (
          <meshStandardMaterial color="#0A1626" metalness={0.5} roughness={0.55} />
        ) : (
          <MeshReflectorMaterial
            color="#0A1626"
            metalness={0.5}
            roughness={0.85}
            blur={[300, 100]}
            resolution={512}
            mixBlur={1}
            mixStrength={12}
            depthScale={1.1}
            minDepthThreshold={0.4}
            maxDepthThreshold={1.4}
          />
        )}
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, -4]}>
        <planeGeometry args={[64, 46]} />
        <meshBasicMaterial map={grid} transparent opacity={0.9} depthWrite={false} toneMapped={false} />
      </mesh>
    </>
  );
}

/** A row of blank server cabinets along the back wall, with a few quiet status lights. */
function BackCabinets() {
  const xs = useMemo(() => Array.from({ length: 11 }, (_, i) => -20 + i * 4), []);
  const bodies = useMemo(() => xs.map((x) => ({ p: [x, 2.6, -13.4], s: [2.1, 5.2, 1.8] })), [xs]);
  const doors = useMemo(() => xs.map((x) => ({ p: [x, 2.6, -12.49], s: [1.8, 4.7, 0.02] })), [xs]);
  const leds = useMemo(
    () =>
      xs.flatMap((x, i) => [
        { p: [x - 0.7, 4.8, -12.46], c: 'ok', mode: 'steady' },
        { p: [x - 0.55, 4.8, -12.46], c: i % 4 === 1 ? 'warn' : 'cyan', mode: 'activity' },
      ]),
    [xs],
  );
  return (
    <group>
      <InstBoxes items={bodies} material={M.steelDark} />
      <InstBoxes items={doors} material={M.steel} />
      <LedBank leds={leds} />
    </group>
  );
}

function Walls() {
  const back = useMemo(() => {
    const t = wallTexture();
    return t;
  }, []);
  return (
    <group>
      <mesh position={[0, 6, -14.9]}>
        <planeGeometry args={[64, 12]} />
        <meshStandardMaterial map={back} metalness={0.2} roughness={0.9} />
      </mesh>
      <mesh position={[-26, 6, -4]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[46, 12]} />
        <meshStandardMaterial map={back} metalness={0.2} roughness={0.9} />
      </mesh>
      <mesh position={[26, 6, -4]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[46, 12]} />
        <meshStandardMaterial map={back} metalness={0.2} roughness={0.9} />
      </mesh>
      {/* thin blue light lines on the walls */}
      <B s={[56, 0.07, 0.05]} p={[0, 7.4, -14.85]} m={M.trimBlue} castShadow={false} receiveShadow={false} />
      <B s={[56, 0.04, 0.05]} p={[0, 6.9, -14.85]} m={M.trim} castShadow={false} receiveShadow={false} />
      <B s={[0.05, 0.07, 40]} p={[-25.9, 7.4, -4]} m={M.trimBlue} castShadow={false} receiveShadow={false} />
      <B s={[0.05, 0.07, 40]} p={[25.9, 7.4, -4]} m={M.trimBlue} castShadow={false} receiveShadow={false} />
      {/* hanging light bars */}
      {[-9, 0, 9].map((x) => (
        <group key={x}>
          <B s={[8, 0.1, 0.4]} p={[x, 10, -9]} m={M.white} castShadow={false} receiveShadow={false} />
          <B s={[0.02, 2, 0.02]} p={[x - 3.5, 11, -9]} m={M.steelDark} castShadow={false} receiveShadow={false} />
          <B s={[0.02, 2, 0.02]} p={[x + 3.5, 11, -9]} m={M.steelDark} castShadow={false} receiveShadow={false} />
        </group>
      ))}
    </group>
  );
}

export default function Room({ lowPower }) {
  return (
    <>
      <Lighting lowPower={lowPower} />
      <Floor lowPower={lowPower} />
      <Walls />
      <BackCabinets />
      <Sparkles
        count={lowPower ? 25 : 70}
        scale={[34, 9, 22]}
        position={[0, 4.5, -2]}
        size={2}
        speed={0.12}
        opacity={0.35}
        color={COLORS.cyan}
      />
    </>
  );
}
