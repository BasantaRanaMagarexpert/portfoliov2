import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

/** The only vertex data the device materials use. Everything else is dropped so geometries can be joined. */
const KEEP = ['position', 'normal', 'uv'];

/**
 * Each device is built from many small boxes and cylinders, and every one of them is a draw call.
 * Draw calls are what weak CPUs and phones struggle with, and they are paid again by the shadow
 * pass and the mirror floor. This joins all static, opaque meshes of a device that share a material
 * into a single mesh per material. It looks identical, but needs a fraction of the draw calls.
 *
 * The original meshes are only hidden, not removed, so React Three Fiber can still clean them up.
 * Returns a function that undoes the merge.
 */
export function mergeStaticMeshes(root) {
  root.updateWorldMatrix(true, true);
  const toRoot = new THREE.Matrix4().copy(root.matrixWorld).invert();

  const byMaterial = new Map();
  root.traverse((o) => {
    if (
      !o.isMesh ||
      o.isInstancedMesh ||
      !o.visible ||
      !o.geometry ||
      !o.geometry.attributes.position
    )
      return;
    const material = o.material;
    if (
      !material ||
      Array.isArray(material) ||
      !material.isMeshStandardMaterial ||
      material.transparent
    )
      return;
    if (!byMaterial.has(material)) byMaterial.set(material, []);
    byMaterial.get(material).push(o);
  });

  const added = [];
  const hidden = [];
  byMaterial.forEach((meshes, material) => {
    if (meshes.length < 2) return;
    const parts = meshes.map((mesh) => {
      const geometry = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone();
      Object.keys(geometry.attributes).forEach((name) => {
        if (!KEEP.includes(name)) geometry.deleteAttribute(name);
      });
      geometry.applyMatrix4(toRoot.clone().multiply(mesh.matrixWorld));
      return geometry;
    });
    const merged = mergeGeometries(parts, false); // null if the meshes' vertex data does not match
    parts.forEach((geometry) => geometry.dispose());
    if (!merged) return;

    const mesh = new THREE.Mesh(merged, material);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    root.add(mesh);
    meshes.forEach((original) => (original.visible = false));
    added.push(mesh);
    hidden.push(...meshes);
  });

  return () => {
    added.forEach((mesh) => {
      root.remove(mesh);
      mesh.geometry.dispose();
    });
    hidden.forEach((mesh) => (mesh.visible = true));
  };
}
