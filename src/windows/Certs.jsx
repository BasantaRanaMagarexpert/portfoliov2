import { useState } from 'react';
import { CERTS } from '../data/certs.js';
import { CERT_MEDIA } from '../data/media.js';
import SectionHead from '../components/SectionHead.jsx';
import Modal, { CloseButton } from '../components/Modal.jsx';
import ZoomImage from '../components/ZoomImage.jsx';

const Seal = () => (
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
);

/**
 * What sits inside a certificate frame. With the original image (added in src/data/media.js) it is that image,
 * shown uncropped. Until then it is a plaque with the certificate's own details: nothing is drawn to look like
 * the certificate itself.
 */
function Face({ cert, image, large = false }) {
  if (image) {
    return (
      <img
        className="cg-img"
        src={image}
        alt={`Certificate: ${cert.title}, ${cert.org}, ${cert.date}`}
        loading="lazy"
        decoding="async"
      />
    );
  }
  return (
    <div className={`cg-plaque${large ? ' is-large' : ''}`}>
      <Seal />
      <span className="cg-org">{cert.org}</span>
      <b className="cg-name">{cert.title}</b>
      <span className="cg-date">{cert.date}</span>
    </div>
  );
}

function CertCard({ cert, onOpen }) {
  const media = CERT_MEDIA[cert.id] || {};
  return (
    <article className="cg-card">
      <div className="cg-frame">
        <div className="cg-mat">
          <Face cert={cert} image={media.image} />
        </div>
      </div>
      <div className="cg-foot">
        {media.image && (
          <div className="cg-info">
            <b className="cg-title">{cert.title}</b>
            <span className="muted">
              {cert.org} · {cert.date}
            </span>
          </div>
        )}
        <div className="cg-row">
          <span className="cg-status">
            <span className="led" aria-hidden="true" />
            Completed
          </span>
          <button
            type="button"
            className="cg-open"
            aria-haspopup="dialog"
            aria-label={`View certificate: ${cert.title}, ${cert.org}, ${cert.date}`}
            onClick={() => onOpen(cert)}
          >
            View certificate
          </button>
        </div>
      </div>
    </article>
  );
}

function CopyId({ id }) {
  const [done, setDone] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(id);
      setDone(true);
      setTimeout(() => setDone(false), 1600);
    } catch (error) {
      /* clipboard not available: the ID is still selectable on screen */
    }
  };
  return (
    <button type="button" className="cv-copy" onClick={copy}>
      {done ? 'Copied' : 'Copy'}
    </button>
  );
}

/** The larger preview: the original image with zoom, or the certificate's details when there is no image yet. */
function CertPreview({ cert, onClose }) {
  const media = CERT_MEDIA[cert.id] || {};
  return (
    <Modal label={`Certificate: ${cert.title}`} onClose={onClose} className="cv">
      <header className="cv-head">
        <div>
          <p className="cv-kicker">{cert.org}</p>
          <h2 className="cv-title">{cert.title}</h2>
        </div>
        <CloseButton onClick={onClose} label="Close certificate preview" />
      </header>
      <div className="cv-main">
        <div className="cv-stage">
          {media.image ? (
            <ZoomImage
              src={media.image}
              alt={`Certificate: ${cert.title}, ${cert.org}, ${cert.date}`}
            />
          ) : (
            <div className="cg-frame is-large">
              <div className="cg-mat">
                <Face cert={cert} large />
              </div>
            </div>
          )}
        </div>
        <dl className="cv-meta">
          <div>
            <dt>Issued by</dt>
            <dd>{cert.org}</dd>
          </div>
          <div>
            <dt>Completed</dt>
            <dd>{cert.date}</dd>
          </div>
          <div>
            <dt>Certificate ID</dt>
            <dd className="cv-id">
              <code>{cert.id}</code>
              <CopyId id={cert.id} />
            </dd>
          </div>
          {cert.note && (
            <div>
              <dt>Details</dt>
              <dd>{cert.note}</dd>
            </div>
          )}
        </dl>
      </div>
      <footer className="cv-foot">
        {media.url && (
          <a className="btn" href={media.url} target="_blank" rel="noopener noreferrer">
            Open credential ↗
          </a>
        )}
        <button type="button" className="btn-ghost" onClick={onClose}>
          Back to the gallery
        </button>
      </footer>
    </Modal>
  );
}

export default function Certs() {
  const [open, setOpen] = useState(null);
  const providers = new Set(CERTS.map((c) => c.org)).size;
  return (
    <div>
      <SectionHead>Courses I have completed and the credentials that go with them.</SectionHead>
      <div className="summary">
        <span>{CERTS.length} completed</span>
        <span>{providers} providers</span>
      </div>
      <div className="cg-grid">
        {CERTS.map((cert) => (
          <CertCard key={cert.id} cert={cert} onOpen={setOpen} />
        ))}
      </div>
      {open && <CertPreview cert={open} onClose={() => setOpen(null)} />}
    </div>
  );
}
