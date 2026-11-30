import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html, useCursor } from '@react-three/drei';
import * as THREE from 'three';
import { COLORS } from '../theme.js';
import { useScene } from '../store/theme.js';
import { DEVICES } from '../data/lab.js';
import { sectionsOnDevice } from '../data/sections.js';
import { getState, isInteractivePhase, useLab } from '../store/labStore.js';
import { selectDevice, setHover } from '../store/controller.js';
import { fx } from '../store/fx.js';
import { blobTexture } from './textures.js';
import { mergeStaticMeshes } from './mergeMeshes.js';
import { damp } from '../utils/helpers.js';

/** Snap to the target once it is close enough, so the per-frame work above can stop. */
const settle = (value, target) => (Math.abs(value - target) < 0.002 ? target : value);

let blobMap = null;
const getBlob = () => blobMap || (blobMap = blobTexture());

/** Appends a rounded rectangle outline to a path (used for the floor marking under each device). */
function roundedRect(path, w, d, r) {
  const x = -w / 2;
  const y = -d / 2;
  path.moveTo(x + r, y);
  path.lineTo(x + w - r, y);
  path.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false);
  path.lineTo(x + w, y + d - r);
  path.absarc(x + w - r, y + d - r, r, 0, Math.PI / 2, false);
  path.lineTo(x + r, y + d);
  path.absarc(x + r, y + d - r, r, Math.PI / 2, Math.PI, false);
  path.lineTo(x, y + r);
  path.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
}

function padGeometry(w, d) {
  const r = 0.45;
  const t = 0.07;
  const shape = new THREE.Shape();
  roundedRect(shape, w, d, r);
  const hole = new THREE.Path();
  roundedRect(hole, w - t * 2, d - t * 2, r - t);
  shape.holes.push(hole);
  return new THREE.ShapeGeometry(shape, 10);
}

/**
 * Wraps one physical device. It places and rotates the model, measures its real size, and adds
 * the interaction layer: invisible click box, hover glow, cyan outline, floor marking,
 * soft contact shadow and the floating label.
 */
