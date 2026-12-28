import type { GameState, Outcome, Side, Shot, Vec } from './types'

// ---- Board geometry (logical canvas units) ----
export const VIEW_W = 960
export const VIEW_H = 600
export const PIT: Vec = { x: 480, y: 505 }
export const BOUNDARY_Y = 150
export const STRIKER: Vec = { x: PIT.x, y: PIT.y + 24 }

// ---- Timing / difficulty constants (tune here) ----
export const TOSS_MS = 1500
export const HIT_T0 = 0.36
export const HIT_T1 = 0.74
export const IDEAL_T = 0.48
export const CHARGE_MS = 850
export const RESOLVE_MS = 1500
export const MAX_MISSES = 3

// ---- Scoring ----
export const DANDA_LEN = 30 // px of distance = 1 point
export const TARGET_SCORE = 50

// ---- AI fielding ----
export const CATCH_RADIUS = 58
export const CATCH_MIN_ALT = 30
export const FIELD_BASE = 0.12
export const FIELD_RADIUS = 150

const FORMATION = [
  { x: 250, y: 205, skill: 0.68 },
  { x: 480, y: 185, skill: 0.82 },
  { x: 710, y: 205, skill: 0.68 },
  { x: 340, y: 335, skill: 0.74 },
  { x: 620, y: 335, skill: 0.74 },
]

const INTERCEPT_OFFSETS = [
  [-34, -8],
  [0, -24],
  [34, -8],
  [-16, 14],
  [16, 14],
]

const rand = (a: number, b: number) => a + Math.random() * (b - a)
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))
const dist2 = (ax: number, ay: number, bx: number, by: number) =>
  Math.hypot(ax - bx, ay - by)

function swingArcPos(t: number, striker: Vec): Vec & { alt: number } {
  // Flicked toss: fast rise to apex (~45% of arc), slower drop back to pit
  const APEX_T = 0.45
  let h: number
  if (t <= APEX_T) {
    h = 150 * Math.pow(t / APEX_T, 1.6)
  } else {
    h = 150 * Math.pow(1 - (t - APEX_T) / (1 - APEX_T), 1.25)
  }
  return {
    x: striker.x + Math.sin(t * Math.PI * 2) * 18 + t * 14,
    y: striker.y - h,
    alt: h,
  }
}

function contactQuality(t: number): number {
  if (t < HIT_T0 || t > HIT_T1) return 0
  return clamp(1 - Math.abs(t - IDEAL_T) / 0.2, 0.3, 1)
}

function makeAiPlan() {
  // ~15% of AI swings are deliberately mistimed
  const mistimed = Math.random() < 0.15
  return {
    releaseT: mistimed ? rand(0.76, 0.95) : rand(0.44, 0.72),
    power: rand(0.45, 0.95),
    aim: rand(-0.45, 0.45),
  }
}

function resetArc(s: GameState) {
  s.gulliT = 0
  s.charge = 0
  s.shot = null
  s.outcome = null
  s.lastPoints = 0
  s.gulli = { x: s.striker.x, y: s.striker.y, alt: 0 }
  s.message = ''
}

function endTurn(s: GameState) {
  s.side = s.side === 'player' ? 'ai' : 'player'
  s.misses = 0
  s.striker = { ...PIT } // new innings starts at the center hole
  s.aiPlan = s.side === 'ai' ? makeAiPlan() : null
  resetArc(s)
  s.phase = 'swing'
  s.phaseT = 0
}

function beginResolve(s: GameState, outcome: Outcome, message: string) {
  s.phase = 'resolve'
  s.phaseT = 0
  s.outcome = outcome
  s.message = message
}

function missAttempt(s: GameState, message: string) {
  s.misses += 1
  s.gulli = { x: s.striker.x, y: s.striker.y, alt: 0 }
  beginResolve(s, 'miss', message)
}

function computeShot(
  power: number,
  quality: number,
  aim: number,
  striker: Vec,
): { to: Vec; dist: number } {
  const maxDist = striker.y - BOUNDARY_Y - 10
  const dist = clamp((170 + power * 430) * (0.55 + 0.45 * quality), 40, maxDist)
  const landingX = clamp(striker.x + aim * dist * 0.55, 70, VIEW_W - 70)
  return { to: { x: landingX, y: striker.y - dist }, dist }
}

