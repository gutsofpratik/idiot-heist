import { T, group, box, ball, cyl, sign, ink, gold, light, batch } from './art'
import { actor } from './actors'
import { flash, patrol, siren } from './police'
import { fx, hush } from './audio'
import { burst, updateItems } from './objects'
import { camera, unit, mix, range, V, cue, thud } from './cinema'

const PI = Math.PI
const LINEUP = 2.9,
  JAIL = 5.12,
  END = 8.03
// Keep the bigger crews in frame and line faces up with the gaps between the bars.
const slots = {
  1: [-0.75],
  2: [-0.75, 0.75],
  3: [-2.25, -0.75, 0.75],
  4: [-2.25, -0.75, 0.75, 2.25],
}

function impact(g) {
  const f = g.film
  f.hit = g.car.position.clone()
  f.side = f.hit.x > 0 ? -1 : 1
  f.center = V(f.hit.x * 0.37, 0, f.hit.z - 3.57)
  f.yaw = g.car.rotation.y
  f.block = f.barrier?.position.clone()
  for (const gun of g.guns) gun.shot.visible = false
  g.screen.visible = g.reticle.visible = false
  for (const bolt of g.tracers) bolt.visible = false
  for (const obj of g.obstacles) if (obj.o !== f.barrier) obj.o.visible = false
  if (g.wallTrap) g.wallTrap.gate.visible = false
  if (g.air) {
    g.air.h.visible = g.air.spot.visible = g.air.cone.visible = false
    for (const b of g.obstacles) if (b.slide) b.slide.icon.visible = false
  }
  const units = g.cops.map((cop, i) => {
    if (!cop.wreck && cop.gap < 9) return cop
    cop.car.visible = false
    const backup = patrol(g.scene)
    backup.car.position.set(i ? 4 : -4, 0, f.center.z + 19)
    return backup
  })
  f.units = [...units, patrol(g.scene), patrol(g.scene)]
  f.starts = f.units.map((cop, i) => {
    cop.gun.visible = false
    cop.fill.intensity = 0
    return i < 2 ? cop.car.position.clone() : V(i === 2 ? -4 : 4, 0, f.center.z - 22)
  })
  // Keep the sun and its shadow frustum over the wreck, even late in the route.
  const sun = g.scene.children.find((o) => o.isDirectionalLight)
  sun.position.add(f.center)
  sun.target.position.copy(f.center)
  g.scene.add(sun.target)
  burst(g, V(f.hit.x, 1.23, f.hit.z - 1.82), 66, true)
  fx(122, 26, 0.71, 'triangle', 0.83)
  fx(620, 68, 0.31, 'square', 0.12)
}

