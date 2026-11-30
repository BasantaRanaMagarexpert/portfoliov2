import { INTERACTIVE, DEVICES } from '../data/lab.js';
import { SECTIONS, defaultSectionFor, sectionsOnDevice } from '../data/sections.js';
import { useLab } from '../store/labStore.js';
import { navigateToSection, setHover } from '../store/controller.js';
import DeviceIcon from './DeviceIcon.jsx';

/**
 * A row of buttons for every device, shown in the overview. It gives keyboard and touch visitors a
 * direct way to open a device, and hovering a button lights up the matching device in the 3D lab.
 */
export default function Dock() {
  const phase = useLab((s) => s.phase);
  const visible = phase === 'overview' || phase === 'intro';
  const items = INTERACTIVE.map((id) => {
    const names = sectionsOnDevice(id).map((s) => s.label);
    return { id, section: defaultSectionFor(id), label: names.join(' & ') };
  }).sort(
    (a, b) =>
      SECTIONS.findIndex((s) => s.id === a.section) - SECTIONS.findIndex((s) => s.id === b.section),
  );

  return (
    <nav className={`dock${visible ? '' : ' is-hidden'}`} aria-label="Devices in the lab" aria-hidden={!visible}>
      <p className="dock-hint">Hover a device and click to open it</p>
      <ul className="dock-list">
        {items.map((item) => (
          <li key={item.id}>
            <button
              type="button"
              className="dock-btn"
              tabIndex={visible ? 0 : -1}
              onClick={() => navigateToSection(item.section)}
              onMouseEnter={() => setHover(item.id)}
              onMouseLeave={() => setHover(null)}
              onFocus={() => setHover(item.id)}
              onBlur={() => setHover(null)}
            >
              <span className="dock-label">
                <DeviceIcon id={item.id} />
                {item.label}
              </span>
              <span className="dock-device">{DEVICES[item.id].name}</span>
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}
