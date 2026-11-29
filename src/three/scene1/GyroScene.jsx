import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { RANGES, easeIn, easeOut, range, story } from '../../story/timeline'
import { useStore } from '../../store/useStore'
import { coneTextures, heaterTexture, mulberry32 } from '../textures'
import { createOnionGeometry, createPitaGeometry, createShavingGeometry, foodMaterials } from '../common/food'
import { slideState } from '../common/slide'

const CONE_X = 0.55
const CONE_BOTTOM = -0.95
const CONE_TOP = 1.25
const PITA_Y = -1.36

const coneRadius = (y) => {
  const t = (y - CONE_BOTTOM) / (CONE_TOP - CONE_BOTTOM)
  return 0.4 + t * 0.34 // wider at the top, like a real doner stack
}

/** Lathe the cone profile, then roughen it so the stacked layers read. */
function createConeGeometry() {
  const pts = []
  const steps = 90
  for (let i = 0; i <= steps; i++) {
    const y = CONE_BOTTOM + (i / steps) * (CONE_TOP - CONE_BOTTOM)
    pts.push(new THREE.Vector2(coneRadius(y) + 0.018 * Math.sin(y * 42), y))
  }
  // rounded shoulders top and bottom, closing onto the spit
  for (let i = 1; i <= 8; i++) {
    const a = (i / 8) * (Math.PI / 2)
    pts.push(new THREE.Vector2(0.06 + (coneRadius(CONE_TOP) - 0.06) * Math.cos(a), CONE_TOP + Math.sin(a) * 0.16))
  }
  pts.unshift(new THREE.Vector2(0.06, CONE_BOTTOM - 0.1), new THREE.Vector2(0.3, CONE_BOTTOM - 0.07))
  const geo = new THREE.LatheGeometry(pts, 120)
  const pos = geo.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i)
    const y = pos.getY(i)
    const z = pos.getZ(i)
    const a = Math.atan2(z, x)
    const s = 1 + 0.045 * Math.sin(a * 5 + y * 3) + 0.03 * Math.sin(a * 13 - y * 9) + 0.02 * Math.sin(y * 17 + a * 2)
    pos.setXYZ(i, x * s, y, z * s)
  }
  geo.computeVertexNormals()
  return geo
}

/** Vertical gyro grill behind the cone: steel frame + three glowing heater panels. */
function GyroGrill({ heaterRef }) {
  const m = foodMaterials()
  const heaterMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#1a0603',
        emissive: '#ff6a1a',
        emissiveMap: heaterTexture(),
        emissiveIntensity: 2.2,
        roughness: 0.6,
      }),
    [],
  )
  heaterRef.current = heaterMat
  return (
    <group position={[1.85, -0.05, -0.85]} rotation-y={-0.55}>
      {/* back housing */}
      <mesh position={[0, 0.2, -0.22]} material={m.darkSteel}>
        <boxGeometry args={[1.25, 3.6, 0.3]} />
      </mesh>
      {/* side posts */}
      {[-0.66, 0.66].map((x) => (
        <mesh key={x} position={[x, 0.2, -0.02]} material={m.steel}>
          <boxGeometry args={[0.1, 3.6, 0.5]} />
        </mesh>
      ))}
      {/* hood + foot */}
      <mesh position={[0, 2.05, 0.02]} material={m.steel}>
        <boxGeometry args={[1.45, 0.12, 0.6]} />
      </mesh>
      <mesh position={[0, -1.55, 0.05]} material={m.steel}>
        <boxGeometry args={[1.45, 0.14, 0.7]} />
      </mesh>
      {/* three heater panels */}
      {[1.1, 0.2, -0.7].map((y) => (
        <mesh key={y} position={[0, y, -0.05]} material={heaterMat}>
          <planeGeometry args={[1.05, 0.82]} />
        </mesh>
      ))}
      {/* panel dividers */}
      {[1.55, 0.65, -0.25, -1.15].map((y) => (
        <mesh key={y} position={[0, y, 0]} material={m.steel}>
          <boxGeometry args={[1.25, 0.06, 0.12]} />
        </mesh>
      ))}
      {/* handle */}
      <mesh position={[0.86, 0.55, 0.12]} material={m.steel}>
        <cylinderGeometry args={[0.035, 0.035, 1.6, 16]} />
      </mesh>
      {[1.33, -0.23].map((y) => (
        <mesh key={y} position={[0.78, y, 0.12]} rotation-z={Math.PI / 2} material={m.steel}>
          <cylinderGeometry args={[0.03, 0.03, 0.18, 12]} />
        </mesh>
      ))}
    </group>
  )
}

