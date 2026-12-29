import { useRef, type ReactNode } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { AnimalMorphId, MorphId, MonsterKind } from '../sim/types'
import { MORPHS } from '../sim/engine'

/** Syncs a group to a sim entity each frame. */
export function Actor({
  pos,
  children,
  y = 0,
  scale = 1,
}: {
  pos: { x: number; y?: number; z: number; yaw: number }
  children: ReactNode
  y?: number
  scale?: number
}) {
  const ref = useRef<THREE.Group>(null)
  useFrame(() => {
    if (!ref.current) return
    ref.current.position.set(pos.x, (pos.y ?? 0) + y, pos.z)
    ref.current.rotation.y = pos.yaw
  })
  return (
    <group ref={ref} scale={scale}>
      {children}
    </group>
  )
}

// ---------- Cat family (player morphs) ----------

const MORPH_COLORS: Record<AnimalMorphId, { body: string; belly: string; accent: string }> = {
  cat: { body: '#8d99ae', belly: '#e8e4da', accent: '#5b6472' },
  mongoose: { body: '#7a5c3e', belly: '#d9c9a8', accent: '#4a3a28' },
  parrot: { body: '#2e8b57', belly: '#7ec98f', accent: '#c0392b' },
  puppy: { body: '#c89b6d', belly: '#f0e0c8', accent: '#8a6238' },
}

