import { SITE } from '../config/site.js';
import { SECTIONS } from '../data/sections.js';
import { INTERACTIVE, DEVICES } from '../data/lab.js';
import { SKILLS } from '../data/skills.js';
import { CERTS } from '../data/certs.js';
import useType from '../hooks/useType.js';
import useCount from '../hooks/useCount.js';
import Kw from '../components/Kw.jsx';

const BIO = [
  [
    'Who I am',
    <>
      Hi, I’m {SITE.name}, an IT student from Nepal, passionate about technology, innovation, and
      the ever-evolving digital world. I’m a tech enthusiast with a growing interest in{' '}
      <Kw>Computer Networking</Kw>, <Kw>Network Administration</Kw> and <Kw>programming</Kw> too.
    </>,
  ],
  [
    'What I do',
    <>
      I’m continuously expanding my knowledge and developing practical skills in <Kw>networking</Kw>
      , <Kw>troubleshooting</Kw>, and <Kw>IT infrastructure</Kw>. I enjoy exploring new
      technologies, solving technical challenges, and turning curiosity into practical experience.
    </>,
  ],
  [
    'Where I’m headed',
    <>
      My goal is to build a successful career in the IT industry, specialize in <Kw>networking</Kw>,
      and contribute to creating reliable, secure, and efficient digital solutions.
    </>,
  ],
];

export default function Home({ go }) {
  const typed = useType(
    `$ whoami\n${SITE.name}\n$ cat role.txt\n${SITE.title}\n$ ping -c1 career-goal\nreply from NETWORK-ENGINEER: en route`,
    16,
  );
  const certCount = useCount(CERTS.length);
  const skillCount = useCount(SKILLS.length);
  const deviceCount = useCount(INTERACTIVE.length);
  const initials = SITE.name
    .split(' ')
    .map((word) => word[0])
    .join('')
    .slice(0, 3);
  const lines = typed.split('\n');

  return (
    <div className="home">
      <div className="term">
        <div className="term-head">session — net-os</div>
        <div className="term-body" aria-label={`${SITE.name}, ${SITE.title}`}>
          {lines.map((line, i) => (
            <div key={i} className={line[0] === '$' ? 'pr' : ''}>
              {line}
              {i === lines.length - 1 && <span className="caret" />}
            </div>
          ))}
        </div>
      </div>

      <aside className="idcard">
        <div className="idcard-top">
          <div className="avatar" aria-hidden="true">
            {initials}
          </div>
          <div>
            <b className="idcard-name">{SITE.name}</b>
            <div className="muted">{SITE.title}</div>
          </div>
        </div>
        <div className="stats">
          {[
            [certCount, 'Certifications'],
            [skillCount, 'Skills'],
            [deviceCount, 'Devices to explore'],
          ].map(([value, label]) => (
            <div key={label} className="stat">
              <b>{value}</b>
              <small>{label}</small>
            </div>
          ))}
        </div>
        <div className="idcard-foot">
          <span className="led" aria-hidden="true" />
          Based in Nepal · Open to opportunities
        </div>
      </aside>

      <section className="full" aria-label="About me">
        <div className="bio-grid">
          {BIO.map(([label, text]) => (
            <article key={label} className="card">
              <h3 className="card-title">{label}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
        <p className="tagline">
          Always learning, always exploring, and building towards the future of technology.
        </p>
      </section>

      <section className="full" aria-label="Quick connect">
        <h3 className="group-title">Quick connect</h3>
        <p className="muted group-note">Each button sends a data packet to another device in the lab.</p>
        <div className="quick">
          {SECTIONS.filter((s) => s.id !== 'home').map((s) => (
            <button key={s.id} type="button" className="quick-btn" onClick={() => go(s.id)}>
              <span className="quick-label">{s.label}</span>
              <span className="quick-device">{DEVICES[s.device].name}</span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
