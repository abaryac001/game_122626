import {
  BOUNDARY_Y,
  HIT_T0,
  HIT_T1,
  VIEW_H,
  VIEW_W,
} from './engine'
import type { GameState } from './types'

// Deterministic ground splotches (no Math.random in render)
const SPLOTCHES = Array.from({ length: 42 }, (_, i) => {
  const a = i * 137.508
  return {
    x: 40 + ((a * 7.13) % (VIEW_W - 80)),
    y: 170 + ((a * 3.71) % (VIEW_H - 210)),
    r: 6 + ((a * 1.3) % 22),
  }
})

const HOUSES = [
  { x: 120, w: 110, h: 60 },
  { x: 730, w: 130, h: 70 },
]

const TREES = [
  { x: 60, y: 120, r: 34 },
  { x: 905, y: 130, r: 40 },
  { x: 330, y: 105, r: 26 },
  { x: 620, y: 100, r: 30 },
]

function drawSky(ctx: CanvasRenderingContext2D) {
  const g = ctx.createLinearGradient(0, 0, 0, 190)
  g.addColorStop(0, '#8ec9ee')
  g.addColorStop(1, '#d8ecf7')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, VIEW_W, 190)

  // sun
  ctx.fillStyle = '#ffd75e'
  ctx.beginPath()
  ctx.arc(840, 55, 30, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = 'rgba(255,215,94,0.35)'
  ctx.beginPath()
  ctx.arc(840, 55, 44, 0, Math.PI * 2)
  ctx.fill()
}

function drawHouses(ctx: CanvasRenderingContext2D) {
  for (const h of HOUSES) {
    const base = 168
    // body
    ctx.fillStyle = '#b98d5f'
    ctx.fillRect(h.x, base - h.h, h.w, h.h)
    // thatch roof
    ctx.fillStyle = '#7a4a21'
    ctx.beginPath()
    ctx.moveTo(h.x - 14, base - h.h)
    ctx.lineTo(h.x + h.w / 2, base - h.h - 42)
    ctx.lineTo(h.x + h.w + 14, base - h.h)
    ctx.closePath()
    ctx.fill()
    // door + window
    ctx.fillStyle = '#5d3a1a'
    ctx.fillRect(h.x + h.w / 2 - 10, base - 34, 20, 34)
    ctx.fillStyle = '#ffe9a8'
    ctx.fillRect(h.x + 14, base - h.h + 14, 16, 14)
  }
}

function drawTrees(ctx: CanvasRenderingContext2D) {
  for (const t of TREES) {
    ctx.fillStyle = '#6b4423'
    ctx.fillRect(t.x - 5, t.y, 10, 26)
    ctx.fillStyle = '#3f7d3a'
    ctx.beginPath()
    ctx.arc(t.x, t.y - 8, t.r, 0, Math.PI * 2)
    ctx.arc(t.x - t.r * 0.6, t.y + 4, t.r * 0.65, 0, Math.PI * 2)
    ctx.arc(t.x + t.r * 0.6, t.y + 4, t.r * 0.65, 0, Math.PI * 2)
    ctx.fill()
  }
}

function drawGround(ctx: CanvasRenderingContext2D) {
  const g = ctx.createLinearGradient(0, 150, 0, VIEW_H)
  g.addColorStop(0, '#cfa96f')
  g.addColorStop(1, '#a97c4e')
  ctx.fillStyle = g
  ctx.fillRect(0, 150, VIEW_W, VIEW_H - 150)

  for (const s of SPLOTCHES) {
    ctx.fillStyle = 'rgba(90,60,30,0.07)'
    ctx.beginPath()
    ctx.ellipse(s.x, s.y, s.r, s.r * 0.6, 0, 0, Math.PI * 2)
    ctx.fill()
  }

  // boundary line
  ctx.strokeStyle = 'rgba(255,255,255,0.65)'
  ctx.lineWidth = 3
  ctx.setLineDash([14, 10])
  ctx.beginPath()
  ctx.moveTo(30, BOUNDARY_Y)
  ctx.lineTo(VIEW_W - 30, BOUNDARY_Y)
  ctx.stroke()
  ctx.setLineDash([])
  ctx.fillStyle = 'rgba(255,255,255,0.75)'
  ctx.font = '13px system-ui, sans-serif'
  ctx.textAlign = 'right'
  ctx.fillText('boundary', VIEW_W - 40, BOUNDARY_Y - 8)
}

