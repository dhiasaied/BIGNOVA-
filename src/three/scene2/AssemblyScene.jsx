import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { RANGES, easeIn, easeInOut, easeOut, range, story } from '../../story/timeline'
import { mulberry32 } from '../textures'
import {
  createLettuceGeometry,
  createMeatGeometry,
  createOnionGeometry,
  createPitaGeometry,
  createRibbon,
  createTaperedTube,
  createTomatoGeometry,
  foodMaterials,
} from '../common/food'
import { slideState } from '../common/slide'

const PITA_POS = new THREE.Vector3(0, -0.85, 0.2)

/** Rippling black satin: displacement + analytic normals injected into a standard material. */
function Silk() {
  const uniforms = useMemo(() => ({ uTime: { value: 0 } }), [])
  const material = useMemo(() => {
    const mat = new THREE.MeshPhysicalMaterial({ color: '#040404', roughness: 0.34, metalness: 0.2, clearcoat: 0.7, clearcoatRoughness: 0.25, sheen: 0.6, sheenRoughness: 0.4, sheenColor: new THREE.Color('#1d1a18'), envMapIntensity: 0.3 })
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = uniforms.uTime
      shader.vertexShader = shader.vertexShader
        .replace(
          '#include <common>',
          `#include <common>
          uniform float uTime;
          float silkH(vec2 p) {
            return 0.16 * sin(p.x * 0.9 + uTime * 0.6 + sin(p.y * 0.7 + uTime * 0.3))
                 + 0.09 * sin(p.y * 1.7 - uTime * 0.8 + p.x * 0.4)
                 + 0.04 * sin((p.x + p.y) * 3.1 + uTime * 1.1);
          }`,
        )
        .replace(
          '#include <beginnormal_vertex>',
          `float e = 0.05;
          float h0 = silkH(position.xy);
          float hx = silkH(position.xy + vec2(e, 0.0));
          float hy = silkH(position.xy + vec2(0.0, e));
          vec3 objectNormal = normalize(vec3(-(hx - h0) / e, -(hy - h0) / e, 1.0));
          #ifdef USE_TANGENT
            vec3 objectTangent = vec3(tangent.xyz);
          #endif`,
        )
        .replace('#include <begin_vertex>', 'vec3 transformed = vec3(position.xy, silkH(position.xy));')
    }
    return mat
  }, [uniforms])

  useFrame((state) => {
    uniforms.uTime.value = state.clock.elapsedTime
  })

  return (
    <mesh rotation-x={-Math.PI / 2} position={[0, -1.25, -2]} material={material}>
      <planeGeometry args={[22, 14, 200, 130]} />
    </mesh>
  )
}

/** Ingredients that rain down onto the pita (positions are local to the pita group). */
function useRain(count) {
  return useMemo(() => {
    const rand = mulberry32(55)
    const kinds = ['meat', 'meat', 'tomato', 'onion', 'meat', 'lettuce', 'tomato', 'meat', 'onion', 'lettuce']
    const [a0, a1] = RANGES.rain
    const items = []
    for (let i = 0; i < count; i++) {
      const kind = kinds[i % kinds.length]
      const ang = rand() * Math.PI * 2
      const rr = Math.sqrt(rand()) * (kind === 'lettuce' ? 0.8 : 0.9)
      const t0 = a0 + (i / count) * (a1 - a0 - 0.06) + rand() * 0.015
      items.push({
        kind,
        variant: i % 3,
        from: new THREE.Vector3((rand() - 0.5) * 4.5, 4.2 + rand() * 1.8, (rand() - 0.5) * 1.2),
        to: new THREE.Vector3(Math.cos(ang) * rr, 0.06 + (i / count) * 0.3 + (kind === 'lettuce' ? 0.02 : 0), Math.sin(ang) * rr),
        t0,
        t1: t0 + 0.05 + rand() * 0.02,
        spin: new THREE.Vector3(rand() * 8 - 4, rand() * 8 - 4, rand() * 8 - 4),
        yaw: rand() * Math.PI * 2,
        tilt: (rand() - 0.5) * 0.35,
        scale: 1.05 + rand() * 0.35,
      })
    }
    return items
  }, [count])
}

// Floating garnish that drifts in with the rain and keeps hovering beside the pita.
const FLOATERS = [
  { kind: 'lettuce', at: [-1.55, 0.35, 0.4], rot: [0.6, 0.3, 0.4], s: 1.25 },
  { kind: 'tomato', at: [1.25, 0.2, 0.6], rot: [1.1, 0.2, 0.5], s: 1.2 },
  { kind: 'lettuce', at: [1.75, 1.05, -0.2], rot: [0.9, -0.4, -0.6], s: 1.1 },
  { kind: 'tomato', at: [0.95, 1.75, -0.4], rot: [1.3, 0, 0.2], s: 1 },
  { kind: 'onion', at: [-0.2, 2.0, -0.3], rot: [1.2, 0.4, 0], s: 1 },
  { kind: 'meat', at: [-0.65, 1.5, 0], rot: [0.4, 0.8, 1.2], s: 1.1 },
  { kind: 'meat', at: [0.4, 1.05, 0.3], rot: [0.9, -0.5, 0.7], s: 1 },
]

