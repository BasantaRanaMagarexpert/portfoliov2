import { EDUCATION } from '../data/education.js';
import SectionHead from '../components/SectionHead.jsx';

/** Education, shown on the laptop. Same entries as before, now as a timeline. */
export default function Education() {
  return (
    <div>
      <SectionHead>From school to my bachelor’s degree in computer science.</SectionHead>
      <ol className="edu">
        {EDUCATION.map(({ level, school, text, current }) => (
          <li key={level} className={`edu-item${current ? ' is-current' : ''}`}>
            <span className="edu-dot" aria-hidden="true" />
            <div className="card">
              <div className="edu-top">
                <span className="edu-level">{level}</span>
                {current && <span className="badge">Current</span>}
              </div>
              <h3 className="edu-school">{school}</h3>
              <p>{text}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
