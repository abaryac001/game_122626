import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useGLTF } from '@react-three/drei'
import { SkeletonUtils } from 'three-stdlib'
import type { AnimalMorphId, MorphId, MonsterKind } from '../sim/types'
import { OwlForm } from './Characters'

/**
 * Maps each morph/enemy to a CC0 Quaternius GLB (see assets/MANIFEST.md).
 * Clip names are matched by substring against the file's animation list.
 */
interface ModelDef {
  url: string
  /** target world height after normalization */
  height: number
  idle: string[]
  walk: string[]
  run: string[]
  air: string[]
  /** extra yaw offset if the model faces backwards */
  face?: number
  /** hover/bob amplitude for non-walking models */
  hover?: number
}

const BASE = '/kautuka/assets/nidra/'

const MORPH_MODELS: Record<AnimalMorphId, ModelDef> = {
  cat: {
    url: BASE + 'cat.glb', height: 0.85,
    idle: ['Idle'], walk: ['Walk'], run: ['Run'], air: ['Jump'],
  },
  mongoose: {
    url: BASE + 'mongoose.glb', height: 0.6,
    idle: ['Idle'], walk: ['Walk'], run: ['Gallop'], air: ['Gallop_Jump', 'Jump'],
  },
  parrot: {
    url: BASE + 'bird.glb', height: 0.55, hover: 0.12,
    idle: [], walk: [], run: [], air: [],
  },
  puppy: {
    url: BASE + 'puppy.glb', height: 0.75,
    idle: ['Idle'], walk: ['Walk'], run: ['Gallop'], air: ['Gallop_Jump', 'Jump'],
  },
}

const MONSTER_MORPH_MODELS: Record<'hound' | 'ghost', ModelDef> = {
  hound: {
    url: BASE + 'wolf.glb', height: 1.15,
    idle: ['Idle'], walk: ['Walk'], run: ['Gallop'], air: ['Gallop_Jump', 'Jump'],
  },
  ghost: {
    url: BASE + 'ghost.glb', height: 0.9, hover: 0.15,
    idle: ['Flying_Idle'], walk: ['Fast_Flying'], run: ['Fast_Flying'], air: ['Fast_Flying'],
  },
}

const ENEMY_MODELS: Record<MonsterKind, ModelDef> = {
  hound: {
    url: BASE + 'wolf.glb', height: 1.0,
    idle: ['Idle'], walk: ['Walk'], run: ['Gallop'], air: ['Gallop_Jump', 'Jump'],
  },
  wisp: {
    url: BASE + 'ghost.glb', height: 0.85, hover: 0.2,
    idle: ['Flying_Idle'], walk: ['Fast_Flying'], run: ['Fast_Flying'], air: ['Fast_Flying'],
  },
  crawler: {
    url: BASE + 'spider.glb', height: 0.7,
    idle: ['Spider_Idle'], walk: ['Spider_Walk'], run: ['Spider_Walk'], air: ['Spider_Jump'],
  },
}

const RIVAL_MODELS = [
  { url: BASE + 'rival_rogue.glb', height: 1.35 },
  { url: BASE + 'rival_mage.glb', height: 1.35 },
]
const RIVAL_CLIPS = { idle: ['Idle'], walk: ['Walking_A'], run: ['Running_A'], air: ['Jump_Idle'] }

interface Props {
  url: string
  height: number
  clips: { idle: string[]; walk: string[]; run: string[]; air: string[] }
  airborne?: boolean
  hover?: number
  face?: number
}

