export interface Vec {
  x: number
  y: number
}

export type Side = 'player' | 'ai'
export type Phase = 'idle' | 'swing' | 'flight' | 'resolve' | 'gameover'
export type Outcome = 'scored' | 'caught' | 'fielded' | 'miss' | 'out'

export interface Fielder {
  x: number
  y: number
  hx: number // home position (formation spot)
  hy: number
  ox: number // personal offset around the intercept point
  oy: number
  skill: number
  catchRolled: boolean
  catchProb: number
}

export interface Shot {
  from: Vec
  to: Vec
  arcH: number
  power: number
  quality: number
  duration: number
  t: number
}

export interface GameState {
  phase: Phase
  phaseT: number
  side: Side
  misses: number
  scores: Record<Side, number>
  best: number
  targetScore: number

  // swing phase
  gulliT: number
  charge: number
  aim: number
  dandaSwing: number // ms remaining of the swing animation after release
  aiPlan: { releaseT: number; power: number; aim: number } | null

  // flight phase
  shot: Shot | null
  fielders: Fielder[]
  gulli: Vec & { alt: number }
  striker: Vec // current striking spot — advances to each landing
  outcome: Outcome | null
  lastPoints: number
  message: string
}
