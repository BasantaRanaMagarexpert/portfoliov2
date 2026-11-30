/**
 * How long each Ethernet cable is, in world units. The curves are built by the 3D scene
 * (src/three/cablePaths.js), which loads separately from the page. The scene reports every length
 * here as it builds its cables, and the transfer timing reads it back, so the interface code never
 * has to import the 3D library.
 */
const lengths = {};

export const setCableLength = (id, length) => {
  lengths[id] = length;
};

/** Falls back to a typical length if the scene has not reported this cable (it always has by the time a transfer runs). */
export const getCableLength = (id) => lengths[id] ?? 16;
