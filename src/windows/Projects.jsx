import { PROJECTS } from '../data/projects.js';
import ProjectArt from '../components/ProjectArt.jsx';
import SectionHead from '../components/SectionHead.jsx';

export default function Projects() {
  return (
    <div>
      <SectionHead>Things I have built and shared online.</SectionHead>
      <div className="grid">
        {PROJECTS.map((project) => (
          <article key={project.id} className="card project">
            <div className="project-art">
              <ProjectArt art={project.art} />
            </div>
            <h3>{project.title}</h3>
            <p>{project.description}</p>
            <div className="tags">
              {project.tags.map((tag) => (
                <span key={tag} className="tag-chip">
                  {tag}
                </span>
              ))}
            </div>
            <div>
              {project.url ? (
                <a className="btn" href={project.url} target="_blank" rel="noopener noreferrer">
                  {project.cta || 'View project'}
                </a>
              ) : (
                <button type="button" className="btn" disabled title="Add a project link">
                  View project
                </button>
              )}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
