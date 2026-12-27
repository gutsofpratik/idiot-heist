import { box, cyl, ball, ring, group, ink, gold, sign } from './art'
import { save } from './progression'
const steel = '#839bb8',
  mint = '#6dfff2',
  white = '#fff7ef'
const sides = [-1, 1]
function exhaust(o, x, y, z, r) {
  const pipe = group(o, x, y, z)
  cyl(pipe, ink, 0, 0, 0, r, 0.51).rotation.x = Math.PI / 2
  ring(pipe, steel, 0, 0, 0.26, r, 0.035)
  const flame = group(pipe, 0, 0, 0.27)
  ball(flame, '#20ceff', 0, 0, 0.27, r * 0.87, r * 0.87, 0.39)
  ball(flame, white, 0, 0, 0.18, r * 0.6, r * 0.6, 0.35)
  o.flames.push(flame)
}
function special(o, id, c) {
  const roof = group(o, 0, 2.7, 0.36)
  if (id === 5) {
    box(roof, ink, 0, 0.08, 0, 2.1, 0.16, 2.24, 0.08)
    box(roof, '#b54725', 0.47, 0.33, 0.35, 0.86, 0.49, 1.28, 0.07)
    cyl(roof, ink, -0.45, 0.28, 0.18, 0.54, 0.33)
    cyl(roof, steel, -0.45, 0.28, 0.18, 0.3, 0.36)
    for (let i = -2; i <= 2; i++) {
      cyl(roof, ink, i * 0.39, 0.27, -1, 0.19, 0.22).rotation.x = Math.PI / 2
      ball(roof, '#fff3a9', i * 0.39, 0.27, -1.13, 0.152, 0.152, 0.056)
    }
    for (const s of sides) {
      box(o, ink, 1.19 * s, 1.93, 1.15, 0.11, 0.83, 1.54, 0.05)
      for (const z of [0.53, 1.78]) box(o, c, 1.26 * s, 1.94, z, 0.09, 0.97, 0.1).rotation.x = 0.23
      sign(o, '# 07', s * 1.26, 1.9, 1.2, 0.82, 0.55, white, ink, (s * Math.PI) / 2)
    }
  }
  if (id === 6) {
    box(roof, c, 0, 0.19, 0.66, 2.42, 0.48, 2.13, 0.1)
    for (const s of sides) {
      box(o, c, s * 1.19, 1.9, 1.08, 0.13, 1.68, 2.04, 0.06)
      for (const z of [0.25, 1.94]) box(o, steel, s * 1.26, 1.93, z, 0.09, 1.75, 0.11)
      const safe = group(o, s * 1.32, 1.98, 1.11)
      safe.rotation.y = (s * Math.PI) / 2
      ring(safe, steel, 0, 0, 0, 0.52, 0.096)
      cyl(safe, ink, 0, 0, 0, 0.49, 0.05).rotation.x = Math.PI / 2
      const dial = group(safe, 0, 0, 0.08)
      for (let i = 0; i < 3; i++) box(dial, gold, 0, 0, 0, 0.81, 0.079, 0.054).rotation.z = (i * Math.PI) / 3
      ball(dial, steel, 0, 0, 0, 0.13)
      o.rotors.push(dial)
    }
    box(o, steel, 0, 1.05, -2.19, 2.48, 0.51, 0.27, 0.08)
    for (let i = -3; i <= 3; i++) box(o, ink, 0.31 * i, 1.05, -2.34, 0.12, 0.42, 0.03).rotation.z = 0.31
  }
  if (id === 7 || id === 8) {
    box(roof, c, 0, 0.13, 0, 2.25, 0.33, 3.3, 0.15)
    for (const s of sides) {
      for (let i = 0; i < 3; i++) box(o, '#23375d', s * 1.2, 1.99, 0.51 + i * 0.58, 0.105, 0.72, 0.52, 0.04)
      box(o, ink, s * 1.22, 1.49, 1.06, 0.07, 0.11, 1.91)
      if (id === 7) {
        box(roof, '#ff4625', s * 0.74, 0.57, 1.13, 0.15, 0.91, 1.15, 0.06).rotation.x = 0.68
        exhaust(o, s * 0.75, 3.07, 1.87, 0.29)
      } else
        for (let i = 0; i < 7; i++)
          box(o, i % 2 ? white : c, s * 1.34, 2.42, 0.26 + i * 0.27, 0.44, 0.12, 0.27).rotation.z = -s * 0.29
    }
    if (id === 8) {
      const treat = group(roof, 0, 0.35, 0)
      treat.rotation.z = 0.24
      for (let i = 0; i < 6; i++) cyl(treat, '#cc823c', 0, i * 0.1, 0, 0.13 + i * 0.054, 0.109)
      for (const s of sides) ball(treat, s < 0 ? mint : '#ff4d82', s * 0.25, 0.8, 0, 0.43)
      ball(treat, white, 0, 1.19, 0, 0.4)
      ball(treat, '#e2213b', 0, 1.59, 0, 0.119)
    }
  }
  if (id === 9) {
    for (let j = 0; j < 6; j++)
      box(roof, '#ff5b28', 0, 0.08, j * 0.488 - 0.86, 0.19, 0.62, 0.62, 0.045).rotation.x = 0.78
    for (const s of sides) {
      ball(o, c, 0.89 * s, 2.57, -1.1, 0.44)
      ball(o, white, 0.89 * s, 2.59, -1.38, 0.313)
      ball(o, ink, 0.89 * s, 2.57, -1.626, 0.15)
    }
    box(o, ink, 0, 1.06, -2.11, 2.24, 0.49, 0.131, 0.06)
    for (let i = -3; i <= 3; i++) box(o, white, 0.286 * i, 1.18, -2.2, 0.183, 0.24, 0.1).rotation.z = 0.3
  }
  if (id === 10) {
    const disc = group(roof, 0, 0.37, 0)
    ball(disc, steel, 0, 0, 0, 1.55, 0.32, 1.55)
    ball(disc, '#59ecf6', 0, 0.25, 0, 0.82, 0.57, 0.82)
    for (let i = 0; i < 14; i++)
      ball(disc, i % 2 ? '#fb57ec' : mint, 1.5 * Math.sin(i * 0.449), 0, 1.5 * Math.cos(i * 0.449), 0.106)
    o.saucer = disc
  }
  if (id === 11) {
    cyl(roof, gold, 0, 0.19, 0, 0.92, 0.38)
    cyl(roof, '#ba1841', 0, 0.45, 0, 0.77, 0.39)
    for (let i = 0; i < 8; i++) {
      const p = group(roof, 0.83 * Math.sin(i * 0.7854), 0.53, 0.83 * Math.cos(i * 0.7854))
      p.rotation.y = i * 0.7854
      box(p, gold, 0, 0, 0, 0.29, 0.91, 0.18, 0.06).rotation.x = 0.21
      ball(p, gold, 0, 0.49, 0.11, 0.162)
      ball(p, mint, 0, -0.12, 0.12, 0.105)
    }
    for (const s of sides) box(o, gold, 1.22 * s, 1.36, 0.1, 0.091, 0.14, 3.83, 0.04)
  }
}
function tire(w, t, bike) {
  if (!t) return
  const offset = bike ? 0.095 : 0.204
  const accent = [ink, gold, '#44ffe6', '#fb62ff'][t]
  for (const side of sides) {
    const rim = group(w, 0, side * offset, 0)
    ring(rim, accent, 0, 0, 0, 0.303, 0.036).rotation.x = Math.PI / 2
    cyl(rim, ink, 0, 0, 0, 0.236, 0.032)
    for (let k = 0; k < 3; k++)
      box(rim, accent, 0, side * 0.02, 0, 0.463, 0.03, 0.049).rotation.y = (k * Math.PI) / 3
    cyl(rim, white, 0, 0, 0, 0.077, 0.092)
  }
  if (t === 1 || t === 3)
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6
      box(
        w,
        t === 3 ? accent : '#283046',
        0.39 * Math.sin(a),
        0,
        0.39 * Math.cos(a),
        0.121,
        offset * 1.9,
        0.052,
      ).rotation.y = a
    }
}
export function addBodywork(o, id, kit, c) {
  o.kit = kit
  o.flames = []
  o.rotors = []
  o.plates = []
  const large = id >= 2
  const size = large ? 1 : id === 1 ? 0.48 : 0.57
  if (id >= 5) special(o, id, c)
  for (const w of o.wheels) tire(w, kit.tires, id === 1)
  if (kit.engine) {
    const motor = group(o, 0, large ? 1.44 : id === 1 ? 0.72 : 1.43, large ? -1.685 : -0.89)
    motor.scale.setScalar(size)
    o.motor = motor
    box(motor, ink, 0, 0.148, 0, 0.93, 0.31, 0.62, 0.064)
    box(motor, steel, 0, 0.314, 0, 1.05, 0.14, 0.67, 0.05)
    for (const s of sides) {
      const fan = group(motor, 0.226 * s, 0.31, -0.356)
      ring(fan, ink, 0, 0, 0, 0.182, 0.044)
      for (let i = 0; i < 3; i++)
        box(fan, kit.engine === 3 ? mint : gold, 0, 0, 0, 0.34, 0.062, 0.033).rotation.z = (i * Math.PI) / 3
      o.rotors.push(fan)
      if (kit.engine >= 2)
        exhaust(o, s * (large ? 0.8 : 0.48), large ? 0.51 : 0.48, large ? 2.11 : 0.91, large ? 0.178 : 0.115)
    }
    if (kit.engine === 3) {
      const core = group(motor, 0, 0.64, 0)
      ball(core, mint, 0, 0, 0, 0.235)
      for (const s of sides) ring(core, '#fa56dc', 0, 0, 0, 0.31, 0.034).rotation.y = s * 0.79
      o.rotors.push(core)
    }
  }
  if (save.mods.armor)
    box(o, steel, 0, large ? 0.712 : 0.55, large ? 2.19 : 1.05, 2.3 * size, 0.15, 0.146, 0.04)
  if (kit.armor) {
    const guard = group(o, 0, large ? 0.87 : 0.76, large ? -2.26 : -1.09)
    guard.scale.setScalar(size)
    o.guard = guard
    for (const s of sides) {
      box(guard, ink, s * 0.69, 0.05, 0, 0.14, 1.06, 0.24, 0.06)
      box(guard, steel, 0, s * 0.24, 0, 2.31, 0.145, 0.165, 0.053)
      const plate = group(
        o,
        s * (large ? 1.23 : id === 1 ? 0.76 : 0.68),
        large ? 1.13 : 0.85,
        large ? 0.91 : 0.47,
      )
      plate.scale.setScalar(size)
      o.plates.push(plate)
      const accent = kit.armor === 3 ? mint : gold
      box(plate, ink, 0, 0, 0, 0.122, kit.armor > 1 ? 0.716 : 0.24, 2, 0.049)
      box(plate, accent, s * 0.067, 0, 0, 0.05, 0.119, 1.94)
      if (kit.armor > 1)
        for (const z of [-0.65, 0, 0.65]) {
          box(plate, kit.armor === 3 ? '#5554ab' : steel, s * 0.092, 0, z, 0.146, 0.606, 0.54, 0.064)
          for (const h of [-0.19, 0.19]) ball(plate, accent, s * 0.17, h, z, 0.054)
        }
      box(
        o,
        accent,
        s * (large ? 1.09 : 0.56),
        large ? 1.03 : 0.67,
        large ? 2.16 : 1.02,
        0.146,
        0.41,
        0.103,
        0.04,
      )
    }
  }
}
export function animateParts(o, t, throttle = 0, hit = 0) {
  if (!o?.kit || save.reduced) return
  for (const r of o.rotors) r.rotation.z = t * (3 + throttle * 13)
  if (o.saucer) o.saucer.rotation.y = t * 2.5
  if (o.motor) o.motor.rotation.z = 0.032 * Math.sin(t * 36) * (1 + throttle)
  for (const f of o.flames) f.scale.z = 0.21 + throttle * (1.03 + 0.22 * Math.sin(t * 41))
  for (const plate of o.plates) plate.rotation.z = hit * Math.sin(t * 43) * 0.44
}
