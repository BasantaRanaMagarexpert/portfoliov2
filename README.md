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

| Device                 | Section          |
| ---------------------- | ---------------- |
| Main desktop           | Home             |
| Server rack            | About Me         |
| Core switch            | Projects         |
| Router                 | Technical Skills |
| Laptop                 | Education        |
| NAS storage            | Certifications   |
| Monitoring workstation | Experience       |
| Feedback kiosk         | Reviews          |
| IP phone               | Contact          |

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

On phones and narrow windows the panel becomes a bottom sheet. Browsers without WebGL get a 2D
version with the same content. A row of device buttons (each with its own icon) under the lab gives
keyboard and touch visitors a direct way in.

While a device is open, no other device label is shown: labels are page overlays, so they would be
drawn on top of the open device and its panel. They only exist in the overview and during a transfer.

## Performance

The lab adapts itself to the device (`src/utils/quality.js`, used by `src/three/Lab.jsx`):

| Tier      | Used for                                   | Pixel ratio | Shadows | Mirror floor | Antialiasing |
| --------- | ------------------------------------------ | ----------- | ------- | ------------ | ------------ |
| `high`    | Most desktops and laptops                  | up to 1.5   | soft    | yes          | yes          |
| `medium`  | Machines with 4 or fewer cores and 4 GB    | up to 1.25  | standard | no          | yes          |
| `low`     | Phones, tablets, 2 cores, 2 GB or less, data saver | up to 1.25 | none | no          | no           |
| `minimal` | Only reached by stepping down while running | 1          | none    | no           | no           |

- The start-up screen doubles as a speed test, and the lab steps down a tier on its own if the frame
  rate stays low afterwards. It never steps back up, so it cannot flicker between looks.
- Shadows are drawn once, not every frame, because nothing in the lab moves.
- On the lower tiers the 3D scene is drawn at half rate while a panel is open, since it is only a backdrop then.
- The 3D code is a separate download from the page shell, so the start-up screen appears immediately,
  and visitors without WebGL never download it.
- `prefers-reduced-motion` is respected: shorter camera moves, no camera drift, still people and LEDs.
- To compare tiers, open the site with `?quality=high`, `?quality=medium`, `?quality=low` or
  `?quality=minimal`. This forces that tier and turns the automatic step-down off.

### The campus environment

The lab sits in a bright glass-walled hall with polished marble floors. Behind the glass is an open-plan office with
a few people walking and talking. It is all in `src/three/campus/` and never touches the devices, cables or camera.

- Static pieces (walls, rails, chairs, light bars) are baked into one mesh per material by `Merged.jsx`, so the
  building costs about a dozen draw calls however many pieces it has.
- The people share 16 instanced meshes (one per body part), so adding a person adds no draw call.
- The cable glow, packet and trail are drawn with normal blending instead of additive light, because additive light
  cannot show on a bright floor (`GLOW` at the top of `src/three/Cables.jsx`).

## Project structure

