import { useState } from 'react';
import { SITE } from '../config/site.js';
import DevicePanel from './DevicePanel.jsx';
import ThemeToggle from './ThemeToggle.jsx';

/** Simple 2D version for browsers that cannot show the 3D lab. Same content, same navigation. */
export default function Fallback() {
  const [section, setSection] = useState('home');
  return (
    <div className="lab-app lab-fallback">
      <header className="brand">
        <div className="brand-text">
          <p className="brand-name">{SITE.name}</p>
          <p className="brand-title">{SITE.title}</p>
        </div>
        <div className="brand-tools">
          <ThemeToggle />
        </div>
      </header>
      <p className="fallback-note">The 3D lab needs WebGL, which is not available here. This is the 2D version.</p>
      <div className="panel-wrap is-static">
        <DevicePanel section={section} onNavigate={setSection} />
      </div>
    </div>
  );
}
