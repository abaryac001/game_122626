import { useFrame } from '@react-three/fiber'

/** Calls tick(dt) every rendered frame. dt clamped to 50ms. */
export default function SimLoop({ tick }: { tick: (dt: number) => void }) {
  useFrame((_, delta) => {
    tick(Math.min(delta, 0.05))
  })
  return null
}
