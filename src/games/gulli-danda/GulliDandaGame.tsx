import { useCallback, useEffect, useRef, useState } from 'react'
import {
  createGame,
  playerRelease,
  startMatch,
  update,
  VIEW_H,
  VIEW_W,
} from './engine'
import { render } from './village'
import { gdAudio, setGdMuted } from './audio'
import type { GameState, Outcome } from './types'

const BEST_KEY = 'kautuka-gd-best'

interface Hud {
  phase: GameState['phase']
  side: GameState['side']
  misses: number
  player: number
  ai: number
  target: number
  best: number
  message: string
  outcome: Outcome | null
}

function loadBest(): number {
  const v = Number(localStorage.getItem(BEST_KEY) ?? 0)
  return Number.isFinite(v) ? v : 0
}

function outcomeSfx(o: Outcome) {
  switch (o) {
    case 'scored':
      gdAudio.score()
      break
    case 'caught':
      gdAudio.catchBall()
      break
    case 'fielded':
      gdAudio.fieldOut()
      break
    case 'miss':
      gdAudio.miss()
      break
    case 'out':
      gdAudio.fieldOut()
      break
  }
}

export default function GulliDandaGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const stateRef = useRef<GameState>(createGame(loadBest()))

  const heldRef = useRef(false)
  const aimRef = useRef(0)
  const pausedRef = useRef(false)
  const [muted, setMuted] = useState(false)
  const [paused, setPaused] = useState(false)
  const [hud, setHud] = useState<Hud | null>(null)
  const lastOutcomeRef = useRef<Outcome | null>(null)
  const lastPhaseRef = useRef<GameState['phase']>('idle')

  const toggleMute = useCallback(() => {
    setMuted((m) => {
      setGdMuted(m)
      return !m
    })
  }, [])

  const begin = useCallback(() => {
    const s = stateRef.current!
    if (s.phase === 'idle' || s.phase === 'gameover') {
      startMatch(s)
      gdAudio.lob()
    }
  }, [])

  const pauseToggle = useCallback(() => {
    const s = stateRef.current!
    if (s.phase === 'idle' || s.phase === 'gameover') return
    pausedRef.current = !pausedRef.current
    setPaused(pausedRef.current)
    heldRef.current = false
  }, [])

  const stop = useCallback(() => {
    stateRef.current = createGame(stateRef.current!.best)
    heldRef.current = false
    pausedRef.current = false
    setPaused(false)
    aimRef.current = 0
  }, [])

  const exitToPortal = useCallback(() => {
    window.location.hash = '#/'
  }, [])

  // Keyboard controls
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (pausedRef.current) {
        if (e.code === 'KeyP') pauseToggle()
        return
      }
      if (e.code === 'Space') {
        e.preventDefault()
        const s = stateRef.current!
        if (s.phase === 'idle' || s.phase === 'gameover') {
          begin()
          return
        }
        if (!heldRef.current && s.phase === 'swing' && s.side === 'player') {
          heldRef.current = true
          gdAudio.lob()
        }
      } else if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        e.preventDefault()
        aimRef.current = Math.max(-1, aimRef.current - 0.12)
      } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        e.preventDefault()
        aimRef.current = Math.min(1, aimRef.current + 0.12)
      } else if (e.code === 'Enter') {
        begin()
      } else if (e.code === 'KeyP') {
        pauseToggle()
      } else if (e.code === 'KeyM') {
        toggleMute()
      }
    }
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space' && heldRef.current) {
        heldRef.current = false
        playerRelease(stateRef.current!)
        if (stateRef.current!.phase === 'flight') gdAudio.hit()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
    }
  }, [begin, toggleMute, pauseToggle])

  // Pointer controls (press & hold on canvas = charge, release = swing)
  const onPointerDown = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      if (pausedRef.current) return
      const s = stateRef.current!
      const rect = e.currentTarget.getBoundingClientRect()
      const scaleX = VIEW_W / rect.width
      const px = (e.clientX - rect.left) * scaleX
      const cx = stateRef.current!.striker.x
      aimRef.current = Math.max(-1, Math.min(1, (px - cx) / 220))
      if (s.phase === 'idle' || s.phase === 'gameover') {
        begin()
        return
      }
      if (s.phase === 'swing' && s.side === 'player') {
        heldRef.current = true
        gdAudio.lob()
      }
    },
    [begin],
  )

  const onPointerUp = useCallback(() => {
    if (pausedRef.current) return
    if (heldRef.current) {
      heldRef.current = false
      playerRelease(stateRef.current!)
      if (stateRef.current!.phase === 'flight') gdAudio.hit()
    }
  }, [])

  const onPointerMove = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      if (pausedRef.current) return
      const rect = e.currentTarget.getBoundingClientRect()
      const scaleX = VIEW_W / rect.width
      const px = (e.clientX - rect.left) * scaleX
      const cx = stateRef.current!.striker.x
      aimRef.current = Math.max(-1, Math.min(1, (px - cx) / 220))
    },
    [],
  )

  // Game loop
  useEffect(() => {
    let raf = 0
    let last = 0
    const loop = (t: number) => {
      const s = stateRef.current!
      const dt = Math.min(50, last === 0 ? 16 : t - last)
      last = t
      if (!pausedRef.current) {
        update(s, { held: heldRef.current, aim: aimRef.current }, dt)
      }

      // SFX on outcome / phase transitions
      if (s.outcome && s.outcome !== lastOutcomeRef.current) {
        outcomeSfx(s.outcome)
      }
      lastOutcomeRef.current = s.outcome
      if (s.phase === 'gameover' && lastPhaseRef.current !== 'gameover') {
        const winner = s.scores.player >= s.targetScore ? 'player' : 'ai'
        if (winner === 'player') gdAudio.win()
        else gdAudio.lose()
        if (s.scores.player > s.best) {
          s.best = s.scores.player
          localStorage.setItem(BEST_KEY, String(s.best))
        }
      }
      if (s.phase !== lastPhaseRef.current && s.phase === 'swing') {
        // new toss started
      }
      lastPhaseRef.current = s.phase

      const canvas = canvasRef.current
      const ctx = canvas?.getContext('2d')
      if (canvas && ctx) render(ctx, s)

      setHud((prev) => {
        const next: Hud = {
          phase: s.phase,
          side: s.side,
          misses: s.misses,
          player: s.scores.player,
          ai: s.scores.ai,
          target: s.targetScore,
          best: s.best,
          message: s.message,
          outcome: s.outcome,
        }
        if (
          prev &&
          prev.phase === next.phase &&
          prev.side === next.side &&
          prev.misses === next.misses &&
          prev.player === next.player &&
          prev.ai === next.ai &&
          prev.target === next.target &&
          prev.best === next.best &&
          prev.message === next.message &&
          prev.outcome === next.outcome
        ) {
          return prev
        }
        return next
      })

      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [])

  return (
    <div className="gd-game">
      <div className="gd-hud">
        <span className="gd-score you">
          You {hud?.player ?? 0}
        </span>
        <span className="gd-mid">
          First to {hud?.target ?? 50} · Best {hud?.best ?? 0}
        </span>
        <span className="gd-score cpu">
          {hud?.ai ?? 0} CPU
        </span>
        <div className="gd-controls">
          <button
            type="button"
            className="gd-ctrl"
            onClick={pauseToggle}
            disabled={hud?.phase === 'idle' || hud?.phase === 'gameover'}
          >
            {paused ? 'Resume' : 'Pause'}
          </button>
          <button
            type="button"
            className="gd-ctrl"
            onClick={stop}
            disabled={hud?.phase === 'idle'}
          >
            Stop
          </button>
          <button type="button" className="gd-ctrl" onClick={exitToPortal}>
            Exit
          </button>
          <button
            type="button"
            className="gd-mute"
            onClick={toggleMute}
            aria-label={muted ? 'Unmute' : 'Mute'}
          >
            {muted ? '🔇' : '🔊'}
          </button>
        </div>
      </div>

      <div className="gd-subhud">
        <span>
          {hud?.side === 'player' ? 'Your turn' : 'CPU turn'}
          {hud && hud.phase === 'swing' && hud.side === 'player'
            ? ` · misses ${'●'.repeat(hud.misses)}${'○'.repeat(3 - hud.misses)}`
            : ''}
        </span>
      </div>

      <div className="gd-board">
        <canvas
          ref={canvasRef}
          width={VIEW_W}
          height={VIEW_H}
          onPointerDown={onPointerDown}
          onPointerUp={onPointerUp}
          onPointerMove={onPointerMove}
          style={{ width: 'min(960px, 96vw)', height: 'auto', touchAction: 'none' }}
        />
        {hud?.phase === 'idle' && (
          <div className="gd-overlay">
            <p className="gd-overlay-title">Gulli Danda</p>
            <p className="gd-overlay-sub">गुल्ली डंडा — India's desi cricket</p>
            <ol className="gd-instructions">
              <li>The gulli is tossed into the air automatically.</li>
              <li>
                <strong>Hold</strong> SPACE (or press &amp; hold on the field) to
                charge power — the danda pulls back as it builds.
              </li>
              <li>
                <strong>Release</strong> while the marker is inside the green
                timing window to strike the gulli mid-air.
              </li>
              <li>
                Aim with <strong>← →</strong> keys or by moving the pointer
                before releasing.
              </li>
              <li>
                Land it past the fielders to score — distance is counted in
                danda lengths. You advance to where it stops and hit again.
              </li>
              <li>
                Get caught in the air, fielded on landing, or miss 3 times in
                a row and your turn ends.
              </li>
              <li>First to {hud?.target ?? 50} points wins the match.</li>
            </ol>
            <p className="gd-overlay-action">Press Space to play</p>
          </div>
        )}
        {paused && (
          <div className="gd-overlay">
            <p className="gd-overlay-title">Paused</p>
            <div className="overlay-actions">
              <button type="button" className="gd-btn" onClick={pauseToggle}>
                Resume
              </button>
              <button
                type="button"
                className="gd-btn ghost"
                onClick={exitToPortal}
              >
                Exit
              </button>
            </div>
          </div>
        )}
        {hud?.phase === 'gameover' && (
          <div className="gd-overlay">
            <p className="gd-overlay-title">
              {hud.player >= hud.target ? 'You win!' : 'CPU wins'}
            </p>
            <p>
              Final: {hud.player} — {hud.ai}
            </p>
            <div className="overlay-actions">
              <button type="button" className="gd-btn" onClick={begin}>
                Play again
              </button>
              <button
                type="button"
                className="gd-btn ghost"
                onClick={exitToPortal}
              >
                Exit
              </button>
            </div>
          </div>
        )}
      </div>

      <details className="gd-howto">
        <summary>How to play</summary>
        <ol>
          <li>Gulli is tossed up automatically each attempt.</li>
          <li>Hold SPACE / press &amp; hold to charge power; release inside the
            green timing window to hit.</li>
          <li>Aim with ← → or pointer position.</li>
          <li>Score = distance in danda lengths. You move to where it lands and
            hit again — up to the boundary.</li>
          <li>Caught, fielded, or 3 straight misses ends your turn. First to{' '}
            {hud?.target ?? 50} wins.</li>
        </ol>
      </details>
      <p className="gd-hint">
        Hold Space / press &amp; hold to charge · release in the green window to hit · ← → or
        pointer to aim · P to pause · M to mute
      </p>
    </div>
  )
}
