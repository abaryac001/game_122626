import { Canvas } from '@react-three/fiber'
import type { ReactNode } from 'react'
import { dprFor, useQuality } from './quality'

interface Props {
  children: ReactNode
  camera?: { position: [number, number, number]; fov?: number }
  /** fog color/density for atmosphere; games can also set their own */
  background?: string
}

export default function GameCanvas({ children, camera, background = '#0b1020' }: Props) {
  const quality = useQuality()
  return (
    <Canvas
      shadows={quality !== 'low'}
      dpr={dprFor(quality)}
      camera={{
        fov: camera?.fov ?? 60,
        near: 0.1,
        far: 400,
        position: camera?.position ?? [0, 6, 12],
      }}
      gl={{ antialias: quality !== 'low', powerPreference: 'high-performance' }}
      style={{ width: 'min(960px, 96vw)', height: 'min(600px, 70vh)', touchAction: 'none' }}
    >
      <color attach="background" args={[background]} />
      {children}
    </Canvas>
  )
}
