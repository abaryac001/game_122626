import { useCallback, useEffect, useRef, useState } from 'react'
import GameCanvas from '../../games3d/engine/GameCanvas'
import SimLoop from '../../games3d/engine/SimLoop'
import NightEnvironment from '../../games3d/world/NightEnvironment'
import ThirdPersonCamera from '../../games3d/scene/ThirdPersonCamera'
import GameControlsBar from '../../games3d/ui/GameControlsBar'
import TouchControls from '../../games3d/controls/TouchControls'
import { initInput, readInput } from '../../games3d/controls/input'
import { playTone, setMuted } from '../../games3d/audio'
import { createGame, MORPHS, startRound, update } from './sim/engine'
import { CONSOLES_NEEDED } from './sim/types'
import type { GameState, Outcome } from './sim/types'
import Village from './scene/Village'
import Pickups from './scene/Pickups'
import { Actor, morphScale } from './scene/Characters'
import { MorphModel, EnemyModel, RivalModel } from './scene/Models'

const BEST_KEY = 'kautuka-nidra-best'

interface Hud {
  phase: GameState['phase']
  timeLeft: number
  carrying: boolean
  morph: GameState['player']['morph']
  hidden: boolean
  powered: number
  needed: number
  batteries: number
  consoles: number
  morphs: number
  score: number
  best: number
  message: string
  outcome: Outcome | null
  rivals: { name: string; powered: number; color: string }[]
}

function loadBest(): number {
  const v = Number(localStorage.getItem(BEST_KEY) ?? 0)
  return Number.isFinite(v) ? v : 0
}

function totalScore(s: GameState) {
  return s.score.consoles * 100 + s.score.batteries * 15 + s.score.morphs * 20
}

function sfxFor(prev: Hud | null, s: GameState) {
  if (!prev) return
  if (s.score.batteries > prev.batteries) {
    playTone(660, 880, 0.08, 'square', 0.04)
  }
  if (s.score.consoles > prev.consoles) {
    playTone(523, 784, 0.15, 'triangle', 0.06)
    playTone(784, 1046, 0.12, 'triangle', 0.05, 0.1)
  }
  if (s.score.morphs > prev.morphs) {
    playTone(440, 660, 0.12, 'sine', 0.05)
    playTone(660, 880, 0.12, 'sine', 0.05, 0.1)
  }
}

function outcomeSfx(o: Outcome | null) {
  if (o === 'win') {
    playTone(523, 523, 0.15, 'triangle', 0.06)
    playTone(659, 659, 0.15, 'triangle', 0.06, 0.15)
    playTone(784, 784, 0.3, 'triangle', 0.06, 0.3)
  } else if (o === 'lose' || o === 'timeout') {
    playTone(400, 120, 0.5, 'sawtooth', 0.05)
  }
}

