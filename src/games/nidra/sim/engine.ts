import {
  DEFAULT_TUNING,
  updateCharacter,
  type CharacterTuning,
} from '../../../games3d/sim/character'
import { segmentBlocked } from '../../../games3d/world/colliders'
import type { InputState } from '../../../games3d/types'
import { VILLAGE, buildColliders } from '../map/village'
import {
  BATTERY_RESPAWN_MS,
  CATCH_DIST,
  CONSOLES_NEEDED,
  HIDE_DIST,
  INTERACT_DIST,
  LOSE_SIGHT_GRACE,
  MAX_ACTIVE_BATTERIES,
  MONSTER_FOV,
  ROUND_TIME,
  SEARCH_TIME,
  type GameState,
  type MonsterKind,
  type MorphId,
  type Monster,
  type Rival,
  type Vec2,
} from './types'

export const MORPHS: Record<
  MorphId,
  { label: string; tuning: Partial<CharacterTuning>; scale: number; trait?: string }
> = {
  cat: { label: 'Cat', tuning: {}, scale: 1 },
  mongoose: { label: 'Mongoose', tuning: { speed: 6.4, jumpVel: 8.5, turnSpeed: 14 }, scale: 0.6 },
  parrot: { label: 'Parrot', tuning: { speed: 4.6, jumpVel: 11, turnSpeed: 10 }, scale: 0.7 },
  puppy: { label: 'Puppy', tuning: { speed: 5.6, jumpVel: 8, turnSpeed: 12 }, scale: 0.85 },
  // monster essences
  hound: { label: 'Shadow Hound', tuning: { speed: 6.2, jumpVel: 8.5, turnSpeed: 13 }, scale: 1.15, trait: 'monsters will not chase you' },
  ghost: { label: 'Ghost Wisp', tuning: { speed: 4.4, jumpVel: 10, turnSpeed: 9 }, scale: 0.8, trait: 'invisible to monsters' },
  owl: { label: 'Night Owl', tuning: { speed: 4.2, jumpVel: 13, turnSpeed: 9 }, scale: 0.9, trait: 'huge jump' },
}

const KIND_STATS: Record<MonsterKind, { speed: number; sight: number }> = {
  hound: { speed: 3.4, sight: 14 },
  wisp: { speed: 4.6, sight: 9 }, // fast skirmisher, nearsighted
  crawler: { speed: 3.0, sight: 20 }, // slow tracker, wide sight
}

const RIVAL_NAMES = ['Chintu', 'Golu', 'Pappu']
const RIVAL_COLORS = ['#f59e0b', '#38bdf8', '#f472b6']
const RIVAL_SPEED = 3.8

function dist2(ax: number, az: number, bx: number, bz: number) {
  return Math.hypot(ax - bx, az - bz)
}

function angleDiff(a: number, b: number) {
  let d = a - b
  while (d > Math.PI) d -= Math.PI * 2
  while (d < -Math.PI) d += Math.PI * 2
  return d
}

// ---------- waypoint pathfinding (BFS on the village graph) ----------

function nearestNode(p: Vec2): number {
  let best = 0
  let bd = Infinity
  VILLAGE.waypointNodes.forEach((n, i) => {
    const d = dist2(p.x, p.z, n.x, n.z)
    if (d < bd) {
      bd = d
      best = i
    }
  })
  return best
}

function findPath(from: Vec2, to: Vec2): Vec2[] {
  const nodes = VILLAGE.waypointNodes
  const adj: number[][] = nodes.map(() => [])
  for (const [a, b] of VILLAGE.waypointEdges) {
    adj[a].push(b)
    adj[b].push(a)
  }
  const start = nearestNode(from)
  const goal = nearestNode(to)
  if (start === goal) return [to]
  const prev = new Array<number>(nodes.length).fill(-1)
  const seen = new Array<boolean>(nodes.length).fill(false)
  const q = [start]
  seen[start] = true
  while (q.length) {
    const cur = q.shift()!
    if (cur === goal) break
    for (const nb of adj[cur]) {
      if (!seen[nb]) {
        seen[nb] = true
        prev[nb] = cur
        q.push(nb)
      }
    }
  }
  if (prev[goal] === -1 && goal !== start) return [to] // unreachable: go direct
  const path: Vec2[] = []
  for (let n = goal; n !== -1 && n !== start; n = prev[n]) {
    path.unshift({ ...nodes[n] })
  }
  path.push({ ...to })
  return path
}

// ---------- setup ----------