function drawPit(ctx: CanvasRenderingContext2D, pos: { x: number; y: number }) {
  ctx.fillStyle = '#4a2f18'
  ctx.beginPath()
  ctx.ellipse(pos.x, pos.y + 6, 26, 9, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#6b4423'
  ctx.beginPath()
  ctx.ellipse(pos.x, pos.y + 4, 20, 6, 0, 0, Math.PI * 2)
  ctx.fill()
}

function drawStick(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  len: number,
  thick: number,
  angle: number,
  color = '#8b5a2b',
) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(angle)
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.roundRect(-len / 2, -thick / 2, len, thick, thick / 2)
  ctx.fill()
  ctx.restore()
}

interface PersonOpts {
  shirt: string
  pants: string
  skin: string
  phase: number
  scale?: number
}

/** Simple animated human figure — head, torso, swinging arms and legs. */
function drawPerson(ctx: CanvasRenderingContext2D, x: number, y: number, o: PersonOpts) {
  const s = o.scale ?? 1
  const t = o.phase
  const bob = Math.sin(t * 2.2) * 1.5 * s
  const swing = Math.sin(t * 3.2) * 5 * s
  const hipY = y - 16 * s + bob
  const shoY = y - 30 * s + bob
  const headY = y - 38 * s + bob

  ctx.save()
  ctx.translate(x, 0)
  ctx.scale(s, s)
  ctx.translate(-x, 0)

  // legs
  ctx.strokeStyle = o.pants
  ctx.lineWidth = 3.4 * s
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(x, hipY)
  ctx.lineTo(x - 4 + swing * 0.6, y)
  ctx.moveTo(x, hipY)
  ctx.lineTo(x + 4 - swing * 0.6, y)
  ctx.stroke()

  // torso
  ctx.strokeStyle = o.shirt
  ctx.lineWidth = 6 * s
  ctx.beginPath()
  ctx.moveTo(x, hipY)
  ctx.lineTo(x, shoY)
  ctx.stroke()

  // arms (opposite swing to legs)
  ctx.strokeStyle = o.shirt
  ctx.lineWidth = 2.8 * s
  ctx.beginPath()
  ctx.moveTo(x - 3 * s, shoY + 3 * s)
  ctx.lineTo(x - 7 * s - swing * 0.5, shoY + 12 * s)
  ctx.moveTo(x + 3 * s, shoY + 3 * s)
  ctx.lineTo(x + 7 * s + swing * 0.5, shoY + 12 * s)
  ctx.stroke()

  // head
  ctx.fillStyle = o.skin
  ctx.beginPath()
  ctx.arc(x, headY, 6.5 * s, 0, Math.PI * 2)
  ctx.fill()

  ctx.restore()
}

const FIELDER_COLORS = [
  { shirt: '#e8913a', pants: '#4a5d8a', skin: '#c98d5f' },
  { shirt: '#4a9e6b', pants: '#5a4632', skin: '#8a5a3b' },
  { shirt: '#7a6fd0', pants: '#3d4a3a', skin: '#e0b58f' },
  { shirt: '#c75b7a', pants: '#4a5d8a', skin: '#6e4529' },
  { shirt: '#3f8fbf', pants: '#6b4a2f', skin: '#d9a066' },
]

