import { useFrame } from '@react-three/fiber'
import { useRef, type MutableRefObject } from 'react'
import * as THREE from 'three'

interface Props {
  /** world position to follow (read every frame) */
  target: MutableRefObject<{ x: number; y: number; z: number }>
  /** camera yaw/pitch state owned by the game sim */
  cam: MutableRefObject<{ yaw: number; pitch: number }>
  distance?: number
  height?: number
}

const tmp = new THREE.Vector3()

/** Third-person chase camera: orbits target by cam yaw/pitch with smoothing. */
export default function ThirdPersonCamera({
  target,
  cam,
  distance = 7,
  height = 3,
}: Props) {
  const smooth = useRef(new THREE.Vector3())
  const initialized = useRef(false)

  useFrame(({ camera }, dt) => {
    const t = target.current
    const desired = tmp.set(
      t.x - Math.sin(cam.current.yaw) * distance * Math.cos(cam.current.pitch),
      t.y + height + Math.sin(cam.current.pitch) * distance,
      t.z - Math.cos(cam.current.yaw) * distance * Math.cos(cam.current.pitch),
    )
    if (!initialized.current) {
      smooth.current.copy(desired)
      initialized.current = true
    } else {
      const k = 1 - Math.exp(-8 * dt)
      smooth.current.lerp(desired, k)
    }
    camera.position.copy(smooth.current)
    camera.lookAt(t.x, t.y + 1.2, t.z)
  })
  return null
}
