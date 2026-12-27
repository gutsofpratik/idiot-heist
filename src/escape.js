import { T } from './art'
import { pose, recover } from './actors'
import { fx, gunshot, hush } from './audio'
import { chaseNotice } from './driver'
import { drive, seat, driveStep } from './getaway'
import { patrol, siren, flash, aimCannon, fireEffects, tracer } from './police'
import { burst, updateItems } from './objects'

import { BOARD_AT, board, assemble, gather, passengers } from './passengers'
import { unit, mix, range, V, camera, thud, cue } from './cinema'
const PI = Math.PI
const CUT = 3.95,
  END = 5.95

export function escape(g) {
  if (g.me.fall) recover(g, g.me)
  if (g.me.holding) g.drop(g.me, false)
  const driver = g.driver
  if (driver !== g.me) {
    if (driver.fall) recover(g, driver)
    if (driver.holding) g.drop(driver, false)
    driver.p.copy(g.me.p)
    driver.hiding.visible = false
    driver.root.visible = driver.shadow.visible = true
    driver.mode = 'Driving'
  }
  if (g.reduced) {
    drive(g)
    return
  }
  g.phase = 'cinematic'
  for (const cab of g.traffic) cab.visible = false
  g.keys.clear()
  g.turn = null
  g.noticeTime = 0
  g.talking = 0
  g.speaker = null
  hush()
  g.ride.visible = true
  driver.root.scale.setScalar(1)
  const side = g.me.p.x < -0.12 ? -1 : 1
  if (g.ride.wheel) g.ride.wheel.position.x = -side * 0.52
  // Keep the route on the same side of the parked vehicle as the player.
  const start = new T.Vector3().copy(g.me.p)
  start.y = 0.465
  const path = new T.CatmullRomCurve3([
    start,
    V(side * 1.84, 0.465, 13.12),
    V(side * 2.24, 0.465, 14.57),
    V(side * 2.06, 0.465, g.bay ? 15.47 : 15.05),
  ])
  for (const a of g.actors)
    if (a !== driver && a.p.z > 9) {
      a.root.visible = false
      a.shadow.visible = false
    }
  for (const i of g.items)
    if (i.p.z > 10 && Math.abs(i.p.x) < 4) {
      i.o.visible = false
      i.shadow.visible = false
    }
  for (const o of g.bits) o.removeFromParent()
  g.bits = []
  g.vault.visible = false
  const backup = patrol(g.scene)
  g.film = { side, path, t: 0, shot: 'run', backup }
  if (driver !== g.me) g.film.subtitle = 'Jimmy’s driving. Everybody in!'
  gather(g)
  animateEscape(g, 0)
}
function boarding(g, dt) {
  const f = g.film,
    { side: s, t, path } = f,
    a = g.driver
  const door = g.ride.doors?.[-s]
  const near = range(t, 1.05, 1.45),
    jump = range(t, 1.52, 2.24)
  const u = unit(t / 1.39),
    pos = path.getPointAt(u)
  if (g.bay) {
    const close = 1 - range(t, 0.12, 0.59) + (f.boarded ? 0 : range(t, 1.94, 2.52))
    g.bay.doors.forEach((o, i) => (o.rotation.y = (i === 0 ? -1 : 1) * close * 2.36))
    door.rotation.y = -s * 1.36 * (range(t, 1.11, 1.57) - range(t, 2.23, 2.53))
  }
  if (t < 2.24) {
    const dir = path.getTangentAt(u)
    a.body.velocity.set(dir.x * 5.8 * (1 - near), 0, dir.z * 5.8 * (1 - near))
    a.p.copy(pos)
    a.face = mix(Math.atan2(dir.x, dir.z), (-s * PI) / 2, near) * (1 - jump)
    pose(g, a, dt)
    const arc = Math.sin(PI * jump)
    const crouch = range(t, 1.32, 1.51) - range(t, 1.51, 1.75)
    const sit = range(t, 1.52, 1.91)
    a.root.position.set(
      mix(pos.x, door ? s * 0.52 : 0, jump),
      0.015 + 0.745 * jump + 0.37 * arc - 0.1 * crouch,
      mix(pos.z, door ? 16.15 : 14.55, jump),
    )
    a.root.scale.setScalar(1 - sit * 0.185)
    a.torso.rotation.x += 0.29 * crouch + 0.24 * arc
    a.torso.rotation.z += s * 0.12 * arc
    a.head.rotation.y = s * (range(t, 0.64, 0.87) - range(t, 0.87, 1.23)) * 0.94
    a.mouth.scale.y = 1.32
    const reach = range(t, 0.97, 1.32)
    for (let i = 0; i < 4; i++) {
      const arm = i % 2 === 0
      const legLift = i === 1 ? 1.22 : 0.36
      a.limbs[i].rotation.x =
        mix(a.limbs[i].rotation.x, arm ? -1.44 : -0.96, arm ? reach : jump) - (arm ? 0.45 : legLift) * arc
    }
    a.shadow.visible = jump < 0.5
  } else {
    if (!f.seated) {
      seat(g, g.ride, -s)
      f.seated = true
    }
    a.head.rotation.y = s * 0.87 * (range(t, 2.22, 2.55) - range(t, 2.72, 3.15))
    a.mouth.scale.y = 1.6
  }
  cue(f, 'slam', 0.54, thud)
  cue(f, 'handle', 1.11, () => fx(430, 151, 0.16))
  cue(f, 'hop', 1.52, () => fx(139, 539, 0.28, 'triangle'))
  cue(f, 'door', 2.48, thud)
  cue(f, 'ignition', 2.6, () => fx(55, 173, 0.85, 'sawtooth', 0.16))
  const bounce = unit((t - 2.1) * 2)
  g.ride.rotation.z = s * Math.sin(bounce * PI * 2) * 0.051
}
function intersection(g) {
  const f = g.film,
    { side: s, t, backup } = f
  const slide = 1 - (1 - unit((t - 2.36) / 1.49)) ** 2
  backup.car.position.set(-s * mix(18, 3.18, slide), 0, mix(19.66, 17.23, slide))
  backup.car.rotation.y = -s * (PI / 2 + range(t, 2.79, 3.88) * 1.36)
  backup.car.rotation.z = -s * Math.sin(PI * slide) * 0.081
  flash(g, backup)
  cue(f, 'siren', 2.61, siren)
  cue(f, 'skid', 2.67, () => fx(910, 280, 0.65, 'triangle', 0.23))
  cue(f, 'burnout', 3.13, () => fx(62, 283, 0.79, 'sawtooth', 0.24))
  const travel = Math.max(0, t - 3.08) ** 2 * 6.88
  g.ride.position.z = (g.bay ? 15.67 : 14.55) + travel
  for (const w of g.ride.wheels) w.rotation.set(0, -travel / 0.39, Math.PI / 2, 'ZXY')
  if (t > 3.08) g.ride.rotation.x = -0.061 * Math.sin(PI * unit((t - 3.08) / 0.77))
}
function bankShot(g, dt) {
  const { t, side: s } = g.film
  for (const a of g.actors)
    if (a.visitor && !a.fall && a.root.visible) {
      a.head.rotation.y = 0.42 * Math.sin(t * 4 + a.p.x)
      a.torso.rotation.z = 0.11 * Math.sin(t * 6 + a.p.z)
      a.limbs[0].rotation.z = -2.36 + 0.42 * Math.cos(t * 13 + a.p.z)
    }
  boarding(g, dt)
  assemble(g, dt)
  passengers(g, g.ride, t)
  intersection(g)
  if (t < 1.29) {
    const a = g.driver.root.position
    camera(
      g,
      'run',
      V(s * (3.5 + 1.3 * t), 1.22 + 0.51 * t, 13.23 + t * 3.86),
      V(a.x * 0.93, 1.33, a.z + 0.11),
      -0.035 * s,
    )
  } else if (t < 2.63) {
    const u = (t - 1.29) / 1.34
    camera(
      g,
      'door',
      V(s * (5.96 - 2.11 * u), 1.73 + 0.33 * u, 14.17 + 2.22 * u),
      V(s * (1.34 - 0.82 * u), 1.43 + 0.34 * u, g.bay ? 16.01 : 14.83),
      s * 0.039,
    )
  } else {
    const u = (t - 2.63) / 1.32
    camera(
      g,
      'skid',
      V(s * 1.95, 1.02 + 0.43 * u, 23.71),
      V(-s * mix(5.85, 2.19, range(t, 2.63, 3.5)), 1.74, 17.55),
      s * mix(0.06, -0.026, u),
    )
  }
}
function roadShot(g, dt) {
  const f = g.film
  if (!g.car) {
    f.subtitle = ''
    drive(g)
    g.phase = 'cinematic'
    g.noticeTime = 0
  }
  const t = f.t - CUT,
    u = unit(t / 2)
  const z = (1 - u) * 19.4
  g.car.position.z = z
  for (const w of g.car.wheels) w.rotation.set(0, z / 0.39, Math.PI / 2, 'ZXY')
  passengers(g, g.car, t)
  for (let i = 0; i < 2; i++) {
    const cop = g.cops[i],
      s = i ? 1 : -1
    cop.car.position.set(
      s * (3.28 + (1 - u) * (i ? 2.1 : 1.48)),
      0,
      z + 6.01 + i * 0.53 + (1 - u) ** 2 * (i ? 4.16 : 1.1),
    )
    cop.car.rotation.y = s * (0.15 + (1 - u) * 0.18)
    flash(g, cop)
    aimCannon(cop, 1.84, z)
  }
  const shooter = g.cops[0]
  const age = t - 0.58
  fireEffects(g, shooter, age)
  for (let i = 0; i < 2; i++) {
    const from = shooter.muzzle.getWorldPosition(new T.Vector3())
    cue(f, 'fire' + i, CUT + 0.58 + 0.165 * i, gunshot)
    tracer(g.tracers[i], from, V(2.73, 1.34, z - 1.2), (age - 0.165 * i) / 0.39)
  }
  cue(f, 'miss', CUT + 1.09, () => burst(g, V(2.73, 0.16, z - 1.2), 18, true))
  updateItems(g, dt)
  const pan = range(t, 0.26, 2)
  camera(
    g,
    'road',
    V(mix(-6.35, 0, pan), mix(2.96, 9.53, pan), z + mix(10.12, 15.3, pan)),
    V(mix(-1.81, 0, pan), mix(1.38, 0.48, pan), z + mix(3.18, -4.65, pan)),
    0.067 * (1 - pan),
  )
}
export function endEscape(g) {
  if (!g.car) drive(g)
  else {
    g.phase = 'drive'
    for (const bolt of g.tracers) bolt.visible = false
    for (const cop of g.cops) fireEffects(g, cop, -1)
    chaseNotice(g)
    driveStep(g, 0, 0)
  }
  g.keys.clear()
  g.film = null
}
export function animateEscape(g, dt) {
  if (!g.reduced && !g.film.boarded && g.film.t >= BOARD_AT) return board(g, dt)
  g.film.t += dt
  if (g.film.t >= END || g.reduced) {
    endEscape(g)
    return
  }
  if (g.film.t < CUT) bankShot(g, dt)
  else roadShot(g, dt)
}
