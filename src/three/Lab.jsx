import { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { PerformanceMonitor } from '@react-three/drei';
import { useScene } from '../store/theme.js';
import { getState, setState } from '../store/labStore.js';
import { startIntro } from '../store/controller.js';
import { prefersReducedMotion } from '../utils/helpers.js';
import { QUALITY, detectQuality, lowerTier } from '../utils/quality.js';
import Room from './Room.jsx';
import Device from './Device.jsx';
import Cables from './Cables.jsx';
import CameraRig from './CameraRig.jsx';
import DesktopModel from './models/DesktopModel.jsx';
import ServerRackModel from './models/ServerRackModel.jsx';
import CoreSwitchModel from './models/CoreSwitchModel.jsx';
import RouterModel from './models/RouterModel.jsx';
import LaptopModel from './models/LaptopModel.jsx';
import NasModel from './models/NasModel.jsx';
import WorkstationModel from './models/WorkstationModel.jsx';
import KioskModel from './models/KioskModel.jsx';
import PhoneModel from './models/PhoneModel.jsx';
import AccessPointModel from './models/AccessPointModel.jsx';

const MIN_BOOT_MS = prefersReducedMotion ? 400 : 1600;
/** The web font is nice to have, never worth a blank screen: stop waiting for it after this long. */
const FONT_WAIT_MS = 3500;
/** Frames ignored at the start (shader compilation) before the start-up frame rate is measured. */
const PROBE_SKIP = 8;

/**
 * Tells the interface when the scene is really on screen: after a few rendered frames,
 * the web fonts and a short minimum time so the start-up screen does not just flash by.
 * Then it ends the loading state and starts the opening camera move.
 *
 * The frames drawn behind the start-up screen double as a speed test: if the device is clearly
 * struggling, `onProbe` gets the measured frame rate and the lab drops a quality tier before
 * the visitor ever sees it.
 */
function ReadySignal({ onProbe }) {
  const frames = useRef(0);
  const done = useRef(false);
  const started = useRef(performance.now());
  const probeStart = useRef(0);
  const fontsReady = useRef(false);

  useEffect(() => {
    const timer = setTimeout(() => (fontsReady.current = true), FONT_WAIT_MS);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => (fontsReady.current = true));
    else fontsReady.current = true;
    return () => clearTimeout(timer);
  }, []);

  useFrame(() => {
    if (done.current) return;
    const now = performance.now();
    frames.current += 1;
    if (frames.current === PROBE_SKIP) probeStart.current = now;
    if (frames.current < 4 || !fontsReady.current) return;
    if (now - started.current < MIN_BOOT_MS) return;
    done.current = true;
    if (probeStart.current && frames.current >= PROBE_SKIP + 8) {
      onProbe(((frames.current - PROBE_SKIP) * 1000) / (now - probeStart.current));
    }
    setState({ loading: false });
    startIntro();
  });
  return null;
}

/**
 * The lab never moves, so the shadow map is drawn a few times while the scene settles and is then
 * kept. This removes a whole extra render of the scene from every frame. (The mirror floor restores
 * this setting after its own pass, so the two work together.)
 */
function StaticShadows() {
  const gl = useThree((s) => s.gl);
  const frames = useRef(0);
  useEffect(() => {
    gl.shadowMap.autoUpdate = false;
    gl.shadowMap.needsUpdate = true;
  }, [gl]);
  useFrame(() => {
    if (frames.current < 6) {
      frames.current += 1;
      gl.shadowMap.needsUpdate = true;
    }
  });
  return null;
}

/**
 * Tiers without the mirror floor draw the lab at half rate while a panel is open: the scene is only
 * a backdrop then, and this halves the work on weak devices exactly when the visitor is reading.
 * (Giving a callback a render priority makes it responsible for drawing, so it must always draw.)
 */
function BackdropThrottle() {
  const skip = useRef(false);
  useFrame(({ gl, scene, camera }) => {
    if (getState().phase === 'viewing') {
      skip.current = !skip.current;
      if (skip.current) return;
    } else {
      skip.current = false;
    }
    gl.render(scene, camera);
  }, 1);
  return null;
}

/** The 3D networking laboratory. */
export default function Lab() {
  const scene = useScene();
  const [start] = useState(detectQuality);
  const [tier, setTier] = useState(start.tier);
  const declines = useRef(0);

  // Shadows and antialiasing are fixed when the canvas is created, so they follow the starting
  // tier. Everything else follows the current tier and can be stepped down while running.
  const base = QUALITY[start.tier];
  const quality = QUALITY[tier];

  // handy for debugging and styling: <html data-quality="high"> (see utils/quality.js)
  useEffect(() => {
    document.documentElement.dataset.quality = tier;
  }, [tier]);

  const stepDown = useCallback((steps = 1) => setTier((current) => lowerTier(current, steps)), []);
  const onProbe = useCallback(
    (fps) => {
      if (!start.locked && fps < 24) stepDown(fps < 12 ? 2 : 1);
    },
    [start.locked, stepDown],
  );
  const onDecline = useCallback(() => {
    // judge only the finished lab, and only after the frame rate stayed low for two checks in a row
    const { loading, phase } = getState();
    if (start.locked || loading || phase === 'intro') return;
    declines.current += 1;
    if (declines.current >= 2) {
      declines.current = 0;
      stepDown();
    }
  }, [start.locked, stepDown]);

  return (
    <Canvas
      className="lab-canvas"
      shadows={base.shadows}
      dpr={quality.dpr}
      camera={{ fov: 36, near: 0.1, far: 220, position: [0, 12, 24] }}
      gl={{ antialias: base.antialias, powerPreference: 'high-performance' }}
    >
      <color attach="background" args={[scene.haze]} />
      <fog attach="fog" args={[scene.haze, 110, 215]} />
      <PerformanceMonitor onIncline={() => (declines.current = 0)} onDecline={onDecline} />
      {!quality.reflector && <BackdropThrottle />}
      <Suspense fallback={null}>
        <Room quality={quality} shadowSize={base.shadows ? base.shadowSize : 0} />
        <Device id="switch">
          <CoreSwitchModel />
        </Device>
        <Device id="router">
          <RouterModel />
        </Device>
        <Device id="monitor">
          <WorkstationModel />
        </Device>
        <Device id="desktop">
          <DesktopModel />
        </Device>
        <Device id="laptop">
          <LaptopModel />
        </Device>
        <Device id="nas">
          <NasModel />
        </Device>
        <Device id="rack">
          <ServerRackModel />
        </Device>
        <Device id="kiosk">
          <KioskModel />
        </Device>
        <Device id="phone">
          <PhoneModel />
        </Device>
        <Device id="ap" merge={false}>
          <AccessPointModel />
        </Device>
        <Cables />
        <CameraRig />
        {/* after the devices, so the one-time shadow render sees the finished scene */}
        {base.shadows && <StaticShadows />}
        <ReadySignal onProbe={onProbe} />
      </Suspense>
    </Canvas>
  );
}
