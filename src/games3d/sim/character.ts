import type { Bounds, Collider, InputState } from '../types'
import { resolveCollisions } from '../world/colliders'

export interface CharacterBody {
  x: number
  y: number
  z: number
  /** facing yaw in radians */
  yaw: number
  vy: number
  grounded: boolean
}

export interface CharacterTuning {
  speed: number
  jumpVel: number
  gravity: number
  radius: number
  turnSpeed: number
}

export const DEFAULT_TUNING: CharacterTuning = {
  speed: 5,
  jumpVel: 7,
  gravity: 18,
  radius: 0.4,
  turnSpeed: 12,
}

/**
 * Camera-relative movement: input.move.x is strafe, input.move.z is
 * forward-negative (W = -1). camYaw rotates into world space.
 */
export function updateCharacter(
  b: CharacterBody,
  input: InputState,
  camYaw: number,
  tuning: CharacterTuning,
  dt: number,
  groundY: number,
  colliders: Collider[],
  bounds: Bounds,
) {
  // camera-relative wish direction
  // camera forward on XZ = (sin(yaw), cos(yaw)); right = (-cos(yaw), sin(yaw))
  // input.move.z is -1 for forward, so world = right*mx + forward*(-mz)
  const sin = Math.sin(camYaw)
  const cos = Math.cos(camYaw)
  const wx = -input.move.x * cos - input.move.z * sin
  const wz = input.move.x * sin - input.move.z * cos

  const moving = Math.hypot(wx, wz) > 0.01
  if (moving) {
    const targetYaw = Math.atan2(wx, wz)
    let dy = targetYaw - b.yaw
    while (dy > Math.PI) dy -= Math.PI * 2
    while (dy < -Math.PI) dy += Math.PI * 2
    b.yaw += dy * Math.min(1, tuning.turnSpeed * dt)
  }

  const sprintMul = input.sprint ? 1.5 : 1
  const step = tuning.speed * sprintMul * dt
  b.x += wx * step
  b.z += wz * step

  // gravity + jump
  if (b.grounded && input.jumpPressed) {
    b.vy = tuning.jumpVel
    b.grounded = false
  }
  if (!b.grounded) {
    b.vy -= tuning.gravity * dt
    b.y += b.vy * dt
    if (b.y <= groundY) {
      b.y = groundY
      b.vy = 0
      b.grounded = true
    }
  } else {
    b.y = groundY
  }

  const body = { x: b.x, z: b.z, r: tuning.radius }
  resolveCollisions(body, colliders, bounds)
  b.x = body.x
  b.z = body.z
}
