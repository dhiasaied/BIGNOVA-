import * as THREE from 'three'
import { meatTexture, mulberry32, pitaTexture, tomatoTexture } from '../textures'

// ---------- geometries ----------

/** Thin shaved strip of doner meat, curled like it just came off the knife. */
export function createShavingGeometry(seed = 1) {
  const rand = mulberry32(seed * 31)
  const w = 0.34 + rand() * 0.18
  const geo = new THREE.PlaneGeometry(w, 0.13 + rand() * 0.06, 14, 3)
  const pos = geo.attributes.position
  const R = 0.12 + rand() * 0.12 // curl radius
  const twist = (rand() - 0.5) * 2
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i)
    const y = pos.getY(i)
    const a = x / R
    let nx = R * Math.sin(a)
    let nz = R * (1 - Math.cos(a))
    const ty = y * Math.cos(twist * x)
    nz += y * Math.sin(twist * x) * 0.6
    // ragged edge
    const ny = ty + 0.012 * Math.sin(x * 70 + seed)
    pos.setXYZ(i, nx, ny, nz)
  }
  geo.computeVertexNormals()
  geo.center()
  return geo
}

/** Chunky grilled meat strip. */
export function createMeatGeometry(seed = 1) {
  const rand = mulberry32(seed * 13)
  const geo = new THREE.BoxGeometry(0.42, 0.07, 0.15, 10, 2, 4)
  const pos = geo.attributes.position
  const k = 2 + rand() * 3
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i)
    const y = pos.getY(i)
    const z = pos.getZ(i)
    pos.setY(i, y + 0.05 * Math.sin(x * k + seed) + (y > 0 ? 0.012 * Math.sin(z * 30 + x * 20) : 0))
    pos.setZ(i, z * (1 - 0.3 * Math.abs(x) * 2) + 0.03 * Math.sin(x * 9))
  }
  geo.computeVertexNormals()
  return geo
}

/** Lettuce leaf: ruffled outline, cupped and waved. */
export function createLettuceGeometry(seed = 1) {
  const rand = mulberry32(seed)
  const shape = new THREE.Shape()
  const pts = 72
  for (let i = 0; i <= pts; i++) {
    const a = (i / pts) * Math.PI * 2
    const r = 0.22 + 0.022 * Math.sin(a * 17 + seed) + 0.015 * rand()
    const x = Math.cos(a) * r * 1.3
    const y = Math.sin(a) * r * 0.9
    i === 0 ? shape.moveTo(x, y) : shape.lineTo(x, y)
  }
  const geo = new THREE.ShapeGeometry(shape, 8)
  const pos = geo.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i)
    const y = pos.getY(i)
    pos.setZ(i, 0.05 * Math.sin(x * 16 + seed) * Math.cos(y * 14) + 0.45 * x * x - 0.2 * y * y)
  }
  geo.computeVertexNormals()
  return geo
}

export const createTomatoGeometry = () => new THREE.CylinderGeometry(0.17, 0.17, 0.045, 36)
export const createOnionGeometry = () => new THREE.TorusGeometry(0.13, 0.022, 10, 40)

/** Flat bread disc with a soft rounded rim and planar (top-down) UVs. */
export function createPitaGeometry(radius = 1, thickness = 0.08) {
  const pts = []
  const t = thickness / 2
  pts.push(new THREE.Vector2(0, -t))
  pts.push(new THREE.Vector2(radius * 0.85, -t))
  for (let i = 0; i <= 10; i++) {
    const a = -Math.PI / 2 + (i / 10) * Math.PI
    pts.push(new THREE.Vector2(radius * 0.85 + Math.cos(a) * radius * 0.15, Math.sin(a) * t * 1.25))
  }
  pts.push(new THREE.Vector2(radius * 0.85, t))
  pts.push(new THREE.Vector2(0, t * 1.15))
  const geo = new THREE.LatheGeometry(pts, 96)
  const pos = geo.attributes.position
  const uv = geo.attributes.uv
  const rand = mulberry32(4)
  const bumps = Array.from({ length: 9 }, () => [rand() * 2 - 1, rand() * 2 - 1, 0.2 + rand() * 0.3])
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i)
    const z = pos.getZ(i)
    let y = pos.getY(i)
    // irregular puffs so it doesn't look machine made
    if (y > 0) for (const [bx, bz, br] of bumps) y += 0.025 * Math.exp(-((x - bx) ** 2 + (z - bz) ** 2) / (br * br))
    const a = Math.atan2(z, x)
    const s = 1 + 0.025 * Math.sin(a * 3) + 0.015 * Math.sin(a * 7)
    pos.setXYZ(i, x * s, y, z * s)
    uv.setXY(i, x / (radius * 2) + 0.5, z / (radius * 2) + 0.5)
  }
  geo.computeVertexNormals()
  return geo
}

