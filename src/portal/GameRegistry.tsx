import { lazy, Suspense, type ComponentType } from 'react'
import SnakeGame from '../games/ahi/SnakeGame'
import GulliDandaGame from '../games/gulli-danda/GulliDandaGame'

// 3D games are lazy-loaded so the Three.js chunk only downloads on their route
const NidraGame = lazy(() => import('../games/nidra/NidraGame'))

export interface GameEntry {
  id: string
  name: string
  sanskritName: string
  sanskritMeaning: string
  description: string
  route: string
  component: ComponentType
}

export const GAMES: GameEntry[] = [
  {
    id: 'ahi',
    name: 'Ahi',
    sanskritName: 'अहि',
    sanskritMeaning: 'the seizer',
    description: 'Classic snake on a wrap-around grid. Dodge yourself, outrun the walls that aren\'t there.',
    route: '/ahi',
    component: SnakeGame,
  },
  {
    id: 'gulli-danda',
    name: 'Gulli Danda',
    sanskritName: 'गुल्ली डंडा',
    sanskritMeaning: "India's desi cricket",
    description: 'Toss the gulli, time your swing, and out-hit the village fielders. First to the target wins.',
    route: '/gulli-danda',
    component: GulliDandaGame,
  },
  {
    id: 'nidra',
    name: 'Nidrā',
    sanskritName: 'निद्रा',
    sanskritMeaning: 'sleep — a cat\'s night watch',
    description: 'A village cat powers the consoles before the shadow hounds catch it. Morph, hide, and outrun the rivals.',
    route: '/nidra',
    component: () => (
      <Suspense fallback={<div className="gd-overlay-static">Loading 3D world…</div>}>
        <NidraGame />
      </Suspense>
    ),
  },
]

export function findGame(route: string): GameEntry | undefined {
  return GAMES.find((g) => g.route === route)
}
