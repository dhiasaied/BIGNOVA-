import * as THREE from 'three'

// Every texture is painted on a canvas at runtime: no image downloads.

export function mulberry32(seed) {
  let a = seed >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function makeCanvas(w, h) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return [c, c.getContext('2d')]
}

function toTexture(canvas, { repeat = [1, 1], srgb = true, wrap = THREE.RepeatWrapping } = {}) {
  const tex = new THREE.CanvasTexture(canvas)
  tex.wrapS = tex.wrapT = wrap
  tex.repeat.set(...repeat)
  tex.anisotropy = 8
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function blob(ctx, x, y, r, color, alpha) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, color.replace('A', String(alpha)))
  g.addColorStop(1, color.replace('A', '0'))
  ctx.fillStyle = g
  ctx.beginPath()
  ctx.arc(x, y, r, 0, Math.PI * 2)
  ctx.fill()
}

function speckle(ctx, w, h, rand, count, colors, rMin, rMax, alpha = 1) {
  for (let i = 0; i < count; i++) {
    blob(ctx, rand() * w, rand() * h, rMin + rand() * (rMax - rMin), colors[Math.floor(rand() * colors.length)], alpha)
  }
}

const cache = new Map()
const once = (key, fn) => {
  if (!cache.has(key)) cache.set(key, fn())
  return cache.get(key)
}

/** Doner cone surface unwrapped around the cylinder: stacked, seared meat layers. */
export const coneTextures = () =>
  once('cone', () => {
    const rand = mulberry32(5)
    const [c, ctx] = makeCanvas(1024, 1024)
    ctx.fillStyle = '#6b3415'
    ctx.fillRect(0, 0, 1024, 1024)
    // horizontal layers of meat, each slightly wavy
    let y = 0
    while (y < 1024) {
      const h = 10 + rand() * 22
      const tones = ['#8a4a1f', '#a35d27', '#74391a', '#5a2a10', '#b8743a', '#91512a']
      ctx.fillStyle = tones[Math.floor(rand() * tones.length)]
      ctx.beginPath()
      ctx.moveTo(0, y)
      for (let x = 0; x <= 1024; x += 32) ctx.lineTo(x, y + Math.sin(x * 0.02 + y) * 4 + rand() * 3)
      for (let x = 1024; x >= 0; x -= 32) ctx.lineTo(x, y + h + Math.sin(x * 0.017 + y) * 4)
      ctx.fill()
      // dark seam between layers
      ctx.strokeStyle = 'rgba(40,15,4,0.65)'
      ctx.lineWidth = 2 + rand() * 2
      ctx.beginPath()
      for (let x = 0; x <= 1024; x += 16) ctx.lineTo(x, y + h + Math.sin(x * 0.03 + y) * 3)
      ctx.stroke()
      y += h
    }
    speckle(ctx, 1024, 1024, rand, 420, ['rgba(35,12,3,A)', 'rgba(25,8,2,A)'], 4, 22, 0.75) // char
    speckle(ctx, 1024, 1024, rand, 260, ['rgba(220,150,85,A)', 'rgba(240,180,110,A)'], 3, 12, 0.55) // fat glints
    const map = toTexture(c, { repeat: [2, 1] })
    const bump = toTexture(c, { repeat: [2, 1], srgb: false })
    return { map, bump }
  })

/** Loose shaved meat: browner, with crispy edges. */
export const meatTexture = () =>
  once('meat', () => {
    const rand = mulberry32(11)
    const [c, ctx] = makeCanvas(256, 256)
    const g = ctx.createLinearGradient(0, 0, 256, 256)
    g.addColorStop(0, '#8b4a20')
    g.addColorStop(0.5, '#6a3214')
    g.addColorStop(1, '#45200a')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, 256, 256)
    speckle(ctx, 256, 256, rand, 90, ['rgba(190,115,60,A)', 'rgba(215,145,85,A)'], 4, 14, 0.6)
    speckle(ctx, 256, 256, rand, 70, ['rgba(25,9,2,A)'], 3, 12, 0.9)
    ctx.strokeStyle = 'rgba(230,170,120,0.3)'
    for (let i = 0; i < 12; i++) {
      ctx.lineWidth = 1 + rand() * 3
      ctx.beginPath()
      const y = rand() * 256
      ctx.moveTo(0, y)
      ctx.bezierCurveTo(80, y + rand() * 30 - 15, 170, y + rand() * 30 - 15, 256, y)
      ctx.stroke()
    }
    return toTexture(c)
  })