function makeFielders() {
  return FORMATION.map((f, i) => ({
    x: f.x,
    y: f.y,
    hx: f.x,
    hy: f.y,
    ox: INTERCEPT_OFFSETS[i][0],
    oy: INTERCEPT_OFFSETS[i][1],
    skill: f.skill,
    catchRolled: false,
    catchProb: 0,
  }))
}

function moveToward(
  f: { x: number; y: number },
  tx: number,
  ty: number,
  step: number,
) {
  const d = dist2(f.x, f.y, tx, ty)
  if (d <= step || d === 0) {
    f.x = tx
    f.y = ty
    return
  }
  f.x += ((tx - f.x) / d) * step
  f.y += ((ty - f.y) / d) * step
}

function doRelease(s: GameState, power: number) {
  const t = s.gulliT
  const quality = contactQuality(t)
  if (quality <= 0) {
    missAttempt(s, 'Mistimed — the gulli flew wide')
    return
  }
  // No room left to hit forward — turn is over
  if (s.striker.y - BOUNDARY_Y - 10 < 45) {
    beginResolve(s, 'out', 'Boundary reached — no room left!')
    return
  }
  const { to, dist } = computeShot(power, quality, s.aim, s.striker)
  const from = { ...s.gulli }
  const duration = 650 + dist * 0.4
  // Re-arm persistent fielders for this shot
  const difficulty = clamp(1.15 - dist / 420, 0.2, 1)
  for (const f of s.fielders) {
    f.catchRolled = false
    f.catchProb = 0.42 * f.skill * difficulty
  }
  s.shot = {
    from,
    to,
    arcH: 90 + dist * 0.25,
    power,
    quality,
    duration,
    t: 0,
  }
  s.phase = 'flight'
  s.phaseT = 0
  s.dandaSwing = 220 // ms of follow-through animation
}

/** Player released the strike control this frame. */
export function playerRelease(s: GameState) {
  if (s.phase !== 'swing' || s.side !== 'player') return
  doRelease(s, clamp(s.charge, 0.08, 1))
}

export function startMatch(s: GameState) {
  s.phase = 'swing'
  s.phaseT = 0
  s.side = 'player'
  s.misses = 0
  s.scores = { player: 0, ai: 0 }
  s.aiPlan = null
  s.outcome = null
  s.message = ''
  s.striker = { ...PIT }
  for (const f of s.fielders) {
    f.x = f.hx
    f.y = f.hy
    f.catchRolled = false
    f.catchProb = 0
  }
  resetArc(s)
}

export function createGame(best = 0): GameState {
  const s: GameState = {
    phase: 'idle',
    phaseT: 0,
    side: 'player',
    misses: 0,
    scores: { player: 0, ai: 0 },
    best,
    targetScore: TARGET_SCORE,
    gulliT: 0,
    charge: 0,
    aim: 0,
    dandaSwing: 0,
    aiPlan: null,
    shot: null,
    fielders: makeFielders(),
    gulli: { x: PIT.x, y: PIT.y, alt: 0 },
    striker: { ...PIT },
    outcome: null,
    lastPoints: 0,
    message: '',
  }
  return s
}

function advanceAfterResolve(s: GameState) {
  if (s.outcome === 'scored') {
    s.scores[s.side] += s.lastPoints
    if (s.scores[s.side] >= s.targetScore) {
      s.phase = 'gameover'
      s.phaseT = 0
      s.message =
        s.side === 'player' ? 'You win!' : 'The village team wins!'
      return
    }
    // Striker advances to where the gulli came to rest
    if (s.shot) s.striker = { x: s.shot.to.x, y: s.shot.to.y }
    s.misses = 0
    if (s.striker.y <= BOUNDARY_Y + 50) {
      // No room left upfield — innings is done
      endTurn(s)
      return
    }
    resetArc(s)
    s.phase = 'swing'
    s.phaseT = 0
    return
  }
  if (s.outcome === 'miss' && s.misses < MAX_MISSES) {
    resetArc(s)
    s.phase = 'swing'
    s.phaseT = 0
    return
  }
  endTurn(s)
}