function drawPeople(ctx: CanvasRenderingContext2D, s: GameState) {
  const t = s.phaseT + s.gulliT * 400

  for (let i = 0; i < s.fielders.length; i++) {
    const f = s.fielders[i]
    // fielders lean into a sprint while the ball is incoming
    const sprinting = s.phase === 'flight'
    drawPerson(ctx, f.x, f.y, {
      ...FIELDER_COLORS[i % FIELDER_COLORS.length],
      phase: t * (sprinting ? 2.4 : 1) + i * 2.1,
      scale: sprinting ? 1.05 : 1,
    })
  }

  // Striker at the current striking spot — green shirt for player, red for CPU
  const isAi = s.side === 'ai' && s.phase !== 'gameover'
  drawPerson(ctx, s.striker.x, s.striker.y, {
    shirt: isAi ? '#d64545' : '#3f8fbf',
    pants: '#4a3b2a',
    skin: '#c98d5f',
    phase: t * (s.phase === 'swing' ? 1.6 : 1),
    scale: 1.15,
  })
}

function drawAim(ctx: CanvasRenderingContext2D, s: GameState) {
  if (s.phase !== 'swing' || s.side !== 'player') return
  const dir = { x: s.aim * 0.75, y: -1 }
  const len = Math.hypot(dir.x, dir.y)
  const ux = dir.x / len
  const uy = dir.y / len
  const ex = s.striker.x + ux * 150
  const ey = s.striker.y + uy * 150
  ctx.strokeStyle = 'rgba(255,255,255,0.8)'
  ctx.lineWidth = 3
  ctx.setLineDash([8, 8])
  ctx.beginPath()
  ctx.moveTo(s.striker.x, s.striker.y - 10)
  ctx.lineTo(ex, ey)
  ctx.stroke()
  ctx.setLineDash([])
  ctx.fillStyle = 'rgba(255,255,255,0.9)'
  ctx.beginPath()
  ctx.arc(ex, ey, 7, 0, Math.PI * 2)
  ctx.fill()
}

function drawMeters(ctx: CanvasRenderingContext2D, s: GameState) {
  if (s.phase !== 'swing') return

  // Timing meter: vertical bar showing gulliT with hittable window
  const mx = 36
  const my = 240
  const mh = 200
  const mw = 22
  ctx.fillStyle = 'rgba(0,0,0,0.35)'
  ctx.fillRect(mx - 4, my - 24, mw + 8, mh + 48)
  ctx.fillStyle = '#26314a'
  ctx.fillRect(mx, my, mw, mh)
  // hittable window band
  const wy0 = my + (1 - HIT_T1) * mh
  const wy1 = my + (1 - HIT_T0) * mh
  ctx.fillStyle = 'rgba(74,222,128,0.45)'
  ctx.fillRect(mx, wy0, mw, wy1 - wy0)
  // marker
  const markerY = my + (1 - Math.min(1, s.gulliT)) * mh
  ctx.fillStyle = '#f2555a'
  ctx.fillRect(mx - 3, markerY - 2, mw + 6, 4)
  ctx.fillStyle = '#e6e6e6'
  ctx.font = '12px system-ui, sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText('timing', mx + mw / 2, my - 10)

  // Power meter
  const px = 40
  const py = VIEW_H - 46
  const pw = 220
  const ph = 18
  ctx.fillStyle = 'rgba(0,0,0,0.35)'
  ctx.fillRect(px - 4, py - 24, pw + 8, ph + 40)
  ctx.fillStyle = '#26314a'
  ctx.fillRect(px, py, pw, ph)
  const grad = ctx.createLinearGradient(px, 0, px + pw, 0)
  grad.addColorStop(0, '#4ade80')
  grad.addColorStop(0.7, '#facc15')
  grad.addColorStop(1, '#f2555a')
  ctx.fillStyle = grad
  ctx.fillRect(px, py, pw * s.charge, ph)
  ctx.strokeStyle = '#e6e6e6'
  ctx.lineWidth = 1
  ctx.strokeRect(px, py, pw, ph)
  ctx.fillStyle = '#e6e6e6'
  ctx.font = '12px system-ui, sans-serif'
  ctx.textAlign = 'left'
  ctx.fillText('power', px, py - 10)
  ctx.fillText(
    s.side === 'player' ? 'hold SPACE / press & hold' : 'CPU thinking…',
    px,
    py + ph + 16,
  )
}

