import { EXPERIENCE } from '../data/experience.js';
import SectionHead from '../components/SectionHead.jsx';

/** Where I have worked, shown as a path of hops towards the next goal. */
export default function Experience() {
  return (
    <div>
      <SectionHead>The path so far, and the next hop I am working towards.</SectionHead>
      <ol className="hops">
        {EXPERIENCE.map((item, i) => (
          <li key={item.role} className="hop">
            <span className="hop-dot">{i + 1}</span>
            <div className="card">
              <b>{item.role}</b>
              <div className="muted">{item.period ? `${item.org} · ${item.period}` : item.org}</div>
            </div>
          </li>
        ))}
        <li className="hop is-goal">
          <span className="hop-dot" aria-hidden="true">
            ★
          </span>
          <div className="card">
            <b>Network Engineer</b>
            <div className="muted">The next hop I am building towards.</div>
          </div>
        </li>
      </ol>
    </div>
  );
}
