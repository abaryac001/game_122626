import type { Bounds, Collider } from '../../../games3d/types'
import type { MorphId, MonsterKind, Vec2 } from '../sim/types'
export interface MapData {
  bounds: Bounds
  playerSpawn: Vec2
  rivalSpawn: Vec2
  consoles: { x: number; z: number }[]
  batterySpawns: Vec2[]
  animalSpawns: { x: number; z: number; morph: MorphId }[]
  hideSpots: Vec2[]
  monsterPaths: { a: Vec2; b: Vec2; kind?: MonsterKind }[]
  buildings: { x: number; z: number; w: number; d: number; h: number; color: string }[]
  trees: Vec2[]
  wells: Vec2[]
  waypointNodes: Vec2[]
  waypointEdges: [number, number][]
}

type V = { x: number; z: number }

const B = (x: number, z: number, w: number, d: number, h: number, color: string) => ({
  x, z, w, d, h, color,
})

export const VILLAGE: MapData = {
  bounds: { minX: -36, maxX: 36, minZ: -36, maxZ: 36 },

  buildings: [
    B(-24, -18, 8, 6, 4, '#8a5a3b'),
    B(24, -18, 8, 6, 4, '#7a4f33'),
    B(-26, 14, 7, 6, 3.5, '#94684a'),
    B(26, 14, 7, 6, 3.5, '#6e4a2f'),
    B(-14, -30, 7, 5, 3.5, '#8a5a3b'),
    B(14, -30, 7, 5, 3.5, '#7a4f33'),
    B(-30, -2, 6, 6, 3, '#5f6b46'), // granary
    B(30, -2, 6, 6, 3, '#5f6b46'),
  ],

  trees: [
    { x: -34, z: -30 }, { x: 34, z: -30 }, { x: -34, z: 30 }, { x: 34, z: 30 },
    { x: -18, z: 32 }, { x: 18, z: 32 }, { x: -36, z: 0 }, { x: 36, z: 0 },
    { x: 0, z: -36 }, { x: 0, z: 36 }, { x: -8, z: -12 }, { x: 8, z: -12 },
  ],

  wells: [{ x: 0, z: 0 }],

  consoles: [
    { x: -21, z: -13 },
    { x: 21, z: -13 },
    { x: -23, z: 9 },
    { x: 23, z: 9 },
    { x: 0, z: -24 },
  ],

  batterySpawns: [
    { x: -10, z: -8 }, { x: 10, z: -8 }, { x: -12, z: 16 }, { x: 12, z: 16 },
    { x: -28, z: -6 }, { x: 28, z: -6 }, { x: 0, z: 12 }, { x: -6, z: -20 },
    { x: 6, z: -20 }, { x: -20, z: 26 }, { x: 20, z: 26 },
  ],

  animalSpawns: [
    { x: -32, z: 24, morph: 'mongoose' },
    { x: 32, z: 24, morph: 'parrot' },
    { x: -32, z: -26, morph: 'puppy' },
    { x: 32, z: -26, morph: 'mongoose' },
    // monster essence pickups
    { x: -16, z: -20, morph: 'hound' },
    { x: 16, z: -20, morph: 'ghost' },
    { x: 0, z: 22, morph: 'owl' },
    { x: -28, z: 0, morph: 'ghost' },
    { x: 28, z: 0, morph: 'hound' },
    { x: 0, z: -33, morph: 'owl' },
  ],

  hideSpots: [
    { x: -33, z: 4 }, { x: 33, z: 4 }, { x: -8, z: 33 }, { x: 8, z: 33 },
    { x: -33, z: -30 }, { x: 33, z: -30 },
  ],

  monsterPaths: [
    { a: { x: -14, z: 0 }, b: { x: 14, z: 0 }, kind: 'hound' },
    { a: { x: 0, z: -16 }, b: { x: 0, z: 16 }, kind: 'crawler' },
    { a: { x: -24, z: -24 }, b: { x: 24, z: -24 }, kind: 'wisp' },
    { a: { x: -20, z: 20 }, b: { x: 20, z: 20 }, kind: 'wisp' },
    { a: { x: -10, z: -28 }, b: { x: 10, z: -28 }, kind: 'crawler' },
  ],

  playerSpawn: { x: 0, z: 30 },
  rivalSpawn: { x: -8, z: 32 },

  // Waypoint graph for rivals: coarse grid nodes, edges where walkable.
  waypointNodes: (() => {
    const nodes: V[] = []
    for (const x of [-30, -15, 0, 15, 30]) {
      for (const z of [-30, -15, 0, 15, 30]) nodes.push({ x, z })
    }
    return nodes
  })(),
  waypointEdges: (() => {
    const edges: [number, number][] = []
    const idx = (x: number, z: number) =>
      [-30, -15, 0, 15, 30].indexOf(x) * 5 + [-30, -15, 0, 15, 30].indexOf(z)
    for (const x of [-30, -15, 0, 15, 30]) {
      for (const z of [-30, -15, 0, 15, 30]) {
        const i = idx(x, z)
        if (x < 30) edges.push([i, idx(x + 15, z)])
        if (z < 30) edges.push([i, idx(x, z + 15)])
      }
    }
    return edges
  })(),
}

/** Box colliders derived from buildings + trees + wells. */
export function buildColliders(): Collider[] {
  const colliders: Collider[] = []
  for (const b of VILLAGE.buildings) {
    colliders.push({ kind: 'box', x: b.x, z: b.z, hw: b.w / 2, hd: b.d / 2 })
  }
  for (const t of VILLAGE.trees) {
    colliders.push({ kind: 'circle', x: t.x, z: t.z, r: 0.9 })
  }
  for (const w of VILLAGE.wells) {
    colliders.push({ kind: 'circle', x: w.x, z: w.z, r: 2.2 })
  }
  return colliders
}