export function CatMorph({ morph }: { morph: AnimalMorphId }) {
  const c = MORPH_COLORS[morph]
  const isParrot = morph === 'parrot'
  const isPuppy = morph === 'puppy'
  const legRefs = useRef<(THREE.Mesh | null)[]>([])
  const tailRefs = useRef<(THREE.Mesh | null)[]>([])
  const bodyRef = useRef<THREE.Group>(null)
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime()
    // walk cycle
    legRefs.current.forEach((leg, i) => {
      if (leg) leg.rotation.x = Math.sin(t * 9 + (i % 2) * Math.PI) * 0.45
    })
    // tail wag
    tailRefs.current.forEach((seg, i) => {
      if (seg) seg.rotation.y = Math.sin(t * 3.2 + i * 0.9) * 0.35
    })
    // breathing
    if (bodyRef.current) {
      const b = 1 + Math.sin(t * 2.2) * 0.02
      bodyRef.current.scale.set(1 / Math.sqrt(b), b, 1 / Math.sqrt(b))
    }
  })
  return (
    <group ref={bodyRef}>
      {/* haunches + body */}
      <mesh position={[0, 0.34, -0.12]} scale={[1.15, 0.9, 1]} castShadow>
        <sphereGeometry args={[0.24, 10, 8]} />
        <meshStandardMaterial color={c.body} roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.36, 0.1]} castShadow>
        <capsuleGeometry args={[0.21, 0.32, 4, 10]} />
        <meshStandardMaterial color={c.body} roughness={0.9} />
      </mesh>
      {/* chest ruff */}
      <mesh position={[0, 0.42, 0.26]}>
        <sphereGeometry args={[0.17, 8, 8]} />
        <meshStandardMaterial color={c.belly} roughness={0.9} />
      </mesh>
      {/* head group */}
      <group position={[0, 0.68, 0.32]}>
        <mesh castShadow>
          <sphereGeometry args={[0.21, 14, 10]} />
          <meshStandardMaterial color={c.body} roughness={0.85} />
        </mesh>
        {/* muzzle */}
        <mesh position={[0, -0.06, 0.15]} scale={[1.2, 0.8, 0.9]}>
          <sphereGeometry args={[0.09, 8, 8]} />
          <meshStandardMaterial color={c.belly} roughness={0.9} />
        </mesh>
        {/* nose */}
        <mesh position={[0, -0.02, 0.23]}>
          <sphereGeometry args={[0.025, 6, 6]} />
          <meshStandardMaterial color={isPuppy ? '#3a2a1a' : '#d96a7a'} roughness={0.6} />
        </mesh>
        {/* eyes with pupils */}
        {[-1, 1].map((s) => (
          <group key={s} position={[s * 0.085, 0.03, 0.17]}>
            <mesh>
              <sphereGeometry args={[0.04, 8, 8]} />
              <meshStandardMaterial color="#ffd75e" roughness={0.3} />
            </mesh>
            <mesh position={[0, 0, 0.028]}>
              <sphereGeometry args={[0.02, 6, 6]} />
              <meshBasicMaterial color="#111" />
            </mesh>
          </group>
        ))}
        {/* inner ears */}
        {[-1, 1].map((s) => (
          <mesh key={'i' + s} position={[s * 0.085, 0.15, 0.02]} rotation={[0.3, 0, s * -0.15]}>
            <coneGeometry args={[0.045, 0.1, 6]} />
            <meshStandardMaterial color="#e8a0a8" roughness={0.8} />
          </mesh>
        ))}
        {/* ears */}
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.11, 0.2, 0]} rotation={[0, 0, s * -0.35]}>
            <coneGeometry args={[0.07, isPuppy ? 0.12 : 0.18, 6]} />
            <meshStandardMaterial color={c.body} roughness={0.9} />
          </mesh>
        ))}
        {/* whiskers */}
        {[-1, 1].map((s) =>
          [0.02, -0.02].map((dy, j) => (
            <mesh
              key={`${s}-${j}`}
              position={[s * 0.2, -0.04 + dy, 0.14]}
              rotation={[0, 0, s * 1.35]}
            >
              <cylinderGeometry args={[0.003, 0.003, 0.18, 4]} />
              <meshBasicMaterial color="#ffffff" transparent opacity={0.5} />
            </mesh>
          )),
        )}
        {/* parrot beak + head feathers */}
        {isParrot && (
          <>
            <mesh position={[0, -0.08, 0.24]} rotation={[Math.PI / 2.3, 0, 0]}>
              <coneGeometry args={[0.045, 0.16, 6]} />
              <meshStandardMaterial color={c.accent} roughness={0.5} />
            </mesh>
            <mesh position={[0, 0.2, -0.08]}>
              <sphereGeometry args={[0.12, 8, 6, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
              <meshStandardMaterial color={c.accent} roughness={0.9} />
            </mesh>
          </>
        )}
      </group>
      {/* segmented tail — two wagging segments */}
      <group position={[0, 0.42, -0.5]} rotation={[0.9, 0, 0]}>
        <mesh
          ref={(el) => {
            tailRefs.current[0] = el
          }}
          position={[0, 0.12, 0]}
        >
          <cylinderGeometry args={[0.03, 0.045, 0.32, 6]} />
          <meshStandardMaterial color={c.body} roughness={0.9} />
        </mesh>
        <group position={[0, 0.3, -0.12]} rotation={[0.5, 0, 0]}>
          <mesh
            ref={(el) => {
              tailRefs.current[1] = el
            }}
          >
            <cylinderGeometry args={[0.02, 0.03, 0.3, 6]} />
            <meshStandardMaterial color={c.accent} roughness={0.9} />
          </mesh>
        </group>
      </group>
      {/* legs with paws */}
      {[
        [-0.13, 0.22],
        [0.13, 0.22],
        [-0.13, -0.2],
        [0.13, -0.2],
      ].map(([lx, lz], i) => (
        <group key={i} position={[lx, 0, lz]}>
          <mesh
            ref={(el) => {
              legRefs.current[i] = el
            }}
            position={[0, 0.14, 0]}
          >
            <cylinderGeometry args={[0.05, 0.042, 0.28, 6]} />
            <meshStandardMaterial color={c.accent} roughness={0.9} />
          </mesh>
          <mesh position={[0, 0.03, 0.01]}>
            <sphereGeometry args={[0.055, 8, 6]} />
            <meshStandardMaterial color={c.belly} roughness={0.9} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

// ---------- Monster morph forms (player transforms) ----------

/** Original monster designs the player can become via essence pickups. */
export function MonsterForm({ morph }: { morph: MorphId }) {
  if (morph === 'hound') return <HoundForm />
  if (morph === 'ghost') return <GhostForm />
  if (morph === 'owl') return <OwlForm />
  return null
}

function HoundForm() {
  // shadow wolf — bigger, leaner than the enemy hound
  const tailRef = useRef<THREE.Mesh>(null)
  const bodyRef = useRef<THREE.Group>(null)
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime()
    if (tailRef.current) tailRef.current.rotation.y = Math.sin(t * 4) * 0.4
    if (bodyRef.current) {
      const b = 1 + Math.sin(t * 2.5) * 0.015
      bodyRef.current.scale.set(1 / Math.sqrt(b), b, 1 / Math.sqrt(b))
    }
  })
  return (
    <group ref={bodyRef}>
      <mesh position={[0, 0.6, 0]} castShadow>
        <capsuleGeometry args={[0.26, 0.8, 4, 8]} />
        <meshStandardMaterial color="#2b2140" roughness={0.95} />
      </mesh>
      <group position={[0, 0.95, 0.55]}>
        <mesh castShadow>
          <sphereGeometry args={[0.26, 10, 8]} />
          <meshStandardMaterial color="#241b38" roughness={0.95} />
        </mesh>
        {/* snout */}
        <mesh position={[0, -0.08, 0.24]}>
          <coneGeometry args={[0.09, 0.3, 6]} />
          <meshStandardMaterial color="#1a1428" />
        </mesh>
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.11, 0.05, 0.2]}>
            <sphereGeometry args={[0.05, 6, 6]} />
            <meshBasicMaterial color="#c084fc" />
          </mesh>
        ))}
        {[-1, 1].map((s) => (
          <mesh key={'e' + s} position={[s * 0.16, 0.2, 0]}>
            <coneGeometry args={[0.06, 0.16, 6]} />
            <meshStandardMaterial color="#1a1428" />
          </mesh>
        ))}
      </group>
      {/* neck ruff */}
      <mesh position={[0, 0.82, 0.35]} rotation={[0.5, 0, 0]}>
        <coneGeometry args={[0.3, 0.4, 8]} />
        <meshStandardMaterial color="#1a1428" roughness={1} />
      </mesh>
      {/* back spikes */}
      {[-0.2, 0, 0.2].map((sz, i) => (
        <mesh key={i} position={[0, 0.78, sz - 0.1]} rotation={[-0.4, 0, 0]}>
          <coneGeometry args={[0.05, 0.16, 5]} />
          <meshStandardMaterial color="#3d2f63" roughness={0.8} />
        </mesh>
      ))}
      {[
        [-0.16, 0.35],
        [0.16, 0.35],
        [-0.16, -0.35],
        [0.16, -0.35],
      ].map(([lx, lz], i) => (
        <group key={i} position={[lx, 0, lz]}>
          <mesh position={[0, 0.3, 0]}>
            <cylinderGeometry args={[0.06, 0.05, 0.6, 6]} />
            <meshStandardMaterial color="#1a1428" roughness={1} />
          </mesh>
          {/* claws */}
          {[-0.04, 0.04].map((cx, j) => (
            <mesh key={j} position={[cx, 0.02, 0.06]} rotation={[1.2, 0, 0]}>
              <coneGeometry args={[0.015, 0.07, 4]} />
              <meshStandardMaterial color="#0d0a18" />
            </mesh>
          ))}
        </group>
      ))}
      <mesh
        ref={tailRef}
        position={[0, 0.85, -0.65]}
        rotation={[-0.7, 0, 0]}
      >
        <cylinderGeometry args={[0.03, 0.07, 0.8, 6]} />
        <meshStandardMaterial color="#2b2140" />
      </mesh>
    </group>
  )
}

