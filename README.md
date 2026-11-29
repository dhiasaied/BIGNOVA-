# BIGNOVA — Take a Bigger Bite

An interactive 3D landing page for a fictional fire-grilled street-wrap brand.
React + Vite, Three.js via React Three Fiber + Drei, GSAP (ScrollTrigger) and Lenis smooth scrolling.
Every 3D asset (the flatbread, printed wrapper, meat, tomato, onion, lettuce, peppers, falafel, sauces)
is generated procedurally in code — no images, videos or model downloads.

## Run

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production bundle in dist/
npm run preview  # serve the build
```

## What it recreates

A shot-for-shot rebuild of the reference reel as one pinned, scroll-driven WebGL story
(timing lives in `src/story/timeline.js`):

1. **Section 1 — "Things are about to get juicy."** A doner cone turns on its spit in front of a
   vertical grill with three glowing heat panels; scrolling shaves meat and onion off the cone and
   drops it onto the pita below.
2. **The assembly — "No shortcuts. Just flavour."** The scene scrolls up into a pita on rippling black
   silk; meat, tomato, onion and lettuce rain onto it, garlic sauce splashes curl up either side and a
   red chilli ribbon whips across.
3. **3. The crunch — "Take a bigger bite."** The rolled wrap lies on a flaming grate with smoke and red
   kitchen glow; sauce ribbons whirl around it, grill marks sear in, it splits into two halves showing
   the filling, and the glowing "Enter BIGNOVA" button appears.

Chrome from the reference: wordmark, Home / Menu / About / Log In / Sign Up pill / hamburger, red chat
bubble, scene pager. The hamburger drawer holds the colour customiser (6 presets + custom accent, fire,
background, text), which updates the CSS and the 3D lights live and is saved in localStorage.

Everything 3D is procedural (no images, videos or model files). Force a quality tier with
`?quality=low|mid|high`.

## Structure

```
src/
  story/timeline.js       shot list + scroll ranges (single source of truth)
  hooks/useStoryScroll.js GSAP master timeline: drives story.p and the HTML copy
  three/
    Experience.jsx        Canvas, background/fog, procedural environment
    CameraDirector.jsx    per-scene framing, push-ins, portrait framing
    scene1/GyroScene.jsx  doner cone, vertical grill, flying shavings
    scene2/AssemblyScene.jsx  silk floor, ingredient rain, sauce splashes/ribbon
    scene3/CrunchScene.jsx    grate, flames, smoke, wrap halves, sauce whirls
    common/food.js        ingredient geometry + shared materials
    textures.js           canvas-painted textures
  components/             Navbar (+ drawer), ColorPicker, Overlay, Loader
```
