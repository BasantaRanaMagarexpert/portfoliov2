/** The design palette. The same values are mirrored as CSS variables in styles/tokens.css. */
export const COLORS = {
  bg: '#07111F',
  bg2: '#0B1728',
  panel: '#12243A',
  text: '#F1F5F9',
  text2: '#A9B8CA',
  cyan: '#00D9FF', // primary
  blue: '#318BFF', // secondary
  ice: '#7CE9FF', // accent: the brightest tint of the primary
  ok: '#34D399', // status only: completed, connected
  warn: '#F59E0B',
  err: '#EF4444',
};

/**
 * The campus palette used by the 3D environment (src/three/campus): cool whites and silvers with the same blues as
 * the interface (light theme). COLORS above is what the device screens are painted with.
 */
export const CAMPUS = {
  coolWhite: '#F4F7FB', // walls: a cool white, so nothing in the room pulls warm against the blue accents
  silver: '#E4E7EB',
  softGrey: '#D5D9DE',
  deepBlue: '#0A63C4', // = --cyan (light theme)
  electric: '#2563EB', // = --blue (light theme)
  cyan: '#00D9FF', // = --cyan (dark theme)
  haze: '#EEF2F6', // sky and distance colour: scene background and fog
};

/**
 * Colours of the 3D scene for each theme. The accent pair is the same neon cyan and electric blue as the interface
 * (--cyan / --blue in styles/tokens.css) so outlines, cables, packets and floor glow match the buttons and cards.
 * Everything else follows one idea: dark = deep navy night lab, light = bright white campus.
 */
export const SCENE = {
  dark: {
    haze: '#07111F', // background and fog
    accent: '#00D9FF', // outlines, cable glow, packet, status light lines
    accent2: '#318BFF', // secondary glow
    line: '#00D9FF', // light strips in the architecture
    floor: '#22334F', // tint multiplied into the marble
    officeFloor: '#1B2B45',
    carpet: '#101D31',
    ground: '#08111E',
    skyline: '#30507A',
    glass: '#8FB9EC', // tint of the glass reflections
    band: '#09162B', // frosted band across the glass
    bandOpacity: 0.55,
    pool: '#318BFF', // light pool on the floor under each device
    poolOpacity: 0.42,
    pad: 0.16, // base opacity of the glow pad under a device
    hemi: ['#A9C2E6', '#0A1424', 0.55],
    key: ['#DCEBFF', 1.25],
    fill: ['#6DB0FF', 0.55],
    env: ['#E3EEFF', '#8CC0FF', '#8FDDFF', '#CFE0FF', '#9DB8DE'],
    glow: 'additive',
  },
  light: {
    haze: '#EEF2F6',
    accent: '#0A63C4', // = --cyan (light theme)
    accent2: '#2563EB', // = --blue (light theme)
    line: '#2563EB',
    floor: '#D2D7DE',
    officeFloor: '#F2F4F6',
    carpet: '#D9DEE6',
    ground: '#E4E9EE',
    skyline: '#F4F7FA',
    glass: '#FFFFFF',
    band: '#FFFFFF',
    bandOpacity: 0.42,
    pool: '#2563EB',
    poolOpacity: 0.2,
    pad: 0.1,
    hemi: ['#FFFFFF', '#BFC8D3', 0.5],
    key: ['#F3F8FF', 1.45],
    fill: ['#DDEBFF', 0.45],
    env: ['#FFFFFF', '#EAF3FF', '#F4F8FF', '#F3F8FF', '#F5F8FC'],
    glow: 'normal',
  },
};