function GhostForm() {
  // translucent wisp — floats, no legs
  const ref = useRef<THREE.Group>(null)
  useFrame(({ clock }) => {
    if (ref.current) {
      ref.current.position.y = 0.35 + Math.sin(clock.getElapsedTime() * 2.4) * 0.15
    }
  })
  return (
    <group ref={ref}>
      <mesh>
        <sphereGeometry args={[0.34, 12, 10]} />
        <meshStandardMaterial
          color="#a5f3fc"
          transparent
          opacity={0.45}
          roughness={0.2}
          emissive="#164e63"
          emissiveIntensity={0.6}
        />
      </mesh>
      {/* eyes */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.12, 0.08, 0.28]}>
          <sphereGeometry args={[0.05, 6, 6]} />
          <meshBasicMaterial color="#ecfeff" />
        </mesh>
      ))}
      {/* bright core */}
      <mesh>
        <sphereGeometry args={[0.16, 10, 8]} />
        <meshBasicMaterial color="#e0feff" />
      </mesh>
      {/* wispy tail */}
      <mesh position={[0, -0.3, -0.1]} rotation={[0.4, 0, 0]}>
        <coneGeometry args={[0.22, 0.7, 8]} />
        <meshStandardMaterial color="#a5f3fc" transparent opacity={0.35} />
      </mesh>
      {/* orbiting motes */}
      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[Math.cos(i * 2.1) * 0.45, Math.sin(i * 2.1) * 0.2, Math.sin(i * 2.1) * 0.45]}>
          <sphereGeometry args={[0.03, 6, 6]} />
          <meshBasicMaterial color="#67e8f9" transparent opacity={0.8} />
        </mesh>
      ))}
      <pointLight color="#67e8f9" intensity={2} distance={5} />
    </group>
  )
}