function surround(g, dt) {
  const f = g.film,
    { center: c, hit, side: s, t } = f
  const u = unit(t / 1.46),
    slide = 1 - (1 - u) ** 2
  const bounce = Math.sin(PI * unit(t / 0.93)) + 0.23 * Math.sin(PI * unit((t - 0.93) / 0.39))
  const p = g.car.position
  p.lerpVectors(hit, c, slide)
  p.y = bounce * 1.3
  g.car.rotation.set(0.34 * bounce, mix(f.yaw, -s * PI * 0.5, slide), s * bounce * 0.73)
  g.me.head.rotation.z = -s * bounce * 0.51
  g.me.mouth.scale.y = 1.66
  if (f.barrier) {
    const b = f.barrier,
      v = unit(t / 1.24)
    b.position.copy(f.block)
    b.position.x += s * v * 1.45
    b.position.z -= v * 5.18
    b.position.y = 4 * v * (1 - v) * 3.12 + v * 0.35
    b.rotation.set(-2.5 * PI * v, s * v * 0.67, 0)
  }
  const targets = [
    [-4.6, 1.4, -1.03],
    [4.6, 1.4, 1.03],
    [0, -7.61, PI + 0.83],
    [0, 6.47, 0.89],
  ]
  f.units.forEach((cop, i) => {
    const [x, z, yaw] = targets[i]
    const approach = range(t, 0.58 + i * 0.16, 2.18 + i * 0.18)
    cop.car.position.lerpVectors(f.starts[i], V(c.x + x, 0, c.z + z), approach)
    cop.car.rotation.y = mix(i === 2 ? PI : 0, yaw, range(approach, 0.42, 1))
    cop.car.rotation.z = 0.078 * Math.sin(PI * approach)
    flash(g, cop)
  })
  cue(f, 'landing', 0.91, () => {
    thud()
    burst(g, V(p.x, 0.4, p.z), 22)
  })
  cue(f, 'clank', 1.23, () => fx(472, 76, 0.41, 'square', 0.12))
  cue(f, 'backup', 1.4, siren)
  cue(f, 'brake', 1.83, () => fx(960, 184, 0.84, 'triangle', 0.26))
  if (t < 1.28) {
    const shake = Math.sin(t * 43) * Math.max(0, 0.12 - t * 0.27)
    camera(
      g,
      'impact',
      V(p.x + s * (5.27 + t * 1.1), 1.28 + 2.32 * t + shake, p.z - 4.33 + 2.83 * t),
      V(p.x, p.y + 1.19, p.z - 0.27),
      s * (0.1 - 0.12 * t + shake),
    )
  } else if (t < LINEUP) {
    const a = range(t, 1.28, LINEUP)
    camera(
      g,
      'surround',
      V(c.x + s * (4 - 4 * a), 14.7 + 6.12 * a, c.z + 10.4 - 3.1 * a),
      V(c.x, 0.51, c.z + 0.12),
      s * (0.11 - 0.11 * a),
    )
  } else {
    // The reverse angle looks through the rear patrol car's position.
    f.units[3].car.visible = false
    if (!f.people) cast(g, f)
    g.me.root.visible = false
    for (const a of g.crew) a.root.visible = false
    const walk = range(t, 3.62, 5.39)
    const z = c.z + 3.07 + walk * 2.5
    lineup(f, t, c.x, z, walk, 1 - range(t, 4.08, 4.77))
    camera(
      g,
      'escort',
      V(c.x + mix(-1.16, 0.46, range(t, LINEUP, JAIL)), 1.69, z + 6.38),
      V(c.x, 1.24, z),
      -0.026 * (1 - walk),
    )
    cue(f, 'whistle', 3.14, () => fx(1170, 873, 0.31, 'sine', 0.23))
    for (let i = 0; i < 5; i++) cue(f, 'step' + i, 3.81 + i * 0.26, () => fx(123, 40, 0.15, 'triangle', 0.34))
  }
  updateItems(g, dt)
}

// Build fresh character rigs so the previous ragdoll, disguises or held props
// cannot distort a shot. Keep the selected outfit and the active crew.
function cast(g, f) {
  const make = (name) => actor(g, name, 0, 0, name === 'Officer')
  const names = g.crew.map((a) => a.name)
  names.splice(Math.floor(names.length / 2), 0, 'You')
  f.people = names.map(make)
  f.guards = [make('Officer'), make('Officer')]
}
function march(a, x, z, yaw, t, stride, hands, phase) {
  const wave = Math.sin(t * 13 + phase) * stride
  a.root.position.set(x, 0.017 + 0.086 * Math.abs(wave), z)
  a.root.rotation.y = yaw
  a.shadow.position.set(x, 0.046, z)
  a.torso.rotation.z = wave * 0.063
  a.head.rotation.set(
    (a.visitor ? 0 : 0.16) + Math.sin(t * 6 + phase) * 0.03,
    Math.sin(t * 3 + phase) * 0.19,
    wave * 0.061,
  )
  a.mouth.scale.y = a.visitor ? 0.46 : a.name === 'Dave' ? 1.62 : 0.76
  a.eyes.forEach((e) => (e.scale.y = Math.abs(Math.sin(t * 1.8 + phase)) < 0.048 ? 0.12 : 1))
  for (const [i, side] of [
    [0, -1],
    [2, 1],
  ]) {
    a.limbs[i + 1].rotation.x = side * wave * 0.63
    a.limbs[i].rotation.set(-side * wave * 0.53 * (1 - hands), 0, side * (0.15 + hands * 2.06))
  }
}
function lineup(f, t, x, z, walk, hands) {
  const stride = Math.sin(PI * walk)
  f.people.forEach((a, i) => {
    const raise = range(t, 2.89 + 0.08 * i, 3.21 + 0.08 * i)
    const count = f.people.length
    const offset = count > 4 ? (i - 2.5) * 1.12 : slots[count][i]
    if (count > 4) a.root.scale.setScalar(0.84)
    march(a, x + offset, z, 0, t, stride, hands * raise, i * 1.64)
  })
  f.guards.forEach((a, i) => {
    const side = i ? 1 : -1
    march(a, x + side * 3.79, z - 0.46, -side * (1 - walk) * 1.1, t, stride, 0, i * 2)
    a.limbs[i ? 0 : 2].rotation.x -= 1.32 * (1 - walk)
  })
}

