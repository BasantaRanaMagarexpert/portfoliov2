import Home from './Home.jsx';
import About from './About.jsx';
import Skills from './Skills.jsx';
import Projects from './Projects.jsx';
import Education from './Education.jsx';
import Experience from './Experience.jsx';
import Certs from './Certs.jsx';
import Reviews from './Reviews.jsx';
import Contact from './Contact.jsx';

/** Maps a section id (src/data/sections.js) to the component shown in the device panel. */
export const WINDOWS = {
  home: Home,
  about: About,
  skills: Skills,
  projects: Projects,
  education: Education,
  experience: Experience,
  certs: Certs,
  reviews: Reviews,
  contact: Contact,
};
