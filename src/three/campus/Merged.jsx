import { useLayoutEffect, useRef } from 'react';
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

/**
 * Bakes everything inside it into one mesh per material. The campus has hundreds of small static pieces
 * (rails, chairs, mullions, light bars); drawn separately that would cost hundreds of draw calls, which is
 * what slows phones down. Merged, the whole building costs about a dozen.
 *
 * Only for things that never move. The children are still ordinary React elements (and still hidden, not
 * deleted, so React can clean up as usual); instanced meshes are expanded into plain geometry first.
 */
export default function Merged({ children }) {
  const ref = useRef(null);

  useLayoutEffect(() => {
    const root = ref.current;
    root.updateWorldMatrix(true, true);
    const inverse = new THREE.Matrix4().copy(root.matrixWorld).invert();
    const base = new THREE.Matrix4();
    const item = new THREE.Matrix4();
    const buckets = new Map();

    root.traverse((o) => {
      if (!o.isMesh || o.userData.mergedOutput || Array.isArray(o.material) || !o.geometry) return;
      let bucket = buckets.get(o.material.uuid);
      if (!bucket) {
        bucket = { material: o.material, geometries: [], sources: [], order: 0 };
        buckets.set(o.material.uuid, bucket);
      }
      bucket.order = Math.max(bucket.order, o.renderOrder);
      bucket.sources.push(o);
      base.multiplyMatrices(inverse, o.matrixWorld);
      if (o.isInstancedMesh) {
        for (let i = 0; i < o.count; i++) {
          o.getMatrixAt(i, item);
          bucket.geometries.push(o.geometry.clone().applyMatrix4(item.premultiply(base)));
        }
      } else {
        bucket.geometries.push(o.geometry.clone().applyMatrix4(base));
      }
    });

    const made = [];
    buckets.forEach((bucket) => {
      const geometry = mergeGeometries(bucket.geometries, false);
      bucket.geometries.forEach((g) => g.dispose());
      if (!geometry) return; // attributes did not match: leave this material's pieces as they were
      const mesh = new THREE.Mesh(geometry, bucket.material);
      mesh.renderOrder = bucket.order;
      mesh.userData.mergedOutput = true;
      mesh.frustumCulled = false;
      root.add(mesh);
      bucket.sources.forEach((o) => {
        o.visible = false;
      });
      made.push({ mesh, bucket });
    });

    return () => {
      made.forEach(({ mesh, bucket }) => {
        root.remove(mesh);
        mesh.geometry.dispose();
        bucket.sources.forEach((o) => {
          o.visible = true;
        });
      });
    };
  }, []);

  return <group ref={ref}>{children}</group>;
}