export function OwlForm() {
  const wingL = useRef<THREE.Mesh>(null)
  const wingR = useRef<THREE.Mesh>(null)
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime()
    const flap = Math.sin(t * 6) * 0.25
    if (wingL.current) wingL.current.rotation.z = 0.4 + flap
    if (wingR.current) wingR.current.rotation.z = -0.4 - flap
  })
  return (
    <group>
      {/* round body */}
      <mesh position={[0, 0.5, 0]} castShadow>
        <sphereGeometry args={[0.3, 12, 10]} />
        <meshStandardMaterial color="#6b4a8a" roughness={0.95} />
      </mesh>
      {/* belly */}
      <mesh position={[0, 0.42, 0.16]}>
        <sphereGeometry args={[0.2, 8, 8]} />
        <meshStandardMaterial color="#c9b8e0" roughness={0.95} />
      </mesh>
      {/* head */}
      <group position={[0, 0.85, 0.15]}>
        <mesh castShadow>
          <sphereGeometry args={[0.24, 10, 8]} />
          <meshStandardMaterial color="#7a5a9e" roughness={0.95} />
        </mesh>
        {/* big eyes */}
        {[-1, 1].map((s) => (
          <group key={s} position={[s * 0.1, 0.03, 0.2]}>
            <mesh>
              <sphereGeometry args={[0.08, 8, 8]} />
              <meshStandardMaterial color="#f5e9c9" />
            </mesh>
            <mesh position={[0, 0, 0.05]}>
              <sphereGeometry args={[0.04, 6, 6]} />
              <meshBasicMaterial color="#111" />
            </mesh>
          </group>
        ))}
        {/* beak */}
        <mesh position={[0, -0.05, 0.26]} rotation={[Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.05, 0.12, 6]} />
          <meshStandardMaterial color="#d9a441" />
        </mesh>
        {/* ear tufts */}
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.15, 0.22, 0]} rotation={[0, 0, s * -0.4]}>
            <coneGeometry args={[0.06, 0.18, 6]} />
            <meshStandardMaterial color="#5a3a75" />
          </mesh>
        ))}
      </group>
      {/* wings */}
      <mesh ref={wingL} position={[-0.3, 0.55, 0]} rotation={[0, 0, 0.4]}>
        <sphereGeometry args={[0.14, 8, 6]} />
        <meshStandardMaterial color="#5a3a75" roughness={0.95} />
      </mesh>
      <mesh ref={wingR} position={[0.3, 0.55, 0]} rotation={[0, 0, -0.4]}>
        <sphereGeometry args={[0.14, 8, 6]} />
        <meshStandardMaterial color="#5a3a75" roughness={0.95} />
      </mesh>
      {/* talons */}
      {[-1, 1].map((s) =>
        [-0.04, 0.04].map((cx, j) => (
          <mesh key={`${s}-${j}`} position={[s * 0.1 + cx, 0.02, 0.1]} rotation={[1.3, 0, 0]}>
            <coneGeometry args={[0.015, 0.08, 4]} />
            <meshStandardMaterial color="#8a6a2a" />
          </mesh>
        )),
      )}
    </group>
  )
}