export default function AssemblyScene({ tier }) {
  const group = useRef()
  const pita = useRef()
  const refs = useRef([])
  const floatRefs = useRef([])
  const splashRefs = useRef([])
  const dropRefs = useRef([])
  const ribbonRef = useRef()
  const m = foodMaterials()

  const geos = useMemo(
    () => ({
      meat: [1, 2, 3].map(createMeatGeometry),
      lettuce: [1, 2, 3].map(createLettuceGeometry),
      tomato: [createTomatoGeometry()],
      onion: [createOnionGeometry()],
      pita: createPitaGeometry(1.0, 0.08),
    }),
    [],
  )
  const matFor = (kind, variant = 0) => (kind === 'onion' ? (variant === 1 ? m.onionRed : m.onion) : m[kind])
  const geoFor = (kind, variant) => geos[kind][variant % geos[kind].length]

  const rain = useRain(tier === 'low' ? 34 : 46)

  // garlic sauce: two curling crowns rising beside the pita, wobbling like liquid
  const splashes = useMemo(() => {
    const curves = [
      [[-1.35, -1.2, 0.7], [-1.75, -0.95, 0.75], [-2.05, -0.4, 0.55], [-1.85, 0.1, 0.4], [-1.45, 0.15, 0.45], [-1.3, -0.05, 0.5]],
      [[1.4, -1.2, 0.6], [1.85, -0.9, 0.5], [2.15, -0.25, 0.25], [1.95, 0.35, 0.05], [1.6, 0.42, 0.05], [1.45, 0.25, 0.1]],
    ].map((pts) => new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(...q))))
    return curves.map((c, i) => {
      const geo = createTaperedTube(c, 140, 16, (t) => {
        const body = 0.2 * (1 - t) ** 0.8 + 0.035
        const wobble = 1 + 0.22 * Math.sin(t * 31 + i) * Math.sin(t * 7)
        const tipBlob = t > 0.9 ? 0.05 * Math.sin(((t - 0.9) / 0.1) * Math.PI) : 0
        return body * wobble + tipBlob
      })
      return { geo, total: geo.index.count, delay: i * 0.02 }
    })
  }, [])

  // flattened pools of sauce on the silk, growing with the splash
  const puddles = useMemo(
    () => [
      [-1.6, -1.18, 0.85, 0.55, 0.3],
      [-2.3, -1.12, 0.6, 0.35, 0.22],
      [1.7, -1.18, 0.8, 0.5, 0.28],
      [2.35, -1.1, 0.5, 0.3, 0.2],
    ],
    [],
  )
  const puddleRefs = useRef([])

  const drops = useMemo(() => {
    const rand = mulberry32(8)
    return Array.from({ length: 22 }, () => ({
      at: new THREE.Vector3((rand() - 0.5) * 4.6, -1.1 + rand() * 1.6, rand() * 1.4 - 0.2),
      r: 0.02 + rand() * 0.05,
      t: RANGES.splash[0] + rand() * 0.12,
    }))
  }, [])

  const ribbon = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(
      [[-2.8, 1.9, -0.5], [-2.2, 0.6, 0.3], [-1.2, -0.45, 1.0], [0.2, -0.75, 1.35], [1.3, -0.5, 1.1], [2.0, 0.2, 0.4], [2.6, 1.0, -0.2]].map((q) => new THREE.Vector3(...q)),
    )
    const geo = createRibbon(curve, 160, (t) => 0.12 + 0.12 * Math.sin(Math.PI * t), new THREE.Vector3(0, 0.6, 1).normalize())
    return { geo, total: geo.index.count }
  }, [])

  const tmp = useMemo(() => new THREE.Vector3(), [])

  useFrame((state) => {
    const p = story.p
    const time = state.clock.elapsedTime
    const { y, visible } = slideState(p, RANGES.t1, RANGES.t2)
    group.current.position.y = y
    group.current.visible = visible
    if (!visible) return

    // pita: gentle float, then lifts away first during the hand-off to scene 3
    const lift = easeIn(range(p, RANGES.t2[0] - 0.02, RANGES.t2[1]))
    pita.current.position.set(PITA_POS.x, PITA_POS.y + Math.sin(time * 1.1) * 0.03 + lift * 2.5, PITA_POS.z)
    pita.current.rotation.set(0.12 + lift * 0.3, Math.sin(time * 0.4) * 0.08, Math.sin(time * 0.7) * 0.02)

    for (let i = 0; i < rain.length; i++) {
      const mesh = refs.current[i]
      const r = rain[i]
      const t = range(p, r.t0, r.t1)
      mesh.visible = t > 0
      if (!mesh.visible) continue
      tmp.set(
        THREE.MathUtils.lerp(r.from.x, r.to.x, easeOut(t)),
        THREE.MathUtils.lerp(r.from.y, r.to.y, easeIn(t)),
        THREE.MathUtils.lerp(r.from.z, r.to.z, easeOut(t)),
      )
      // small bounce on landing
      if (t > 0.92) tmp.y += Math.sin(((t - 0.92) / 0.08) * Math.PI) * 0.05
      mesh.position.copy(tmp)
      const settle = easeInOut(range(t, 0.7, 1))
      const flatX = r.kind === 'onion' ? Math.PI / 2 : r.kind === 'lettuce' ? -Math.PI / 2 : 0
      mesh.rotation.set(
        THREE.MathUtils.lerp(r.spin.x * (1 - t) * 3, flatX + r.tilt, settle),
        THREE.MathUtils.lerp(r.spin.y * (1 - t) * 3, r.yaw, settle),
        THREE.MathUtils.lerp(r.spin.z * (1 - t) * 3, r.tilt * 0.5, settle),
      )
      mesh.scale.setScalar(r.scale)
    }

    const floatIn = easeOut(range(p, RANGES.rain[0], RANGES.rain[0] + 0.1))
    FLOATERS.forEach((f, i) => {
      const mesh = floatRefs.current[i]
      if (!mesh) return
      mesh.position.set(f.at[0], f.at[1] + (1 - floatIn) * 4 + Math.sin(time * 0.9 + i) * 0.08, f.at[2])
      mesh.rotation.set(f.rot[0] + Math.sin(time * 0.6 + i) * 0.2, f.rot[1] + time * 0.15, f.rot[2])
      mesh.visible = floatIn > 0
    })

    splashes.forEach((s, i) => {
      const t = easeOut(range(p, RANGES.splash[0] + s.delay, RANGES.splash[1]))
      const count = Math.floor((s.total * t) / 6) * 6
      s.geo.setDrawRange(0, count)
      if (splashRefs.current[i]) splashRefs.current[i].visible = count > 0
    })
    const pt = easeOut(range(p, RANGES.splash[0], RANGES.splash[0] + 0.06))
    puddles.forEach((q, i) => {
      const mesh = puddleRefs.current[i]
      mesh.visible = pt > 0
      mesh.scale.set(q[3] * pt, 0.06 * pt, q[4] * pt)
    })
    drops.forEach((d, i) => {
      const mesh = dropRefs.current[i]
      const t = easeOut(range(p, d.t, d.t + 0.05))
      mesh.visible = t > 0
      mesh.scale.setScalar(d.r * t)
      mesh.position.set(d.at.x, d.at.y + Math.sin(time + i) * 0.03, d.at.z)
    })

    const rt = easeInOut(range(p, RANGES.redRibbon[0], RANGES.redRibbon[1]))
    ribbon.geo.setDrawRange(0, Math.floor((ribbon.total * rt) / 6) * 6)
    ribbonRef.current.visible = rt > 0
  })

  return (
    <group ref={group}>
      <spotLight position={[1.5, 5, 3.5]} angle={0.42} penumbra={0.9} intensity={70} color="#fff1df" />
      <spotLight position={[-4, 3, -2]} angle={0.5} penumbra={1} intensity={18} color="#ffd9b0" />
      <pointLight position={[0, 0.8, 2.6]} intensity={9} distance={5} color="#ffe2c4" />
      <directionalLight position={[0, 3, -5]} intensity={0.7} color="#ffffff" />

      <Silk />

      <group ref={pita}>
        <mesh geometry={geos.pita} material={m.pita} scale={[1.3, 1, 1.3]} />
        {rain.map((r, i) => (
          <mesh key={i} ref={(el) => (refs.current[i] = el)} geometry={geoFor(r.kind, r.variant)} material={matFor(r.kind, r.variant)} visible={false} />
        ))}
      </group>

      {FLOATERS.map((f, i) => (
        <mesh key={i} ref={(el) => (floatRefs.current[i] = el)} geometry={geoFor(f.kind, i)} material={matFor(f.kind)} scale={f.s} visible={false} />
      ))}

      {splashes.map((s, i) => (
        <mesh key={i} ref={(el) => (splashRefs.current[i] = el)} geometry={s.geo} material={m.garlic} visible={false} />
      ))}
      {puddles.map((q, i) => (
        <mesh key={i} ref={(el) => (puddleRefs.current[i] = el)} position={[q[0], q[1], q[2]]} material={m.garlic} visible={false}>
          <sphereGeometry args={[1, 32, 16]} />
        </mesh>
      ))}
      {drops.map((d, i) => (
        <mesh key={i} ref={(el) => (dropRefs.current[i] = el)} material={m.garlic} visible={false}>
          <sphereGeometry args={[1, 16, 12]} />
        </mesh>
      ))}

      <mesh ref={ribbonRef} geometry={ribbon.geo} material={m.chili} visible={false} />
    </group>
  )
}
