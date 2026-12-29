import { useEffect, useRef } from 'react'
import { addLookDelta, queueInteract, queueJump, supportsTouch } from './input'

/**
 * On-screen touch controls: left virtual joystick (move), right-side drag
 * (camera look), plus jump/interact buttons. Renders nothing on non-touch
 * devices unless forced.
 */
export default function TouchControls({ force = false }: { force?: boolean }) {
  const enabled = force || supportsTouch()
  const stickRef = useRef<HTMLDivElement>(null)
  const knobRef = useRef<HTMLDivElement>(null)
  const stickOrigin = useRef<{ id: number; cx: number; cy: number } | null>(null)
  const lookOrigin = useRef<{ id: number; x: number; y: number } | null>(null)

  useEffect(() => {
    const w = window as unknown as {
      __kautukaStick?: { x: number; z: number }
    }
    w.__kautukaStick = { x: 0, z: 0 }

    const RADIUS = 52

    const onDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement
      if (target.closest('.gd-touch-btn')) return
      if (e.clientX < window.innerWidth * 0.45 && !stickOrigin.current) {
        stickOrigin.current = { id: e.pointerId, cx: e.clientX, cy: e.clientY }
      } else if (!lookOrigin.current) {
        lookOrigin.current = { id: e.pointerId, x: e.clientX, y: e.clientY }
      }
    }
    const onMove = (e: PointerEvent) => {
      if (stickOrigin.current?.id === e.pointerId) {
        const dx = e.clientX - stickOrigin.current.cx
        const dy = e.clientY - stickOrigin.current.cy
        const len = Math.hypot(dx, dy)
        const cl = Math.min(len, RADIUS)
        const nx = len > 0 ? dx / len : 0
        const ny = len > 0 ? dy / len : 0
        w.__kautukaStick = { x: (nx * cl) / RADIUS, z: (ny * cl) / RADIUS }
        if (knobRef.current) {
          knobRef.current.style.transform = `translate(${nx * cl}px, ${ny * cl}px)`
        }
        if (stickRef.current) {
          stickRef.current.style.left = `${stickOrigin.current.cx}px`
          stickRef.current.style.top = `${stickOrigin.current.cy}px`
        }
      } else if (lookOrigin.current?.id === e.pointerId) {
        addLookDelta(e.clientX - lookOrigin.current.x, e.clientY - lookOrigin.current.y)
        lookOrigin.current.x = e.clientX
        lookOrigin.current.y = e.clientY
      }
    }
    const onUp = (e: PointerEvent) => {
      if (stickOrigin.current?.id === e.pointerId) {
        stickOrigin.current = null
        w.__kautukaStick = { x: 0, z: 0 }
        if (knobRef.current) knobRef.current.style.transform = 'translate(0,0)'
      }
      if (lookOrigin.current?.id === e.pointerId) lookOrigin.current = null
    }

    window.addEventListener('pointerdown', onDown)
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onUp)
    return () => {
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
    }
  }, [])

  if (!enabled) return null

  return (
    <div className="gd-touch-layer">
      <div ref={stickRef} className="gd-stick" />
      <div ref={knobRef} className="gd-stick-knob" />
      <button
        type="button"
        className="gd-touch-btn jump"
        onPointerDown={(e) => {
          e.stopPropagation()
          queueJump()
        }}
      >
        ⤒
      </button>
      <button
        type="button"
        className="gd-touch-btn interact"
        onPointerDown={(e) => {
          e.stopPropagation()
          queueInteract()
        }}
      >
        E
      </button>
      <button
        type="button"
        className="gd-touch-btn sprint"
        onPointerDown={(e) => {
          e.stopPropagation()
          const w = window as unknown as { __kautukaSprint?: boolean }
          w.__kautukaSprint = !w.__kautukaSprint
        }}
      >
        »
      </button>
    </div>
  )
}