function jailSet(g) {
  g.disposeScene()
  g.scene = new T.Scene()
  light(g.scene)
  g.actors = []
  g.items = []
  g.bits = []
  const f = g.film
  const wall = group(g.scene),
    steel = '#7491ac',
    slate = '#425577'
  box(wall, slate, 0, -0.09, 0, 60, 0.18, 36)
  box(wall, ink, 0, 4, -5.6, 60, 10, 0.36)
  for (let y = 0; y < 11; y++)
    for (let i = -11; i <= 11; i++) {
      const x = (i + (y % 2) * 0.5) * 1.81
      box(wall, y < 2 ? '#34486a' : slate, x, 0.375 + y * 0.76, -5.36, 1.79, 0.74, 0.23)
    }
  for (let s of [-1, 1]) {
    box(wall, ink, s * 5.3, 2.4, -2, 0.36, 5.2, 7)
    box(wall, slate, s * 14.7, 3, 1.42, 19, 8, 0.45)
    box(wall, '#264267', s * 14.7, 0.47, 1.68, 19, 0.89, 0.17)
    box(wall, steel, s * 4.96, 1.81, 1.16, 0.34, 3.64, 0.75)
    box(wall, ink, s * 4.96, 1.81, 1.58, 0.19, 3.61, 0.14)
    for (let j = 0; j < 4; j++) box(wall, steel, s * (3.43 + j * 0.38), 1.54, 1.41, 0.09, 3.08, 0.11)
    box(wall, ink, s * 2.34, 2.62, -5.12, 2.54, 1.2, 0.23)
    box(wall, '#9edbfa', s * 2.34, 2.62, -4.95, 2.27, 0.96, 0.12)
    for (let j = -1; j <= 1; j++) cyl(wall, steel, s * 2.34 + j * 0.6, 2.62, -4.84, 0.065, 1.07)
    box(wall, ink, s * 4.33, 0.48, -3.17, 1.71, 0.23, 3.82)
    box(wall, '#73afd2', s * 4.33, 0.71, -3.17, 1.58, 0.26, 3.66, 0.11)
    box(wall, 'white', s * 4.33, 0.93, -4.39, 1.32, 0.24, 0.71, 0.11)
  }
  box(wall, ink, 0, 4.81, 1.4, 40, 3.56, 0.46)
  box(wall, steel, 0, 3.09, 1.66, 10.33, 0.11, 0.12)
  box(wall, gold, 0, 3.53, 1.71, 2.94, 0.65, 0.13, 0.08)
  sign(wall, 'CELL 404', 0, 3.53, 1.79, 2.68, 0.54, gold, ink)
  for (let s of [-1, 1])
    for (let i = 0; i < 3; i++)
      box(wall, gold, s * (2.03 + i * 0.36), 3.51, 1.69, 0.16, 0.46, 0.048).rotation.z = -0.43
  batch(wall)
  f.gates = [-1, 1].map((s) => {
    const o = group(g.scene)
    for (let i = 0; i <= 2; i++)
      cyl(o, steel, s * (0.045 + i * (g.crew.length > 3 ? 1.02 : 1.425)), 1.55, 1.35, 0.063, 3.1)
    for (let y of [0.23, 0.69, 2.66, 2.96]) box(o, steel, s * 1.53, y, 1.35, 3.06, 0.086, 0.14)
    box(o, ink, s * 0.093, 1.55, 1.35, 0.147, 3.1, 0.2)
    return o
  })
  box(f.gates[1], gold, 0.09, 0.91, 1.51, 0.45, 0.33, 0.11, 0.05)
  ball(f.gates[1], ink, 0.09, 0.91, 1.586, 0.061)
  cast(g, f)
}

