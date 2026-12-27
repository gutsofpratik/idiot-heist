import { roster, save } from './progression'
let ctx
const song = new Audio('./heist.mp3')
song.loop = true
export function sync() {
  song.volume = save.muted ? 0 : save.music * 0.005
  if (save.muted || !save.speech) window.speechSynthesis?.cancel()
}
export function startAudio() {
  ctx ??= new AudioContext()
  prepare()
  if (ctx.state === 'suspended') ctx.resume()
  sync()
  if (song.paused) song.play().catch(() => {})
}
export function fx(from = 300, to = 660, duration = 0.1, type = 'sine', gain = 0.24, delay = 0) {
  if (!ctx || save.muted || !save.effects) return
  const s = ctx.createOscillator(),
    g = ctx.createGain(),
    t = ctx.currentTime + delay
  s.type = type
  s.frequency.setValueAtTime(from, t)
  s.frequency.exponentialRampToValueAtTime(to, t + duration)
  g.gain.setValueAtTime(0.0001, t)
  g.gain.linearRampToValueAtTime(gain * save.effects * 0.01, t + 0.009)
  g.gain.exponentialRampToValueAtTime(0.0001, t + duration)
  s.connect(g).connect(ctx.destination)
  s.start(t)
  s.stop(t + duration + 0.01)
}
// Short noise transient and a descending pop for the patrol cars' foam cannons.
export function gunshot() {
  if (!ctx || save.muted || !save.effects) return
  const buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.18), ctx.sampleRate)
  const samples = buffer.getChannelData(0)
  for (let i = 0; i < samples.length; i++)
    samples[i] = (Math.random() * 2 - 1) * Math.exp((-i * 8) / samples.length) * save.effects * 0.006
  const source = ctx.createBufferSource()
  source.buffer = buffer
  source.connect(ctx.destination)
  source.start()
  fx(345, 46, 0.23, 'triangle', 0.5)
  fx(1275, 560, 0.15, 'sine', 0.14, 0.06)
}
export function speak(name, line) {
  const pitch = roster[name]?.voice || 1
  if (save.speech && window.speechSynthesis && !save.muted) {
    const u = new SpeechSynthesisUtterance(line)
    u.lang = 'en-US'
    u.pitch = pitch
    u.rate = 0.85 + pitch * 0.2
    u.volume = save.effects * 0.01
    const voices = speechSynthesis.getVoices().filter((v) => v.lang.startsWith('en'))
    u.voice = voices[Object.keys(roster).indexOf(name) % voices.length] || null
    speechSynthesis.cancel()
    speechSynthesis.speak(u)
  } else
    for (let i = 0; i < Math.min(8, line.length / 4); i++)
      fx(
        pitch * (190 + Math.random() * 80),
        pitch * (i % 2 ? 130 : 380),
        0.12,
        name === 'Dave' ? 'sine' : 'triangle',
        0.16,
        i * 0.091,
      )
}
export function hush() {
  window.speechSynthesis?.cancel()
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) song.pause()
  else if (ctx) startAudio()
})

import effects from './foley.mp3?inline'
let samples, loading
const clips = { vault: [0, 1, 0.55], cash: [2, 1, 0.53], pop: [5.93, 1.19, 0.72], crash: [7.94, 1.32, 0.67] }
function prepare() {
  if (!loading)
    loading = fetch(effects)
      .then((r) => r.arrayBuffer())
      .then((b) => ctx.decodeAudioData(b))
      .then((s) => (samples = s))
      .catch(() => {})
}
export function sound(id, pitch = 1) {
  if (!ctx || save.muted || !save.effects || !samples) return
  const [offset, len, volume] = clips[id]
  const source = ctx.createBufferSource(),
    gain = ctx.createGain()
  source.buffer = samples
  gain.gain.value = volume * save.effects * 0.01
  source.playbackRate.value = pitch
  source.connect(gain).connect(ctx.destination)
  source.start(0, offset, len)
}
export function foley(g, dt, driving) {
  if (save.muted || !save.effects) return
  const speed = driving ? 1 : Math.min(1, Math.hypot(g.me.body.velocity.x, g.me.body.velocity.z) / 6)
  if (!driving && (speed < 0.15 || g.me.fall || g.me.p.y > 0.65)) return
  g.beat = (g.beat || 0) + dt * (driving ? 5 : 1.42 + speed * 2.29)
  if (g.beat < 1) return
  g.beat -= 1
  g.leftFoot = !g.leftFoot
  if (!driving) {
    fx(g.leftFoot ? 153 : 123, 39, 0.133, 'triangle', g.me.holding?.loot ? 0.25 : 0.125)
    if (g.me.holding?.loot && g.leftFoot) fx(1160, 962, 0.083, 'sine', 0.035)
  } else if (g.vehicle === 'Cart') {
    fx(g.leftFoot ? 385 : 225, 140, 0.107, 'triangle', 0.074)
    fx(1200, 550, 0.037, 'square', 0.019, 0.089)
  } else if (g.vehicle === 'Bike') {
    fx(446, 204, 0.064, 'triangle', 0.061)
    if (g.leftFoot) fx(503, 169, 0.035, 'square', 0.015, 0.04)
  } else fx(g.leftFoot ? 81 : 77, 59, 0.37, 'sawtooth', 0.046)
}

// A swept, rattling friction sound, with a second set of tires braking a beat later.
export function skid() {
  if (!ctx || save.muted || !save.effects) return
  const len = 1.68,
    rate = ctx.sampleRate,
    buffer = ctx.createBuffer(1, Math.floor(len * rate), rate)
  const data = buffer.getChannelData(0)
  let phase = 0
  for (let i = 0; i < data.length; i++) {
    const t = i / rate,
      u = t / len
    phase += (Math.PI * 2 * (1000 - 580 * u * u + 53 * Math.sin(28 * t) + 14 * Math.sin(119 * t))) / rate
    const grit = Math.random() - 0.5
    data[i] =
      (grit * 0.41 + Math.sin(phase) * 0.24 + Math.sin(0.51 * phase) * 0.16) * Math.sin(Math.PI * u) ** 0.52
  }
  for (const delay of [0, 0.28]) {
    const source = ctx.createBufferSource(),
      gain = ctx.createGain()
    gain.gain.value = 0.003 * save.effects
    source.buffer = buffer
    source.playbackRate.value = 1 - delay * 0.52
    source.connect(gain).connect(ctx.destination)
    source.start(ctx.currentTime + delay)
  }
}
