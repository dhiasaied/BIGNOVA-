import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { RANGES, easeInOut, easeOut, range, story } from '../../story/timeline'
import { useStore } from '../../store/useStore'
import { crossSectionTexture, glowTexture, grillMarksTexture, mulberry32, pitaTexture, smokeTexture } from '../textures'
import {
  createLettuceGeometry,
  createMeatGeometry,
  createRibbon,
  createTaperedTube,
  createTomatoGeometry,
  foodMaterials,
} from '../common/food'
import { slideState } from '../common/slide'

const R = 0.4 // wrap radius
const HALF = 1.2 // length of each half

/**
 * One half of the rolled wrap, built along +Y from the cut (y=0) to its outer end.
 * `closed` folds the far end shut; otherwise it stays open and shows the filling.
 */
function createHalfGeometry(closed) {
  const pts = []
  const steps = 40
  for (let i = 0; i <= steps; i++) {
    const y = (i / steps) * HALF
    pts.push(new THREE.Vector2(R * (1 - 0.06 * (y / HALF) ** 2), y))
  }
  if (closed)
    for (let i = 1; i <= 10; i++) {
      const a = (i / 10) * (Math.PI / 2)
      pts.push(new THREE.Vector2(R * 0.94 * Math.cos(a), HALF + Math.sin(a) * 0.22))
    }
  const geo = new THREE.LatheGeometry(pts, 72)
  const pos = geo.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i)
    const y = pos.getY(i)
    const z = pos.getZ(i)
    const a = Math.atan2(z, x)
    // wrinkles + the overlapping flap of the roll
    const flap = 0.02 * THREE.MathUtils.smoothstep(Math.sin(a - y * 1.4), 0.6, 0.9)
    const s = 1 + 0.025 * Math.sin(a * 9 + y * 5) + 0.015 * Math.sin(y * 13) + flap
    pos.setXYZ(i, x * s, y, z * s * 0.88)
  }
  geo.computeVertexNormals()
  return geo
}

/** Filling bits spilling out of a cut or open face (local to a half, face at y=0 pointing -Y). */
function useSpill(seed) {
  return useMemo(() => {
    const rand = mulberry32(seed)
    const kinds = ['lettuce', 'meat', 'tomato', 'lettuce', 'meat', 'meat', 'lettuce', 'tomato']
    return kinds.map((kind, i) => {
      const a = (i / kinds.length) * Math.PI * 2 + rand() * 0.5
      const r = R * (kind === 'lettuce' ? 0.85 : 0.45 + rand() * 0.3)
      return {
        kind,
        pos: [Math.cos(a) * r, -0.02 - rand() * 0.06, Math.sin(a) * r * 0.85],
        rot: [Math.PI / 2 + (rand() - 0.5) * 0.8, rand() * 3, a + (rand() - 0.5)],
        s: kind === 'lettuce' ? 0.75 : 0.6 + rand() * 0.25,
      }
    })
  }, [seed])
}

