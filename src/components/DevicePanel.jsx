import { useEffect, useRef } from 'react';
import { DEVICES } from '../data/lab.js';
import { SECTIONS, SECTION_BY_ID } from '../data/sections.js';
import { WINDOWS } from '../windows/index.js';

/**
 * The interface shown when a device is open: header with the close button, a navigation list of
 * every section, and the section content. It is purely presentational. Navigation and closing are
 * passed in, so the same panel is used by the 3D lab and by the 2D fallback.
 */
export default function DevicePanel({ section, onNavigate, onClose }) {
  const info = SECTION_BY_ID[section];
  const device = DEVICES[info.device];
  const Content = WINDOWS[section];
  const root = useRef(null);
  const content = useRef(null);

  // move keyboard focus into the panel when it opens
  useEffect(() => {
    if (root.current) root.current.focus({ preventScroll: true });
  }, []);

  // scroll back to the top when the section changes
  useEffect(() => {
    if (content.current) content.current.scrollTop = 0;
  }, [section]);

  return (
    <section ref={root} className="panel" role="dialog" aria-label={`${info.label} on the ${device.name}`} tabIndex={-1}>
      <header className="panel-head">
        <div className="panel-id">
          <span className="panel-led" aria-hidden="true" />
          <div>
            <h2 className="panel-title">{info.label}</h2>
            <p className="panel-sub">
              <span>{device.name}</span>
              <span>{device.host}</span>
              <span>{device.ip}</span>
            </p>
          </div>
        </div>
        {onClose && (
          <button type="button" className="close-btn" aria-label="Close and return to the lab overview" title="Close (Esc)" onClick={onClose}>
            <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
              <path d="M4 4l12 12M16 4L4 16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none" />
            </svg>
          </button>
        )}
      </header>

      <div className="panel-body">
        <nav className="panel-nav" aria-label="Portfolio sections">
          {SECTIONS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`nav-item${item.id === section ? ' is-active' : ''}`}
              aria-current={item.id === section ? 'page' : undefined}
              onClick={() => onNavigate(item.id)}
            >
              <span className="nav-label">{item.label}</span>
              <span className="nav-device">{DEVICES[item.device].name}</span>
            </button>
          ))}
        </nav>
        <main ref={content} className="panel-content" id="panel-content">
          <div className="content" key={section}>
            <Content go={onNavigate} />
          </div>
        </main>
      </div>
    </section>
  );
}
