export interface Vec3 {
  x: number
  y: number
  z: number
}

/** Camera-relative movement axes, each in [-1, 1]. */
export interface MoveAxes {
  x: number
  z: number
}

export interface InputState {
  /** camera-relative move axes */
  move: MoveAxes
  /** look delta accumulated since last frame (radians-ish pixels) */
  lookDX: number
  lookDY: number
  jump: boolean
  interact: boolean
  pause: boolean
  sprint: boolean
  /** edge-triggered, consumed by the game each frame */
  jumpPressed: boolean
  interactPressed: boolean
}

export type QualityTier = 'low' | 'medium' | 'high'

export type Collider =
  | { kind: 'circle'; x: number; z: number; r: number }
  | { kind: 'box'; x: number; z: number; hw: number; hd: number }

export interface Bounds {
  minX: number
  maxX: number
  minZ: number
  maxZ: number
}
