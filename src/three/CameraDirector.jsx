import { useMemo } from 'react'
import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { RANGES, easeInOut, range, story } from '../story/timeline'

// One framing per scene, matched to the reference compositions.
const SHOTS = {
  // straight-on, product left of the grill, text on the left half
  s1: { pos: [0, 0.35, 9.2], look: [0.2, -0.05, 0] },
  // raised: looking down at the pita on the silk
  s2: { pos: [0, 2.3, 7.4], look: [0, -0.35, 0] },
  // over the grill, wrap centred low, title above
  s3: { pos: [0, 2.7, 6.3], look: [0, 0.0, 0] },
}

const lerp3 = (out, a, b, t) => out.set(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t)

export default function CameraDirector() {
  const { camera, size } = useThree()
  const pos = useMemo(() => new THREE.Vector3(), [])
  const look = useMemo(() => new THREE.Vector3(), [])
  const tmpA = useMemo(() => new THREE.Vector3(), [])
  const smoothLook = useMemo(() => new THREE.Vector3(0, 0, 0), [])

  useFrame((state, dt) => {
    const p = story.p
    const t1 = easeInOut(range(p, ...RANGES.t1))
    const t2 = easeInOut(range(p, ...RANGES.t2))
    if (t2 > 0) {
      lerp3(pos, SHOTS.s2.pos, SHOTS.s3.pos, t2)
      lerp3(look, SHOTS.s2.look, SHOTS.s3.look, t2)
    } else {
      lerp3(pos, SHOTS.s1.pos, SHOTS.s2.pos, t1)
      lerp3(look, SHOTS.s1.look, SHOTS.s2.look, t1)
    }
    // slow push-ins inside each scene, like the reel's drifting camera
    const push = 0.35 * range(p, 0, RANGES.t1[0]) + 0.3 * range(p, RANGES.t1[1], RANGES.t2[0]) + 0.6 * range(p, RANGES.split[0], 1)
    pos.z -= push

    // portrait screens: back off so the subject fits, and push it below the copy
    const aspect = size.width / size.height
    if (aspect < 1) {
      const k = Math.min(1.7, 0.8 / aspect)
      tmpA.subVectors(pos, look).multiplyScalar(k)
      pos.copy(look).add(tmpA)
      look.y += 0.6 * k
      pos.y += 0.6 * k
    }

    // subtle pointer parallax
    pos.x += state.pointer.x * 0.25
    pos.y += state.pointer.y * 0.12

    const k = 1 - Math.exp(-dt * 5)
    camera.position.lerp(pos, k)
    smoothLook.lerp(look, k)
    camera.lookAt(smoothLook)
  })
  return null
}
