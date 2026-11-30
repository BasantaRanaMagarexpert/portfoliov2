import { useState } from 'react';
import { PROJECTS } from '../data/projects.js';
import { PROJECT_MEDIA } from '../data/media.js';
import ProjectArt from '../components/ProjectArt.jsx';
import SectionHead from '../components/SectionHead.jsx';
import Modal, { CloseButton } from '../components/Modal.jsx';

/**
 * A short status for the badge. It is never invented: it comes from `status` if the project (or src/data/media.js)
 * gives one, and otherwise from the kind of link the project already has.
 */
function statusOf(project) {
  const extra = PROJECT_MEDIA[project.id] || {};
  if (extra.status) return extra.status;
  if (project.status) return project.status;
  if (!project.url) return null;
  return /github\.com/i.test(project.url) ? 'Source on GitHub' : 'Live online';
}

/** The project's preview: a real screenshot if one was added in src/data/media.js, otherwise its own illustration. */
function Preview({ project, lazy = true }) {
  const extra = PROJECT_MEDIA[project.id] || {};
  if (extra.image) {
    return (
      <img
        className="sc-img"
        src={extra.image}
        alt={extra.alt || `${project.title} preview`}
        loading={lazy ? 'lazy' : 'eager'}
        decoding="async"
      />
    );
  }
  return (
    <div className="sc-art">
      <ProjectArt art={project.art} />
    </div>
  );
}

const Arrow = () => (
  <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" className="sc-arrow">
    <path
      d="M3 8h9M8.5 4l4 4-4 4"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

function ProjectCard({ project, onOpen }) {
  const status = statusOf(project);
  return (
    <article className="sc-card project" onClick={() => onOpen(project)}>
      <div className="sc-media">
        <Preview project={project} />
        {status && (
          <span className="sc-badge">
            <i aria-hidden="true" />
            {status}
          </span>
        )}
        {/* revealed on hover or keyboard focus: the full description and a hint to open the details */}
        <div className="sc-peek" aria-hidden="true">
          <p>{project.description}</p>
          <span className="sc-peek-cta">
            View project details <Arrow />
          </span>
        </div>
      </div>
      <div className="sc-body">
        <h3 className="sc-title">{project.title}</h3>
        <p className="sc-desc">{project.description}</p>
        <ul className="sc-tags" aria-label="Technologies used">
          {project.tags.map((tag) => (
            <li key={tag} className="tag-chip">
              {tag}
            </li>
          ))}
        </ul>
        <div className="sc-actions">
          <button
            type="button"
            className="sc-details"
            aria-haspopup="dialog"
            onClick={(event) => {
              event.stopPropagation();
              onOpen(project);
            }}
          >
            View project details <Arrow />
          </button>
          {project.url && (
            <a
              className="sc-link"
              href={project.url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(event) => event.stopPropagation()}
            >
              {project.cta || 'View project'} ↗
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

/** The detailed view of one project: everything the project already has, nothing more. */
function ProjectDetails({ project, onClose }) {
  const status = statusOf(project);
  return (
    <Modal label={`${project.title}: project details`} onClose={onClose} className="dm">
      <header className="dm-head">
        <div>
          {status && (
            <span className="sc-badge is-inline">
              <i aria-hidden="true" />
              {status}
            </span>
          )}
          <h2 className="dm-title">{project.title}</h2>
        </div>
        <CloseButton onClick={onClose} label="Close project details" />
      </header>
      <div className="sc-media dm-media project">
        <Preview project={project} lazy={false} />
      </div>
      <div className="dm-body">
        <section>
          <h3 className="dm-label">About this project</h3>
          <p className="dm-text">{project.description}</p>
        </section>
        <section>
          <h3 className="dm-label">Technologies used</h3>
          <ul className="sc-tags is-plain">
            {project.tags.map((tag) => (
              <li key={tag} className="tag-chip">
                {tag}
              </li>
            ))}
          </ul>
        </section>
        <section className="dm-actions">
          {project.url ? (
            <a className="btn" href={project.url} target="_blank" rel="noopener noreferrer">
              {project.cta || 'View project'} ↗
            </a>
          ) : (
            <button type="button" className="btn" disabled title="Add a project link">
              View project
            </button>
          )}
          <button type="button" className="btn-ghost" onClick={onClose}>
            Back to projects
          </button>
        </section>
      </div>
    </Modal>
  );
}

export default function Projects() {
  const [open, setOpen] = useState(null);
  return (
    <div>
      <SectionHead>Things I have built and shared online.</SectionHead>
      <div className="sc-grid">
        {PROJECTS.map((project) => (
          <ProjectCard key={project.id} project={project} onOpen={setOpen} />
        ))}
      </div>
      {open && <ProjectDetails project={open} onClose={() => setOpen(null)} />}
    </div>
  );
}
