import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { SPOKES } from '../data/lab.js';
import { useLab } from '../store/labStore.js';
import { useScene } from '../store/theme.js';
import { fx } from '../store/fx.js';
import { getCable } from './cablePaths.js';
import { M } from './materials.js';
import { glowTexture } from './textures.js';
import { damp, prefersReducedMotion } from '../utils/helpers.js';

const clamp01 = (v) => Math.max(0, Math.min(1, v));

/**
 * How the glowing parts (cable light, packet, trail, ambient traffic) are blended with what is behind them.
 * On the dark floor they are additive neon light; on the bright floor additive light would vanish, so they are drawn
 * as ordinary translucent colour instead. Timing, paths and sizes are the same in both themes, and the colours come
 * from the same cyan / electric-blue pair as the interface (SCENE in theme.js).
 */
function useGlow() {
  const scene = useScene();
  return {
    scene,
    blending: scene.glow === 'additive' ? THREE.AdditiveBlending : THREE.NormalBlending,
  };
}

/** Shader for the glowing overlay: lights the cable progressively behind the travelling packet. */
const VERTEX = /* glsl */ `
  varying float vU;
  void main() {
    vU = uv.x;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;
const FRAGMENT = /* glsl */ `
  uniform vec3 uColor;
  uniform float uProgress;
  uniform float uDir;
  uniform float uFade;
  uniform float uBase;
  varying float vU;
  void main() {
    float d = uDir > 0.5 ? vU : 1.0 - vU;
    float p = uProgress * 1.06;
    float lit = 1.0 - smoothstep(p - 0.02, p, d);
    float x = (d - p) * 22.0;
    float head = exp(-x * x) * step(0.001, uProgress) * (1.0 - smoothstep(0.95, 1.0, uProgress));
    float a = (lit * 0.6 + head * 0.9) * uFade + uBase;
    gl_FragColor = vec4(uColor * (0.85 + head * 0.6), clamp(a, 0.0, 1.0));
    #include <colorspace_fragment>
  }