/** A rigged GLB actor: auto idle/walk/run/air by measured speed, normalized to `height`. */
export function AnimatedActor({
  url, height, clips, airborne = false, hover = 0, face = 0,
}: Props) {
  const { scene, animations } = useGLTF(url)
  const root = useRef<THREE.Group>(null)
  const lastPos = useRef(new THREE.Vector3())
  const haveLast = useRef(false)
  const mixer = useRef<THREE.AnimationMixer | null>(null)
  const actions = useRef<Map<string, THREE.AnimationAction>>(new Map())
  const current = useRef<THREE.AnimationAction | null>(null)

  const model = useMemo(() => {
    const clone = SkeletonUtils.clone(scene) as THREE.Group
    clone.updateMatrixWorld(true)
    // normalize: scale so bbox height == `height`, feet at y=0
    const box = new THREE.Box3().setFromObject(clone)
    const size = box.getSize(new THREE.Vector3())
    const s = size.y > 0.001 ? height / size.y : 1
    clone.scale.setScalar(s)
    clone.position.y = -box.min.y * s
    return clone
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scene, height])

  useMemo(() => {
    mixer.current = new THREE.AnimationMixer(model)
    actions.current.clear()
    for (const clip of animations) {
      const name = clip.name
      // check air first: 'Gallop_Jump'/'Jump_ToIdle' must not land in walk/run/idle
      for (const key of ['air', 'idle', 'walk', 'run'] as const) {
        if (clips[key].some((c) => name.includes(c))) {
          if (!actions.current.has(key)) {
            actions.current.set(key, mixer.current.clipAction(clip))
          }
          break
        }
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [model, animations])

  useFrame((_, dt) => {
    const g = root.current
    if (!g) return
    mixer.current?.update(dt)

    // measure world-space speed for gait selection
    const wp = g.getWorldPosition(new THREE.Vector3())
    let speed = 0
    if (haveLast.current) speed = wp.distanceTo(lastPos.current) / Math.max(dt, 1e-4)
    lastPos.current.copy(wp)
    haveLast.current = true

    const key = airborne ? 'air'
      : speed < 0.4 ? 'idle'
      : speed > 2.4 ? 'run'
      : 'walk'
    const next = actions.current.get(key)
      ?? actions.current.get('walk')
      ?? actions.current.get('run')
      ?? actions.current.get('idle')
      ?? actions.current.get('air')
    if (next && next !== current.current) {
      next.reset().fadeIn(0.18).play()
      current.current?.fadeOut(0.18)
      current.current = next
    }
    // hover bob for flyers / static birds
    if (hover > 0) {
      g.position.y = Math.sin(performance.now() / 400) * hover
    }
  })

  return (
    <group ref={root} rotation={[0, face, 0]}>
      <primitive object={model} />
    </group>
  )
}

// ---------- public wrappers ----------

/** Player/rival-facing morph model. `morph === 'owl'` keeps the primitive form. */
export function MorphModel({ morph, airborne }: { morph: MorphId; airborne?: boolean }) {
  if (morph === 'owl') {
    return (
      <group position={[0, airborne ? 0.4 : 0, 0]}>
        <OwlForm />
      </group>
    )
  }
  if (morph === 'hound' || morph === 'ghost') {
    const d = MONSTER_MORPH_MODELS[morph]
    return <AnimatedActor url={d.url} height={d.height} clips={d} airborne={airborne} hover={d.hover} />
  }
  const d = MORPH_MODELS[morph as AnimalMorphId]
  return <AnimatedActor url={d.url} height={d.height} clips={d} airborne={airborne} hover={d.hover} />
}

export function EnemyModel({ kind, airborne }: { kind: MonsterKind; airborne?: boolean }) {
  const d = ENEMY_MODELS[kind]
  return <AnimatedActor url={d.url} height={d.height} clips={d} airborne={airborne} hover={d.hover} />
}

export function RivalModel({ id, airborne }: { id: number; airborne?: boolean }) {
  const d = RIVAL_MODELS[id % RIVAL_MODELS.length]
  return <AnimatedActor url={d.url} height={d.height} clips={RIVAL_CLIPS} airborne={airborne} />
}

export function BatteryModel() {
  const { scene } = useGLTF(BASE + 'battery.glb')
  const model = useMemo(() => {
    const clone = SkeletonUtils.clone(scene) as THREE.Group
    clone.updateMatrixWorld(true)
    const box = new THREE.Box3().setFromObject(clone)
    const size = box.getSize(new THREE.Vector3())
    const s = size.y > 0.001 ? 0.5 / size.y : 1
    clone.scale.setScalar(s)
    clone.position.y = -box.min.y * s
    return clone
  }, [scene])
  return <primitive object={model} />
}