function Shavings({ count }) {
  const geos = useMemo(() => [1, 2, 3, 4, 5].map(createShavingGeometry), [])
  const onionGeo = useMemo(createOnionGeometry, [])
  const m = foodMaterials()
  const refs = useRef([])
  const pieces = useMemo(() => {
    const rand = mulberry32(17)
    const [a0, a1] = RANGES.shavings
    const out = []
    for (let i = 0; i < count; i++) {
      const onion = i % 7 === 3
      const h = -0.6 + rand() * 1.65
      const ang = Math.PI / 2 + (rand() - 0.5) * 2.4 // front-facing half of the cone
      const r = coneRadius(h)
      const start = new THREE.Vector3(CONE_X + Math.cos(ang) * r, h, Math.sin(ang) * r)
      const outward = new THREE.Vector3(Math.cos(ang), 0, Math.sin(ang))
      // meat lands on the pita; onion rings fly off out of frame
      const landA = rand() * Math.PI * 2
      const landR = Math.sqrt(rand()) * 0.75
      const end = onion
        ? start.clone().addScaledVector(outward, 2.4).add(new THREE.Vector3(rand() - 0.5, -1.2 - rand(), 0))
        : new THREE.Vector3(CONE_X + Math.cos(landA) * landR, PITA_Y + 0.07 + (i / count) * 0.12, Math.sin(landA) * landR * 0.8 + 0.1)
      const ctrl = start.clone().addScaledVector(outward, 1.4 + rand() * 1.3).add(new THREE.Vector3(0, 0.25 + rand() * 0.4, 0))
      const t0 = a0 + (i / count) * (a1 - a0 - 0.07) + rand() * 0.02
      out.push({
        onion,
        geo: i % 5,
        start,
        ctrl,
        end,
        t0,
        t1: t0 + 0.05 + rand() * 0.03,
        spin: new THREE.Vector3(rand() * 9 - 4.5, rand() * 9 - 4.5, rand() * 9 - 4.5),
        restYaw: rand() * Math.PI * 2,
        scale: onion ? 1.1 + rand() * 0.3 : 1.15 + rand() * 0.6,
      })
    }
    return out
  }, [count])

  const tmp = useMemo(() => new THREE.Vector3(), [])
  useFrame(() => {
    const p = story.p
    for (let i = 0; i < pieces.length; i++) {
      const mesh = refs.current[i]
      if (!mesh) continue
      const s = pieces[i]
      const t = range(p, s.t0, s.t1)
      mesh.visible = t > 0
      if (!mesh.visible) continue
      // quadratic bezier: peel outward, then gravity takes over
      const u = s.onion ? easeOut(t) : t < 0.35 ? easeOut(t / 0.35) * 0.35 : 0.35 + easeIn((t - 0.35) / 0.65) * 0.65
      const iu = 1 - u
      tmp.set(0, 0, 0).addScaledVector(s.start, iu * iu).addScaledVector(s.ctrl, 2 * iu * u).addScaledVector(s.end, u * u)
      mesh.position.copy(tmp)
      const settle = s.onion ? 0 : range(t, 0.85, 1)
      mesh.rotation.set(
        THREE.MathUtils.lerp(s.spin.x * t, -Math.PI / 2, settle),
        THREE.MathUtils.lerp(s.spin.y * t, s.restYaw, settle),
        THREE.MathUtils.lerp(s.spin.z * t, 0, settle),
      )
      mesh.scale.setScalar(s.scale * Math.min(1, t * 6))
    }
  })

  return pieces.map((s, i) => (
    <mesh
      key={i}
      ref={(el) => (refs.current[i] = el)}
      geometry={s.onion ? onionGeo : geos[s.geo]}
      material={s.onion ? m.onion : m.meat}
      visible={false}
    />
  ))
}

export default function GyroScene({ tier }) {
  const group = useRef()
  const cone = useRef()
  const heater = useRef()
  const rimL = useRef()
  const coneGeo = useMemo(createConeGeometry, [])
  const pitaGeo = useMemo(() => createPitaGeometry(1.0, 0.08), [])
  const { map, bump } = coneTextures()
  const m = foodMaterials()
  const accent = useMemo(() => new THREE.Color(), [])

  useFrame((state, dt) => {
    const p = story.p
    const { y, visible } = slideState(p, null, RANGES.t1)
    group.current.position.y = y
    group.current.visible = visible
    if (!visible) return
    // the spit turns constantly; scrolling adds a little extra spin
    cone.current.rotation.y = state.clock.elapsedTime * 0.55 + p * 6
    if (heater.current) heater.current.emissiveIntensity = 2 + Math.sin(state.clock.elapsedTime * 3.1) * 0.15 + Math.sin(state.clock.elapsedTime * 7.3) * 0.08
    rimL.current.color.lerp(accent.set(useStore.getState().palette.accent), 1 - Math.exp(-dt * 4))
  })

  return (
    <group ref={group}>
      {/* lighting for this scene */}
      <spotLight position={[-3, 4, 5]} angle={0.5} penumbra={0.9} intensity={70} color="#ffe6c8" />
      <pointLight position={[1.4, 0.3, -0.2]} intensity={14} distance={5} color="#ff7a20" />
      <pointLight position={[1.2, -0.9, 0.2]} intensity={6} distance={4} color="#ff8a30" />
      <pointLight ref={rimL} position={[-2.6, 1.6, -1.6]} intensity={28} distance={8} />
      <pointLight position={[0.5, -2.4, 2]} intensity={3} distance={6} color="#ffb070" />

      <GyroGrill heaterRef={heater} />

      {/* rotating doner on its spit */}
      <group position={[CONE_X, 0, 0]}>
        <mesh ref={cone} geometry={coneGeo}>
          <meshPhysicalMaterial map={map} bumpMap={bump} bumpScale={1.2} roughness={0.48} clearcoat={0.45} clearcoatRoughness={0.35} />
        </mesh>
        <mesh position={[0, 0.35, 0]} material={m.steel}>
          <cylinderGeometry args={[0.035, 0.035, 3.3, 16]} />
        </mesh>
        <mesh position={[0, 1.95, 0]} material={m.steel}>
          <cylinderGeometry args={[0.13, 0.13, 0.05, 24]} />
        </mesh>
        {/* drip tray + bread */}
        <mesh position={[0, PITA_Y - 0.09, 0]} material={m.darkSteel}>
          <cylinderGeometry args={[1.25, 1.15, 0.08, 64]} />
        </mesh>
        <mesh position={[0, PITA_Y, 0]} geometry={pitaGeo} material={m.pita} />
      </group>

      <Shavings count={tier === 'low' ? 20 : 34} />
    </group>
  )
}
