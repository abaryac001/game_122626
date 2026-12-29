import { useMemo } from 'react'
import * as THREE from 'three'

const STAR_COUNT = 400

/** Night sky: stars, moonlight, hemisphere fill, and distance fog. */
export default function NightEnvironment({
  fogColor = '#55628f',
  fogNear = 70,
  fogFar = 220,
}: {
  fogColor?: string
  fogNear?: number
  fogFar?: number
}) {
  const stars = useMemo(() => {
    const positions = new Float32Array(STAR_COUNT * 3)
    for (let i = 0; i < STAR_COUNT; i++) {
      const theta = Math.random() * Math.PI * 2
      const phi = Math.random() * Math.PI * 0.45
      const r = 180
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta)
      positions[i * 3 + 1] = r * Math.cos(phi) + 10
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta)
    }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    return geo
  }, [])

  return (
    <>
      <fog attach="fog" args={[fogColor, fogNear, fogFar]} />
      <hemisphereLight args={['#9aa8d0', '#5a4a33', 2.2]} />
      <ambientLight intensity={0.55} color="#8b9cc9" />
      <directionalLight
        position={[30, 50, -20]}
        intensity={2.2}
        color="#dfe6ff"
        castShadow={false}
      />
      <points geometry={stars}>
        <pointsMaterial size={0.7} color="#cdd8ff" sizeAttenuation transparent opacity={0.8} />
      </points>
      {/* moon */}
      <mesh position={[80, 90, -120]}>
        <sphereGeometry args={[6, 16, 16]} />
        <meshBasicMaterial color="#e8eeff" />
      </mesh>
    </>
  )
}
