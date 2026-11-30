import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { setState, useLab } from '../store/labStore.js';
import { closeDevice, navigateToSection } from '../store/controller.js';
import { T } from '../utils/helpers.js';
import DevicePanel from './DevicePanel.jsx';

/**
 * Mounts the device interface while it is visible and animates it in and out with GSAP.
 * The panel stays mounted until its exit animation is finished.
 */
export default function PanelHost() {
  const visible = useLab((s) => s.panelVisible);
  const section = useLab((s) => s.section);
  const sheet = useLab((s) => s.viewport.layout === 'sheet');
  const [mounted, setMounted] = useState(false);
  const [lastSection, setLastSection] = useState(null);
  const wrap = useRef(null);

  if (visible && section && section !== lastSection) setLastSection(section);
  if (visible && !mounted) setMounted(true);

  // let the 3D scene know the panel is on screen, so no label is drawn next to it
  useEffect(() => {
    setState({ panelMounted: mounted });
  }, [mounted]);

  useLayoutEffect(() => {
    const el = wrap.current;
    if (!el) return undefined;
    gsap.killTweensOf(el);
    const from = sheet ? { y: 70 } : { x: 56 };
    const to = sheet ? { y: 0 } : { x: 0 };
    if (visible) {
      gsap.fromTo(el, { autoAlpha: 0, ...from }, { autoAlpha: 1, ...to, duration: T(0.6), ease: 'power3.out' });
    } else {
      gsap.to(el, {
        autoAlpha: 0,
        ...from,
        duration: T(0.32),
        ease: 'power2.in',
        onComplete: () => setMounted(false),
      });
    }
    return () => gsap.killTweensOf(el);
  }, [visible, mounted, sheet]);

  if (!mounted || !lastSection) return null;

  return (
    <div ref={wrap} className="panel-wrap" style={{ visibility: 'hidden' }}>
      <DevicePanel section={visible && section ? section : lastSection} onNavigate={navigateToSection} onClose={closeDevice} />
    </div>
  );
}
