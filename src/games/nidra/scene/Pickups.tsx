import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { GameState } from '../sim/types'
import { isMonsterMorph } from '../sim/types'
import { MorphModel, BatteryModel } from './Models'

function Bob({ children, speed = 2, amp = 0.15 }: { children: React.ReactNode; speed?: number; amp?: number }) {
  const ref = useRef<THREE.Group>(null)
  useFrame(({ clock }) => {
    if (ref.current) ref.current.position.y = Math.sin(clock.getElapsedTime() * speed) * amp
  })
  return <group ref={ref}>{children}</group>
}

function BatteryMesh() {
  return <BatteryModel />
}

function ConsoleMesh({ powered }: { powered: boolean }) {
  return (
    <group>
      <mesh position={[0, 0.5, 0]} castShadow>
        <boxGeometry args={[0.7, 1, 0.5]} />
        <meshStandardMaterial color="#374151" roughness={0.8} metalness={0.3} />
      </mesh>
      <mesh position={[0, 1.15, 0]} rotation={[-0.4, 0, 0]}>
        <boxGeometry args={[0.8, 0.5, 0.08]} />
        <meshStandardMaterial color="#111827" roughness={0.5} />
      </mesh>
      <mesh position={[0, 1.15, 0.05]} rotation={[-0.4, 0, 0]}>
        <planeGeometry args={[0.66, 0.36]} />
        <meshBasicMaterial color={powered ? '#4ade80' : '#f87171'} />
      </mesh>
      {powered && <pointLight color="#4ade80" intensity={3} distance={6} position={[0, 1.4, 0]} />}
    </group>
  )
}

export default function Pickups({ sim }: { sim: React.MutableRefObject<GameState> }) {
  const s = sim.current
  return (
    <group>
      {s.batteries
        .filter((b) => b.active)
        .map((b) => (
          <group key={b.id} position={[b.x, 0.6, b.z]}>
            <Bob>
              <BatteryMesh />
            </Bob>
          </group>
        ))}
      {s.animals
        .filter((a) => a.active)
        .map((a) => (
          <group key={a.id} position={[a.x, 0, a.z]} rotation={[0, a.id * 1.3, 0]}>
            <Bob speed={1.6} amp={0.08}>
              <group scale={0.55} position={[0, 0.15, 0]}>
                <MorphModel morph={a.morph} />
              </group>
            </Bob>
            {/* soft glow ring so pickups read at night */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
              <ringGeometry args={[0.7, 0.9, 20]} />
              <meshBasicMaterial
                color={isMonsterMorph(a.morph) ? '#f87171' : '#a78bfa'}
                transparent
                opacity={0.35}
                side={THREE.DoubleSide}
              />
            </mesh>
          </group>
        ))}
      {s.consoles.map((c) => (
        <group key={c.id} position={[c.x, 0, c.z]} rotation={[0, Math.atan2(-c.x, -c.z), 0]}>
          <ConsoleMesh powered={c.powered} />
        </group>
      ))}
    </group>
  )
}
