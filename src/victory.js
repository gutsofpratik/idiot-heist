import { ball, box, sign, ink, gold } from './art'
import { camera, V, range, mix, unit, cue } from './cinema'
import { passengers } from './passengers'
import { flash, siren } from './police'
import { burst, updateItems } from './objects'
import { fx, skid } from './audio'

export function finishGate(root, z) {
  for (const s of [-1, 1]) {
    box(root, ink, s * 6.4, 3, z, 0.36, 6, 0.36)
    for (let n = 0; n < 7; n++) box(root, gold, s * 6.4, 0.33 + n * 0.66, z, 0.39, 0.32, 0.39)
    for (let n = 0; n < 4; n++) ball(root, '#fff5a9', s * (3.9 + n * 0.58), 5.61, z + 0.2, 0.145)
  }
  box(root, ink, 0, 5.61, z, 13.3, 1.71, 0.3, 0.11)
  sign(root, 'SAFE ZONE', 0, 5.61, z + 0.16, 12.9, 1.48, '#087865', '#ffffff')
  sign(root, 'END OF PATROL', 0, 5.61, z - 0.16, 12.9, 1.48, ink, gold, Math.PI)
  for (let i = 0; i < 24; i++)
    box(root, '#f9f5df', (i - 11.5) * 0.52, 0.045, z + ((i % 2) - 0.5) * 0.52, 0.52, 0.012, 0.52)
}

export function victory(g) {
  if (g.phase !== 'drive') return
  g.stats.time = g.time
  g.ui.bank(g)
  g.phase = 'victory'
  g.keys.clear()
  if (g.reduced) return g.finish()
  const z = -g.finishLine
  g.reticle.visible = g.screen.visible = false
  for (const bolt of g.tracers) bolt.visible = false
  for (const gun of g.guns) {
    gun.shot.visible = false
    gun.tube.rotation.set(0, 0, 0)
    gun.tube.position.z = 0
  }
  const units = g.cops.map((cop, i) => {
    const side = i ? 1 : -1
    const o = cop.car
    cop.flare.visible = cop.gun.visible = false
    cop.fill.intensity = 0
    // Late spinouts get relief patrols arriving from further up the road.
    if (cop.wreck || cop.gap > 12) {
      o.position.set(side * 4, 0, z + 12)
      o.rotation.set(0, 0, 0)
      o.visible = true
    }
    return { cop, side, start: o.position.clone(), yaw: o.rotation.y, smoke: [], tracks: [] }
  })
  g.film = { shot: 'clear', t: 0, units, z, x: g.car.position.x, yaw: g.car.rotation.y }
  fx(89, 305, 0.95, 'triangle', 0.45)
  siren()
  victoryStep(g, 0)
}

// Sample the two rear contact patches as the cruisers slide sideways.
function tires(g, u, t) {
  if (t < 0.05 || t > 0.94 || (u.sample != null && t - u.sample < 0.052)) return
  u.sample = t
  const car = u.cop.car
  for (const [i, s] of [-1, 1].entries()) {
    const p = car.localToWorld(V(s * 1.04, 0.053, 1.28))
    p.y = 0.054
    const last = u.tracks[i]
    if (last) {
      const mid = p.clone().lerp(last, 0.5)
      const strip = box(g.scene, '#29314c', mid.x, 0.053, mid.z, 0.21, 0.008, p.distanceTo(last) + 0.06)
      strip.rotation.y = Math.atan2(p.x - last.x, p.z - last.z)
      strip.castShadow = false
    }
    u.tracks[i] = p
    if (i === 1 || t > 0.55) {
      const puff = ball(g.scene, i ? '#e2e6f1' : '#c3cede', p.x, 0.23, p.z, 0.12)
      puff.castShadow = false
      u.smoke.push({ puff, p, birth: g.film.t, dx: s * 0.65 + Math.sin(t * 37) })
    }
  }
}
function brake(g, u) {
  const { t, z } = g.film
  const { side, cop, start } = u,
    car = cop.car
  const delay = side < 0 ? 0.16 : 0.47
  const slide = unit((t - delay) / 2.29)
  const turn = range(slide, 0.22, 0.91)
  const stopZ = z + (side < 0 ? 2.32 : 3.02)
  const travel = 1 - (1 - slide) ** 2
  const pitch = Math.sin(slide * Math.PI)
  car.position.set(mix(start.x, side * 3.05, turn) + side * 0.57 * pitch, 0, mix(start.z, stopZ, travel))
  car.rotation.set(
    0.058 * pitch,
    mix(u.yaw, side * 1.39, turn) + side * 0.11 * Math.sin(turn * Math.PI),
    side * 0.087 * pitch,
  )
  flash(g, cop)
  tires(g, u, slide)
  for (const { puff, p, birth, dx } of u.smoke) {
    const age = (t - birth) / 1.46
    puff.visible = age < 1
    if (!puff.visible) continue
    puff.position.set(p.x + dx * age, 0.17 + 1.63 * age, p.z + age * 0.93)
    puff.scale.setScalar(0.64 * Math.sin(Math.PI * (age * 0.92 + 0.08)))
  }
}

