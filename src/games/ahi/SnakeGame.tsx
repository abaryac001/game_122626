import { useCallback, useEffect, useRef, useState } from 'react'

const GRID_SIZE = 20
const CELL_SIZE = 24
const BOARD_PX = GRID_SIZE * CELL_SIZE
const BASE_TICK_MS = 140
const MIN_TICK_MS = 65
const SPEEDUP_PER_FOOD = 3
const FOODS_PER_OBSTACLE = 5
const MAX_OBSTACLES = 14
const INITIAL_OBSTACLES = 3

type Vec = { x: number; y: number }
type Status = 'idle' | 'running' | 'paused' | 'gameover'
type Mode = 'classic' | 'obstacles'

const DIRS: Record<string, Vec> = {
  ArrowUp: { x: 0, y: -1 },
  KeyW: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
  KeyS: { x: 0, y: 1 },
  ArrowLeft: { x: -1, y: 0 },
  KeyA: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
  KeyD: { x: 1, y: 0 },
}

const opposite = (a: Vec, b: Vec) => a.x === -b.x && a.y === -b.y
const cellKey = (p: Vec) => p.x + ',' + p.y

// --- Sound (WebAudio, no assets) ---
let audioCtx: AudioContext | null = null
let soundEnabled = true

function playTone(
  freqStart: number,
  freqEnd: number,
  duration: number,
  type: OscillatorType = 'square',
  volume = 0.04,
  delay = 0,
) {
  if (!soundEnabled) return
  const Ctor =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext
  if (!Ctor) return
  audioCtx ??= new Ctor()
  if (audioCtx.state === 'suspended') void audioCtx.resume()
  const t0 = audioCtx.currentTime + delay
  const osc = audioCtx.createOscillator()
  const gain = audioCtx.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freqStart, t0)
  osc.frequency.exponentialRampToValueAtTime(Math.max(1, freqEnd), t0 + duration)
  gain.gain.setValueAtTime(volume, t0)
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration)
  osc.connect(gain).connect(audioCtx.destination)
  osc.start(t0)
  osc.stop(t0 + duration + 0.02)
}

const sfxEat = () => {
  playTone(520, 780, 0.09, 'square', 0.05)
  playTone(780, 1040, 0.08, 'square', 0.04, 0.07)
}
const sfxOver = () => {
  playTone(320, 80, 0.5, 'sawtooth', 0.06)
  playTone(200, 60, 0.6, 'triangle', 0.05, 0.1)
}
const sfxStart = () => playTone(440, 660, 0.12, 'square', 0.04)
const sfxMode = () => playTone(600, 600, 0.06, 'sine', 0.04)

function randomFreeCell(occupied: Set<string>): Vec | null {
  for (let i = 0; i < 300; i++) {
    const p = {
      x: Math.floor(Math.random() * GRID_SIZE),
      y: Math.floor(Math.random() * GRID_SIZE),
    }
    if (!occupied.has(cellKey(p))) return p
  }
  for (let y = 0; y < GRID_SIZE; y++) {
    for (let x = 0; x < GRID_SIZE; x++) {
      if (!occupied.has(x + ',' + y)) return { x, y }
    }
  }
  return null
}

function occupiedCells(
  snake: Vec[],
  food: Vec | null,
  obstacles: Set<string>,
): Set<string> {
  const s = new Set(obstacles)
  for (const p of snake) s.add(cellKey(p))
  if (food) s.add(cellKey(food))
  return s
}

