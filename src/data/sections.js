/**
 * The portfolio sections. Each one lives on its own physical device in the 3D lab
 * (see src/data/lab.js): Experience on the monitoring workstation, Reviews on the feedback
 * kiosk and Contact on the IP phone. Nothing stops several sections from sharing one device
 * (the panel and the Dock handle that), but each section currently has a device of its own.
 *
 *  id       key used by src/windows/index.js
 *  label    name shown in navigation
 *  device   id of the device that shows this section
 *  summary  one line shown in the navigation and on screens
 */
export const SECTIONS = [
  { id: 'home', label: 'Home', device: 'desktop', summary: 'Introduction and quick links' },
  { id: 'about', label: 'About Me', device: 'rack', summary: 'My story, goals and why networking' },
  { id: 'projects', label: 'Projects', device: 'switch', summary: 'Things I have built' },
  { id: 'skills', label: 'Technical Skills', device: 'router', summary: 'Networking, systems and cloud' },
  { id: 'education', label: 'Education', device: 'laptop', summary: 'From school to my bachelor’s degree' },
  { id: 'certs', label: 'Certifications', device: 'nas', summary: 'Completed courses and credentials' },
  { id: 'experience', label: 'Experience', device: 'monitor', summary: 'Where I have worked' },
  { id: 'reviews', label: 'Reviews', device: 'kiosk', summary: 'What other people say' },
  { id: 'contact', label: 'Contact', device: 'phone', summary: 'Get in touch' },
];

export const SECTION_BY_ID = Object.fromEntries(SECTIONS.map((s) => [s.id, s]));

/** The section a device opens first when it is clicked in the 3D scene. */
export const defaultSectionFor = (deviceId) =>
  (SECTIONS.find((s) => s.device === deviceId) || SECTIONS[0]).id;

export const sectionsOnDevice = (deviceId) => SECTIONS.filter((s) => s.device === deviceId);