`;

const up = new THREE.Vector3(0, 0, 1);

/** An RJ45 plug: clear body, tip towards the port, cable boot on the other end. */
function Plug({ point, outward }) {
  const { position, quaternion } = useMemo(() => {
    const dir = outward.clone().normalize();
    return {
      position: point.clone().addScaledVector(dir, 0.14),
      quaternion: new THREE.Quaternion().setFromUnitVectors(up, dir),
    };
  }, [point, outward]);
  return (
    <group position={position} quaternion={quaternion}>
      <mesh material={M.plug} position={[0, 0, -0.03]}>
        <boxGeometry args={[0.15, 0.11, 0.22]} />
      </mesh>
      <mesh material={M.cable} position={[0, 0, 0.1]}>
        <boxGeometry args={[0.1, 0.08, 0.14]} />
      </mesh>
    </group>
  );
}

function Cable({ id }) {
  const { scene, blending } = useGlow();
  const cable = useMemo(() => getCable(id), [id]);
  const segments = Math.round(cable.length * 10);
  const tube = useMemo(() => new THREE.TubeGeometry(cable.curve, segments, 0.05, 8, false), [cable, segments]);
  const halo = useMemo(() => new THREE.TubeGeometry(cable.curve, segments, 0.078, 8, false), [cable, segments]);
  const uniforms = useMemo(
    () => ({
      uColor: { value: new THREE.Color(scene.accent) },
      uProgress: { value: 0 },
      uDir: { value: 1 },
      uFade: { value: 0 },
      uBase: { value: 0 },
    }),
    [], // eslint-disable-line react-hooks/exhaustive-deps
  );
  uniforms.uColor.value.set(scene.accent);
  const haloMesh = useRef(null);
  const selected = useLab((s) => s.selectedDevice === id);
  const base = useRef(0);

  useFrame((_, dt) => {
    const onLeg = fx.leg.cable === id;
    const lit = fx.lit[id] ? 1 : 0;
    base.current = damp(base.current, selected ? 0.22 : 0, 6, dt);
    uniforms.uProgress.value = onLeg ? clamp01(fx.leg.p) : lit;
    uniforms.uDir.value = onLeg ? (fx.leg.dir > 0 ? 1 : 0) : 1;
    uniforms.uFade.value = onLeg || lit ? fx.fade : 0;
    uniforms.uBase.value = base.current;
    if (haloMesh.current) haloMesh.current.visible = uniforms.uFade.value > 0.001 || base.current > 0.01;
  });

  return (
    <group>
      <mesh geometry={tube} material={M.cable} receiveShadow />
      <mesh ref={haloMesh} geometry={halo} renderOrder={4} visible={false}>
        <shaderMaterial
          uniforms={uniforms}
          vertexShader={VERTEX}
          fragmentShader={FRAGMENT}
          transparent
          depthWrite={false}
          blending={blending}
        />
      </mesh>
      <Plug point={cable.startPoint} outward={cable.startTangent} />
      <Plug point={cable.endPoint} outward={cable.endTangent.clone().negate()} />
    </group>
  );
}

/** Faint packets drifting along every cable, so the network always looks alive. */
function AmbientTraffic() {
  const { scene, blending } = useGlow();
  const count = SPOKES.length * 2;
  const positions = useMemo(() => new Float32Array(count * 3), [count]);
  const items = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        id: SPOKES[i % SPOKES.length],
        offset: Math.random(),
        speed: 0.025 + Math.random() * 0.035,
        dir: i % 2 ? 1 : -1,
      })),
    [count],
  );
  const map = useMemo(glowTexture, []);
  const geometry = useRef(null);
  const tmp = useMemo(() => new THREE.Vector3(), []);

  useFrame((state) => {
    if (!geometry.current) return;
    const t = prefersReducedMotion ? 0 : state.clock.elapsedTime;
    items.forEach((item, i) => {
      const u = (((item.offset + t * item.speed * item.dir) % 1) + 1) % 1;
      getCable(item.id).curve.getPointAt(u, tmp);
      positions[i * 3] = tmp.x;
      positions[i * 3 + 1] = tmp.y + 0.09;
      positions[i * 3 + 2] = tmp.z;
    });
    geometry.current.attributes.position.needsUpdate = true;
  });

  return (
    <points frustumCulled={false}>
      <bufferGeometry ref={geometry}>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        map={map}
        color={scene.accent}
        size={0.3}
        transparent
        opacity={0.55}
        depthWrite={false}
        blending={blending}
        toneMapped={false}
      />
    </points>
  );
}

/** The glowing data packet with its trail, a stream of particles and a moving light. */
function Packet() {
  const { scene, blending } = useGlow();
  const TRAIL = 7;
  const STREAM = 40;
  const group = useRef(null);
  const core = useRef(null);
  const light = useRef(null);
  const trail = useRef([]);
  const streamGeo = useRef(null);
  const map = useMemo(glowTexture, []);
  const tmp = useMemo(() => new THREE.Vector3(), []);
  const streamPos = useMemo(() => new Float32Array(STREAM * 3), []);
  const offsets = useMemo(() => Array.from({ length: STREAM }, () => Math.random()), []);

  useFrame((state) => {
    const id = fx.leg.cable;
    const on = fx.active && id;
    if (group.current) group.current.visible = !!on;
    if (!on) {
      if (light.current) light.current.intensity = 0;
      return;
    }
    const { curve } = getCable(id);
    const dir = fx.leg.dir;
    const t = state.clock.elapsedTime;
    const u = clamp01(dir > 0 ? fx.leg.p : 1 - fx.leg.p);

    curve.getPointAt(u, tmp);
    core.current.position.set(tmp.x, tmp.y + 0.11, tmp.z);
    const pulse = 1 + 0.18 * Math.sin(t * 14);
    core.current.scale.setScalar(pulse);
    light.current.position.set(tmp.x, tmp.y + 0.6, tmp.z);
    light.current.intensity = 24 * fx.fade;

    for (let k = 0; k < TRAIL; k++) {
      const sprite = trail.current[k];
      if (!sprite) continue;
      curve.getPointAt(clamp01(u - dir * (k + 1) * 0.012), tmp);
      sprite.position.set(tmp.x, tmp.y + 0.1, tmp.z);
      const s = 0.62 - k * 0.07;
      sprite.scale.set(s, s, 1);
      sprite.material.opacity = 0.7 * (1 - k / TRAIL);
    }

    for (let i = 0; i < STREAM; i++) {
      const s = (offsets[i] + t * 0.55) % 1;
      const d = s * fx.leg.p;
      curve.getPointAt(clamp01(dir > 0 ? d : 1 - d), tmp);
      streamPos[i * 3] = tmp.x + 0.03 * Math.sin(i * 7.1 + t * 5);
      streamPos[i * 3 + 1] = tmp.y + 0.1 + 0.05 * Math.sin(i * 12.3 + t * 6);
      streamPos[i * 3 + 2] = tmp.z + 0.03 * Math.cos(i * 5.7 + t * 5);
    }
    if (streamGeo.current) streamGeo.current.attributes.position.needsUpdate = true;
  });

  return (
    <group ref={group} visible={false}>
      <group ref={core}>
        <mesh material={M.white}>
          <boxGeometry args={[0.17, 0.17, 0.17]} />
        </mesh>
        <sprite scale={[1.2, 1.2, 1]}>
          <spriteMaterial
            map={map}
            color={scene.accent}
            transparent
            opacity={0.9}
            depthWrite={false}
            blending={blending}
            toneMapped={false}
          />
        </sprite>
      </group>
      {Array.from({ length: TRAIL }, (_, k) => (
        <sprite
          key={k}
          ref={(el) => {
            trail.current[k] = el;
          }}
        >
          <spriteMaterial
            map={map}
            color={scene.accent}
            transparent
            opacity={0.5}
            depthWrite={false}
            blending={blending}
            toneMapped={false}
          />
        </sprite>
      ))}
      <points frustumCulled={false}>
        <bufferGeometry ref={streamGeo}>
          <bufferAttribute attach="attributes-position" args={[streamPos, 3]} />
        </bufferGeometry>
        <pointsMaterial
          map={map}
          color={scene.accent2}
          size={0.22}
          transparent
          opacity={0.9}
          depthWrite={false}
          blending={blending}
          toneMapped={false}
        />
      </points>
      <pointLight ref={light} color={scene.accent} intensity={0} distance={7} decay={2} />
    </group>
  );
}

/** All Ethernet cables, the ambient traffic and the transfer packet. */
export default function Cables() {
  return (
    <>
      {SPOKES.map((id) => (
        <Cable key={id} id={id} />
      ))}
      <AmbientTraffic />
      <Packet />
    </>
  );
}