export default function NidraGame() {
  const simRef = useRef<GameState>(createGame(loadBest()))
  const pausedRef = useRef(false)
  const [paused, setPaused] = useState(false)
  const [muted, setMutedState] = useState(false)
  const [hud, setHud] = useState<Hud | null>(null)
  const prevHudRef = useRef<Hud | null>(null)
  const prevOutcomeRef = useRef<Outcome | null>(null)
  const hudTimerRef = useRef(0)

  // refs the camera rig reads (resynced every tick since startRound replaces objects)
  const playerTargetRef = useRef<{ x: number; y: number; z: number }>(simRef.current.player)
  const camRef = useRef(simRef.current.cam)

  const toggleMute = useCallback(() => {
    setMutedState((m) => {
      setMuted(m)
      return !m
    })
  }, [])

  const pauseToggle = useCallback(() => {
    const s = simRef.current
    if (s.phase === 'idle' || s.phase === 'gameover') return
    pausedRef.current = !pausedRef.current
    setPaused(pausedRef.current)
  }, [])

  const stop = useCallback(() => {
    const best = simRef.current.best
    simRef.current = createGame(best)
    pausedRef.current = false
    setPaused(false)
  }, [])

  const begin = useCallback(() => {
    startRound(simRef.current)
    playTone(392, 523, 0.15, 'triangle', 0.05)
  }, [])

  const exitToPortal = useCallback(() => {
    window.location.hash = '#/'
  }, [])

  // Click canvas to capture mouse for pointer-lock look (desktop)
  const boardRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = boardRef.current
    if (!el) return
    const onClick = () => {
      const canvas = el.querySelector('canvas')
      const s = simRef.current
      if (canvas && s.phase === 'playing' && !('ontouchstart' in window)) {
        canvas.requestPointerLock?.()
      }
    }
    el.addEventListener('click', onClick)
    return () => el.removeEventListener('click', onClick)
  }, [])

  // keyboard: P pause, Enter begin
  useEffect(() => {
    const cleanup = initInput()
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'KeyP') {
        e.preventDefault()
        pauseToggle()
      } else if (e.code === 'Enter') {
        const s = simRef.current
        if (s.phase === 'idle' || s.phase === 'gameover') begin()
      } else if (e.code === 'KeyM') {
        toggleMute()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      cleanup()
    }
  }, [begin, pauseToggle, toggleMute])

  const tick = useCallback(
    (dtSec: number) => {
      const s = simRef.current
      playerTargetRef.current = s.player
      camRef.current = s.cam
      const input = readInput()
      if (!pausedRef.current) {
        update(s, input, dtSec * 1000)
      }

      // HUD snapshot ~5Hz
      hudTimerRef.current += dtSec
      if (hudTimerRef.current >= 0.2) {
        hudTimerRef.current = 0
        const next: Hud = {
          phase: s.phase,
          timeLeft: Math.ceil(s.timeLeft),
          carrying: s.player.carrying,
          morph: s.player.morph,
          hidden: s.hidden,
          powered: s.consoles.filter((c) => c.powered).length,
          needed: CONSOLES_NEEDED,
          batteries: s.score.batteries,
          consoles: s.score.consoles,
          morphs: s.score.morphs,
          score: totalScore(s),
          best: s.best,
          message: s.message,
          outcome: s.outcome,
          rivals: s.rivals.map((r) => ({ name: r.name, powered: r.powered, color: r.color })),
        }
        sfxFor(prevHudRef.current, s)
        if (s.outcome && s.outcome !== prevOutcomeRef.current) outcomeSfx(s.outcome)
        prevOutcomeRef.current = s.outcome
        prevHudRef.current = next
        setHud(next)
      }
    },
    [],
  )

  const s = simRef.current
  const phase = hud?.phase ?? s.phase

  return (
    <div className="gd-game">
      <div className="gd-hud">
        <span className="gd-score you">
          🔋 {hud?.carrying ? 'carrying' : 'empty'} · ⚡ {hud?.powered ?? 0}/{hud?.needed ?? 4}
        </span>
        <span className="gd-mid">
          {hud?.timeLeft ?? 0}s · {MORPHS[hud?.morph ?? 'cat'].label}
          {hud?.hidden ? ' · hidden' : ''}
        </span>
        <span className="gd-score cpu">
          Score {hud?.score ?? 0} · Best {hud?.best ?? 0}
        </span>
        <GameControlsBar
          paused={paused}
          canPause={phase === 'playing'}
          canStop={phase !== 'idle'}
          muted={muted}
          onPauseToggle={pauseToggle}
          onStop={stop}
          onExit={exitToPortal}
          onToggleMute={toggleMute}
        />
      </div>

      <div className="gd-subhud">
        <span>
          {phase === 'playing' && hud?.message ? hud.message : ' '}
          {hud?.rivals.map((r) => ` · ${r.name}: ${r.powered}`).join('')}
        </span>
      </div>

      <div className="gd-board" style={{ position: 'relative' }} ref={boardRef}>
        <GameCanvas background="#55628f">
          <NightEnvironment />
          <Village sim={simRef} />
          <Pickups sim={simRef} />
          <ThirdPersonCamera target={playerTargetRef} cam={camRef} distance={6.8} height={2.7} />
          <Actor pos={s.player} scale={morphScale(s.player.morph)}>
            <MorphModel morph={s.player.morph} airborne={s.player.y > 0.15} />
          </Actor>
          {s.monsters.map((m, i) => (
            <Actor key={i} pos={m}>
              <EnemyModel kind={m.kind} />
            </Actor>
          ))}
          {s.rivals.map((r) => (
            <Actor key={r.id} pos={r.body}>
              <RivalModel id={r.id} airborne={r.body.y > 0.15} />
            </Actor>
          ))}
          <SimLoop tick={tick} />
        </GameCanvas>
        <TouchControls />

        {phase === 'idle' && (
          <div className="gd-overlay">
            <p className="gd-overlay-title">Nidrā</p>
            <p className="gd-overlay-sub">निद्रा — a cat's night watch</p>
            <ol className="gd-instructions">
              <li>You are <strong>Misi</strong>, a village cat. The old smoke
                machine is poisoning the night — power the consoles to stop it.</li>
              <li>Collect <strong>batteries</strong> (cyan) and install them at
                consoles with <strong>E</strong>.</li>
              <li>Shadow hounds patrol — break their sight or hide in bushes.</li>
              <li>Collect animals to <strong>morph</strong>: mongoose (fast),
                parrot (high jump), puppy (balanced).</li>
              <li>Find <strong>monster essences</strong> — become a Shadow
                Hound (monsters won't chase), Ghost Wisp (invisible), or Night
                Owl (huge jump).</li>
              <li>Rivals Chintu &amp; Golu are racing you — power consoles first!</li>
              <li>First to power {CONSOLES_NEEDED} consoles wins.</li>
            </ol>
            <p className="gd-overlay-action">Press Enter to play</p>
          </div>
        )}
        {paused && phase === 'playing' && (
          <div className="gd-overlay">
            <p className="gd-overlay-title">Paused</p>
            <div className="overlay-actions">
              <button type="button" className="gd-btn" onClick={pauseToggle}>Resume</button>
              <button type="button" className="gd-btn ghost" onClick={exitToPortal}>Exit</button>
            </div>
          </div>
        )}
        {phase === 'gameover' && (
          <div className="gd-overlay">
            <p className="gd-overlay-title">
              {hud?.outcome === 'win' ? 'Smoke machine stopped!' : hud?.outcome === 'timeout' ? "Time's up!" : 'Caught!'}
            </p>
            <p>
              Score {hud?.score ?? 0} · Best {hud?.best ?? 0}
              {hud && hud.rivals.length > 0 && (
                <>
                  {' '}· Rivals:{' '}
                  {hud.rivals.map((r) => `${r.name} ${r.powered}`).join(', ')}
                </>
              )}
            </p>
            <div className="overlay-actions">
              <button type="button" className="gd-btn" onClick={begin}>Play again</button>
              <button type="button" className="gd-btn ghost" onClick={exitToPortal}>Exit</button>
            </div>
          </div>
        )}
      </div>

      <details className="gd-howto">
        <summary>How to play</summary>
        <ol>
          <li>WASD move · mouse drag look · Space jump · E install battery · P pause</li>
          <li>Grab cyan batteries, press E at a console to power it</li>
          <li>Hide in bushes or break line-of-sight when hounds chase</li>
          <li>Morph pickups change your form: animals for speed/jump, monster
            essences for stealth &amp; intimidation</li>
          <li>Beat the rival kids to powering all consoles</li>
        </ol>
      </details>
      <p className="gd-hint">
        WASD move · Shift sprint · click canvas for mouse-look (or drag) · Space jump · E interact · P pause · M mute
      </p>
    </div>
  )
}