export default function SnakeGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const snakeRef = useRef<Vec[]>([])
  const dirRef = useRef<Vec>({ x: 1, y: 0 })
  const dirQueueRef = useRef<Vec[]>([])
  const foodRef = useRef<Vec | null>(null)
  const obstaclesRef = useRef<Set<string>>(new Set())
  const scoreRef = useRef(0)
  const statusRef = useRef<Status>('idle')
  const modeRef = useRef<Mode>('classic')
  const tickMsRef = useRef(BASE_TICK_MS)
  const accRef = useRef(0)
  const lastRef = useRef(0)

  const [score, setScore] = useState(0)
  const [best, setBest] = useState(() => {
    const v = Number(localStorage.getItem('snake-best') ?? 0)
    return Number.isFinite(v) ? v : 0
  })
  const [status, setStatus] = useState<Status>('idle')
  const [mode, setMode] = useState<Mode>('classic')
  const [muted, setMuted] = useState(false)

  const setStatusBoth = useCallback((s: Status) => {
    statusRef.current = s
    setStatus(s)
  }, [])

  const reset = useCallback((m: Mode = modeRef.current) => {
    const cy = Math.floor(GRID_SIZE / 2)
    const cx = Math.floor(GRID_SIZE / 2)
    snakeRef.current = [
      { x: cx, y: cy },
      { x: cx - 1, y: cy },
      { x: cx - 2, y: cy },
    ]
    dirRef.current = { x: 1, y: 0 }
    dirQueueRef.current = []
    scoreRef.current = 0
    setScore(0)
    tickMsRef.current = BASE_TICK_MS
    accRef.current = 0

    const obstacles = new Set<string>()
    obstaclesRef.current = obstacles
    if (m === 'obstacles') {
      for (let i = 0; i < INITIAL_OBSTACLES; i++) {
        const cell = randomFreeCell(
          occupiedCells(snakeRef.current, null, obstacles),
        )
        if (cell) obstacles.add(cellKey(cell))
      }
    }
    foodRef.current = randomFreeCell(
      occupiedCells(snakeRef.current, null, obstacles),
    )
  }, [])

  const start = useCallback(() => {
    reset()
    setStatusBoth('running')
    sfxStart()
  }, [reset, setStatusBoth])

  const changeMode = useCallback(
    (m: Mode) => {
      if (m === modeRef.current) return
      modeRef.current = m
      setMode(m)
      sfxMode()
      reset(m)
      if (statusRef.current !== 'idle') setStatusBoth('running')
    },
    [reset, setStatusBoth],
  )

  const toggleMute = useCallback(() => {
    setMuted((m) => {
      soundEnabled = m
      return !m
    })
  }, [])

  const pauseToggle = useCallback(() => {
    if (statusRef.current === 'running') setStatusBoth('paused')
    else if (statusRef.current === 'paused') setStatusBoth('running')
  }, [setStatusBoth])

  const stop = useCallback(() => {
    reset()
    setStatusBoth('idle')
  }, [reset, setStatusBoth])

  const exitToPortal = useCallback(() => {
    window.location.hash = '#/'
  }, [])

  const step = useCallback(() => {
    const snake = snakeRef.current
    const queued = dirQueueRef.current.shift()
    if (queued && !opposite(queued, dirRef.current)) {
      dirRef.current = queued
    }

    const head = snake[0]
    const next = {
      x: (head.x + dirRef.current.x + GRID_SIZE) % GRID_SIZE,
      y: (head.y + dirRef.current.y + GRID_SIZE) % GRID_SIZE,
    }

    const food = foodRef.current
    const willEat = food !== null && next.x === food.x && next.y === food.y
    // Tail vacates its cell unless we're growing, so exclude it from collision
    const body = willEat ? snake : snake.slice(0, -1)
    const hitSelf = body.some((p) => p.x === next.x && p.y === next.y)
    const hitObstacle = obstaclesRef.current.has(cellKey(next))

    if (hitSelf || hitObstacle) {
      setStatusBoth('gameover')
      sfxOver()
      setBest((b) => {
        const nb = Math.max(b, scoreRef.current)
        localStorage.setItem('snake-best', String(nb))
        return nb
      })
      return
    }

    snake.unshift(next)

    if (willEat) {
      scoreRef.current += 1
      setScore(scoreRef.current)
      tickMsRef.current = Math.max(
        MIN_TICK_MS,
        BASE_TICK_MS - scoreRef.current * SPEEDUP_PER_FOOD,
      )
      sfxEat()

      foodRef.current = null
      if (
        modeRef.current === 'obstacles' &&
        scoreRef.current % FOODS_PER_OBSTACLE === 0 &&
        obstaclesRef.current.size < MAX_OBSTACLES
      ) {
        const cell = randomFreeCell(
          occupiedCells(snake, null, obstaclesRef.current),
        )
        if (cell) obstaclesRef.current.add(cellKey(cell))
      }
      foodRef.current = randomFreeCell(
        occupiedCells(snake, null, obstaclesRef.current),
      )
    } else {
      snake.pop()
    }
  }, [setStatusBoth])

  // Game loop
  useEffect(() => {
    let raf = 0
    const loop = (t: number) => {
      if (lastRef.current === 0) lastRef.current = t
      const dt = t - lastRef.current
      lastRef.current = t
      if (statusRef.current === 'running') {
        accRef.current += dt
        while (accRef.current >= tickMsRef.current) {
          accRef.current -= tickMsRef.current
          step()
          if (statusRef.current !== 'running') break
        }
      }
      draw()
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step])

  // Keyboard controls
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const dir = DIRS[e.code]
      if (dir) {
        e.preventDefault()
        if (statusRef.current === 'idle' || statusRef.current === 'gameover') {
          start()
          dirQueueRef.current = [dir]
          return
        }
        if (statusRef.current === 'running') {
          const last =
            dirQueueRef.current[dirQueueRef.current.length - 1] ??
            dirRef.current
          if (!opposite(dir, last) && (dir.x !== last.x || dir.y !== last.y)) {
            if (dirQueueRef.current.length < 3) dirQueueRef.current.push(dir)
          }
        }
        return
      }
      if (e.code === 'Space') {
        e.preventDefault()
        if (statusRef.current === 'running') setStatusBoth('paused')
        else if (statusRef.current === 'paused') setStatusBoth('running')
        else start()
      } else if (e.code === 'KeyP') {
        pauseToggle()
      } else if (e.code === 'Enter' && statusRef.current !== 'running') {
        start()
      } else if (e.code === 'KeyM') {
        toggleMute()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [setStatusBoth, start, toggleMute, pauseToggle])

  function draw() {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    // Background
    const bg = ctx.createLinearGradient(0, 0, 0, BOARD_PX)
    bg.addColorStop(0, '#0d1017')
    bg.addColorStop(1, '#121828')
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, BOARD_PX, BOARD_PX)

    // Grid
    ctx.strokeStyle = '#1a2133'
    ctx.lineWidth = 1
    for (let i = 1; i < GRID_SIZE; i++) {
      ctx.beginPath()
      ctx.moveTo(i * CELL_SIZE + 0.5, 0)
      ctx.lineTo(i * CELL_SIZE + 0.5, BOARD_PX)
      ctx.stroke()
      ctx.beginPath()
      ctx.moveTo(0, i * CELL_SIZE + 0.5)
      ctx.lineTo(BOARD_PX, i * CELL_SIZE + 0.5)
      ctx.stroke()
    }

    // Obstacles
    for (const key of obstaclesRef.current) {
      const [x, y] = key.split(',').map(Number)
      ctx.fillStyle = '#6d28d9'
      ctx.strokeStyle = '#8b5cf6'
      ctx.lineWidth = 1.5
      const pad = 3
      ctx.beginPath()
      ctx.roundRect(
        x * CELL_SIZE + pad,
        y * CELL_SIZE + pad,
        CELL_SIZE - pad * 2,
        CELL_SIZE - pad * 2,
        4,
      )
      ctx.fill()
      ctx.stroke()
    }

    // Food (pulsing apple)
    const food = foodRef.current
    if (food) {
      const cx = food.x * CELL_SIZE + CELL_SIZE / 2
      const cy = food.y * CELL_SIZE + CELL_SIZE / 2
      const pulse = 1 + Math.sin(performance.now() / 180) * 0.12
      const r = (CELL_SIZE / 2 - 3) * pulse
      ctx.fillStyle = '#f2555a'
      ctx.beginPath()
      ctx.arc(cx, cy, r, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = 'rgba(255,255,255,0.5)'
      ctx.beginPath()
      ctx.arc(cx - r * 0.3, cy - r * 0.3, r * 0.28, 0, Math.PI * 2)
      ctx.fill()
    }

    // Snake
    const snake = snakeRef.current
    snake.forEach((p, i) => {
      const t = i / Math.max(1, snake.length - 1)
      const g = Math.round(215 - t * 110)
      ctx.fillStyle =
        i === 0
          ? '#4ade80'
          : `rgb(${Math.round(34 + t * 8)}, ${g}, ${Math.round(64 + t * 8)})`
      const pad = i === 0 ? 1.5 : 2.5
      const inset = i === 0 ? 0 : Math.min(2, i * 0.4)
      ctx.beginPath()
      ctx.roundRect(
        p.x * CELL_SIZE + pad + inset,
        p.y * CELL_SIZE + pad + inset,
        CELL_SIZE - (pad + inset) * 2,
        CELL_SIZE - (pad + inset) * 2,
        5,
      )
      ctx.fill()
    })

    // Eyes on head
    if (snake.length > 0) {
      const head = snake[0]
      const d = dirRef.current
      const perp = { x: -d.y, y: d.x }
      const cx = head.x * CELL_SIZE + CELL_SIZE / 2
      const cy = head.y * CELL_SIZE + CELL_SIZE / 2
      for (const side of [-1, 1]) {
        const ex = cx + d.x * 5 + perp.x * side * 5.5
        const ey = cy + d.y * 5 + perp.y * side * 5.5
        ctx.fillStyle = '#fff'
        ctx.beginPath()
        ctx.arc(ex, ey, 3, 0, Math.PI * 2)
        ctx.fill()
        ctx.fillStyle = '#111827'
        ctx.beginPath()
        ctx.arc(ex + d.x * 1.2, ey + d.y * 1.2, 1.5, 0, Math.PI * 2)
        ctx.fill()
      }
    }
  }

  return (
    <div className="snake-game">
      <div className="hud">
        <span>Score: {score}</span>
        <span>Best: {best}</span>
        <div className="controls">
          <div className="mode-select" role="group" aria-label="Game mode">
            <button
              type="button"
              className={`mode-btn ${mode === 'classic' ? 'active' : ''}`}
              onClick={() => changeMode('classic')}
            >
              Classic
            </button>
            <button
              type="button"
              className={`mode-btn ${mode === 'obstacles' ? 'active' : ''}`}
              onClick={() => changeMode('obstacles')}
            >
              Obstacles
            </button>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={pauseToggle}
            disabled={status === 'idle' || status === 'gameover'}
            aria-label={status === 'paused' ? 'Resume' : 'Pause'}
            title={status === 'paused' ? 'Resume (Space)' : 'Pause (Space)'}
          >
            {status === 'paused' ? '▶' : '⏸'}
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={stop}
            disabled={status === 'idle'}
            aria-label="Stop"
            title="Stop and reset"
          >
            ⏹
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={exitToPortal}
            aria-label="Exit to portal"
            title="Back to Kautuka"
          >
            ✕
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={toggleMute}
            aria-label={muted ? 'Unmute' : 'Mute'}
            title={muted ? 'Unmute (M)' : 'Mute (M)'}
          >
            {muted ? '🔇' : '🔊'}
          </button>
        </div>
      </div>
      <div className="board">
        <canvas
          ref={canvasRef}
          width={BOARD_PX}
          height={BOARD_PX}
          style={{ width: 'min(480px, 92vw)', height: 'auto' }}
        />
        {status !== 'running' && (
          <div className="overlay">
            {status === 'idle' && (
              <>
                <p className="overlay-title">Ahi</p>
                <p>
                  {mode === 'obstacles'
                    ? 'Avoid the purple blocks'
                    : 'Edges wrap around'}
                </p>
                <p>Press Space or an arrow key to start</p>
              </>
            )}
            {status === 'paused' && (
              <>
                <p className="overlay-title">Paused</p>
                <div className="overlay-actions">
                  <button type="button" className="overlay-btn" onClick={pauseToggle}>
                    Resume
                  </button>
                  <button
                    type="button"
                    className="overlay-btn ghost"
                    onClick={exitToPortal}
                  >
                    Exit
                  </button>
                </div>
              </>
            )}
            {status === 'gameover' && (
              <>
                <p className="overlay-title">Game Over</p>
                <p>Score: {score}</p>
                <div className="overlay-actions">
                  <button type="button" className="overlay-btn" onClick={start}>
                    Play again
                  </button>
                  <button
                    type="button"
                    className="overlay-btn ghost"
                    onClick={exitToPortal}
                  >
                    Exit
                  </button>
                </div>
                <p>Press Enter to play again</p>
              </>
            )}
          </div>
        )}
      </div>
      <p className="hint">
        Arrows / WASD to move · Space or P to pause · Enter to restart · M to mute
      </p>
    </div>
  )
}
