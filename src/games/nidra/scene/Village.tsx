import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { VILLAGE } from '../map/village'
import type { GameState } from '../sim/types'

const ROOF = '#4a3220'
const TRUNK = '#3d2b1c'
const LEAF = '#4a7a44'

function Building({ b }: { b: (typeof VILLAGE.buildings)[number] }) {
  return (
    <group position={[b.x, 0, b.z]}>
      <mesh position={[0, b.h / 2, 0]} castShadow>
        <boxGeometry args={[b.w, b.h, b.d]} />
        <meshStandardMaterial color={b.color} roughness={0.9} />
      </mesh>
      {/* pyramid roof */}
      <mesh position={[0, b.h + b.w * 0.18, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[Math.max(b.w, b.d) * 0.72, b.w * 0.36, 4]} />
        <meshStandardMaterial color={ROOF} roughness={0.95} />
      </mesh>
      {/* warm windows */}
      {[-b.w / 4, b.w / 4].map((wx) => (
        <mesh key={wx} position={[wx, b.h * 0.55, b.d / 2 + 0.02]}>
          <planeGeometry args={[0.9, 1.1]} />
          <meshBasicMaterial color="#ffb45e" />
        </mesh>
      ))}
      {/* door */}
      <mesh position={[0, 0.9, b.d / 2 + 0.02]}>
        <planeGeometry args={[1.2, 1.8]} />
        <meshBasicMaterial color="#2a1c10" />
      </mesh>
    </group>
  )
}

function Tree({ x, z }: { x: number; z: number }) {
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, 1.2, 0]} castShadow>
        <cylinderGeometry args={[0.25, 0.4, 2.4, 7]} />
        <meshStandardMaterial color={TRUNK} roughness={1} />
      </mesh>
      <mesh position={[0, 3.4, 0]} castShadow>
        <sphereGeometry args={[1.7, 10, 8]} />
        <meshStandardMaterial color={LEAF} roughness={1} />
      </mesh>
      <mesh position={[0.8, 4.3, 0.4]} castShadow>
        <sphereGeometry args={[1.1, 8, 6]} />
        <meshStandardMaterial color={LEAF} roughness={1} />
      </mesh>
    </group>
  )
}

function Well({ x, z }: { x: number; z: number }) {
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, 0.5, 0]} castShadow>
        <cylinderGeometry args={[1.6, 1.8, 1, 10]} />
        <meshStandardMaterial color="#5a5f6e" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.95, 0]}>
        <cylinderGeometry args={[1.3, 1.3, 0.2, 10]} />
        <meshStandardMaterial color="#10131c" roughness={1} />
      </mesh>
      {[-1.4, 1.4].map((px) => (
        <mesh key={px} position={[px, 1.6, 0]}>
          <cylinderGeometry args={[0.08, 0.08, 2.2, 6]} />
          <meshStandardMaterial color={TRUNK} />
        </mesh>
      ))}
      <mesh position={[0, 2.7, 0]} rotation={[0, 0, Math.PI / 4]}>
        <boxGeometry args={[3.4, 0.12, 2]} />
        <meshStandardMaterial color={ROOF} />
      </mesh>
    </group>
  )
}

function HideBush({ x, z }: { x: number; z: number }) {
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, 0.7, 0]} castShadow>
        <sphereGeometry args={[1.5, 9, 7]} />
        <meshStandardMaterial color="#2c4a26" roughness={1} />
      </mesh>
      <mesh position={[1, 0.5, 0.6]} castShadow>
        <sphereGeometry args={[1, 8, 6]} />
        <meshStandardMaterial color="#26411f" roughness={1} />
      </mesh>
      <mesh position={[-0.9, 0.55, -0.5]} castShadow>
        <sphereGeometry args={[0.9, 8, 6]} />
        <meshStandardMaterial color="#33522a" roughness={1} />
      </mesh>
    </group>
  )
}

