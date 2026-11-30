import { useLab } from '../store/labStore.js';
import { SITE } from '../config/site.js';
import ThemeToggle from './ThemeToggle.jsx';

/** Name and title in the top-left corner, plus a small network status. */
export default function Brand() {
  const phase = useLab((s) => s.phase);
  const busy = phase === 'transferring';
  return (
    <header className="brand">
      <div className="brand-text">
        <p className="brand-name">{SITE.name}</p>
        <p className="brand-title">{SITE.title}</p>
      </div>
      <div className="brand-tools">
        <p className={`brand-status${busy ? ' is-busy' : ''}`}>
          <span className="led" aria-hidden="true" />
          {busy ? 'Transferring data' : 'Lab network online'}
        </p>
        <ThemeToggle />
      </div>
    </header>
  );
}
