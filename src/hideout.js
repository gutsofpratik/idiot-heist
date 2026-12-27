import { T, box, ball, group, cyl, ring, sign, light, ink, gold } from './art'
import { laptop, display, typePose } from './hacker'
import { actor, pose } from './actors'
import { animateParts } from './bodywork'
import { ride } from './getaway'
import { save, rides, team } from './progression'

let renderer, raf, scene

// Portrait animation is cosmetic. The heist clock controls when the crew answers.
export function solverPortrait(parent, name, duration, ready) {
  stopPreview()
  renderer ??= new T.WebGLRenderer({ antialias: true })
  renderer.setSize(202, 202, false)
  parent.replaceChildren(renderer.domElement)
  scene = new T.Scene()
  light(scene)
  scene.background = new T.Color('#294e74')
  const cam = new T.PerspectiveCamera(33, 1, 0.05, 12)
  cam.position.set(0, 1.42, 3.29)
  cam.lookAt(0, 1.34, 0)
  const a = actor({ scene, world: { addBody() {} }, actors: [] }, name, 0, 0)
  const computer = name === 'Bob' ? laptop(scene) : null
  if (computer) {
    cam.position.set(-1.54, 1.91, 3.06)
    cam.lookAt(0, 1.29, 0.24)
  }
  const start = performance.now()
  function update(now) {
    const t = save.reduced ? 0 : (now - start) / 1000
    const bounce = ready ? Math.sin(Math.min(1, t * 2) * Math.PI) : 0
    a.head.rotation.set(
      ready ? -0.1 * bounce : 0.29,
      ready ? 0.12 : Math.sin(t * 9) * 0.35,
      ready ? -0.08 : 0.14,
    )
    a.torso.position.y = bounce * 0.098
    a.limbs[2].rotation.set(ready ? -0.37 : -1.89, 0, ready ? 2.34 + 0.26 * Math.sin(13 * t) : 0.46)
    a.limbs[0].rotation.set(ready ? -0.38 : -1.32 + 0.42 * Math.sin(t * 23), 0, -0.27)
    a.mouth.scale.y = ready ? 1.1 + 0.5 * Math.sin(31 * t) : 0.43
    a.eyes.forEach((e) => (e.scale.y = ready ? 1.08 : 0.81 + 0.15 * Math.sin(12 * t)))
    if (computer) {
      display(computer, t, 1, ready ? 3 : 1, ready ? 1 : Math.min(1, t / duration))
      if (!ready) typePose(a, t)
    }
    renderer.render(scene, cam)
    if (!save.reduced && t < duration + 1.57) raf = requestAnimationFrame(update)
  }
  update(start)
}
export function stopPreview() {
  cancelAnimationFrame(raf)
  if (renderer) {
    const el = renderer.domElement
    el.onpointerdown = el.onpointermove = el.onpointerup = el.onpointercancel = null
  }
  if (scene) {
    scene.traverse((o) => {
      if (o.isLight) o.dispose?.()
    })
    scene.clear()
    scene = null
  }
}
export function preview(parent, tab) {
  stopPreview()
  renderer ??= new T.WebGLRenderer({ antialias: true })
  renderer.shadowMap.enabled = true
  renderer.setSize(880, 300, false)
  parent.replaceChildren(renderer.domElement)
  scene = new T.Scene()
  light(scene)
  const cam = new T.PerspectiveCamera(33, 880 / 300, 0.05, 40)
  cam.position.set(0, 1.65, 5.6)
  cam.lookAt(0, 1.32, 0)
  box(scene, '#255675', 0, 2, -2.4, 24, 8, 0.1)
  box(scene, '#182840', 0, 0, -2.3, 24, 1, 0.2)
  for (let i = -6; i <= 6; i++) box(scene, '#c08352', i * 1.02, -0.12, 0, 1, 0.22, 12)
  cyl(scene, save.decor === 1 ? '#6c26ac' : save.decor === 2 ? '#11a096' : '#cc3b4e', 0, 0.013, 0, 2.72, 0.04)
  const g = { scene, world: { addBody() {} }, actors: [], time: 0 }
  if (tab === 'ride') {
    const van = ride(scene, rides[save.ride][0])
    van.rotation.y = 1.95
    van.scale.setScalar(save.ride >= 5 ? 0.61 : 0.78)
  } else {
    const a = actor(g, 'You', 0, 0.24)
    a.face = 0.21
    if (tab === 'base') {
      const lineup = team()
      if (lineup.length === 5) a.p.x = 0.6
      for (const [i, n] of lineup.entries()) {
        const x = lineup.length === 5 ? [-1.8, -0.6, 1.8, 3, -3][i] : [-2.42, -1.26, 1.41, 2.67][i]
        const other = actor(g, n, x, Math.abs(x) > 2.5 ? 0.19 : -0.11)
        other.face = -x * 0.17
        other.root.scale.setScalar(0.87)
      }
    }
  }
  for (let s of [-1, 1]) {
    const x = s * 3.26
    box(scene, '#784632', x, 0.43, -1, 1.33, 0.84, 1.15, 0.05)
    box(scene, '#ba8050', x, 0.9, -1, 1.44, 0.14, 1.21)
    sign(scene, s < 0 ? 'THE HIDEOUT' : 'IDIOT HEIST', x, 2.75, -2.28, 2.63, 0.57, ink, gold)
    if (save.decor === 1) {
      for (let j = 0; j < 5; j++)
        ball(
          scene,
          j % 2 ? '#ff7de1' : '#8b50fe',
          x + (j - 2) * 0.26,
          1.5 + Math.sin(j * 4) * 0.26,
          -1,
          0.31,
          0.39,
          0.31,
        )
    } else if (save.decor === 2) {
      for (let i = 0; i < 5; i++)
        box(scene, '#6cd555', x, 1.06 + i * 0.19, -1, 0.83, 0.168, 0.53).rotation.y = i
      ball(scene, gold, x, 2.18, -1, 0.42, 0.42, 0.08)
      sign(scene, '$', x, 2.17, -0.91, 0.59, 0.61, 'transparent', ink)
    } else if (save.decor === 3) {
      cyl(scene, gold, x, 1.19, -1, 0.11, 0.49)
      cyl(scene, gold, x, 1, -1, 0.34, 0.09)
      ball(scene, gold, x, 1.72, -1, 0.48, 0.51, 0.48)
      for (let j of [-1, 1]) ring(scene, gold, x + j * 0.47, 1.79, -1, 0.19, 0.051)
      sign(scene, '1', x, 1.79, -0.511, 0.366, 0.44, 'transparent', ink)
    } else {
      box(scene, '#d5ab6a', x, 1.43, -1, 0.94, 0.92, 0.94)
      box(scene, '#f1d697', x, 1.43, -1, 0.24, 0.94, 0.958)
    }
  }
  function draw(t) {
    g.time = t * 0.001
    for (const a of g.actors) {
      a.p.y = 0.49
      pose(g, a, 0.016)
    }
    renderer.render(scene, cam)
    if (!save.reduced) raf = requestAnimationFrame(draw)
  }
  draw(0)
}