// Offset the frame without shifting the bars across the crew’s faces.
function cellView(g, progress) {
  const cam = g.camera
  const stacked = matchMedia('(max-width:600px) and (orientation:portrait)').matches
  const width = cam.aspect * 2 * Math.tan((cam.fov * PI) / 360)
  const depth = Math.max(6.18, (stacked ? 8.3 : 13.65) / width)
  cam.setViewOffset(
    innerWidth,
    innerHeight,
    stacked ? 0 : innerWidth * 0.224 * progress,
    stacked ? innerHeight * 0.202 * progress : 0,
    innerWidth,
    innerHeight,
  )
  cam.position.set(0, 1.57, depth)
  cam.lookAt(0, 1.57, 0)
  cam.updateMatrixWorld()
}
function lockup(g, t) {
  const f = g.film
  if (!f.gates) jailSet(g)
  f.shot = 'cell'
  const walk = range(t, 0, 1.52)
  lineup(f, t + JAIL, 0, -3.79 * (1 - walk), walk, 0)
  const slam = range(t, 1.29, 1.93)
  f.guards.forEach((a, i) => {
    const side = i ? 1 : -1
    a.root.rotation.y = -side * 1.27
    a.root.position.x = side * (3.81 + slam * 1.74)
    a.shadow.position.x = a.root.position.x
    a.limbs[i ? 0 : 2].rotation.x = -1.37
    f.gates[i].position.x = side * (3.18 * (1 - slam) + Math.sin(PI * range(t, 1.93, 2.11)) * 0.076)
  })
  f.people.forEach((a, i) => {
    a.head.rotation.x += range(t, 2, 2.45) * 0.14
    a.head.rotation.z = (i % 2 ? 1 : -1) * range(t, 2, 2.54) * 0.116
    if (t > 2.47) a.eyes.forEach((e) => (e.scale.y = 1))
  })
  const adjust = range(t, 2.26, END - JAIL)
  cellView(g, adjust)
  if (t < 2) {
    g.camera.position.z += 1.81 * (1 - range(t, 0, 2))
    g.camera.updateMatrixWorld()
  }
}
export function crashStep(g, dt) {
  const f = g.film
  if (g.reduced) return cell(g)
  if (!f.t) {
    hush()
    if (g.car) impact(g)
    else f.t = JAIL
  }
  f.t += dt
  if (f.t < JAIL) return surround(g, dt)
  lockup(g, f.t - JAIL)
  cue(f, 'rattle', JAIL + 1.28, () => fx(153, 385, 0.71, 'sawtooth', 0.12))
  cue(f, 'lock', JAIL + 1.93, () => {
    thud()
    fx(1210, 750, 0.49, 'triangle', 0.21)
    fx(640, 390, 0.35, 'square', 0.09, 0.14)
  })
  if (f.t >= END) cell(g)
}
export function reframeCell(g) {
  cellView(g, 1)
  g.draw(0)
}
export function cell(g) {
  g.film ??= {}
  lockup(g, END - JAIL)
  g.film = null
  g.phase = 'jail'
  g.keys.clear()
  g.draw(0)
  g.ui.show('jail')
}
