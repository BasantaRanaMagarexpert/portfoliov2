/**
 * One small line icon per device, used in the dock. Each shape echoes the device's 3D model.
 * Keyed by device id (see src/data/lab.js). The icon inherits its colour from the text.
 */
const SHAPES = {
  // main desktop: monitor on a stand
  desktop: (
    <>
      <rect x="3" y="4" width="18" height="12" rx="2" />
      <path d="M9 20h6M12 16v4" />
    </>
  ),
  // server rack: stacked units
  rack: (
    <>
      <rect x="5" y="3" width="14" height="5" rx="1.2" />
      <rect x="5" y="9.5" width="14" height="5" rx="1.2" />
      <rect x="5" y="16" width="14" height="5" rx="1.2" />
      <path d="M8 5.5h.01M8 12h.01M8 18.5h.01" />
    </>
  ),
  // core switch: flat box with a row of ports
  switch: (
    <>
      <rect x="2.5" y="8" width="19" height="8" rx="1.6" />
      <path d="M6 12h.01M9.5 12h.01M13 12h.01M16.5 12h.01" />
    </>
  ),
  // router: box with two antennas
  router: (
    <>
      <rect x="3" y="12" width="18" height="7" rx="1.8" />
      <path d="M7 12L5 5M17 12l2-7M7.5 15.5h.01M11 15.5h.01" />
    </>
  ),
  // laptop
  laptop: (
    <>
      <rect x="5" y="5" width="14" height="10" rx="1.6" />
      <path d="M2.5 19h19" />
    </>
  ),
  // NAS: box with two drive bays
  nas: (
    <>
      <rect x="4.5" y="4" width="15" height="16" rx="2" />
      <path d="M8 9h8M8 14h8M16 17.5h.01" />
    </>
  ),
  // monitoring workstation: screen with a graph line
  monitor: (
    <>
      <rect x="3" y="4" width="18" height="12" rx="2" />
      <path d="M6 12l3-3 3 2 4-4 2 2M9 20h6M12 16v4" />
    </>
  ),
  // feedback kiosk: portrait screen on a stand, with a star
  kiosk: (
    <>
      <rect x="6.5" y="2.5" width="11" height="14" rx="2" />
      <path d="M12 5.2l1.1 2.2 2.4.35-1.75 1.7.42 2.4L12 10.7l-2.17 1.15.42-2.4-1.75-1.7 2.4-.35z" />
      <path d="M12 16.5V20M8 20.5h8" />
    </>
  ),
  // IP phone: handset over a keypad body
  phone: (
    <>
      <path d="M4 10V8.5C4 7 5.2 6 6.6 6h10.8C18.8 6 20 7 20 8.5V10" />
      <rect x="3" y="10" width="18" height="9" rx="2" />
      <path d="M8 13.5h.01M12 13.5h.01M16 13.5h.01M8 16.5h.01M12 16.5h.01M16 16.5h.01" />
    </>
  ),
};

export default function DeviceIcon({ id, size = 18 }) {
  const shape = SHAPES[id];
  if (!shape) return null;
  return (
    <svg
      className="device-icon"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {shape}
    </svg>
  );
}
