import type { ReactNode } from 'react'

interface Props {
  paused: boolean
  canPause: boolean
  canStop: boolean
  muted: boolean
  onPauseToggle: () => void
  onStop: () => void
  onExit: () => void
  onToggleMute: () => void
}

/** Shared pause/stop/exit/mute bar for all 3D games (parity with 2D games). */
export default function GameControlsBar({
  paused,
  canPause,
  canStop,
  muted,
  onPauseToggle,
  onStop,
  onExit,
  onToggleMute,
}: Props) {
  return (
    <div className="gd-controls">
      <button
        type="button"
        className="gd-ctrl"
        onClick={onPauseToggle}
        disabled={!canPause}
      >
        {paused ? 'Resume' : 'Pause'}
      </button>
      <button type="button" className="gd-ctrl" onClick={onStop} disabled={!canStop}>
        Stop
      </button>
      <button type="button" className="gd-ctrl" onClick={onExit}>
        Exit
      </button>
      <button
        type="button"
        className="gd-mute"
        onClick={onToggleMute}
        aria-label={muted ? 'Unmute' : 'Mute'}
      >
        {muted ? '🔇' : '🔊'}
      </button>
    </div>
  )
}

export function GameOverlay({ children }: { children: ReactNode }) {
  return <div className="gd-overlay">{children}</div>
}