/** Flatbread top: pale dough with baked blisters (planar UVs, used on the pita and wrap). */
export const pitaTexture = () =>
  once('pita', () => {
    const rand = mulberry32(21)
    const [c, ctx] = makeCanvas(1024, 1024)
    ctx.fillStyle = '#ecd2a0'
    ctx.fillRect(0, 0, 1024, 1024)
    speckle(ctx, 1024, 1024, rand, 260, ['rgba(222,182,120,A)', 'rgba(248,226,182,A)'], 20, 80, 0.55)
    // blisters: a light bubble with a toasted brown rim
    for (let i = 0; i < 230; i++) {
      const x = rand() * 1024
      const y = rand() * 1024
      const r = 4 + rand() * 18
      blob(ctx, x, y, r * 1.6, 'rgba(150,88,34,A)', 0.55 + rand() * 0.35)
      blob(ctx, x - r * 0.2, y - r * 0.2, r * 0.7, 'rgba(250,230,190,A)', 0.5)
    }
    speckle(ctx, 1024, 1024, rand, 90, ['rgba(95,50,18,A)'], 2, 6, 0.9)
    const map = toTexture(c)
    const bump = toTexture(c, { srgb: false })
    return { map, bump }
  })

/** Glowing heating element of the vertical grill (used as emissive map). */
export const heaterTexture = () =>
  once('heater', () => {
    const [c, ctx] = makeCanvas(256, 512)
    ctx.fillStyle = '#2a0703'
    ctx.fillRect(0, 0, 256, 512)
    const cols = 8
    const rows = 16
    const cw = 256 / cols
    const rh = 512 / rows
    const rand = mulberry32(3)
    for (let i = 0; i < cols; i++)
      for (let j = 0; j < rows; j++) {
        const x = i * cw + cw / 2
        const y = j * rh + rh / 2
        const hot = 0.65 + rand() * 0.35
        blob(ctx, x, y, cw * 0.75, 'rgba(255,120,25,A)', hot)
        blob(ctx, x, y, cw * 0.3, 'rgba(255,215,120,A)', hot)
      }
    ctx.strokeStyle = 'rgba(20,4,2,0.9)'
    ctx.lineWidth = 3
    for (let i = 0; i <= cols; i++) {
      ctx.beginPath()
      ctx.moveTo(i * cw, 0)
      ctx.lineTo(i * cw, 512)
      ctx.stroke()
    }
    for (let j = 0; j <= rows; j++) {
      ctx.beginPath()
      ctx.moveTo(0, j * rh)
      ctx.lineTo(256, j * rh)
      ctx.stroke()
    }
    return toTexture(c, { wrap: THREE.ClampToEdgeWrapping })
  })

/** Tomato cross-section for slice caps. */
export const tomatoTexture = () =>
  once('tomato', () => {
    const [c, ctx] = makeCanvas(256, 256)
    ctx.fillStyle = '#b8140c'
    ctx.fillRect(0, 0, 256, 256)
    const g = ctx.createRadialGradient(128, 128, 20, 128, 128, 128)
    g.addColorStop(0, '#ff5a3c')
    g.addColorStop(0.8, '#e0261a')
    g.addColorStop(1, '#9e0e07')
    ctx.fillStyle = g
    ctx.beginPath()
    ctx.arc(128, 128, 126, 0, Math.PI * 2)
    ctx.fill()
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + 0.4
      const x = 128 + Math.cos(a) * 60
      const y = 128 + Math.sin(a) * 60
      ctx.fillStyle = 'rgba(255,160,110,0.85)'
      ctx.beginPath()
      ctx.ellipse(x, y, 36, 24, a, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#f5cf72'
      for (let s = 0; s < 6; s++) {
        ctx.beginPath()
        ctx.ellipse(x + Math.cos(a + s) * 12, y + Math.sin(a + s) * 8, 4, 2.5, a + s, 0, Math.PI * 2)
        ctx.fill()
      }
    }
    const t = toTexture(c, { wrap: THREE.ClampToEdgeWrapping })
    return t
  })