// ---------- Enemy monsters (patrol/chase AI) ----------

export function MonsterMesh({ kind = 'hound' }: { kind?: MonsterKind }) {
  if (kind === 'wisp') return <WispMesh />
  if (kind === 'crawler') return <CrawlerMesh />
  return <ShadowHoundMesh />
}

function ShadowHoundMesh() {
  const eyeMat = useRef<THREE.MeshBasicMaterial>(null)
  useFrame(({ clock }) => {
    if (eyeMat.current) {
      const pulse = 0.7 + Math.sin(clock.getElapsedTime() * 6) * 0.3
      eyeMat.current.color.setRGB(1 * pulse, 0.15 * pulse, 0.1 * pulse)
    }
  })
  return (
    <group>
      {/* smoky body */}
      <mesh position={[0, 0.55, 0]} castShadow>
        <capsuleGeometry args={[0.3, 0.7, 4, 8]} />
        <meshStandardMaterial color="#1a1626" roughness={1} transparent opacity={0.92} />
      </mesh>
      {/* head */}
      <group position={[0, 0.85, 0.5]}>
        <mesh castShadow>
          <sphereGeometry args={[0.24, 10, 8]} />
          <meshStandardMaterial color="#141020" roughness={1} />
        </mesh>
        {/* ears */}
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.14, 0.22, 0]}>
            <coneGeometry args={[0.07, 0.2, 6]} />
            <meshStandardMaterial color="#0e0a18" />
          </mesh>
        ))}
        {/* glowing eyes */}
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.1, 0.05, 0.2]}>
            <sphereGeometry args={[0.045, 6, 6]} />
            <meshBasicMaterial ref={s === -1 ? eyeMat : undefined} color="#ff2a1a" />
          </mesh>
        ))}
      </group>
      {/* legs */}
      {[
        [-0.18, 0.28],
        [0.18, 0.28],
        [-0.18, -0.28],
        [0.18, -0.28],
      ].map(([lx, lz], i) => (
        <mesh key={i} position={[lx, 0.25, lz]}>
          <cylinderGeometry args={[0.06, 0.05, 0.5, 6]} />
          <meshStandardMaterial color="#120e1c" roughness={1} />
        </mesh>
      ))}
      {/* tail */}
      <mesh position={[0, 0.7, -0.55]} rotation={[-0.6, 0, 0]}>
        <cylinderGeometry args={[0.03, 0.06, 0.6, 6]} />
        <meshStandardMaterial color="#1a1626" roughness={1} />
      </mesh>
    </group>
  )
}

// ---------- Rival kid ----------

export function RivalMesh({ color }: { color: string }) {
  return (
    <group>
      {/* body */}
      <mesh position={[0, 0.55, 0]} castShadow>
        <capsuleGeometry args={[0.2, 0.4, 4, 8]} />
        <meshStandardMaterial color={color} roughness={0.85} />
      </mesh>
      {/* head */}
      <mesh position={[0, 1.0, 0]} castShadow>
        <sphereGeometry args={[0.19, 10, 8]} />
        <meshStandardMaterial color="#c98d5f" roughness={0.9} />
      </mesh>
      {/* hair */}
      <mesh position={[0, 1.12, -0.03]}>
        <sphereGeometry args={[0.17, 8, 6, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
        <meshStandardMaterial color="#1c1410" roughness={1} />
      </mesh>
      {/* cap */}
      <mesh position={[0, 1.16, 0.05]}>
        <cylinderGeometry args={[0.18, 0.18, 0.06, 10]} />
        <meshStandardMaterial color="#374151" />
      </mesh>
      {/* arms */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.26, 0.62, 0]} rotation={[0, 0, s * 0.5]}>
          <cylinderGeometry args={[0.05, 0.045, 0.4, 6]} />
          <meshStandardMaterial color={color} />
        </mesh>
      ))}
      {/* eyes */}
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.07, 1.02, 0.15]}>
          <mesh>
            <sphereGeometry args={[0.035, 8, 8]} />
            <meshStandardMaterial color="#fff" roughness={0.3} />
          </mesh>
          <mesh position={[0, 0, 0.025]}>
            <sphereGeometry args={[0.018, 6, 6]} />
            <meshBasicMaterial color="#1a1a2e" />
          </mesh>
        </group>
      ))}
      {/* nose + mouth */}
      <mesh position={[0, 0.95, 0.19]}>
        <sphereGeometry args={[0.025, 6, 6]} />
        <meshStandardMaterial color="#8a4a3a" />
      </mesh>
      {/* shoes */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.09, 0.04, 0.03]} scale={[1, 0.6, 1.4]}>
          <sphereGeometry args={[0.08, 8, 6]} />
          <meshStandardMaterial color="#f5f0e6" roughness={0.7} />
        </mesh>
      ))}
      {/* legs */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.09, 0.18, 0]}>
          <cylinderGeometry args={[0.06, 0.05, 0.36, 6]} />
          <meshStandardMaterial color="#2d3a55" />
        </mesh>
      ))}
    </group>
  )
}