/** Tube whose radius follows `radiusFn(t)`; vertices ordered along t so drawRange reveals it. */
export function createTaperedTube(curve, segments, radial, radiusFn) {
  const frames = curve.computeFrenetFrames(segments, false)
  const positions = []
  const normals = []
  const indices = []
  const p = new THREE.Vector3()
  const n = new THREE.Vector3()
  for (let i = 0; i <= segments; i++) {
    const t = i / segments
    curve.getPointAt(t, p)
    const r = radiusFn(t)
    for (let j = 0; j <= radial; j++) {
      const v = (j / radial) * Math.PI * 2
      n.copy(frames.normals[i]).multiplyScalar(-Math.cos(v)).addScaledVector(frames.binormals[i], Math.sin(v)).normalize()
      positions.push(p.x + n.x * r, p.y + n.y * r, p.z + n.z * r)
      normals.push(n.x, n.y, n.z)
    }
  }
  for (let i = 0; i < segments; i++)
    for (let j = 0; j < radial; j++) {
      const a = i * (radial + 1) + j
      const b = a + radial + 1
      indices.push(a, b, a + 1, b, b + 1, a + 1)
    }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3))
  geo.setIndex(indices)
  return geo
}

/** Flat sauce ribbon along a curve, width `widthFn(t)`, slightly cupped. */
export function createRibbon(curve, segments, widthFn, up = new THREE.Vector3(0, 1, 0)) {
  const positions = []
  const indices = []
  const p = new THREE.Vector3()
  const tan = new THREE.Vector3()
  const side = new THREE.Vector3()
  const across = 4
  for (let i = 0; i <= segments; i++) {
    const t = i / segments
    curve.getPointAt(t, p)
    curve.getTangentAt(t, tan)
    side.crossVectors(tan, up).normalize()
    if (side.lengthSq() < 0.01) side.set(1, 0, 0)
    const w = widthFn(t)
    for (let j = 0; j <= across; j++) {
      const s = j / across - 0.5
      const cup = (s * s - 0.25) * w * 0.35
      positions.push(p.x + side.x * s * w + up.x * cup, p.y + side.y * s * w + up.y * cup, p.z + side.z * s * w + up.z * cup)
    }
  }
  for (let i = 0; i < segments; i++)
    for (let j = 0; j < across; j++) {
      const a = i * (across + 1) + j
      const b = a + across + 1
      indices.push(a, b, a + 1, b, b + 1, a + 1)
    }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return geo
}

// ---------- materials (shared singletons) ----------

let mats
export function foodMaterials() {
  if (mats) return mats
  const tomatoCap = new THREE.MeshPhysicalMaterial({ map: tomatoTexture(), roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: 0.15 })
  const pita = pitaTexture()
  mats = {
    meat: new THREE.MeshPhysicalMaterial({ map: meatTexture(), roughness: 0.5, clearcoat: 0.35, clearcoatRoughness: 0.4, side: THREE.DoubleSide }),
    tomato: [new THREE.MeshPhysicalMaterial({ color: '#c8150b', roughness: 0.2, clearcoat: 1 }), tomatoCap, tomatoCap],
    onion: new THREE.MeshPhysicalMaterial({ color: '#f2e6f0', roughness: 0.25, sheen: 1, sheenColor: new THREE.Color('#c04a8e'), clearcoat: 0.6 }),
    onionRed: new THREE.MeshPhysicalMaterial({ color: '#9b2f6e', roughness: 0.3, clearcoat: 0.6 }),
    lettuce: new THREE.MeshPhysicalMaterial({ color: '#63b83a', roughness: 0.4, side: THREE.DoubleSide, sheen: 0.6, sheenColor: new THREE.Color('#d8ffb8'), clearcoat: 0.3 }),
    pita: new THREE.MeshPhysicalMaterial({ map: pita.map, bumpMap: pita.bump, bumpScale: 0.6, roughness: 0.8, sheen: 0.3, sheenColor: new THREE.Color('#ffe7c0') }),
    garlic: new THREE.MeshPhysicalMaterial({ color: '#f1ead6', roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.05, sheen: 0.4 }),
    chili: new THREE.MeshPhysicalMaterial({ color: '#d8180f', roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.05, side: THREE.DoubleSide }),
    steel: new THREE.MeshStandardMaterial({ color: '#2b2b2e', metalness: 0.85, roughness: 0.32 }),
    darkSteel: new THREE.MeshStandardMaterial({ color: '#141416', metalness: 0.8, roughness: 0.45 }),
  }
  return mats
}