export function victoryStep(g, dt) {
  const f = g.film,
    t = (f.t += dt)
  const { z, x } = f,
    car = g.car
  const travel = 3.74 * t + 2.06 * Math.max(0, t - 3.05) ** 2
  const merge = range(t, 0, 2.8)
  car.position.set(x * (1 - merge), 0.018 * Math.sin(t * 14), z - travel)
  car.rotation.set(0, mix(f.yaw, 0, range(t, 0, 0.6)) + x * 0.091 * Math.sin(Math.PI * merge), 0)
  for (const w of car.wheels) w.rotation.set(0, -(g.distance + travel) / 0.39, Math.PI / 2, 'ZXY')
  passengers(g, car, g.chaseTime + t)
  g.driver.head.rotation.y = 0.7 * Math.sin(range(t, 0.12, 1.36) * Math.PI)
  g.driver.limbs[0].rotation.z =
    -0.16 - range(t, 0.13, 0.51) * (1 - range(t, 1.1, 1.66)) * (2.35 + 0.29 * Math.sin(t * 18))
  g.driver.mouth.scale.y = 1.24 + 0.26 * Math.sin(t * 13)
  for (const unit of f.units) brake(g, unit)
  cue(f, 'brakes', 0.6, () => skid())
  cue(f, 'sputter', 2.59, () => fx(490, 110, 0.41, 'triangle', 0.42))
  cue(f, 'cheer', 2.84, () => {
    fx(80, 289, 1.41, 'sawtooth', 0.18)
    for (const s of [-1, 1]) burst(g, V(s * 2.23, 3, z - 1.77), 49, true)
  })
  updateItems(g, dt)
  // The reverse angle looks back from directly in the path of the departing vehicle.
  car.visible = t < 1.22 || t >= 3.12
  if (t < 1.22) {
    const side = x > 0 ? -1 : 1,
      cx = car.position.x
    camera(
      g,
      'clear',
      V(cx + side * (3.28 - t * 1.61), 1.2 + 0.61 * t, car.position.z - 4.6),
      V(cx, 1.3, car.position.z),
      -0.035 * side,
    )
  } else if (t < 3.12) {
    const dolly = range(t, 1.22, 3.12)
    camera(
      g,
      'skid',
      V(1.56 - 2.4 * dolly, 2.93 - 1.91 * dolly, z - 5.82 + 0.72 * dolly),
      V(0, 1.03, z + 3),
      0.038 * (1 - dolly),
    )
  } else if (t < 4.08) {
    const p = range(t, 3.12, 4.08)
    camera(g, 'out', V(0, 1.32 + 1.27 * p, z + 9 - 3 * p), V(0, 2.49, z - 1))
  } else {
    const p = t - 4.08
    camera(g, 'wave', V(-2.38 + p * 1.5, 1.6 + p * 0.72, z - 11.01 - p * 5), V(0, 1.45, car.position.z))
  }
  if (t >= 5.96) g.finish()
}
