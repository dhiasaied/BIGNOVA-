import { Suspense, useEffect, useState } from 'react'
import * as THREE from 'three'
import { Canvas, useThree } from '@react-three/fiber'
import { AdaptiveDpr, Environment, Lightformer, PerformanceMonitor } from '@react-three/drei'
import { useStore } from '../store/useStore'
import CameraDirector from './CameraDirector'
import GyroScene from './scene1/GyroScene'
import AssemblyScene from './scene2/AssemblyScene'
import CrunchScene from './scene3/CrunchScene'

/** Background + fog follow the palette's background colour. */
function Atmosphere() {
  const bg = useStore((s) => s.palette.bg)
  const scene = useThree((s) => s.scene)
  useEffect(() => {
    scene.background = new THREE.Color(bg)
    scene.fog = new THREE.Fog(bg, 16, 42)
  }, [bg, scene])
  return null
}

/** Studio reflections built from light panels: no HDR download. */
function Studio() {
  const accent = useStore((s) => s.palette.accent)
  return (
    <Environment key={accent} resolution={128} frames={1}>
      <Lightformer form="rect" intensity={1.6} color="#fff1e0" position={[0, 4, 3]} scale={[6, 2, 1]} rotation-x={Math.PI / 2} />
      <Lightformer form="rect" intensity={1.4} color="#ffd6a8" position={[-5, 1, 2]} scale={[2, 5, 1]} rotation-y={Math.PI / 2} />
      <Lightformer form="rect" intensity={1.8} color={accent} position={[5, 0, -2]} scale={[2, 5, 1]} rotation-y={-Math.PI / 2} />
    </Environment>
  )
}

/** Fixed, full-screen WebGL stage behind the HTML overlay. */
export default function Experience({ tier, isMobile }) {
  const [dpr, setDpr] = useState(tier === 'low' ? 1.25 : 1.75)

  return (
    <div className="stage" aria-hidden="true">
      <Canvas
        dpr={[1, dpr]}
        camera={{ position: [0, 0.25, 7.6], fov: isMobile ? 40 : 32, near: 0.1, far: 40 }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping
          gl.toneMappingExposure = 1.1
        }}
      >
        <PerformanceMonitor onDecline={() => setDpr(1)} onIncline={() => setDpr(tier === 'low' ? 1.25 : 1.75)} />
        <AdaptiveDpr pixelated={false} />
        <Atmosphere />
        <ambientLight intensity={0.12} />
        <CameraDirector />
        <Suspense fallback={null}>
          <Studio />
          <GyroScene tier={tier} />
          <AssemblyScene tier={tier} />
          <CrunchScene tier={tier} />
        </Suspense>
      </Canvas>
    </div>
  )
}