export default function Device({ id, children, merge = true }) {
  const scene = useScene();
  const padBase = useRef(scene.pad);
  padBase.current = scene.pad;
  const def = DEVICES[id];
  const group = useRef(null);
  const inner = useRef(null);
  const outline = useRef(null);
  const pad = useRef(null);
  const mats = useRef([]);
  const glow = useRef(0);
  const ring = useRef(0);
  const [bounds, setBounds] = useState(null);

  const hovered = useLab((s) => s.hoveredDevice === id);
  const selected = useLab((s) => s.selectedDevice === id);
  const interactive = useLab((s) => isInteractivePhase(s.phase));
  // Labels are page overlays with no depth test, so any label that is still mounted while a device
  // is open gets drawn over that device and its panel. They therefore only exist in the overview and
  // while a transfer is travelling, and are removed the moment a device (or its panel) is on screen.
  const labelMode = useLab((s) => {
    if (def.decorative) return 'none';
    const panelOpen = s.panelVisible || s.panelMounted;
    const deviceOpen = s.phase === 'focusing' || s.phase === 'viewing' || s.phase === 'returning';
    if (panelOpen || deviceOpen) return 'none';
    if (s.phase === 'transferring') return s.transfer && s.transfer.route.includes(id) ? 'route' : 'none';
    if (s.hoveredDevice === id) return 'hover';
    return s.phase === 'overview' || s.phase === 'intro' ? 'idle' : 'none';
  });
  const canHover = interactive && !def.decorative && !selected;
  useCursor(hovered && canHover);

  // give this device its own copies of the shared materials, enable shadows, measure its size,
  // then merge its static meshes (see mergeMeshes.js)
  useLayoutEffect(() => {
    const own = new Map(); // shared material -> this device's copy, so meshes that shared one still do
    const list = new Set();
    inner.current.traverse((o) => {
      if (!o.isMesh || !o.material || !o.material.isMeshStandardMaterial) return;
      if (!o.userData.cloned) {
        if (!own.has(o.material)) own.set(o.material, o.material.clone());
        o.material = own.get(o.material);
        o.userData.cloned = true;
      }
      o.material.emissive.set(COLORS.cyan);
      o.material.emissiveIntensity = 0;
      o.castShadow = !o.material.transparent;
      o.receiveShadow = true;
      list.add(o.material);
    });
    mats.current = [...list];

    const g = group.current;
    const rot = g.rotation.y;
    g.rotation.y = 0;
    g.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(inner.current);
    g.rotation.y = rot;
    g.updateMatrixWorld(true);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    setBounds({
      size: [size.x, size.y, size.z],
      center: [center.x - g.position.x, center.y, center.z - g.position.z],
    });

    return merge ? mergeStaticMeshes(inner.current) : undefined;
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const outlineGeometry = useMemo(
    () =>
      bounds
        ? new THREE.EdgesGeometry(new THREE.BoxGeometry(bounds.size[0] + 0.25, bounds.size[1] + 0.25, bounds.size[2] + 0.25))
        : null,
    [bounds],
  );
  const padGeo = useMemo(() => (bounds ? padGeometry(bounds.size[0] + 1.1, bounds.size[2] + 1.1) : null), [bounds]);

  // Most of the time nothing is hovered or flashing, so this does no work at all. Values are only
  // written while they are still moving towards their target.
  useFrame((_, dt) => {
    const flash = fx.flash[id] || 0;
    const hot = hovered && canHover;

    const glowTarget = (hot ? 0.22 : 0) + (selected ? 0.1 : 0) + flash * 0.45;
    if (glow.current !== glowTarget) {
      glow.current = settle(damp(glow.current, glowTarget, 10, dt), glowTarget);
      for (const m of mats.current) m.emissiveIntensity = glow.current;
    }

    const ringTarget = hot ? 1 : selected ? 0.8 : flash > 0.05 ? Math.min(1, flash) : 0;
    if (ring.current !== ringTarget) {
      ring.current = settle(damp(ring.current, ringTarget, 10, dt), ringTarget);
      if (outline.current) {
        outline.current.material.opacity = ring.current * 0.9;
        outline.current.visible = ring.current > 0.02;
      }
      if (pad.current) pad.current.material.opacity = padBase.current + ring.current * 0.55;
    }
  });

  const over = (e) => {
    e.stopPropagation();
    if (canHover) setHover(id);
  };
  const out = () => {
    if (getState().hoveredDevice === id) setHover(null);
  };
  const click = (e) => {
    e.stopPropagation();
    if (interactive && !def.decorative) selectDevice(id);
  };

  const sections = sectionsOnDevice(id).map((s) => s.label);

  return (
    <group ref={group} position={[def.pos[0], 0, def.pos[1]]} rotation={[0, def.rot, 0]}>
      <group ref={inner}>{children}</group>

      {bounds && (
        <>
          <mesh
            ref={pad}
            rotation={[-Math.PI / 2, 0, 0]}
            position={[bounds.center[0], 0.014, bounds.center[2]]}
            geometry={padGeo}
          >
            <meshBasicMaterial color={scene.accent} transparent opacity={scene.pad} depthWrite={false} toneMapped={false} />
          </mesh>
          <mesh
            rotation={[-Math.PI / 2, 0, 0]}
            position={[bounds.center[0], 0.01, bounds.center[2]]}
            renderOrder={-1}
          >
            <planeGeometry args={[bounds.size[0] * 1.5 + 1, bounds.size[2] * 1.5 + 1]} />
            <meshBasicMaterial map={getBlob()} transparent opacity={0.85} depthWrite={false} />
          </mesh>
          {!def.decorative && (
            <lineSegments ref={outline} position={bounds.center} geometry={outlineGeometry} visible={false}>
              <lineBasicMaterial color={scene.accent} transparent opacity={0} toneMapped={false} />
            </lineSegments>
          )}
        </>
      )}

      {!def.decorative && (
        <mesh position={def.hit.center} onPointerOver={over} onPointerOut={out} onClick={click}>
          <boxGeometry args={def.hit.size} />
          <meshBasicMaterial visible={false} />
        </mesh>
      )}

      {labelMode !== 'none' && (
        <Html position={[0, def.labelY, 0]} center zIndexRange={[4, 0]}>
          <div className={`dev-label is-${labelMode}`}>
            <span className="dev-label-name">{def.name}</span>
            {labelMode === 'hover' && <span className="dev-label-sub">{sections.join(' · ')}</span>}
          </div>
        </Html>
      )}
    </group>
  );
}