```
src/
├── main.jsx, App.jsx           Entry point and layout
├── theme.js                    COLORS (device screens), SCENE (3D colours per theme) and CAMPUS (environment palette)
├── config/site.js              Name, title, email, phone, social links
├── data/
│   ├── sections.js             Sections and which device holds each one
│   ├── lab.js                  Device positions, IPs, camera framing, cable routes
│   ├── media.js                Optional certificate images, project screenshots and links (empty by default)
│   └── skills, projects, experience, education, certs, reviews   Portfolio content
├── store/
│   ├── labStore.js             Shared state: phase, selectedDevice, section, transfer, screens...
│   ├── controller.js           Open, close and navigate; the GSAP data-transfer timeline
│   ├── fx.js                   Per-frame values (camera, packet position, cable glow)
│   ├── cableLength.js          Cable lengths reported by the 3D scene (for transfer timing)
│   ├── theme.js                Dark / light colour theme (saved in localStorage; useThemeMode, useScene)
│   └── bootstrap.js            Start-up: viewport and WebGL check, starts loading the 3D scene
├── three/
│   ├── Lab.jsx                 The Canvas and its contents
│   ├── Room.jsx                Puts the campus around the lab (see campus/)
│   ├── campus/                 The environment: Lighting, Floor, Architecture (glass walls, cabinets),
│   │                           Office (corridor, meeting rooms, desks, skyline), Plants, People, Merged
│   ├── Device.jsx              Hover, click, outline, labels around every device model
│   ├── Cables.jsx              Cable meshes, glow shader, packet, ambient traffic
│   ├── cablePaths.js           The 3D curve of every cable
│   ├── CameraRig.jsx, views.js Camera application and framing maths
│   ├── Screen.jsx, drawScreen.js   What the 3D screens show
│   ├── materials.js, textures.js, glyphs.js, parts.jsx   Shared building blocks
│   └── models/                 One file per device
├── components/                 Panel, transfer status panel, dock (+ DeviceIcon), boot screen, fallback,
│                               Modal (dialogs) and ZoomImage (certificate zoom)
├── windows/                    One component per portfolio section
├── hooks/, utils/              utils/quality.js holds the quality tiers
└── styles/                     tokens.css, app.css (shell and panel), content.css (sections),
                                showcase.css (project cards, certificate gallery, dialogs)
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
- **Brightness of the lab:** the `LIGHT` values at the top of `src/three/campus/Lighting.jsx`
- **Colours:** one palette ("Midnight Signal"), two themes, five roles. The interface reads CSS variables from
  `src/styles/tokens.css` (`:root` is dark, `:root[data-theme='light']` is light). The 3D scene reads `SCENE` in
  `src/theme.js` (cables, packets, outlines, floor, glass, lights) and `COLORS` (device screens). Change a colour in
  those two files and every section, device and animation follows. Dark is the default; the sun / moon button in the top
  right switches theme and remembers the choice.

  | Role        | Dark                                  | Light                                   | Used for |
  | ----------- | ------------------------------------- | --------------------------------------- | -------- |
  | Background  | `#07111F` / `#0B1728` / `#12243A`     | `#F2F6FB` / `#FFFFFF` / `#E4ECF6`       | page, cards, chips |
  | Text        | `#F1F5F9` / `#A9B8CA`                 | `#0B1B2E` / `#475A72`                   | copy and labels |
  | Primary     | `#00D9FF` (cyan)                      | `#0A63C4` (deep azure)                  | buttons, links, active states, cables, packets, LEDs |
  | Secondary   | `#318BFF` (electric blue)             | `#2563EB` (royal blue)                  | gradients, progress, second chart line |
  | Accent      | `#7CE9FF` (ice)                       | `#0B86DD` (bright azure)                | hover borders and highlights |

  Green, amber and red (`--ok`, `--warn`, `--err`) are for real status only (a completed badge, a success screen),
  never for decoration. In the 3D scene the light theme uses the same primary and secondary as the interface, and the
  campus is cool white and silver, so nothing in the room pulls warm against the blues. Text colours were checked against
  every surface they sit on (4.5:1 or better for text, 3:1 for borders and glows) in both themes.
- **People in the office:** the `CAST` list in `src/three/campus/People.jsx` (paths, speeds, who stops to talk);
  how many appear per quality tier is `people` in `src/utils/quality.js`
- **Certificate images and credential links:** put the original image in `public/certificates/` and add it to
  `src/data/media.js` (instructions are in that file). The gallery then shows it uncropped and visitors can zoom in.
- **Project screenshots and status labels:** the same file, `src/data/media.js`

### Adding a device

1. Create a model in `src/three/models/` (build it facing +z, origin on the floor).
2. Add it to `DEVICES` in `src/data/lab.js` with its position, click box, camera framing and cable
   route, and give a section the new device id in `src/data/sections.js`.
3. Render it in `src/three/Lab.jsx` as `<Device id="...">...</Device>`. Its cable, hover, labels and
   transfer animation are created automatically from the data.
4. Add a line icon for it to `src/components/DeviceIcon.jsx` (keyed by the device id) for the dock.

For example, the **Feedback kiosk** (`KioskModel.jsx`, Reviews) and the **IP phone** (`PhoneModel.jsx`,
Contact) were added this way. Pick a free switch port with `hubPort: [row(n), TOP]`; ports 3, 5, 7 and 9
on the top row are still free.

## Deployment

Every push to `main` builds the site and publishes it to GitHub Pages
(see `.github/workflows/deploy.yml`). The custom domain is set in `public/CNAME`.
