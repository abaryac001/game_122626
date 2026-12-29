let audioCtx: AudioContext | null = null
let muted = false

export function setMuted(m: boolean) {
  muted = m
}

export function isMuted() {
  return muted
}

export function playTone(
  freqStart: number,
  freqEnd: number,
  duration: number,
  type: OscillatorType = 'sine',
  volume = 0.05,
  delay = 0,
) {
  if (muted) return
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

export function noiseBurst(duration = 0.2, volume = 0.05, delay = 0) {
  if (muted) return
  const Ctor =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext
  if (!Ctor) return
  audioCtx ??= new Ctor()
  if (audioCtx.state === 'suspended') void audioCtx.resume()
  const t0 = audioCtx.currentTime + delay
  const len = Math.floor(audioCtx.sampleRate * duration)
  const buffer = audioCtx.createBuffer(1, len, audioCtx.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len)
  const src = audioCtx.createBufferSource()
  src.buffer = buffer
  const gain = audioCtx.createGain()
  gain.gain.value = volume
  const filter = audioCtx.createBiquadFilter()
  filter.type = 'lowpass'
  filter.frequency.value = 800
  src.connect(filter).connect(gain).connect(audioCtx.destination)
  src.start(t0)
}
