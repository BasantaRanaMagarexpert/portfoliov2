import { useState } from 'react';
import { CATEGORY_NAMES, SKILLS, SKILL_FILTERS } from '../data/skills.js';
import SkillIcon from '../components/SkillIcon.jsx';
import SectionHead from '../components/SectionHead.jsx';

export default function Skills() {
  const [filter, setFilter] = useState('ALL');
  const all = SKILLS.map((skill, index) => ({ ...skill, index }));
  const visible = all.filter((s) => filter === 'ALL' || s.category === filter);
  const count = (key) => (key === 'ALL' ? all.length : all.filter((s) => s.category === key).length);

  return (
    <div>
      <SectionHead>Networking, systems, programming and cloud fundamentals I am building on.</SectionHead>

      <div className="chips" role="group" aria-label="Filter skills">
        {SKILL_FILTERS.map(([key, label]) => (
          <button
            key={key}
            type="button"
            className="chip"
            aria-pressed={filter === key}
            onClick={() => setFilter(key)}
          >
            {label} <span className="chip-count">{count(key)}</span>
          </button>
        ))}
      </div>

      <div className="grid" key={filter}>
        {visible.map((s) => (
          <div key={s.index} className="card skill">
            <SkillIcon category={s.category} />
            <b>{s.name}</b>
            <small>{CATEGORY_NAMES[s.category]}</small>
          </div>
        ))}
      </div>

      <p className="muted note">No proficiency levels are claimed. These are the topics I study and practise.</p>
    </div>
  );
}