function makeMonster(path: { a: Vec2; b: Vec2; kind?: MonsterKind }, i: number): Monster {
  return {
    kind: path.kind ?? 'hound',
    x: path.a.x,
    z: path.a.z,
    yaw: 0,
    state: 'patrol',
    wpA: { ...path.a },
    wpB: { ...path.b },
    wpTarget: { ...path.b },
    lastSeen: null,
    loseTimer: 0,
    searchTimer: 0,
    phase: i * 2.1,
  }
}

function makeRival(i: number, spawn: Vec2): Rival {
  return {
    id: i,
    name: RIVAL_NAMES[i] ?? `Rival ${i}`,
    body: {
      x: spawn.x + i * 1.5,
      y: 0,
      z: spawn.z,
      yaw: 0,
      vy: 0,
      grounded: true,
    },
    state: 'seek',
    carrying: false,
    powered: 0,
    path: [],
    pathI: 0,
    targetPos: null,
    installT: 0,
    color: RIVAL_COLORS[i % RIVAL_COLORS.length],
  }
}

function spawnBatteries(s: GameState) {
  const inactive = VILLAGE.batterySpawns
  let id = s.batteries.length
  for (const sp of inactive) {
    if (s.batteries.filter((b) => b.active).length >= MAX_ACTIVE_BATTERIES) break
    if (!s.batteries.some((b) => b.x === sp.x && b.z === sp.z)) {
      s.batteries.push({ id: id++, x: sp.x, z: sp.z, active: true })
    }
  }
}

export function createGame(best = 0): GameState {
  const s: GameState = {
    phase: 'idle',
    timeLeft: ROUND_TIME,
    player: {
      x: VILLAGE.playerSpawn.x,
      y: 0,
      z: VILLAGE.playerSpawn.z,
      yaw: Math.PI,
      vy: 0,
      grounded: true,
      morph: 'cat',
      carrying: false,
    },
    cam: { yaw: Math.PI, pitch: 0.35 },
    monsters: VILLAGE.monsterPaths.map(makeMonster),
    rivals: [makeRival(0, VILLAGE.rivalSpawn), makeRival(1, { x: VILLAGE.rivalSpawn.x - 2, z: VILLAGE.rivalSpawn.z - 1 })],
    batteries: [],
    animals: VILLAGE.animalSpawns.map((a, i) => ({
      id: i,
      x: a.x,
      z: a.z,
      morph: a.morph as MorphId,
      active: true,
    })),
    consoles: VILLAGE.consoles.map((c, i) => ({ id: i, x: c.x, z: c.z, powered: false })),
    colliders: buildColliders(),
    bounds: VILLAGE.bounds,
    hideSpots: VILLAGE.hideSpots.map((h) => ({ ...h })),
    hidden: false,
    score: { consoles: 0, batteries: 0, morphs: 0 },
    best,
    outcome: null,
    message: '',
    batteryTimer: 0,
    stats: { caught: false },
  }
  return s
}

export function startRound(s: GameState) {
  const fresh = createGame(s.best)
  Object.assign(s, fresh)
  s.phase = 'playing'
  s.message = 'Power the consoles before time runs out!'
  spawnBatteries(s)
}

function endRound(s: GameState, outcome: GameState['outcome'], message: string) {
  s.phase = 'gameover'
  s.outcome = outcome
  s.message = message
  const total =
    s.score.consoles * 100 + s.score.batteries * 15 + s.score.morphs * 20
  if (total > s.best) {
    s.best = total
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('kautuka-nidra-best', String(s.best))
    }
  }
}

// ---------- monsters ----------

function monsterSeesPlayer(s: GameState, m: Monster): boolean {
  if (s.hidden || s.player.morph === 'ghost') return false
  const d = dist2(m.x, m.z, s.player.x, s.player.z)
  if (d > KIND_STATS[m.kind].sight) return false
  const ang = Math.atan2(s.player.x - m.x, s.player.z - m.z)
  if (Math.abs(angleDiff(ang, m.yaw)) > MONSTER_FOV / 2 + 0.4) {
    // give a little peripheral slack
    if (d > KIND_STATS[m.kind].sight * 0.5) return false
  }
  return !segmentBlocked(m.x, m.z, s.player.x, s.player.z, s.colliders)
}

