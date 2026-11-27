import { Suspense, useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { PerformanceMonitor } from '@react-three/drei';
import { COLORS } from '../theme.js';
import { setState } from '../store/labStore.js';
import { startIntro } from '../store/controller.js';
import { prefersReducedMotion } from '../utils/helpers.js';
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
import AccessPointModel from './models/AccessPointModel.jsx';

const MIN_BOOT_MS = prefersReducedMotion ? 400 : 2200;

/**
 * Tells the interface when the scene is really on screen: after a few rendered frames,
 * the web fonts and a short minimum time so the start-up screen does not just flash by.
 * Then it ends the loading state and starts the opening camera move.
 */
function ReadySignal() {
  const frames = useRef(0);
  const done = useRef(false);
  const started = useRef(performance.now());
  const fontsReady = useRef(false);

  useEffect(() => {
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => (fontsReady.current = true));
    else fontsReady.current = true;
  }, []);

  useFrame(() => {
    if (done.current) return;
    frames.current += 1;
    if (frames.current < 4 || !fontsReady.current) return;
    if (performance.now() - started.current < MIN_BOOT_MS) return;
    done.current = true;
    setState({ loading: false });
    startIntro();
  });
  return null;
}

/** The 3D networking laboratory. */
export default function Lab({ lowPower }) {
  const [dpr, setDpr] = useState([1, lowPower ? 1.25 : 1.75]);

  return (
    <Canvas
      className="lab-canvas"
      shadows={lowPower ? false : 'soft'}
      dpr={dpr}
      camera={{ fov: 36, near: 0.1, far: 220, position: [0, 12, 24] }}
      gl={{ antialias: !lowPower, powerPreference: 'high-performance' }}
    >
      <color attach="background" args={[COLORS.bg]} />
      <fog attach="fog" args={[COLORS.bg, 36, 95]} />
      <PerformanceMonitor onDecline={() => setDpr([1, 1])} />
      <Suspense fallback={null}>
        <Room lowPower={lowPower} />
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
        <Device id="ap">
          <AccessPointModel />
        </Device>
        <Cables />
        <CameraRig />
        <ReadySignal />
      </Suspense>
    </Canvas>
  );
}