function updateSwing(s: GameState, input: { held: boolean; aim: number }, dt: number) {
  s.gulliT += dt / TOSS_MS

  if (s.side === 'player') {
    if (input.held) s.charge = Math.min(1, s.charge + dt / CHARGE_MS)
    s.aim = clamp(s.aim + (input.aim - s.aim) * Math.min(1, dt / 90), -1, 1)
  } else {
    s.charge = Math.min(1, s.gulliT * 1.25)
    const plan = s.aiPlan ?? makeAiPlan()
    s.aiPlan = plan
    if (s.gulliT >= plan.releaseT) {
      doRelease(s, plan.power)
      return
    }
  }

  if (s.gulliT >= 1) {
    missAttempt(s, 'The gulli dropped — missed!')
    return
  }
  s.gulli = swingArcPos(s.gulliT, s.striker)
}

function updateFlight(s: GameState, dt: number) {
  const shot = s.shot
  if (!shot) return
  shot.t += dt
  const p = clamp(shot.t / shot.duration, 0, 1)
  const gx = shot.from.x + (shot.to.x - shot.from.x) * p
  const groundY = shot.from.y + (shot.to.y - shot.from.y) * p
  const gy = groundY - Math.sin(p * Math.PI) * shot.arcH
  const alt = Math.sin(p * Math.PI) * shot.arcH
  s.gulli = { x: gx, y: gy, alt }

  // Fielders sprint toward their personal intercept point under the ball
  for (const f of s.fielders) {
    const speed = 0.55 + f.skill * 0.2 // px per ms
    moveToward(f, gx + f.ox, groundY + f.oy, speed * dt)
  }

  // Airborne catch checks (ground-track distance + minimum height)
  for (const f of s.fielders) {
    if (f.catchRolled) continue
    if (
      dist2(gx, groundY, f.x, f.y) < CATCH_RADIUS &&
      alt > CATCH_MIN_ALT &&
      alt < 170
    ) {
      f.catchRolled = true
      if (Math.random() < f.catchProb) {
        beginResolve(s, 'caught', 'Caught in the air!')
        return
      }
    }
  }

  if (p >= 1) {
    // Landing: nearest fielder may field it ("run out")
    let nearest: (typeof s.fielders)[number] | null = null
    let nd = Infinity
    for (const f of s.fielders) {
      const d = dist2(shot.to.x, shot.to.y, f.x, f.y)
      if (d < nd) {
        nd = d
        nearest = f
      }
    }
    const dist = dist2(shot.from.x, shot.from.y, shot.to.x, shot.to.y)
    const fieldProb =
      FIELD_BASE *
      clamp(1 - nd / FIELD_RADIUS, 0, 1) *
      clamp(1.1 - dist / 420, 0.3, 1)
    if (nearest && Math.random() < fieldProb) {
      beginResolve(s, 'fielded', 'Fielded it — out!')
      return
    }
    s.lastPoints = Math.max(1, Math.floor(dist / DANDA_LEN))
    s.gulli = { x: shot.to.x, y: shot.to.y, alt: 0 }
    beginResolve(s, 'scored', `Nice hit! +${s.lastPoints}`)
  }
}

/** Fielders amble back to their formation spots between balls. */
function homeFielders(s: GameState, dt: number) {
  for (const f of s.fielders) {
    moveToward(f, f.hx, f.hy, 0.22 * dt)
  }
}

export function update(
  s: GameState,
  input: { held: boolean; aim: number },
  dt: number,
) {
  s.phaseT += dt
  if (s.dandaSwing > 0) s.dandaSwing = Math.max(0, s.dandaSwing - dt)
  if (s.phase !== 'flight' && s.phase !== 'idle') homeFielders(s, dt)
  switch (s.phase) {
    case 'swing':
      updateSwing(s, input, dt)
      break
    case 'flight':
      updateFlight(s, dt)
      break
    case 'resolve':
      if (s.phaseT >= RESOLVE_MS) advanceAfterResolve(s)
      break
    case 'gameover':
    case 'idle':
      break
  }
}

export type { Shot, Side }
