import type { CharacterBody } from '../../../games3d/sim/character'
import type { Collider } from '../../../games3d/types'

export type Phase = 'idle' | 'playing' | 'gameover'
export type MonsterState = 'patrol' | 'chase' | 'search' | 'return'
export type RivalState = 'seek' | 'carry' | 'install'
export type MorphId =
  | 'cat'
  | 'mongoose'
  | 'parrot'
  | 'puppy'
  | 'hound'
  | 'ghost'
  | 'owl'
export type MonsterKind = 'hound' | 'wisp' | 'crawler'
export type MonsterMorphId = 'hound' | 'ghost' | 'owl'
export type AnimalMorphId = Exclude<MorphId, MonsterMorphId>
export function isMonsterMorph(m: MorphId): m is MonsterMorphId {
  return m === 'hound' || m === 'ghost' || m === 'owl'
}
export type Outcome = 'win' | 'lose' | 'timeout'

export interface Vec2 {
  x: number
  z: number
}

export interface PlayerState extends CharacterBody {
  morph: MorphId
  carrying: boolean
}

export interface Monster {
  kind: MonsterKind
  x: number
  z: number
  yaw: number
  state: MonsterState
  wpA: Vec2
  wpB: Vec2
  wpTarget: Vec2
  lastSeen: Vec2 | null
  loseTimer: number
  searchTimer: number
  phase: number
}

export interface Rival {
  id: number
  name: string
  body: CharacterBody
  state: RivalState
  carrying: boolean
  powered: number
  path: Vec2[]
  pathI: number
  targetPos: Vec2 | null
  installT: number
  color: string
}

export interface Battery {
  id: number
  x: number
  z: number
  active: boolean
}

export interface AnimalPickup {
  id: number
  x: number
  z: number
  morph: MorphId
  active: boolean
  respawnT?: number
}

export interface ConsoleObj {
  id: number
  x: number
  z: number
  powered: boolean
}

export interface GameState {
  phase: Phase
  timeLeft: number
  player: PlayerState
  cam: { yaw: number; pitch: number }
  monsters: Monster[]
  rivals: Rival[]
  batteries: Battery[]
  animals: AnimalPickup[]
  consoles: ConsoleObj[]
  colliders: Collider[]
  bounds: { minX: number; maxX: number; minZ: number; maxZ: number }
  hideSpots: Vec2[]
  hidden: boolean
  score: { consoles: number; batteries: number; morphs: number }
  best: number
  outcome: Outcome | null
  message: string
  batteryTimer: number
  stats: { caught: boolean }
}

export const ROUND_TIME = 150
export const CONSOLES_NEEDED = 4
export const MAX_ACTIVE_BATTERIES = 5
export const BATTERY_RESPAWN_MS = 6000
export const INTERACT_DIST = 1.8
export const CATCH_DIST = 0.9
export const HIDE_DIST = 1.6
export const MONSTER_SPEED = 3.4
export const MONSTER_SIGHT = 14
export const MONSTER_FOV = Math.PI * 0.7
export const LOSE_SIGHT_GRACE = 3
export const SEARCH_TIME = 4
