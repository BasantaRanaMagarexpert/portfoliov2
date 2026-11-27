import { useState } from 'react';
import { CERTS } from '../data/certs.js';
import SectionHead from '../components/SectionHead.jsx';

/** A certificate card. Click, tap or press Enter to flip it and show the certificate ID. */
function Cert({ cert }) {
  const [flipped, setFlipped] = useState(false);
  const toggle = () => setFlipped((f) => !f);

  return (
    <div
      className={`cert${flipped ? ' is-flipped' : ''}`}
      role="button"
      tabIndex={0}
      aria-pressed={flipped}
      aria-label={`${cert.title}, ${cert.org}, ${cert.date}. Press to flip for the certificate ID.`}
      onClick={toggle}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          toggle();
        }
      }}
    >
      <div className="cert-inner">
        <div className="cert-face cert-front">
          <div className="cert-top">
            <svg viewBox="0 0 48 48" className="seal" aria-hidden="true">
              <circle cx="24" cy="24" r="21" fill="none" stroke="currentColor" strokeWidth="1.6" />
              <path
                d="M16 24.5l5.5 5.5L32.5 18"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span className="muted">{cert.date}</span>
          </div>
          <b className="cert-title">{cert.title}</b>
          <div className="muted">{cert.org}</div>
          <div className="cert-status">
            <span className="led" aria-hidden="true" />
            Completed
          </div>
          <div className="cert-hint">Click to see the certificate ID</div>
        </div>
        <div className="cert-face cert-back">
          <small>Certificate ID</small>
          <code>{cert.id}</code>
          {cert.note && <p>{cert.note}</p>}
        </div>
      </div>
    </div>
  );
}

export default function Certs() {
  const providers = new Set(CERTS.map((c) => c.org)).size;
  return (
    <div>
      <SectionHead>Courses I have completed and the credentials that go with them.</SectionHead>
      <div className="summary">
        <span>{CERTS.length} completed</span>
        <span>{providers} providers</span>
      </div>
      <div className="grid">
        {CERTS.map((cert) => (
          <Cert key={cert.id} cert={cert} />
        ))}
      </div>
    </div>
  );
}