function updateMonster(s: GameState, m: Monster, dt: number) {
  const sees = monsterSeesPlayer(s, m)
  const dp = dist2(m.x, m.z, s.player.x, s.player.z)
  const speed = KIND_STATS[m.kind].speed

  // shadow-hound morph intimidates monsters: they see you but won't chase
  const provoked = sees && s.player.morph !== 'hound'
  if (provoked && m.state !== 'chase') {
    m.state = 'chase'
    m.lastSeen = { x: s.player.x, z: s.player.z }
    m.loseTimer = 0
  }

  if (m.state === 'patrol') {
    const t = m.wpTarget
    const d = dist2(m.x, m.z, t.x, t.z)
    if (d < 0.6) {
      m.wpTarget = m.wpTarget === m.wpA ? m.wpB : m.wpA
      m.wpTarget = { ...m.wpTarget }
    }
    moveToward(m, m.wpTarget.x, m.wpTarget.z, speed * 0.55, dt)
  } else if (m.state === 'chase') {
    if (sees) {
      m.lastSeen = { x: s.player.x, z: s.player.z }
      m.loseTimer = 0
    } else {
      m.loseTimer += dt
      if (m.loseTimer > LOSE_SIGHT_GRACE) {
        m.state = 'search'
        m.searchTimer = 0
      }
    }
    const tgt = sees ? { x: s.player.x, z: s.player.z } : (m.lastSeen ?? m.wpTarget)
    moveToward(m, tgt.x, tgt.z, speed, dt)
    if (dp < CATCH_DIST && !s.hidden && s.player.morph !== 'ghost') {
      s.stats.caught = true
      endRound(s, 'lose', `${MORPHS[s.player.morph].label} was caught!`)
      return
    }
  } else if (m.state === 'search') {
    m.searchTimer += dt
    const t = m.lastSeen ?? m.wpTarget
    moveToward(m, t.x, t.z, speed * 0.7, dt)
    m.yaw += dt * 1.5 // look around
    if (m.searchTimer > SEARCH_TIME) {
      m.state = 'return'
      m.lastSeen = null
    }
  } else {
    // return to patrol
    const t = m.wpTarget
    if (dist2(m.x, m.z, t.x, t.z) < 1) m.state = 'patrol'
    else moveToward(m, t.x, t.z, speed * 0.6, dt)
  }
  m.phase += dt
}

function moveToward(
  m: { x: number; z: number; yaw: number },
  tx: number,
  tz: number,
  speed: number,
  dt: number,
) {
  const dx = tx - m.x
  const dz = tz - m.z
  const d = Math.hypot(dx, dz)
  if (d < 0.05) return
  const step = Math.min(speed * dt, d)
  m.x += (dx / d) * step
  m.z += (dz / d) * step
  m.yaw += angleDiff(Math.atan2(dx, dz), m.yaw) * Math.min(1, 8 * dt)
}

// ---------- rivals ----------

function rivalThink(s: GameState, r: Rival) {
  const poweredCount = s.consoles.filter((c) => c.powered).length
  if (poweredCount >= CONSOLES_NEEDED) return

  if (r.state === 'seek') {
    if (r.carrying) {
      r.state = 'carry'
      const c = s.consoles.find((cc) => !cc.powered)
      if (c) {
        r.path = findPath(r.body, { x: c.x, z: c.z })
        r.pathI = 0
        r.targetPos = { x: c.x, z: c.z }
      }
    } else {
      const b = s.batteries.find((bb) => bb.active)
      if (b) {
        r.path = findPath(r.body, { x: b.x, z: b.z })
        r.pathI = 0
        r.targetPos = { x: b.x, z: b.z }
      }
    }
  } else if (r.state === 'carry') {
    if (!r.carrying) {
      r.state = 'seek'
      r.path = []
      return
    }
    const c = s.consoles.find((cc) => !cc.powered && dist2(cc.x, cc.z, r.body.x, r.body.z) < 30)
      ?? s.consoles.find((cc) => !cc.powered)
    if (!c) {
      r.state = 'seek'
      return
    }
    if (dist2(c.x, c.z, r.body.x, r.body.z) > INTERACT_DIST) {
      r.path = findPath(r.body, { x: c.x, z: c.z })
      r.pathI = 0
      r.targetPos = { x: c.x, z: c.z }
    }
  }
}