function LanternPost({ x, z }: { x: number; z: number }) {
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, 1.4, 0]}>
        <cylinderGeometry args={[0.06, 0.08, 2.8, 6]} />
        <meshStandardMaterial color={TRUNK} />
      </mesh>
      <mesh position={[0, 2.9, 0]}>
        <sphereGeometry args={[0.22, 8, 8]} />
        <meshBasicMaterial color="#ffcf7d" />
      </mesh>
      <pointLight position={[0, 2.9, 0]} color="#ffb45e" intensity={6} distance={12} decay={2} />
    </group>
  )
}

/** The smoke machine the player must stop — big silo + chimney. */
function SmokeMachine({ powered }: { powered: boolean }) {
  const smoke = useRef<THREE.Group>(null)
  useFrame(({ clock }) => {
    if (!smoke.current) return
    const t = clock.getElapsedTime()
    smoke.current.children.forEach((c, i) => {
      const cycle = (t * 0.4 + i * 0.33) % 1
      c.position.y = 8 + cycle * 10
      c.position.x = Math.sin(t + i) * (0.5 + cycle)
      const m = (c as THREE.Mesh).material as THREE.MeshBasicMaterial
      m.opacity = (1 - cycle) * 0.5
    })
  })
  return (
    <group position={[-34, 0, -34]}>
      <mesh position={[0, 2.5, 0]} castShadow>
        <cylinderGeometry args={[2.2, 2.6, 5, 12]} />
        <meshStandardMaterial color="#3a3f4d" roughness={0.8} metalness={0.3} />
      </mesh>
      <mesh position={[0, 6.5, 0]}>
        <cylinderGeometry args={[0.7, 0.9, 3, 10]} />
        <meshStandardMaterial color="#2c303c" roughness={0.8} metalness={0.3} />
      </mesh>
      <mesh position={[0, 8.2, 0]}>
        <sphereGeometry args={[0.5, 8, 8]} />
        <meshBasicMaterial color={powered ? '#4ade80' : '#f87171'} />
      </mesh>
      <pointLight
        position={[0, 8.2, 0]}
        color={powered ? '#4ade80' : '#f87171'}
        intensity={powered ? 4 : 10}
        distance={16}
      />
      {/* smoke puffs */}
      <group ref={smoke}>
        {[0, 1, 2, 3, 4].map((i) => (
          <mesh key={i} position={[0, 8, 0]}>
            <sphereGeometry args={[0.8 + i * 0.15, 8, 8]} />
            <meshBasicMaterial color={powered ? '#9ca3af' : '#7f1d1d'} transparent opacity={0.4} />
          </mesh>
        ))}
      </group>
    </group>
  )
}

export default function Village({ sim }: { sim: React.MutableRefObject<GameState> }) {
  return (
    <group>
      {/* ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
        <planeGeometry args={[90, 90]} />
        <meshStandardMaterial color="#46602f" roughness={1} />
      </mesh>
      {/* dirt paths (cross) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]} receiveShadow>
        <planeGeometry args={[76, 5]} />
        <meshStandardMaterial color="#6b543a" roughness={1} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]} receiveShadow>
        <planeGeometry args={[5, 76]} />
        <meshStandardMaterial color="#6b543a" roughness={1} />
      </mesh>
      {/* central plaza */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0]} receiveShadow>
        <circleGeometry args={[6, 24]} />
        <meshStandardMaterial color="#7a6142" roughness={1} />
      </mesh>

      {VILLAGE.buildings.map((b, i) => (
        <Building key={i} b={b} />
      ))}
      {VILLAGE.trees.map((t, i) => (
        <Tree key={i} x={t.x} z={t.z} />
      ))}
      {VILLAGE.wells.map((w, i) => (
        <Well key={i} x={w.x} z={w.z} />
      ))}
      {VILLAGE.hideSpots.map((h, i) => (
        <HideBush key={i} x={h.x} z={h.z} />
      ))}
      {/* lanterns along paths */}
      <LanternPost x={-8} z={8} />
      <LanternPost x={8} z={8} />
      <LanternPost x={-8} z={-8} />
      <LanternPost x={8} z={-8} />
      <SmokeMachineLive sim={sim} />
    </group>
  )
}

function SmokeMachineLive({ sim }: { sim: React.MutableRefObject<GameState> }) {
  const powered = sim.current.consoles.every((c) => c.powered)
  return <SmokeMachine powered={powered} />
}
