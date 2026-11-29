/**
 * Shot list, reconstructed from the reference reel (10s, 1080x1920, a desktop site shown on a laptop).
 * The whole site is ONE pinned WebGL stage; scroll progress `story.p` (0 → 1) drives everything.
 *
 *  Scene 1 · "SECTION 1 — THINGS ARE ABOUT TO GET JUICY."           reel 0.0s – 2.5s
 *    Text block left. A doner cone rotates on its spit in front of a vertical gyro grill
 *    (three glowing heat panels), a pita waits under it. Scrolling peels meat shavings and
 *    onion rings off the cone; they fly out and tumble down toward the pita.
 *  Transition 1                                                       reel 2.5s – 2.9s
 *    Scene 1 slides up and out, scene 2 rises in from below (a scroll, not a cut).
 *  Scene 2 · "THE ASSEMBLY — NO SHORTCUTS. JUST FLAVOUR."             reel 2.9s – 5.0s
 *    Text block top-left. Pita centred on rippling black silk. Meat, tomato, red onion and
 *    lettuce rain from above and settle on the pita; white garlic sauce splashes curl up on
 *    both sides; a red chilli-sauce ribbon whips across at the end.
 *  Transition 2                                                       reel 5.0s – 5.5s
 *    The loaded pita lifts up and out; the rolled wrap enters below.
 *  Scene 3 · "3. THE CRUNCH — TAKE A BIGGER BITE."                    reel 5.5s – 10s
 *    Centred text top. Rolled wrap lies diagonally on a flaming grill grate, smoke rising,
 *    red kitchen glow behind. Red + white sauce ribbons whirl around it then fly off, grill
 *    marks sear in, the wrap is cut and the halves swing open showing the filling, and the
 *    glowing "ENTER BIGNOVA" pill fades in.
 */
export const story = { p: 0 }

export const RANGES = {
  s1: [0, 0.31],
  shavings: [0.02, 0.29],
  t1: [0.27, 0.36],
  s2: [0.31, 0.62],
  rain: [0.36, 0.53],
  splash: [0.4, 0.56],
  redRibbon: [0.5, 0.6],
  t2: [0.58, 0.67],
  s3: [0.62, 1],
  ribbons3: [0.64, 0.74],
  grillMarks: [0.7, 0.79],
  split: [0.78, 0.9],
  cta: [0.87, 0.93],
}

export const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x)
/** 0 → 1 as p moves through [a, b]. */
export const range = (p, a, b) => clamp01((p - a) / (b - a))
export const easeOut = (t) => 1 - (1 - t) ** 3
export const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)
export const easeIn = (t) => t * t * t
