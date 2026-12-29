import type { Bounds, Collider } from '../types'

export interface Body {
  x: number
  z: number
  r: number
}

/** Push a circle body out of colliders and clamp to bounds. Mutates body. */
export function resolveCollisions(body: Body, colliders: Collider[], bounds: Bounds) {
  body.x = Math.max(bounds.minX + body.r, Math.min(bounds.maxX - body.r, body.x))
  body.z = Math.max(bounds.minZ + body.r, Math.min(bounds.maxZ - body.r, body.z))

  for (const c of colliders) {
    if (c.kind === 'circle') {
      const dx = body.x - c.x
      const dz = body.z - c.z
      const d = Math.hypot(dx, dz)
      const min = c.r + body.r
      if (d < min && d > 0.0001) {
        const push = (min - d) / d
        body.x += dx * push
        body.z += dz * push
      }
    } else {
      const nx = Math.max(c.x - c.hw, Math.min(c.x + c.hw, body.x))
      const nz = Math.max(c.z - c.hd, Math.min(c.z + c.hd, body.z))
      const dx = body.x - nx
      const dz = body.z - nz
      const d = Math.hypot(dx, dz)
      if (d < body.r) {
        if (d > 0.0001) {
          const push = (body.r - d) / d
          body.x += dx * push
          body.z += dz * push
        } else {
          // Center inside the box: push along smallest penetration axis
          const px = c.hw + body.r - Math.abs(body.x - c.x)
          const pz = c.hd + body.r - Math.abs(body.z - c.z)
          if (px < pz) body.x = c.x + Math.sign(body.x - c.x || 1) * (c.hw + body.r)
          else body.z = c.z + Math.sign(body.z - c.z || 1) * (c.hd + body.r)
        }
      }
    }
  }
}

/** Segment vs circle/box occlusion test (2D on XZ plane). True = blocked. */
export function segmentBlocked(
  x0: number,
  z0: number,
  x1: number,
  z1: number,
  colliders: Collider[],
): boolean {
  for (const c of colliders) {
    if (c.kind === 'circle') {
      if (segCircle(x0, z0, x1, z1, c.x, c.z, c.r)) return true
    } else if (segBox(x0, z0, x1, z1, c.x - c.hw, c.z - c.hd, c.x + c.hw, c.z + c.hd)) {
      return true
    }
  }
  return false
}

function segCircle(x0: number, z0: number, x1: number, z1: number, cx: number, cz: number, r: number) {
  const dx = x1 - x0
  const dz = z1 - z0
  const fx = x0 - cx
  const fz = z0 - cz
  const a = dx * dx + dz * dz
  if (a < 0.0001) return fx * fx + fz * fz < r * r
  const b = 2 * (fx * dx + fz * dz)
  const cc = fx * fx + fz * fz - r * r
  let disc = b * b - 4 * a * cc
  if (disc < 0) return false
  disc = Math.sqrt(disc)
  const t1 = (-b - disc) / (2 * a)
  const t2 = (-b + disc) / (2 * a)
  return (t1 >= 0 && t1 <= 1) || (t2 >= 0 && t2 <= 1) || (t1 < 0 && t2 > 1)
}

function segBox(
  x0: number,
  z0: number,
  x1: number,
  z1: number,
  minX: number,
  minZ: number,
  maxX: number,
  maxZ: number,
) {
  // Liang-Barsky clip
  const dx = x1 - x0
  const dz = z1 - z0
  let t0 = 0
  let t1 = 1
  const clip = (p: number, q: number) => {
    if (Math.abs(p) < 0.0001) return q >= 0
    const r = q / p
    if (p < 0) {
      if (r > t1) return false
      if (r > t0) t0 = r
    } else {
      if (r < t0) return false
      if (r < t1) t1 = r
    }
    return true
  }
  return (
    clip(-dx, x0 - minX) &&
    clip(dx, maxX - x0) &&
    clip(-dz, z0 - minZ) &&
    clip(dz, maxZ - z0) &&
    t0 < t1
  )
}
