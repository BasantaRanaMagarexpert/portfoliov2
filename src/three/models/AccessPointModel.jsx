import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { B, Cyl } from '../parts.jsx';
import { M } from '../materials.js';
import { COLORS } from '../../theme.js';
import { prefersReducedMotion } from '../../utils/helpers.js';

/** A decorative wireless access point on a stand, with soft expanding signal rings. */
export default function AccessPointModel() {
  const rings = useRef([]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    rings.current.forEach((mesh, i) => {
      if (!mesh) return;
      const phase = prefersReducedMotion ? 0.4 : (t * 0.28 + i / 3) % 1;
      const s = 1 + phase * 3.2;
      mesh.scale.set(s, s, s);
      mesh.material.opacity = (1 - phase) * 0.22;
    });
  });

  return (
    <group>
      <Cyl r={0.5} h={0.08} p={[0, 0.04, 0]} m={M.steelDark} seg={32} />
      <Cyl r={0.06} h={2.95} p={[0, 1.55, 0]} m={M.steel} seg={14} />
      <Cyl r={0.55} h={0.16} p={[0, 3.15, 0]} m={M.aluLight} seg={40} />
      <B s={[0.3, 0.04, 0.3]} p={[0, 3.04, 0.2]} m={M.black} />
      <mesh position={[0, 3.08, 0]} rotation={[Math.PI / 2, 0, 0]} material={M.trim}>
        <torusGeometry args={[0.42, 0.018, 8, 40]} />
      </mesh>
      {[0, 1, 2].map((i) => (
        <mesh
          key={i}
          ref={(el) => {
            rings.current[i] = el;
          }}
          position={[0, 3.15, 0]}
          rotation={[Math.PI / 2, 0, 0]}
        >
          <torusGeometry args={[0.6, 0.012, 6, 48]} />
          <meshBasicMaterial color={COLORS.cyan} transparent opacity={0.15} depthWrite={false} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
}