function WrapHalf({ closed, outerOpen, spillSeed, marksMat, halfRef }) {
  const m = foodMaterials()
  const geo = useMemo(() => createHalfGeometry(closed), [closed])
  const tortilla = useMemo(() => {
    const { map, bump } = pitaTexture()
    const t = map.clone()
    t.repeat.set(1.5, 1)
    t.needsUpdate = true
    return new THREE.MeshPhysicalMaterial({ map: t, bumpMap: bump, bumpScale: 0.8, roughness: 0.72, sheen: 0.4, sheenColor: new THREE.Color('#ffe2b5'), side: THREE.DoubleSide })
  }, [])
  const faceMat = useMemo(() => new THREE.MeshStandardMaterial({ map: crossSectionTexture(), roughness: 0.55, transparent: true, alphaTest: 0.5 }), [])
  const spill = useSpill(spillSeed)
  const spillOuter = useSpill(spillSeed + 7)
  const geos = useMemo(() => ({ lettuce: createLettuceGeometry(spillSeed), meat: createMeatGeometry(spillSeed), tomato: createTomatoGeometry() }), [spillSeed])

  const spillMeshes = (list) =>
    list.map((s, i) => <mesh key={i} geometry={geos[s.kind]} material={m[s.kind]} position={s.pos} rotation={s.rot} scale={s.s} />)

  return (
    <group ref={halfRef}>
      <mesh geometry={geo} material={tortilla} />
      <mesh geometry={geo} material={marksMat} scale={[1.004, 1, 1.004]} />
      {/* cut face */}
      <mesh rotation-x={Math.PI / 2} position={[0, 0.005, 0]} scale={[1, 0.88, 1]} material={faceMat}>
        <circleGeometry args={[R * 1.01, 48]} />
      </mesh>
      {spillMeshes(spill)}
      {outerOpen && (
        <group position={[0, HALF, 0]} rotation-x={Math.PI}>
          <mesh rotation-x={Math.PI / 2} scale={[1, 0.88, 1]} material={faceMat}>
            <circleGeometry args={[R * 0.95, 48]} />
          </mesh>
          {spillMeshes(spillOuter)}
        </group>
      )}
    </group>
  )
}

const flameVertex = /* glsl */ `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`

const flameFragment = /* glsl */ `
uniform float uTime;
uniform vec3 uColor;
uniform float uIntensity;
varying vec2 vUv;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p); vec2 f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0)), u.x), u.y);
}
float fbm(vec2 p) { float v = 0.0; float a = 0.5; for (int i = 0; i < 5; i++) { v += a * noise(p); p *= 2.03; a *= 0.5; } return v; }
void main() {
  vec2 uv = vUv;
  float n = fbm(vec2(uv.x * 9.0, uv.y * 3.0 - uTime * 1.6));
  float n2 = fbm(vec2(uv.x * 22.0 + 3.0, uv.y * 5.0 - uTime * 2.4));
  // coal bed at the bottom, licking flames above it
  float bed = smoothstep(0.55, 0.0, uv.y) * (0.6 + 0.4 * n2);
  float tongues = smoothstep(0.15 + uv.y * 0.9, 0.0, abs(n - 0.5) * 1.6) * smoothstep(1.0, 0.2, uv.y);
  float a = clamp(bed + tongues * (1.0 - uv.y), 0.0, 1.0) * smoothstep(0.0, 0.08, uv.x) * smoothstep(1.0, 0.92, uv.x);
  vec3 col = mix(uColor * 0.8, vec3(1.0, 0.7, 0.3), smoothstep(0.55, 1.0, a));
  gl_FragColor = vec4(col * uIntensity, a * 0.85);
}`

function Flames() {
  const uniforms = useMemo(() => ({ uTime: { value: 0 }, uColor: { value: new THREE.Color() }, uIntensity: { value: 0.75 } }), [])
  const target = useMemo(() => new THREE.Color(), [])
  useFrame((state, dt) => {
    uniforms.uTime.value = state.clock.elapsedTime
    uniforms.uColor.value.lerp(target.set(useStore.getState().palette.accent2), 1 - Math.exp(-dt * 3))
  })
  return (
    <group>
      {/* glowing bed below the grate */}
      {[-0.4, 0.4, 1.2].map((z, i) => (
        <mesh key={z} position={[0, -1.25, z]} rotation-x={-0.25}>
          <planeGeometry args={[8, 0.9]} />
          <shaderMaterial
            vertexShader={flameVertex}
            fragmentShader={flameFragment}
            uniforms={uniforms}
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            key={i}
          />
        </mesh>
      ))}
    </group>
  )
}

