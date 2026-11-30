import { Suspense, lazy, useEffect } from 'react';
import { setState, useLab } from './store/labStore.js';
import { closeDevice, onViewportChange } from './store/controller.js';
import { computeViewport } from './three/views.js';
import ErrorBoundary from './components/ErrorBoundary.jsx';
import BootScreen from './components/BootScreen.jsx';
import Brand from './components/Brand.jsx';
import Dock from './components/Dock.jsx';
import TransferHud from './components/TransferHud.jsx';
import PanelHost from './components/PanelHost.jsx';
import Fallback from './components/Fallback.jsx';

// The 3D scene (three.js and friends) is most of the download. It loads as its own chunk, so the
// start-up screen can appear straight away, and visitors without WebGL never download it.
// bootstrap() starts this same import early, so by the time React asks for it, it is usually here.
const Lab = lazy(() => import('./three/Lab.jsx'));

export default function App() {
  const webgl = useLab((s) => s.webgl);
  const phase = useLab((s) => s.phase);
  const layout = useLab((s) => s.viewport.layout);

  useEffect(() => {
    // a window drag fires resize events far faster than the screen refreshes: handle one per frame
    let frame = 0;
    const onResize = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        onViewportChange(computeViewport());
      });
    };
    const onKey = (event) => {
      if (event.key === 'Escape') closeDevice();
    };
    window.addEventListener('resize', onResize);
    window.addEventListener('keydown', onKey);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  if (!webgl) return <Fallback />;

  return (
    <div className="lab-app" data-phase={phase} data-layout={layout}>
      <ErrorBoundary onError={() => setState({ webgl: false, loading: false, phase: 'overview' })}>
        <Suspense fallback={null}>
          <Lab />
        </Suspense>
      </ErrorBoundary>
      <Brand />
      <Dock />
      <TransferHud />
      <PanelHost />
      <BootScreen />
    </div>
  );
}
