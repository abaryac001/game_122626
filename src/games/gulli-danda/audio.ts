// WebAudio SFX for Gulli Danda — no audio assets.
let audioCtx: AudioContext | null = null
let soundEnabled = true

function playTone(
  freqStart: number,
  freqEnd: number,
  duration: number,
  type: OscillatorType = 'square',
  volume = 0.05,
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

export const gdAudio = {
  lob: () => playTone(280, 170, 0.28, 'sine', 0.05),
  hit: () => {
    playTone(190, 90, 0.08, 'sawtooth', 0.07)
    playTone(700, 500, 0.05, 'square', 0.04)
  },
  catchBall: () => playTone(160, 70, 0.18, 'triangle', 0.07),
  fieldOut: () => playTone(220, 90, 0.25, 'sawtooth', 0.06),
  score: () => {
    playTone(523, 523, 0.1, 'square', 0.05)
    playTone(659, 659, 0.1, 'square', 0.05, 0.09)
    playTone(784, 784, 0.16, 'square', 0.05, 0.18)
  },
  miss: () => playTone(240, 150, 0.2, 'sine', 0.05),
  turn: () => playTone(440, 440, 0.08, 'sine', 0.04),
  win: () => {
    const notes = [523, 587, 659, 784, 880]
    notes.forEach((n, i) => playTone(n, n, 0.14, 'square', 0.05, i * 0.11))
  },
  lose: () => {
    const notes = [392, 349, 311, 262]
    notes.forEach((n, i) => playTone(n, n * 0.9, 0.18, 'triangle', 0.05, i * 0.13))
  },
}

export function setGdMuted(muted: boolean) {
  soundEnabled = !muted
}