// Reuse the preview context. The showroom uses the same assembled model as the live heist.
export function turntable(parent, { id, kit, category, installed }) {
  stopPreview()
  renderer ??= new T.WebGLRenderer({ antialias: true })
  const canvas = renderer.domElement
  parent.append(canvas)
  renderer.shadowMap.enabled = true
  scene = new T.Scene()
  light(scene)
  const cam = new T.PerspectiveCamera(32, 1, 0.05, 45)
  cam.aspect = 0
  const small = id < 2,
    center = small ? 0.88 : id === 8 ? 1.99 : 1.55
  const dist = small ? 5.7 : id === 8 ? 10 : 8.9
  cam.position.set(0, center + dist * 0.26, dist)
  cam.lookAt(0, center, 0)
  box(scene, '#0c2138', 0, 2, -4, 36, 16, 0.2)
  box(scene, '#203350', 0, -0.27, 0, 42, 0.24, 33)
  for (let j = -14; j <= 14; j++) {
    box(scene, '#304460', j, 0.02 - 0.17, 0, 0.035, 0.01, 20)
    box(scene, '#304460', 0, -0.15, j, 27, 0.01, 0.035)
    box(scene, '#193955', j * 1.26, 2, -3.84, 1.19, 8, 0.09)
    if (Math.abs(j) % 4 === 3) {
      box(scene, '#67efff', j * 1.26, 2, -3.7, 0.087, 6, 0.09)
      for (let h = 0; h < 5; h++)
        box(scene, gold, j * 1.26, 0.26 + h * 0.32, -3.59, 0.47, 0.13, 0.06).rotation.z = -0.42
    }
  }
  for (const y of [0.62, 4.5]) box(scene, '#4185ad', 0, y, -3.74, 32, 0.07, 0.044)
  const radius = small ? 2.04 : 3.24
  cyl(scene, ink, 0, -0.083, 0, radius, 0.18)
  cyl(scene, '#436285', 0, 0.005, 0, radius * 0.954, 0.016)
  ring(scene, '#65ffdf', 0, 0.019, 0, radius * 0.95, 0.026).rotation.x = Math.PI / 2
  for (let j = 0; j < 32; j++) {
    const tick = group(scene)
    tick.rotation.y = (j * Math.PI) / 16
    box(tick, j % 4 ? '#a2b4cf' : gold, 0, 0.022, radius * 0.892, 0.082, 0.012, j % 4 ? 0.116 : 0.25)
  }
  const o = ride(scene, rides[id][0], kit)
  const target = category === 'engine' ? 2.76 : category === 'tires' ? 1.81 : 2.22
  const begin = performance.now()
  const base = o.wheels.map((w) => w.position.x)
  let yaw = target,
    drag,
    manual = false
  canvas.onpointerdown = (e) => {
    drag = e.clientX
    manual = true
    canvas.setPointerCapture(e.pointerId)
  }
  canvas.onpointermove = (e) => {
    if (drag == null) return
    yaw += 0.012 * (e.clientX - drag)
    drag = e.clientX
    if (save.reduced) draw(performance.now())
  }
  canvas.onpointercancel = canvas.onpointerup = () => {
    drag = null
  }
  function draw(now) {
    if (!parent.isConnected) return
    const aspect = parent.clientWidth / Math.max(1, parent.clientHeight)
    if (cam.aspect !== aspect) {
      cam.aspect = aspect
      cam.updateProjectionMatrix()
      renderer.setSize(Math.round(470 * aspect), 470, false)
    }
    const t = (now - begin) * 0.001,
      u = save.reduced ? 1 : Math.min(1, t / (installed ? 0.84 : 0.53))
    const snap = 1 - Math.pow(1 - u, 3) * Math.cos(u * 6)
    o.rotation.y = yaw + (manual || save.reduced ? 0 : 0.24 * Math.sin(t * 0.68) - 0.36 * (1 - snap))
    o.position.y = Math.sin(u * Math.PI) * (installed ? 0.29 : 0.075)
    for (const [j, w] of o.wheels.entries()) {
      w.position.x = base[j] + (category === 'tires' ? (base[j] < 0 ? -1 : 1) * (1 - snap) * 1.16 : 0)
      w.rotation.set(0, save.reduced ? 0 : -t * 2.5, Math.PI / 2, 'ZXY')
    }
    if (o.motor && category === 'engine')
      o.motor.position.y = (small ? (id === 1 ? 0.72 : 1.43) : 1.44) + 1.09 * (1 - snap)
    if (o.guard && category === 'armor') {
      o.guard.position.z = (small ? -1.09 : -2.26) - (1 - snap)
      for (const [i, plate] of o.plates.entries())
        plate.position.x = (i ? 1 : -1) * ((small ? (id === 1 ? 0.76 : 0.68) : 1.23) + 1 - snap)
    }
    if (category === 'paint') o.scale.setScalar(1 + 0.048 * Math.sin(u * Math.PI))
    animateParts(o, t, 0.65)
    renderer.render(scene, cam)
    if (!save.reduced) raf = requestAnimationFrame(draw)
  }
  draw(begin)
}
