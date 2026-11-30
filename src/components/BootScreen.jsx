import { useEffect, useState } from 'react';
import { useLab } from '../store/labStore.js';
import { SITE } from '../config/site.js';

/** Start-up screen shown while the 3D laboratory loads. */
export default function BootScreen() {
  const loading = useLab((s) => s.loading);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    if (loading) return undefined;
    const timer = setTimeout(() => setGone(true), 1000);
    return () => clearTimeout(timer);
  }, [loading]);

  if (gone) return null;

  return (
    <div className={`boot${loading ? '' : ' is-done'}`} role="status" aria-live="polite">
      <div className="boot-card">
        <div className="boot-mark" aria-hidden="true">
          <svg viewBox="0 0 64 64" width="56" height="56">
            <g fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
              <path d="M32 16 14 46M32 16l18 30M14 46h36" />
            </g>
            <circle cx="32" cy="16" r="6" fill="var(--blue)" />
            <circle cx="14" cy="46" r="6" fill="currentColor" />
            <circle cx="50" cy="46" r="6" fill="currentColor" />
          </svg>
        </div>
        <h1 className="boot-name">{SITE.name}</h1>
        <p className="boot-sub">Starting the networking lab</p>
        <div className="boot-bar" aria-hidden="true">
          <span />
        </div>
        <ul className="boot-steps">
          <li>Powering up the devices</li>
          <li>Linking the Ethernet cables</li>
          <li>Opening the first session</li>
        </ul>
      </div>
    </div>
  );
}
