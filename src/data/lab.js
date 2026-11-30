/**
 * Layout of the networking laboratory.
 *
 * World axes: x is right, y is up, z comes towards the camera. Every device model is built
 * facing +z and `rot` turns it about the y axis (positive turns its front towards +x).
 *
 *  name, host, ip, protocol  shown in the status panel (simulated values)
 *  glyph                     optional icon painted on the device's standby screen ('star' | 'mail')
 *  pos [x, z]                floor position
 *  hit                       invisible click box { size, center } in the device's local space
 *  labelY                    height of the floating label
 *  focus                     camera framing when the device is opened:
 *                            dist (distance), height (look-at y), pitch (degrees), yaw (degrees)
 *  port                      where the Ethernet cable leaves the device:
 *                            at [x, y, z] local, out [dx, dz] short lead direction,
 *                            exit [x, z] local point where it drops to the floor
 *  route                     world floor waypoints between the device and the switch
 *  hubPort                   position of its port on the switch faceplate (local to the switch)
 *  hubFloor                  [x, z] world floor point in front of the switch
 */
export const HUB = 'switch';

const row = (i) => -0.92 + i * 0.165; // x of the i-th RJ45 port on the switch
const TOP = 2.03;
const LOW = 1.87;

export const DEVICES = {
  switch: {
    id: 'switch',
    name: 'Core switch',
    host: 'CORE-SW-01',
    ip: '10.10.0.1',
    protocol: 'HTTP/2 · TCP 443',
    pos: [0, 0],
    rot: 0,
    hit: { size: [3.5, 4.9, 2.0], center: [0, 2.45, 0.1] },
    labelY: 5.3,
    focus: { dist: 9.5, height: 2.6, pitch: 13, yaw: 0 },
  },
  router: {
    id: 'router',
    name: 'Router',
    host: 'EDGE-RTR-01',
    ip: '10.10.0.254',
    protocol: 'DNS · UDP 53',
    pos: [-6.5, -8],
    rot: 0.35,
    hit: { size: [4.1, 3.0, 2.0], center: [0, 1.6, 0.1] },
    labelY: 3.7,
    focus: { dist: 8.8, height: 2.1, pitch: 14, yaw: 4 },
    port: { at: [-0.84, 1.83, 0.7], out: [0, 1], exit: [2.15, 1.3] },
    route: [[-3.4, -5.6], [-2.6, -3.2], [-2.5, -0.6], [-2.2, 1.5]],
    hubPort: [row(1), TOP],
    hubFloor: [row(1), 2.0],
  },
  /** Experience. (Its id stays 'monitor' because that is what the 3D model and the cable are keyed on.) */
  monitor: {
    id: 'monitor',
    name: 'Monitoring workstation',
    host: 'NOC-WS-01',
    ip: '10.10.40.7',
    protocol: 'SNMP · UDP 161',
    pos: [-12.5, -1.5],
    rot: 0.7,
    hit: { size: [5.4, 3.7, 2.4], center: [0, 1.85, 0.2] },
    labelY: 4.3,
    focus: { dist: 10.5, height: 2.5, pitch: 14, yaw: 6 },
    port: { at: [1.6, 1.66, 0.96], out: [0, 1], exit: [3.05, 1.5] },
    route: [[-7.0, -0.6], [-4.6, 1.0], [-2.4, 2.5]],
    hubPort: [row(2), TOP],
    hubFloor: [row(2), 2.6],
  },
  desktop: {
    id: 'desktop',
    name: 'Main desktop',
    host: 'PC-HOME-01',
    ip: '10.10.10.11',
    protocol: 'HTTPS · TCP 443',
    pos: [-9.5, 5.5],
    rot: 0.4,
    hit: { size: [4.0, 3.9, 2.2], center: [0, 1.95, 0.1] },
    labelY: 4.4,
    focus: { dist: 9.2, height: 2.3, pitch: 14, yaw: 4 },
    port: { at: [1.25, 1.95, 0.84], out: [0, 1], exit: [2.2, 1.1] },
    route: [[-5.2, 4.8], [-3.0, 3.4]],
    hubPort: [row(4), TOP],
    hubFloor: [row(4), 3.0],
  },
  laptop: {
    id: 'laptop',
    name: 'Laptop',
    host: 'LT-EDU-01',
    ip: '10.10.10.23',
    protocol: 'SMB · TCP 445',
    pos: [9.0, 5.8],
    rot: -0.4,
    hit: { size: [3.4, 3.2, 2.2], center: [0, 1.6, 0.1] },
    labelY: 3.8,
    focus: { dist: 8.2, height: 2.0, pitch: 15, yaw: -4 },
    port: { at: [-1.02, 1.59, 0.25], out: [-1, 0.3], exit: [-1.95, 1.1] },
    route: [[4.6, 5.2], [2.4, 4.4]],
    hubPort: [row(6), TOP],
    hubFloor: [row(6), 3.6],
  },
  nas: {
    id: 'nas',
    name: 'NAS storage',
    host: 'NAS-01',
    ip: '10.10.30.5',
    protocol: 'NFS · TCP 2049',
    pos: [12.5, -1.8],
    rot: -0.7,
    hit: { size: [4.6, 3.4, 2.2], center: [0.5, 1.7, 0.2] },
    labelY: 4.1,
    focus: { dist: 9.2, height: 1.9, pitch: 14, yaw: -6 },
    port: { at: [-1.1, 1.3, 0.72], out: [0, 1], exit: [-1.75, 1.5] },
    route: [[7.6, -0.6], [4.8, 1.0], [2.6, 2.4]],
    hubPort: [row(8), TOP],
    hubFloor: [row(8), 2.6],
  },
  rack: {
    id: 'rack',
    name: 'Server rack',
    host: 'SRV-RACK-01',
    ip: '10.10.20.10',
    protocol: 'SSH · TCP 22',
    pos: [7.5, -8],
    rot: -0.35,
    hit: { size: [2.6, 5.1, 3.2], center: [0, 2.55, 0.5] },
    labelY: 5.6,
    focus: { dist: 12, height: 2.7, pitch: 13, yaw: -4 },
    port: { at: [-0.5, 4.215, 1.04], out: [0, 1], exit: [-1.55, 1.9] },
    route: [[3.8, -4.4], [2.7, -2.2], [2.5, 0.0], [2.2, 1.6]],
    hubPort: [row(10), TOP],
    hubFloor: [row(10), 2.0],
  },
  /** Reviews: a customer-feedback kiosk. */
  kiosk: {
    id: 'kiosk',
    name: 'Feedback kiosk',
    host: 'KIOSK-FB-01',
    ip: '10.10.50.21',
    protocol: 'REST · TCP 8443',
    glyph: 'star',
    pos: [18.6, -10.6],
    rot: -0.5,
    hit: { size: [2.4, 4.4, 2.1], center: [0, 2.2, 0.1] },
    labelY: 4.9,
    focus: { dist: 9.5, height: 2.3, pitch: 14, yaw: -4 },
    port: { at: [0.55, 0.3, 0.64], out: [0, 1], exit: [1.3, 1.9] },
    route: [[15.0, -7.4], [11.4, -5.4], [8.6, -3.4], [5.8, -1.6], [3.9, 0.4], [2.5, 1.9]],
    hubPort: [row(11), TOP],
    hubFloor: [row(11), 2.3],
  },
  /** Contact: an IP phone desk. */
  phone: {
    id: 'phone',
    name: 'IP phone',
    host: 'VOIP-PH-01',
    ip: '10.10.50.12',
    protocol: 'SIP · UDP 5060',
    glyph: 'mail',
    pos: [-18.4, -10.6],
    rot: 0.5,
    hit: { size: [3.6, 4.2, 2.2], center: [0, 2.1, 0.1] },
    labelY: 4.7,
    focus: { dist: 10, height: 2.2, pitch: 14, yaw: 4 },
    port: { at: [1.4, 1.65, 0.545], out: [0, 1], exit: [2.3, 1.4] },
    route: [[-12.6, -8.6], [-9.6, -6.0], [-7.6, -3.6], [-5.0, -1.4], [-3.7, 0.6], [-2.8, 1.9]],
    hubPort: [row(0), TOP],
    hubFloor: [row(0), 2.4],
  },
  /** Decorative wireless access point: wired to the switch but not a portfolio section. */
  ap: {
    id: 'ap',
    name: 'Wireless access point',
    host: 'AP-LAB-01',
    ip: '10.10.0.20',
    protocol: 'LLDP · 802.1Q',
    pos: [-4.6, 5.8],
    rot: 0.2,
    decorative: true,
    port: { at: [0, 3.0, 0.22], out: [0, 1], exit: [0.4, 0.5] },
    route: [[-3.2, 4.9], [-1.6, 4.4]],
    hubPort: [row(5), LOW],
    hubFloor: [row(5), 4.3],
  },
};

/** Devices that can be opened (everything except decorative ones). */
export const INTERACTIVE = Object.values(DEVICES)
  .filter((d) => !d.decorative)
  .map((d) => d.id);

/** Devices joined to the switch by a cable. */
export const SPOKES = Object.values(DEVICES)
  .filter((d) => d.id !== HUB)
  .map((d) => d.id);

/** Local point -> world point for a device. Returns [x, y, z]. */
export function toWorld(deviceId, [lx, ly, lz]) {
  const d = DEVICES[deviceId];
  const c = Math.cos(d.rot);
  const s = Math.sin(d.rot);
  return [d.pos[0] + lx * c + lz * s, ly, d.pos[1] - lx * s + lz * c];
}

/** Direction (local x/z) -> world x/z direction. */
export function dirToWorld(deviceId, [dx, dz]) {
  const rot = DEVICES[deviceId].rot;
  const c = Math.cos(rot);
  const s = Math.sin(rot);
  return [dx * c + dz * s, -dx * s + dz * c];
}