function updateRival(s: GameState, r: Rival, dt: number) {
  rivalThink(s, r)

  // pick up battery
  if (!r.carrying) {
    const b = s.batteries.find(
      (bb) => bb.active && dist2(bb.x, bb.z, r.body.x, r.body.z) < 1.4,
    )
    if (b) {
      b.active = false
      r.carrying = true
      r.state = 'carry'
      r.path = []
    }
  }

  // install at console
  if (r.carrying) {
    const c = s.consoles.find(
      (cc) => !cc.powered && dist2(cc.x, cc.z, r.body.x, r.body.z) < INTERACT_DIST,
    )
    if (c) {
      r.installT += dt
      if (r.installT > 1.2) {
        c.powered = true
        r.carrying = false
        r.installT = 0
        r.powered += 1
        r.state = 'seek'
        r.path = []
        // whoever powers the quota-th console wins the race
        if (s.consoles.filter((cc) => cc.powered).length >= CONSOLES_NEEDED) {
          endRound(s, 'lose', 'The village team finished first!')
          return
        }
      }
    } else {
      r.installT = 0
    }
  }

  // follow path
  if (r.path.length > 0 && r.pathI < r.path.length) {
    const node = r.path[r.pathI]
    const d = dist2(r.body.x, r.body.z, node.x, node.z)
    if (d < 0.8) {
      r.pathI++
      if (r.pathI >= r.path.length) r.path = []
    } else {
      moveToward(r.body, node.x, node.z, RIVAL_SPEED, dt)
    }
  } else if (!r.carrying) {
    // drift toward nearest battery if no path
    const b = s.batteries.find((bb) => bb.active)
    if (b && dist2(b.x, b.z, r.body.x, r.body.z) > 2) {
      moveToward(r.body, b.x, b.z, RIVAL_SPEED * 0.7, dt)
    }
  }
}

// ---------- player interactions ----------

function nearest<T extends { x: number; z: number }>(
  list: T[],
  p: { x: number; z: number },
  maxD: number,
): T | null {
  let best: T | null = null
  let bd = maxD
  for (const it of list) {
    const d = dist2(it.x, it.z, p.x, p.z)
    if (d < bd) {
      bd = d
      best = it
    }
  }
  return best
}

function updatePlayer(s: GameState, input: InputState, dt: number) {
  // camera look
  s.cam.yaw -= input.lookDX * 0.005
  s.cam.pitch = Math.max(-0.2, Math.min(1.1, s.cam.pitch + input.lookDY * 0.004))

  const morph = MORPHS[s.player.morph]
  const tuning: CharacterTuning = { ...DEFAULT_TUNING, ...morph.tuning }
  updateCharacter(
    s.player,
    input,
    s.cam.yaw,
    { ...tuning, radius: 0.4 * morph.scale },
    dt,
    0,
    s.colliders,
    s.bounds,
  )

  // hiding
  s.hidden = s.hideSpots.some((h) => dist2(h.x, h.z, s.player.x, s.player.z) < HIDE_DIST)

  // battery pickup (auto on proximity)
  if (!s.player.carrying) {
    const b = nearest(
      s.batteries.filter((bb) => bb.active),
      s.player,
      1.2,
    )
    if (b) {
      b.active = false
      s.player.carrying = true
      s.score.batteries += 1
    }
  }

  // animal morph pickup (auto on proximity)
  const a = nearest(
    s.animals.filter((aa) => aa.active),
    s.player,
    1.2,
  )
  if (a) {
    a.active = false
    a.respawnT = 20
    if (a.morph !== s.player.morph) {
      s.player.morph = a.morph
      s.score.morphs += 1
    }
  }

  // console install (interact key)
  if (input.interactPressed && s.player.carrying) {
    const c = nearest(
      s.consoles.filter((cc) => !cc.powered),
      s.player,
      INTERACT_DIST,
    )
    if (c) {
      c.powered = true
      s.player.carrying = false
      s.score.consoles += 1
      const poweredCount = s.consoles.filter((cc) => cc.powered).length
      if (poweredCount >= CONSOLES_NEEDED) {
        endRound(s, 'win', 'You stopped the smoke machine!')
        return
      }
    }
  }
}

// ---------- main update ----------

export function update(s: GameState, input: InputState, dtMs: number) {
  if (s.phase !== 'playing') return
  const dt = dtMs / 1000

  s.timeLeft -= dt
  if (s.timeLeft <= 0) {
    s.timeLeft = 0
    endRound(s, 'timeout', "Time's up!")
    return
  }

  updatePlayer(s, input, dt)
  if (s.phase !== 'playing') return

  for (const m of s.monsters) updateMonster(s, m, dt)
  if (s.phase !== 'playing') return
  for (const r of s.rivals) updateRival(s, r, dt)
  if (s.phase !== 'playing') return

  // respawn batteries
  s.batteryTimer += dtMs
  if (s.batteryTimer >= BATTERY_RESPAWN_MS) {
    s.batteryTimer = 0
    spawnBatteries(s)
  }

  // respawn animals
  for (const a of s.animals) {
    if (!a.active && a.respawnT !== undefined) {
      a.respawnT -= dt
      if (a.respawnT <= 0) {
        a.active = true
        a.respawnT = undefined
      }
    }
  }
}