function WispMesh() {
  // floating shadow-orb skirmisher
  const ref = useRef<THREE.Group>(null)
  useFrame(({ clock }) => {
    if (ref.current) {
      ref.current.position.y = 0.9 + Math.sin(clock.getElapsedTime() * 3 + 1) * 0.2
    }
  })
  return (
    <group ref={ref}>
      <mesh>
        <sphereGeometry args={[0.32, 10, 8]} />
        <meshStandardMaterial
          color="#3b2d5e"
          transparent
          opacity={0.85}
          emissive="#1e1b4b"
          emissiveIntensity={0.8}
          roughness={0.4}
        />
      </mesh>
      {/* jagged crown */}
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} position={[Math.cos(i * 1.7) * 0.18, 0.38, Math.sin(i * 1.7) * 0.18]}>
          <coneGeometry args={[0.06, 0.25, 5]} />
          <meshStandardMaterial color="#241a45" />
        </mesh>
      ))}
      {/* eyes */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.11, 0.02, 0.26]}>
          <sphereGeometry args={[0.05, 6, 6]} />
          <meshBasicMaterial color="#f0abfc" />
        </mesh>
      ))}
      {/* trail */}
      <mesh position={[0, -0.35, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[0.2, 0.6, 8]} />
        <meshStandardMaterial color="#2d2450" transparent opacity={0.6} />
      </mesh>
      <pointLight color="#a78bfa" intensity={2.5} distance={6} />
    </group>
  )
}

function CrawlerMesh() {
  // low, wide, many-eyed tracker
  return (
    <group>
      <mesh position={[0, 0.3, 0]} scale={[1.3, 0.7, 1.6]} castShadow>
        <sphereGeometry args={[0.4, 10, 8]} />
        <meshStandardMaterial color="#241d33" roughness={1} />
      </mesh>
      {/* eye cluster */}
      {[-0.15, 0, 0.15].map((ex, i) =>
        [-0.08, 0.08].map((ey, j) => (
          <mesh key={`${i}-${j}`} position={[ex, 0.42, 0.55 + ey * 0.4]}>
            <sphereGeometry args={[0.035, 6, 6]} />
            <meshBasicMaterial color={i === 1 ? '#fb923c' : '#f87171'} />
          </mesh>
        )),
      )}
      {/* legs */}
      {[
        [-0.35, 0.4],
        [0.35, 0.4],
        [-0.35, -0.4],
        [0.35, -0.4],
        [-0.5, 0],
        [0.5, 0],
      ].map(([lx, lz], i) => (
        <mesh key={i} position={[lx, 0.15, lz]} rotation={[0, 0, lx > 0 ? -0.3 : 0.3]}>
          <cylinderGeometry args={[0.04, 0.03, 0.3, 5]} />
          <meshStandardMaterial color="#171225" />
        </mesh>
      ))}
    </group>
  )
}

export function morphScale(m: MorphId): number {
  return MORPHS[m].scale
}
