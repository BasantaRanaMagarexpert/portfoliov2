import { useEffect, useMemo } from 'react';
import { setState, useLab } from './store/labStore.js';
import { closeDevice, onViewportChange } from './store/controller.js';
import { computeViewport } from './three/views.js';
import { isLowPower } from './utils/helpers.js';
import Lab from './three/Lab.jsx';
import ErrorBoundary from './components/ErrorBoundary.jsx';
import BootScreen from './components/BootScreen.jsx';
import Brand from './components/Brand.jsx';
import Dock from './components/Dock.jsx';
import TransferHud from './components/TransferHud.jsx';
import PanelHost from './components/PanelHost.jsx';
import Fallback from './components/Fallback.jsx';

export default function App() {
  const webgl = useLab((s) => s.webgl);
  const phase = useLab((s) => s.phase);
  const layout = useLab((s) => s.viewport.layout);
  const lowPower = useMemo(isLowPower, []);

  useEffect(() => {
    const onResize = () => onViewportChange(computeViewport());
    const onKey = (event) => {
      if (event.key === 'Escape') closeDevice();
    };
    window.addEventListener('resize', onResize);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  if (!webgl) return <Fallback />;

  return (
    <div className="lab-app" data-phase={phase} data-layout={layout}>
      <ErrorBoundary onError={() => setState({ webgl: false, loading: false, phase: 'overview' })}>
        <Lab lowPower={lowPower} />
      </ErrorBoundary>
      <Brand />
      <Dock />
      <TransferHud />
      <PanelHost />
      <BootScreen />
    </div>
  );
}
