import { Fragment, useState } from 'react';
import Kw from '../components/Kw.jsx';
import SectionHead from '../components/SectionHead.jsx';

const LEARNING_STEPS = ['Learning', 'Practicing', 'Experimenting', 'Improving'];

/* The expandable parts of the story. Education has its own section on the laptop. */
const PARTS = [
  {
    title: 'Why Networking?',
    body: (
      <div>
        <p>
          I chose networking because I am fascinated by how the <Kw>digital world</Kw> connects and
          communicates. From small local networks to the global internet, I find it exciting to
          understand how computers, servers, and devices communicate with each other.
        </p>
        <p>
          Networking allows me to combine technical knowledge, logical thinking, and problem-solving
          skills. I enjoy learning about <Kw>network infrastructure</Kw>, <Kw>routing</Kw>,{' '}
          <Kw>switching</Kw>, and how data travels across networks.
        </p>
        <p>
          For me, networking is not just about connecting devices; it’s about building the
          foundation of our connected world.
        </p>
        <blockquote className="pullquote">
          My passion is to understand, build, secure, and maintain the networks that keep the world
          connected.
        </blockquote>
      </div>
    ),
  },
  {
    title: 'My Learning Journey',
    body: (
      <div>
        <p>
          My journey into technology started with <Kw>Python Programming</Kw>. While exploring
          programming and understanding how software works, I gradually developed an interest in how
          computers communicate and connect.
        </p>
        <p>
          That curiosity introduced me to the world of <Kw>Computer Networking</Kw>.
        </p>
        <p>
          I started learning networking fundamentals, including IP addressing, network devices,
          protocols, and basic network configurations.
        </p>
        <p>
          To gain practical experience, I began exploring <Kw>Cisco Packet Tracer</Kw>, where I
          practice designing network topologies, connecting devices, configuring routers and
          switches, and understanding how networks operate.
        </p>
        <p>
          I believe learning is a continuous process, and every new concept brings me one step
          closer to my career goals.
        </p>
        <div className="steps" aria-label="Learning cycle">
          {LEARNING_STEPS.map((step, k) => (
            <Fragment key={step}>
              <span className="step">{step}</span>
              {k < LEARNING_STEPS.length - 1 && <i aria-hidden="true">→</i>}
            </Fragment>
          ))}
        </div>
      </div>
    ),
  },
  {
    title: 'Career Goals',
    body: (
      <div>
        <p>
          <b className="lead-strong">
            My ultimate goal is to become one of the best networking professionals in Nepal.
          </b>
        </p>
        <p>
          I aspire to develop strong expertise in <Kw>Network Engineering</Kw>,{' '}
          <Kw>Network Administration</Kw>, and <Kw>Network Operations</Kw> while gaining real-world
          experience with modern networking technologies.
        </p>
        <p>
          I aim to master routing, switching, network troubleshooting, infrastructure management,
          and network security.
        </p>
        <p>
          I also plan to continuously improve my technical skills through hands-on projects,
          professional certifications, and practical industry experience.
        </p>
        <p>
          I don’t just want to learn networking; I want to become someone who can make a meaningful
          contribution to Nepal’s networking and IT infrastructure.
        </p>
        <p className="tagline">Dream Big. Build Strong Networks. Become the Best.</p>
      </div>
    ),
  },
];

export default function About() {
  const [open, setOpen] = useState([true, false, false]);
  const allOpen = open.every(Boolean);
  const toggle = (i) => setOpen((o) => o.map((value, j) => (j === i ? !value : value)));

  return (
    <div>
      <div className="section-bar">
        <SectionHead>My story, from first lines of Python to a career in networking.</SectionHead>
        <button type="button" className="btn-ghost" onClick={() => setOpen(open.map(() => !allOpen))}>
          {allOpen ? 'Collapse all' : 'Expand all'}
        </button>
      </div>
      <div className="acc">
        {PARTS.map((part, i) => (
          <article key={part.title} className={`acc-item${open[i] ? ' is-open' : ''}`}>
            <button
              type="button"
              className="acc-head"
              aria-expanded={open[i]}
              aria-controls={`acc${i}`}
              onClick={() => toggle(i)}
            >
              <b>{part.title}</b>
              <i className="chev" aria-hidden="true" />
            </button>
            <div className="acc-body" id={`acc${i}`}>
              <div>
                <div className="acc-inner">{part.body}</div>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