export function render(ctx: CanvasRenderingContext2D, s: GameState) {
  drawSky(ctx)
  drawHouses(ctx)
  drawTrees(ctx)
  drawGround(ctx)
  drawAim(ctx, s)
  drawPit(ctx, s.striker)
  drawPeople(ctx, s)

  // Danda — tracks the airborne gulli while charging, then swings through
  const pivotX = s.striker.x - 4
  const pivotY = s.striker.y - 30
  let dandaAngle = -0.7
  if (s.phase === 'swing') {
    // aim the danda at the gulli's current arc position
    dandaAngle = Math.atan2(s.gulli.y - pivotY, s.gulli.x - pivotX)
    dandaAngle -= s.charge * 0.45 // pull back as power builds
  } else if (s.dandaSwing > 0 && s.shot) {
    // follow-through sweep from contact point toward the landing spot
    const p = 1 - s.dandaSwing / 220
    const ease = 1 - Math.pow(1 - p, 3)
    const contactA = Math.atan2(s.shot.from.y - pivotY, s.shot.from.x - pivotX)
    const followA = Math.atan2(s.shot.to.y - pivotY, s.shot.to.x - pivotX)
    let delta = followA - contactA
    while (delta > Math.PI) delta -= Math.PI * 2
    while (delta < -Math.PI) delta += Math.PI * 2
    dandaAngle = contactA + delta * ease
  } else if (s.phase === 'flight' || s.phase === 'resolve') {
    dandaAngle = -1.4 // held follow-through pose
  }
  drawStick(ctx, pivotX, pivotY, 96, 7, dandaAngle)

  // Gulli motion trail during flight
  if (s.phase === 'flight' && s.shot) {
    const p = Math.min(1, s.shot.t / s.shot.duration)
    for (const back of [0.06, 0.12]) {
      const pp = Math.max(0, p - back)
      const tx = s.shot.from.x + (s.shot.to.x - s.shot.from.x) * pp
      const ty =
        s.shot.from.y +
        (s.shot.to.y - s.shot.from.y) * pp -
        Math.sin(pp * Math.PI) * s.shot.arcH
      ctx.globalAlpha = back === 0.06 ? 0.35 : 0.18
      drawStick(ctx, tx, ty, 14, 4, s.gulliT * 4 + pp * 8, '#a06a35')
      ctx.globalAlpha = 1
    }
  }

  // Gulli (small tapered stick, spins fast in flight)
  const spin =
    s.phase === 'flight' && s.shot
      ? (s.shot.t / s.shot.duration) * Math.PI * 14
      : s.gulliT * Math.PI * 5
  drawStick(ctx, s.gulli.x, s.gulli.y, 17, 5.5, spin, '#a06a35')

  // Landing marker during flight
  if (s.phase === 'flight' && s.shot) {
    ctx.strokeStyle = 'rgba(255,255,255,0.7)'
    ctx.lineWidth = 2
    ctx.setLineDash([5, 5])
    ctx.beginPath()
    ctx.moveTo(s.shot.from.x, s.shot.from.y)
    ctx.lineTo(s.shot.to.x, s.shot.to.y)
    ctx.stroke()
    ctx.setLineDash([])
    ctx.fillStyle = 'rgba(255,255,255,0.8)'
    ctx.beginPath()
    ctx.arc(s.shot.to.x, s.shot.to.y, 8, 0, Math.PI * 2)
    ctx.fill()
  }

  drawMeters(ctx, s)

  // Resolve message on canvas too (DOM overlay also shows it)
  if (s.phase === 'resolve' && s.message) {
    ctx.fillStyle = 'rgba(0,0,0,0.45)'
    ctx.fillRect(VIEW_W / 2 - 190, 60, 380, 52)
    ctx.fillStyle = '#fff'
    ctx.font = 'bold 22px system-ui, sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText(s.message, VIEW_W / 2, 94)
  }
}