/** Dark, soft-edged diagonal sear lines (alpha) laid over the wrap. */
export const grillMarksTexture = () =>
  once('grillMarks', () => {
    const [c, ctx] = makeCanvas(1024, 512)
    ctx.clearRect(0, 0, 1024, 512)
    ctx.filter = 'blur(5px)'
    for (let i = -6; i < 16; i++) {
      ctx.strokeStyle = 'rgba(45,18,5,0.92)'
      ctx.lineWidth = 22
      ctx.beginPath()
      ctx.moveTo(i * 90, 0)
      ctx.lineTo(i * 90 + 260, 512)
      ctx.stroke()
      ctx.strokeStyle = 'rgba(120,55,15,0.5)'
      ctx.lineWidth = 46
      ctx.stroke()
    }
    ctx.filter = 'none'
    return toTexture(c, { repeat: [1, 1] })
  })

/** Cut face of the wrap: tortilla spiral around meat, lettuce, tomato and garlic sauce. */
export const crossSectionTexture = () =>
  once('cross', () => {
    const rand = mulberry32(77)
    const [c, ctx] = makeCanvas(512, 512)
    ctx.clearRect(0, 0, 512, 512)
    ctx.fillStyle = '#e9cf9c'
    ctx.beginPath()
    ctx.arc(256, 256, 254, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#5a2a10'
    ctx.beginPath()
    ctx.arc(256, 256, 218, 0, Math.PI * 2)
    ctx.fill()
    // chunky filling
    const chunks = [
      ['#7a3a16', 70], ['#9a5226', 50], ['#4a200a', 40], ['#3e8f2a', 34], ['#62b83c', 22],
      ['#d42a17', 22], ['#f2ead2', 26], ['#b54a8a', 10], ['#c7782f', 26],
    ]
    for (const [col, n] of chunks)
      for (let i = 0; i < n; i++) {
        const a = rand() * Math.PI * 2
        const r = Math.sqrt(rand()) * 200
        ctx.fillStyle = col
        ctx.beginPath()
        ctx.ellipse(256 + Math.cos(a) * r, 256 + Math.sin(a) * r, 6 + rand() * 18, 4 + rand() * 10, rand() * 3, 0, Math.PI * 2)
        ctx.fill()
      }
    speckle(ctx, 512, 512, rand, 60, ['rgba(255,250,235,A)'], 4, 14, 0.5) // sauce gloss
    // tortilla spiral
    ctx.strokeStyle = '#e3c590'
    ctx.lineWidth = 7
    ctx.beginPath()
    for (let t = 0; t < 1; t += 0.004) {
      const a = t * Math.PI * 2 * 1.3
      const r = 230 - t * 70
      ctx.lineTo(256 + Math.cos(a) * r, 256 + Math.sin(a) * r)
    }
    ctx.stroke()
    ctx.strokeStyle = 'rgba(120,70,30,0.6)'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.arc(256, 256, 252, 0, Math.PI * 2)
    ctx.stroke()
    return toTexture(c, { wrap: THREE.ClampToEdgeWrapping })
  })

/** Soft smoke puff (alpha). */
export const smokeTexture = () =>
  once('smoke', () => {
    const rand = mulberry32(9)
    const [c, ctx] = makeCanvas(256, 256)
    for (let i = 0; i < 40; i++) {
      const a = rand() * Math.PI * 2
      const r = rand() * 70
      blob(ctx, 128 + Math.cos(a) * r, 128 + Math.sin(a) * r, 30 + rand() * 50, 'rgba(255,255,255,A)', 0.09)
    }
    return toTexture(c, { srgb: false, wrap: THREE.ClampToEdgeWrapping })
  })

/** Radial glow sprite (bokeh lights, embers). */
export const glowTexture = () =>
  once('glow', () => {
    const [c, ctx] = makeCanvas(128, 128)
    blob(ctx, 64, 64, 64, 'rgba(255,255,255,A)', 1)
    return toTexture(c, { srgb: false, wrap: THREE.ClampToEdgeWrapping })
  })
