import type { InputState } from '../types'

const keys = new Set<string>()
let lookDX = 0
let lookDY = 0
let jumpQueued = false
let interactQueued = false

function isTouchDevice(): boolean {
  return (
    typeof window !== 'undefined' &&
    (navigator.maxTouchPoints > 0 || 'ontouchstart' in window)
  )
}

export function initInput(): () => void {
  const down = (e: KeyboardEvent) => {
    if (e.repeat) return
    keys.add(e.code)
    if (e.code === 'Space') {
      e.preventDefault()
      jumpQueued = true
    } else if (e.code === 'KeyE') {
      interactQueued = true
    }
  }
  const up = (e: KeyboardEvent) => keys.delete(e.code)
  const blur = () => keys.clear()

  // Mouse drag look (works without pointer lock; pointer lock optional)
  let dragging = false
  let lastX = 0
  let lastY = 0
  const md = (e: MouseEvent) => {
    if (e.button !== 0) return
    dragging = true
    lastX = e.clientX
    lastY = e.clientY
  }
  const mm = (e: MouseEvent) => {
    // pointer-lock look (preferred on desktop)
    if (document.pointerLockElement) {
      lookDX += e.movementX
      lookDY += e.movementY
      return
    }
    if (!dragging) return
    lookDX += e.clientX - lastX
    lookDY += e.clientY - lastY
    lastX = e.clientX
    lastY = e.clientY
  }
  const mu = () => {
    dragging = false
  }

  window.addEventListener('keydown', down)
  window.addEventListener('keyup', up)
  window.addEventListener('blur', blur)
  window.addEventListener('mousedown', md)
  window.addEventListener('mousemove', mm)
  window.addEventListener('mouseup', mu)

  return () => {
    window.removeEventListener('keydown', down)
    window.removeEventListener('keyup', up)
    window.removeEventListener('blur', blur)
    window.removeEventListener('mousedown', md)
    window.removeEventListener('mousemove', mm)
    window.removeEventListener('mouseup', mu)
  }
}

/** Called by touch controls overlay. */
export function addLookDelta(dx: number, dy: number) {
  lookDX += dx
  lookDY += dy
}

export function queueJump() {
  jumpQueued = true
}

export function queueInteract() {
  interactQueued = true
}

/** Returns a fresh InputState snapshot and clears edge-triggered fields. */
export function readInput(): InputState {
  let x = 0
  let z = 0
  if (keys.has('KeyW') || keys.has('ArrowUp')) z -= 1
  if (keys.has('KeyS') || keys.has('ArrowDown')) z += 1
  if (keys.has('KeyA') || keys.has('ArrowLeft')) x -= 1
  if (keys.has('KeyD') || keys.has('ArrowRight')) x += 1

  // Merge virtual joystick axes (stored on window by TouchControls)
  const stick = (window as unknown as { __kautukaStick?: { x: number; z: number } })
    .__kautukaStick
  if (stick) {
    x += stick.x
    z += stick.z
  }
  const touchSprint = (window as unknown as { __kautukaSprint?: boolean })
    .__kautukaSprint

  const len = Math.hypot(x, z)
  if (len > 1) {
    x /= len
    z /= len
  }

  const state: InputState = {
    move: { x, z },
    lookDX,
    lookDY,
    jump: keys.has('Space'),
    interact: keys.has('KeyE'),
    pause: keys.has('KeyP'),
    sprint:
      keys.has('ShiftLeft') ||
      keys.has('ShiftRight') ||
      touchSprint === true,
    jumpPressed: jumpQueued,
    interactPressed: interactQueued,
  }
  lookDX = 0
  lookDY = 0
  jumpQueued = false
  interactQueued = false
  return state
}

export function supportsTouch(): boolean {
  return isTouchDevice()
}
