# BIGNOVA

> **Take a bigger bite.** A cinematic, scroll-driven 3D website for a fire-grilled street-food brand.

![React](https://img.shields.io/badge/React-18.3-61DAFB?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-5.4-646CFF?logo=vite&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-0.169-000000?logo=threedotjs&logoColor=white)
![GSAP](https://img.shields.io/badge/GSAP-3.12-88CE02?logo=greensock&logoColor=white)

---

## Table of Contents

- [Overview](#overview)
- [Project Objectives](#project-objectives)
- [Features](#features)
- [Technologies Used](#technologies-used)
- [UI/UX Design](#uiux-design)
- [Project Architecture](#project-architecture)
- [Installation](#installation)
- [Getting Started](#getting-started)
- [Project Structure](#project-structure)
- [Configuration](#configuration)
- [Screenshots & Preview](#screenshots--preview)
- [Video Presentation](#video-presentation)
- [Performance & Optimization](#performance--optimization)
- [Responsive Design](#responsive-design)
- [Security](#security)
- [Future Improvements](#future-improvements)
- [Author](#author)
- [License](#license)

---

## Overview

BIGNOVA is a single-page, immersive web experience that tells the story of a street wrap in three
scroll-driven scenes. A full-screen WebGL stage stays pinned behind the page while the visitor scrolls,
and every movement of the camera, the food and the typography is tied to scroll progress.

| Scene | Headline | What happens |
| :---: | --- | --- |
| **1** | *Section 1 — Things are about to get juicy.* | A doner cone turns on its spit in front of a vertical grill with three glowing heat panels. Scrolling shaves off meat and onion rings, which tumble onto the pita below. |
| **2** | *The assembly — No shortcuts. Just flavour.* | The page scrolls into a pita resting on rippling black silk. Meat, tomato, onion and lettuce rain onto it, garlic sauce splashes curl up on both sides, and a red chilli ribbon sweeps across. |
| **3** | *3. The crunch — Take a bigger bite.* | A rolled wrap lies on a flaming grill grate with rising smoke. Sauce ribbons whirl around it, grill marks sear in, the wrap splits to reveal its filling, and the **Enter BIGNOVA** button appears. |

Every 3D object and texture is generated procedurally in code. The project ships **no images, videos
or 3D model files**.

## Project Objectives

- Deliver a premium, editorial-style brand experience where the product itself tells the story.
- Drive the whole narrative from scroll, so the visitor controls the pace of the animation.
- Build all visuals procedurally to keep the repository light and free of external assets.
- Keep the experience smooth across desktops, tablets and phones through adaptive quality.
- Let visitors personalise the look of the site with a live colour customiser.

## Features

### Storytelling & Animation
- **Three-act scroll story** driven by a single GSAP master timeline, so text and 3D never drift apart.
- **Scroll-style transitions** — each scene slides up and out as the next rises in from below.
- **Camera direction** with a dedicated framing per scene, gentle push-ins and subtle pointer parallax.
- **Smooth scrolling** powered by Lenis and synchronised with GSAP ScrollTrigger.
- **Animated headline intro** with masked, staggered line reveals.

### 3D Scenes
- **Rotating doner cone** with layered, seared meat and flying, curling shavings.
- **Vertical gyro grill** with flickering, emissive heater panels.
- **Rippling silk floor** animated in a custom vertex shader with analytic normals.
- **Ingredient rain** — meat, tomato slices, onion rings and lettuce that land and settle on the pita.
- **Liquid sauce effects** — tapered garlic-sauce splashes, puddles, droplets and a red chilli ribbon.
- **Flame shader** beneath the grill grate, rising smoke sprites and out-of-focus red kitchen lights.
- **Searing and splitting wrap** — grill marks fade in, then the halves swing open to show the filling.

### Interface
- Fixed navigation bar with **Home, Menu, About, Log In, Sign Up** and a hamburger menu.
- **Slide-in drawer** that holds the navigation links and the colour customiser.
- **Colour customiser** with six presets (*Original, Saffron, Lime, Gold, Electric, Magenta*) and custom
  pickers for accent, fire, background and text colours. Choices are remembered between visits.
- **Scene pager** that highlights the current act.
- **Floating chat button** that opens a small welcome card.

## Technologies Used

| Category | Technology | Version | Role |
| --- | --- | --- | --- |
| UI library | [React](https://react.dev/) | 18.3.1 | Component-based interface |
| Build tool | [Vite](https://vitejs.dev/) | 5.4.10 | Dev server and production bundling |
| Vite plugin | `@vitejs/plugin-react` | 4.3.3 | React Fast Refresh and JSX |
| 3D engine | [Three.js](https://threejs.org/) | 0.169.0 | WebGL rendering, geometry, materials, shaders |
| 3D in React | [React Three Fiber](https://docs.pmnd.rs/react-three-fiber) | 8.17.10 | Declarative Three.js scenes |
| 3D helpers | [Drei](https://github.com/pmndrs/drei) | 9.117.3 | Environment, light formers, performance monitoring |
| Animation | [GSAP](https://gsap.com/) + ScrollTrigger | 3.12.5 | Scroll-scrubbed master timeline |
| Smooth scroll | [Lenis](https://lenis.darkroom.engineering/) | 1.1.13 | Inertial smooth scrolling |
| State | [Zustand](https://github.com/pmndrs/zustand) | 4.5.5 | Palette, drawer and chat state |
| Typography | Google Fonts — *Anton*, *Inter* | — | Display and body typefaces |

## UI/UX Design

- **Visual direction:** dark, cinematic and food-focused — a near-black stage, warm cream type and a
  signal-red accent, with fire-orange light from the grill.
- **Typography:** *Anton* for large, condensed uppercase headlines; *Inter* for navigation and body copy.
- **Layout:** copy sits on the left in the first two scenes and is centred in the finale, leaving room
  for the 3D subject to lead the composition.
- **Default palette**

  | Token | Colour | Usage |
  | --- | --- | --- |
  | Accent | `#e3262b` | Kickers, Sign Up pill, call to action, chat button |
  | Fire | `#ff7a1a` | Flames and warm highlights |
  | Background | `#080605` | Page and 3D scene background |
  | Text | `#f3e4c8` | Headlines and body copy |

- **Interaction details:** glowing call-to-action pill, hover states on every control, `Esc` closes the
  drawer, visible focus outlines for keyboard users.
- **Theming:** the palette is exposed as CSS custom properties and mirrored into the 3D scene, so a
  single colour change updates the interface, lights, flames and background together.

## Project Architecture

The application is organised around one shared value: **story progress `p`**, a number from `0` to `1`.

```text
           scroll
              │
              ▼
   Lenis (smooth scroll) ──► GSAP ScrollTrigger
                                   │
                      master timeline (duration = 1)
                     ┌─────────────┴─────────────┐
                     ▼                           ▼
          story.p  (0 → 1)               HTML copy animations
                     │                     (Overlay.jsx)
                     ▼
     React Three Fiber render loop (useFrame)
     ├─ CameraDirector   – framing per scene
     ├─ GyroScene        – scene 1
     ├─ AssemblyScene    – scene 2
     └─ CrunchScene      – scene 3
```

- **`src/story/timeline.js`** is the single source of truth: it documents the shot list and defines the
  scroll ranges for every beat (shavings, ingredient rain, splashes, grill marks, split, call to action).
- **`useStoryScroll`** builds the GSAP master timeline that writes `story.p` and animates the HTML copy at
  the same positions.
- **Scenes** read `story.p` inside the render loop and compute their state from it, which keeps the
  animation fully reversible when scrolling back up.
- **Zustand** stores UI state (palette, drawer, chat). The 3D scene reads the palette directly from the
  store each frame, so colour changes never trigger React re-renders of the scene.
- **Three.js and React Three Fiber** are lazy-loaded in their own chunk so the HTML shell renders first.

## Installation

### Prerequisites

| Requirement | Version |
| --- | --- |
| [Node.js](https://nodejs.org/) | 18 or newer (required by Vite 5) |
| npm | Bundled with Node.js |
| Browser | A modern browser with WebGL support |

### Steps

```bash
# 1. Clone the repository
git clone https://github.com/dhiasaied/BIGNOVA-.git

# 2. Enter the project folder
cd BIGNOVA-

# 3. Install dependencies
npm install
```

## Getting Started

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server with hot reload |
| `npm run build` | Create an optimised production build in `dist/` |
| `npm run preview` | Serve the production build locally |

```bash
# Development
npm run dev
```

Vite prints the local address in the terminal (by default `http://localhost:5173`). Open it and scroll
to play through the story.

```bash
# Production build and local preview
npm run build
npm run preview
```

## Project Structure

```text
bignova/
├── index.html                  # HTML entry, meta tags, Google Fonts
├── package.json                # Scripts and dependencies
├── vite.config.js              # Vite config and manual chunk splitting
├── public/
│   └── favicon.svg
└── src/
    ├── main.jsx                # React entry point
    ├── App.jsx                 # Page composition
    ├── story/
    │   └── timeline.js         # Shot list, scroll ranges and easing helpers
    ├── hooks/
    │   ├── useStoryScroll.js   # GSAP master timeline
    │   ├── useSmoothScroll.js  # Lenis + ScrollTrigger integration
    │   ├── usePaletteVars.js   # Palette → CSS custom properties
    │   └── useDeviceTier.js    # Device detection and quality tier
    ├── store/
    │   └── useStore.js         # Zustand store (palette, drawer, chat)
    ├── config/
    │   └── palettes.js         # Colour presets
    ├── components/
    │   ├── Navbar.jsx          # Top bar and slide-in drawer
    │   ├── ColorPicker.jsx     # Colour customiser
    │   └── Overlay.jsx         # Scene copy, CTA, pager, chat button
    ├── three/
    │   ├── Experience.jsx      # Canvas, background, fog, environment
    │   ├── CameraDirector.jsx  # Camera framing and transitions
    │   ├── textures.js         # Procedural canvas textures
    │   ├── common/
    │   │   ├── food.js         # Ingredient geometry and shared materials
    │   │   └── slide.js        # Scene enter/exit helper
    │   ├── scene1/GyroScene.jsx
    │   ├── scene2/AssemblyScene.jsx
    │   └── scene3/CrunchScene.jsx
    └── styles/
        └── global.css          # Design tokens, layout and responsive rules
```

## Configuration

The project needs **no environment variables** and no backend. The main customisation points are:

| What | Where | Notes |
| --- | --- | --- |
| Story timing | `src/story/timeline.js` | Adjust the `RANGES` values to retime any beat |
| Scroll length | `.scroll-track` in `src/styles/global.css` | Currently `800vh`; longer means slower pacing |
| Colour presets | `src/config/palettes.js` | Add or edit palettes (`accent`, `accent2`, `bg`, `text`) |
| Camera framing | `SHOTS` in `src/three/CameraDirector.jsx` | Camera position and target per scene |
| Code splitting | `vite.config.js` | Manual chunks for `three`, `r3f` and `gsap` |

### Quality override

The rendering quality is chosen automatically, but it can be forced with a URL parameter:

```text
http://localhost:5173/?quality=low
http://localhost:5173/?quality=mid
http://localhost:5173/?quality=high
```

## Screenshots & Preview

Screenshots are not yet included in the repository. To add them, place image files in a folder such as
`docs/screenshots/` and reference them here:

```markdown
![Scene 1 — Things are about to get juicy](docs/screenshots/scene-1.png)
```

To preview the project locally, run `npm run dev` and scroll through the three scenes.

## Video Presentation

A video presentation is not yet included in the repository. Once recorded, it can be linked here or
attached to a GitHub release.

## Performance & Optimization

- **Adaptive quality tiers** (`low`, `mid`, `high`) chosen from screen width, pointer type and CPU core
  count. Lower tiers render fewer flying shavings, fewer ingredients and fewer smoke puffs.
- **Dynamic resolution** — `PerformanceMonitor` lowers the device pixel ratio when the frame rate drops
  and raises it again when performance recovers; `AdaptiveDpr` is also enabled.
- **Off-screen scenes are skipped** — scenes outside their scroll range are hidden, so they are not drawn.
- **Mutation-based animation** — per-frame updates write directly to Three.js objects instead of
  re-rendering React components.
- **Shared resources** — ingredient materials and canvas textures are created once and reused.
- **No asset downloads** — geometry and textures are procedural, and the lighting environment is built
  from light formers instead of an HDR file.
- **Code splitting** — Three.js, React Three Fiber and GSAP/Lenis are split into separate chunks, and the
  3D experience is lazy-loaded.
- **Reduced motion** — the CTA glow animation is disabled when the system requests reduced motion, and
  Lenis smoothing is turned off.

## Responsive Design

| Breakpoint | Behaviour |
| --- | --- |
| **Desktop** (above 1024px) | Full navigation bar, copy alongside the 3D subject |
| **Tablet** (≤ 1024px) | Text navigation links collapse into the hamburger menu |
| **Phone** (≤ 767px) | Copy moves to the top, headlines scale with the viewport, side rail hidden, chat and pager repositioned |

- On portrait screens the camera automatically backs away and shifts so the 3D subject fits below the
  text.
- Typography uses `clamp()` for fluid sizing between breakpoints.
- Touch scrolling stays native on mobile devices.

## Security

- **Front-end only:** the project has no backend, no database, no authentication and no API calls.
- **No secrets:** there are no API keys, tokens or environment variables in the codebase.
- **Local storage:** only the selected colour palette is stored in the browser (`localStorage`), and
  access is wrapped in `try/catch` so the site still works when storage is unavailable.
- **Third-party requests:** the only external resources are the Google Fonts stylesheets and font files.
- **Placeholder actions:** *Log In*, *Sign Up*, *Read more* and *Enter BIGNOVA* are visual only and do
  not submit or collect any data.

## Future Improvements

- Connect *Log In* and *Sign Up* to a real authentication flow.
- Add dedicated **Menu** and **About** pages behind the navigation links.
- Link the **Enter BIGNOVA** call to action to an ordering experience.
- Turn the chat card into a functional support or ordering assistant.
- Add screenshots and a video walkthrough to this README.
- Add automated tests and continuous integration.
- Add translations for additional languages.

## Author

**Dhia Saied**

- GitHub: [@dhiasaied](https://github.com/dhiasaied)

## License

No license has been specified for this project yet. All rights are reserved by the author unless a
license file is added to the repository.