function Grate() {
  const m = foodMaterials()
  const bars = useMemo(() => Array.from({ length: 12 }, (_, i) => -2.2 + i * 0.36), [])
  return (
    <group position={[0, -0.92, 0]} rotation-y={0.22}>
      {bars.map((z) => (
        <mesh key={z} position={[0, 0, z]} material={m.darkSteel}>
          <boxGeometry args={[9, 0.08, 0.1]} />
        </mesh>
      ))}
      {[-3.2, 0, 3.2].map((x) => (
        <mesh key={x} position={[x, -0.07, -0.2]} material={m.darkSteel}>
          <boxGeometry args={[0.08, 0.06, 4.6]} />
        </mesh>
      ))}
    </group>
  )
}

function Smoke({ count }) {
  const refs = useRef([])
  const tex = smokeTexture()
  const puffs = useMemo(() => {
    const rand = mulberry32(31)
    return Array.from({ length: count }, (_, i) => ({ x: -3.2 + rand() * 6.4, z: -2.5 + rand() * 1.5, speed: 0.15 + rand() * 0.2, offset: rand() * 10, s: 1.4 + rand() * 1.6, i }))
  }, [count])
  useFrame((state) => {
    const t = state.clock.elapsedTime
    puffs.forEach((p, i) => {
      const mesh = refs.current[i]
      const life = ((t * p.speed + p.offset) % 3) / 3
      mesh.position.set(p.x + Math.sin(t * 0.4 + p.offset) * 0.3, -0.8 + life * 3.6, p.z)
      mesh.scale.setScalar(p.s * (0.6 + life))
      mesh.rotation.z = t * 0.1 + p.offset
      mesh.material.opacity = Math.sin(life * Math.PI) * 0.33
    })
  })
  return puffs.map((p, i) => (
    <mesh key={i} ref={(el) => (refs.current[i] = el)}>
      <planeGeometry args={[1, 1]} />
      <meshBasicMaterial map={tex} color="#b9b2ad" transparent depthWrite={false} opacity={0} />
    </mesh>
  ))
}

/** Out-of-focus red kitchen lights behind the grill. */
function Bokeh() {
  const tex = glowTexture()
  const refs = useRef([])
  const color = useMemo(() => new THREE.Color(), [])
  const spots = [
    [-4.2, -0.2, -5, 3.2], [-2.6, -0.6, -5.5, 2.4], [3.8, -0.3, -5, 3.4], [2.4, 0.5, -6, 2], [0.4, 0.2, -7, 4.5], [-5.2, 0.8, -6, 2.6], [5.4, -0.6, -5.5, 2.8],
  ]
  useFrame((_, dt) => {
    color.set(useStore.getState().palette.accent)
    refs.current.forEach((r) => r?.material.color.lerp(color, 1 - Math.exp(-dt * 3)))
  })
  return spots.map(([x, y, z, s], i) => (
    <sprite key={i} ref={(el) => (refs.current[i] = el)} position={[x, y, z]} scale={[s, s * 0.7, 1]}>
      <spriteMaterial map={tex} transparent opacity={0.55} depthWrite={false} blending={THREE.AdditiveBlending} />
    </sprite>
  ))
}

function SauceWhirl({ color, phase, mat }) {
  const ref = useRef()
  const { geo, total } = useMemo(() => {
    const pts = []
    for (let i = 0; i <= 60; i++) {
      const t = i / 60
      const a = phase + t * Math.PI * 3.2
      pts.push(new THREE.Vector3(-2.4 + t * 4.8, Math.sin(a) * (0.75 + t * 0.2), Math.cos(a) * (0.75 + t * 0.2)))
    }
    const curve = new THREE.CatmullRomCurve3(pts)
    const g = color === 'red'
      ? createRibbon(curve, 200, (t) => 0.16 + 0.24 * Math.sin(Math.PI * t), new THREE.Vector3(1, 0, 0))
      : createTaperedTube(curve, 200, 10, (t) => 0.075 * Math.sin(Math.PI * t) ** 0.5 + 0.015)
    return { geo: g, total: g.index.count }
  }, [color, phase])

  useFrame(() => {
    const p = story.p
    const [a, b] = RANGES.ribbons3
    const grow = easeOut(range(p, a, a + (b - a) * 0.45))
    const leave = easeInOut(range(p, a + (b - a) * 0.55, b))
    geo.setDrawRange(Math.floor((total * leave) / 6) * 6, Math.floor((total * grow) / 6) * 6)
    ref.current.visible = grow > 0 && leave < 1
    ref.current.scale.setScalar(1 + leave * 0.8)
    ref.current.rotation.x = phase + p * 6
  })
  return <mesh ref={ref} geometry={geo} material={mat} visible={false} />
}

