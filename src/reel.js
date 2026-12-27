// Keep a short silent recording of the rendered view. No world state, input,
// random numbers or rewards get replayed. Only one highlight survives a run.
export class Reel {
  history = []
  best = null
  clock = 0
  last = -1
  previous = {}
  capture(g, dt) {
    if (!['arrival', 'heist', 'cinematic', 'drive', 'crash', 'victory'].includes(g.phase)) return
    this.clock += dt
    if (this.clock - this.last < 1 / 20 - 0.001) return
    this.last = this.clock
    const before = this.previous,
      s = g.stats
    const now = {
      phase: g.phase,
      falls: s.accidents,
      chaos: s.chaos,
      stops: s.blocked || 0,
      lives: g.lives,
      loot: g.loaded,
      prank: g.film?.subtitle,
    }
    this.previous = now
    let score = 0,
      title = ''
    if (now.prank && !before.prank) {
      score = 2
      title = now.prank
    }
    if (now.loot > before.loot) {
      score = 1
      title = 'Special delivery'
    }
    if (now.chaos > before.chaos) {
      score = 3
      title = 'Collateral damage'
    }
    if (now.lives < before.lives) {
      score = 4
      title = 'Paint job'
    }
    if (now.stops > before.stops) {
      score = 6
      title = 'Patrol pileup'
    } else if (now.falls > before.falls) {
      score = 5
      title = 'Gravity wins'
    }
    if (g.phase === 'crash' && before.phase !== 'crash') {
      score = 7
      title = 'The getaway that got away'
    }
    if (g.phase === 'victory' && !this.best) {
      score = 1
      title = 'Photo finish'
    }
    const expired = this.history[0]?.t < this.clock - 1.28 ? this.history.shift() : null
    const canvas =
      expired && !this.best?.frames.includes(expired) ? expired.canvas : document.createElement('canvas')
    const src = g.renderer.domElement
    const ratio = Math.min(1, 576 / Math.max(src.width, src.height))
    const w = Math.round(src.width * ratio),
      h = Math.round(src.height * ratio)
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w
      canvas.height = h
    }
    canvas.getContext('2d', { alpha: false }).drawImage(src, 0, 0, w, h)
    const frame = { canvas, t: this.clock }
    this.history.push(frame)
    if (score > (this.best?.score || 0)) {
      this.best = { score, title, frames: this.history.slice(), end: this.clock + 1.47 }
    } else if (this.best && this.best.end >= this.clock) this.best.frames.push(frame)
  }
  available() {
    return this.best?.frames.length >= 3
  }
}

export function showReel(reel) {
  if (!reel?.available()) return
  const { frames, title } = reel.best,
    first = frames[0].t,
    length = frames.at(-1).t - first
  const viewer = document.createElement('dialog')
  viewer.className = 'reel'
  viewer.innerHTML =
    '<header><h1>Chaos cam</h1><button class="square" aria-label="Close replay">×</button></header><canvas></canvas><input aria-label="Replay position" type="range" min="0" step=".01"><div class="flex"><button class="toggle">Pause</button><button data-speed=".25">¼×</button><button class="selected" data-speed=".5">½×</button><button data-speed="1">1×</button></div><p></p>'
  document.body.append(viewer)
  const canvas = viewer.querySelector('canvas'),
    bar = viewer.querySelector('input'),
    toggle = viewer.querySelector('.toggle')
  viewer.querySelector('p').textContent = title
  bar.max = length
  let t = 0,
    last = performance.now(),
    speed = 0.5,
    playing = true,
    raf
  const draw = () => {
    const f = frames.find((frame) => frame.t >= first + t) || frames.at(-1)
    if (canvas.width !== f.canvas.width || canvas.height !== f.canvas.height) {
      canvas.width = f.canvas.width
      canvas.height = f.canvas.height
    }
    canvas.getContext('2d').drawImage(f.canvas, 0, 0)
    bar.value = t
  }
  function play(value) {
    playing = value
    toggle.textContent = value ? 'Pause' : t >= length ? 'Again' : 'Play'
    if (value && t >= length) t = 0
  }
  function loop(now) {
    if (playing) {
      t = Math.min(length, t + ((now - last) * speed) / 1000)
      if (t >= length) play(false)
      draw()
    }
    last = now
    raf = requestAnimationFrame(loop)
  }
  bar.oninput = () => {
    t = +bar.value
    play(false)
    draw()
  }
  toggle.onclick = () => play(!playing)
  viewer.querySelector('.square').onclick = () => viewer.close()
  viewer.onkeydown = (e) => {
    e.stopPropagation()
    if (e.code === 'Space') {
      e.preventDefault()
      play(!playing)
    }
  }
  viewer.onclick = (e) => {
    e.stopPropagation()
    if (!e.target.dataset.speed) return
    speed = +e.target.dataset.speed
    for (const b of viewer.querySelectorAll('[data-speed]')) b.classList.toggle('selected', b === e.target)
    play(true)
  }
  viewer.onclose = () => {
    cancelAnimationFrame(raf)
    viewer.remove()
  }
  viewer.showModal()
  loop(last)
}
