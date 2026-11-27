# Basanta Rana Magar · Portfolio

An interactive portfolio set in a 3D networking laboratory. Visitors see a lab full of real-looking
equipment joined by Ethernet cables. Each device holds one section of the portfolio. Clicking a
device flies the camera to it and opens its interface. Moving to another section sends a data
packet along the actual cables, through the switch, to the next device.

Live site: **https://basantaranamagar.com.np**

## Tech stack

- [React 18](https://react.dev) for the interface
- [three.js](https://threejs.org), [React Three Fiber](https://docs.pmnd.rs/react-three-fiber) and
  [Drei](https://github.com/pmndrs/drei) for the 3D lab
- [GSAP](https://gsap.com) for camera moves and the data-transfer timeline
- [Vite 5](https://vitejs.dev) for the dev server and production build
- Plain CSS, Inter font, no CSS framework
- GitHub Actions + GitHub Pages for hosting

## Devices and sections

| Device                 | Section(s)                     |
| ---------------------- | ------------------------------ |
| Main desktop           | Home                           |
| Server rack            | About Me                       |
| Core switch            | Projects                       |
| Router                 | Technical Skills               |
| Laptop                 | Education                      |
| NAS storage            | Certifications                 |
| Monitoring workstation | Experience, Reviews and Contact |

The wireless access point is decoration: it is wired to the switch but holds no section.

## How it works

1. **Overview.** The camera starts on a cinematic shot of the whole lab. The overview position is
   saved, so closing a device always returns to exactly the same view.
2. **Open a device.** Hover shows a label, a cyan outline and a light glow. Clicking flies the camera
   to the device, wakes its screen and shows its interface in a panel. The panel has a close (×)
   button, and `Esc` closes it too.
3. **Navigate.** Every section is listed inside the panel. Choosing a section on another device plays
   the transfer: "Preparing data...", a packet leaves along the cable, the switch forwards it, the
   destination screen says "Receiving packets..." and then "Data transfer successful", and the camera
   flies in. A status panel shows source and destination IP, protocol, packet count, progress and
   connection status (these values are simulated). Sections on the same device switch instantly.
4. **Close.** The × button clears the selection (`selectedDevice` becomes `null`), hides the panel and
   glides the camera back to the saved overview. Selection is locked while the camera is returning.

On phones and narrow windows the 3D scene is simplified (no reflections or shadows, lower pixel ratio)
and the panel becomes a bottom sheet. Browsers without WebGL get a 2D version with the same content.
A row of device buttons under the lab gives keyboard and touch visitors a direct way in.

## Project structure

```
src/
├── main.jsx, App.jsx           Entry point and layout
├── theme.js                    Colour palette (also in styles/tokens.css)
├── config/site.js              Name, title, email, phone, social links
├── data/
│   ├── sections.js             Sections and which device holds each one
│   ├── lab.js                  Device positions, IPs, camera framing, cable routes
│   └── skills, projects, experience, education, certs, reviews   Portfolio content
├── store/
│   ├── labStore.js             Shared state: phase, selectedDevice, section, transfer, screens...
│   ├── controller.js           Open, close and navigate; the GSAP data-transfer timeline
│   ├── fx.js                   Per-frame values (camera, packet position, cable glow)
│   └── bootstrap.js            Start-up: viewport and WebGL check
├── three/
│   ├── Lab.jsx                 The Canvas and its contents
│   ├── Room.jsx                Floor, walls, lights, environment
│   ├── Device.jsx              Hover, click, outline, labels around every device model
│   ├── Cables.jsx              Cable meshes, glow shader, packet, ambient traffic
│   ├── cablePaths.js           The 3D curve of every cable
│   ├── CameraRig.jsx, views.js Camera application and framing maths
│   ├── Screen.jsx, drawScreen.js   What the 3D screens show
│   ├── materials.js, textures.js, parts.jsx   Shared building blocks
│   └── models/                 One file per device
├── components/                 Panel, transfer status panel, dock, boot screen, fallback
├── windows/                    One component per portfolio section
├── hooks/, utils/
└── styles/                     tokens.css, app.css (shell and panel), content.css (sections)
```

## Getting started

You need [Node.js](https://nodejs.org) 18 or newer (20 recommended, see `.nvmrc`).

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build into dist/
npm run preview    # serve the production build locally
npm run format     # format the code with Prettier
```

## Editing the portfolio

- **Personal details and links:** `src/config/site.js`
- **Content:** the files in `src/data/` (skills, projects, experience, education, certifications, reviews)
- **Move a section to another device:** change its `device` in `src/data/sections.js`
- **Move or rotate a device, change its IP or camera framing:** `src/data/lab.js`
- **Brightness of the lab:** the `LIGHT` values at the top of `src/three/Room.jsx`
- **Colours:** `src/theme.js` (3D) and `src/styles/tokens.css` (interface)

### Adding a device

1. Create a model in `src/three/models/` (build it facing +z, origin on the floor).
2. Add it to `DEVICES` in `src/data/lab.js` with its position, click box, camera framing and cable
   route, and give a section the new device id in `src/data/sections.js`.
3. Render it in `src/three/Lab.jsx` as `<Device id="...">...</Device>`. Its cable, hover, labels and
   transfer animation are created automatically from the data.

## Deployment

Every push to `main` builds the site and publishes it to GitHub Pages
(see `.github/workflows/deploy.yml`). The custom domain is set in `public/CNAME`.