export default function CrunchScene({ tier }) {
  const group = useRef()
  const wrap = useRef()
  const left = useRef()
  const right = useRef()
  const fireLight = useRef()
  const fireLight2 = useRef()
  const m = foodMaterials()
  const marksMat = useMemo(
    () => new THREE.MeshStandardMaterial({ map: grillMarksTexture(), transparent: true, opacity: 0, depthWrite: false, roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -2 }),
    [],
  )
  const whiteMat = useMemo(() => m.garlic.clone(), [m])
  const redMat = useMemo(() => m.chili.clone(), [m])

  useFrame((state) => {
    const p = story.p
    const t = state.clock.elapsedTime
    const { y, visible } = slideState(p, RANGES.t2, null)
    group.current.position.y = y
    group.current.visible = visible
    if (!visible) return

    marksMat.opacity = easeInOut(range(p, ...RANGES.grillMarks))
    // wrap rests on the grate, breathing slightly with the heat
    wrap.current.position.y = -0.5 + Math.sin(t * 1.3) * 0.015
    const s = easeInOut(range(p, ...RANGES.split))
    // halves slide apart and swing their cut faces toward the camera (a "V")
    left.current.position.set(-0.02 - s * 0.5, s * 0.08, s * 0.3)
    left.current.rotation.set(0, 0, Math.PI / 2)
    left.current.rotateOnWorldAxis(new THREE.Vector3(0, 1, 0), -s * 0.5)
    left.current.rotateOnWorldAxis(new THREE.Vector3(1, 0, 0), -s * 0.12)
    right.current.position.set(0.02 + s * 0.5, s * 0.08, s * 0.3)
    right.current.rotation.set(0, 0, -Math.PI / 2)
    right.current.rotateOnWorldAxis(new THREE.Vector3(0, 1, 0), s * 0.5)
    right.current.rotateOnWorldAxis(new THREE.Vector3(1, 0, 0), -s * 0.12)

    const flicker = 1 + Math.sin(t * 13) * 0.08 + Math.sin(t * 7.1) * 0.1
    fireLight.current.intensity = 22 * flicker
    fireLight2.current.intensity = 14 * flicker
  })

  return (
    <group ref={group}>
      <spotLight position={[-2, 5, 4]} angle={0.45} penumbra={0.9} intensity={45} color="#ffe8cc" />
      <pointLight ref={fireLight} position={[-0.6, -1.15, 0.6]} distance={5} color="#ff6a1a" />
      <pointLight ref={fireLight2} position={[1.2, -1.15, 0.2]} distance={5} color="#ff8a2a" />
      <pointLight position={[0, 2, -3]} intensity={18} distance={9} color="#ff2a1a" />

      <Bokeh />
      <Smoke count={tier === 'low' ? 6 : 12} />
      <Flames />
      <Grate />

      <group ref={wrap} position={[0, -0.5, 0.25]} rotation-y={-0.18}>
        <WrapHalf halfRef={left} closed={false} outerOpen spillSeed={3} marksMat={marksMat} />
        <WrapHalf halfRef={right} closed outerOpen={false} spillSeed={9} marksMat={marksMat} />
        <SauceWhirl color="red" phase={0} mat={redMat} />
        <SauceWhirl color="white" phase={2.2} mat={whiteMat} />
      </group>
    </group>
  )
}
