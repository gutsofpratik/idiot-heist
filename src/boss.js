import { T, group, box, cyl, ball, sign, ring, ink, gold } from './art'
import { V, mix, range, unit } from './cinema'
import { burst } from './objects'
import { caught } from './police'
import { fx } from './audio'

const beamMat = new T.MeshBasicMaterial({
  color: '#fff59d',
  transparent: true,
  opacity: 0.25,
  depthWrite: false,
})
const lightMat = new T.MeshBasicMaterial({ color: '#ffe62c' })
const cable = '#c44b37'
export function bridge(r, end) {
  // Split the highway into two physical decks with open water between them.
  box(r, '#515c78', 0, -0.16, -44, 16, 0.32, 192)
  box(r, '#515c78', 0, -0.16, -(end + 154) / 2, 16, 0.32, end - 154)
  box(r, '#1faccc', 0, -5, -124, 125, 0.32, 196)
  for (let k = 0; k < 93; k++)
    box(r, k % 3 ? '#87eded' : '#67bedb', Math.sin(7 * k) * 41, -4.82, -43 - k * 1.71, 2.6, 0.05, 0.26)
  for (const s of [-1, 1]) {
    for (let i = 0; i < 11; i++) {
      const h = 4 + ((i * 13) % 15)
      box(r, i % 2 ? '#517991' : '#839eb8', s * (28 + 3 * Math.cos(i)), h * 0.5 - 4, -73 - 11 * i, 6, h, 8)
    }
    for (const z of [-71, -117, -180]) {
      box(r, cable, s * 7.5, 4, z, 0.96, 18, 1.1)
      box(r, cream, s * 7.5, 10.83, z, 1.08, 0.62, 1.22)
      ball(r, lightMat, s * 7.5, 13.2, z, 0.21)
    }
    for (let i = 0; i <= 40; i++) {
      const z = -65 - 3 * i
      if (z < -140 && z > -154) continue
      box(r, cable, s * 7.37, 0.68, z, 0.18, 1.37, 0.17)
      box(r, cream, s * 7.37, 1.12, z, 0.22, 0.19, 3.09)
      box(r, ink, s * 7.37, 0.23, z, 0.41, 0.45, 3.04)
    }
    for (const [a, b] of [
      [71, 117],
      [117, 180],
    ]) {
      for (let i = 0; i < 22; i++) {
        const y = (t) => 12 - 7 * Math.sin(Math.PI * t)
        const h = y(i / 22),
          next = y((i + 1) / 22),
          d = (b - a) / 22
        const z = -a - i * d
        box(
          r,
          cable,
          s * 7.53,
          (h + next) / 2,
          z - d / 2,
          0.21,
          0.19,
          Math.hypot(d, next - h) + 0.08,
        ).rotation.x = Math.atan2(next - h, d)
        if (i % 2 === 0) cyl(r, cable, s * 7.53, h / 2, z, 0.048, h)
      }
    }
  }
  const lip = group(r, 0, 0, -134)
  lip.rotation.x = 0.213
  box(lip, '#334566', 0, -0.099, -3, 14.4, 0.2, 6.28)
  for (const x of [-4, 0, 4])
    for (const z of [-1.8, -3.6, -5.4])
      for (const s of [-1, 1])
        box(lip, lightMat, x + 0.54 * s, 0.023, z, 1.43, 0.044, 0.34).rotation.y = -s * 0.56
  for (let i = 0; i < 9; i++) box(r, i % 2 ? gold : ink, (i - 4) * 1.61, 0.022, -154.38, 1.6, 0.041, 0.71)
}
const cream = '#ffe8bb'
function helicopter(scene) {
  const h = group(scene)
  ball(h, ink, 0, 0, 0, 1.33, 1.15, 2.04)
  ball(h, '#64c8ed', 0, 0.17, 0.76, 1.25, 0.86, 1.48)
  box(h, '#f6f4dd', 0, -0.37, -0.24, 2.56, 0.72, 2.48, 0.27)
  box(h, ink, 0, 0.29, -3, 0.44, 0.54, 3.79, 0.12).rotation.x = 0.174
  box(h, cable, 0, 0.91, -4.61, 0.24, 1.62, 0.77, 0.11)
  cyl(h, ink, 0, 1.36, 0, 0.18, 0.63)
  const top = group(h, 0, 1.68, 0)
  const tail = group(h, 0.22, 0.92, -4.61)
  for (const s of [-1, 1]) {
    box(top, ink, s * 1.98, 0, 0, 3.96, 0.073, 0.23)
    box(top, gold, s * 3.83, 0.008, 0, 0.39, 0.08, 0.24)
    box(tail, cream, 0, s * 0.46, 0, 0.09, 0.91, 0.116)
    box(h, ink, s * 0.81, -1.39, 0.05, 0.144, 0.15, 3.11, 0.05)
    for (const dz of [-0.71, 0.71]) box(h, ink, s * 0.81, -1, dz, 0.1, 0.96, 0.121)
    sign(h, 'POLICE', s * 1.295, -0.345, -0.19, 1.96, 0.55, cream, ink, (s * Math.PI) / 2)
    ball(h, s < 0 ? '#ff4e6b' : '#0a7cff', s * 0.98, 0.74, 0.46, 0.238)
  }
  const lamp = ball(h, lightMat, 0, -0.81, 1.49, 0.285)
  const cone = cyl(scene, beamMat, 0, 0, 0, 1, 1)
  cone.geometry = beamGeometry
  cone.castShadow = false
  const spot = ring(scene, lightMat, 0, 0.081, 0, 1.65, 0.17)
  spot.rotation.x = -Math.PI / 2
  h.visible = cone.visible = spot.visible = false
  return { h, top, tail, lamp, cone, spot, next: 53 }
}
const beamGeometry = new T.CylinderGeometry(0.18, 1.64, 1, 20, 1, true)
export function bossSetup(g) {
  g.air = helicopter(g.scene)
  const barriers = g.obstacles.filter((b) => b.type === 'barrier')
  for (const [i, obj] of barriers.entries()) {
    if (i % 2 === 0 || Math.abs(obj.o.position.z + 165) < 7) continue
    const lane = obj.o.position.x
    obj.slide = { end: lane, start: lane ? 0 : i % 4 === 1 ? 4 : -4 }
    sign(obj.o, 'MOVING', 0, 1.73, 0.19, 1.99, 0.54, ink, gold)
    const icon = group(g.scene, lane, 0.053, obj.o.position.z)
    for (const s of [-1, 1]) box(icon, '#ff5420', s * 1.42, 0, 0, 0.12, 0.016, 4.2)
    obj.slide.icon = icon
  }
  g.notice('Boss chase! Dodge the spotlight', 2.6)
}

function jump(obj, d, reduced) {
  const u = unit((d - 140) / 16)
  const ramp = unit((d - 134) / 6)
  const rise = reduced ? 1.36 : 3.25
  if (d >= 134 && d <= 156) {
    obj.position.y = ramp * 1.3 * (1 - u) + rise * 4 * u * (1 - u)
    obj.rotation.x = reduced ? 0 : 0.217 * ramp - 0.47 * u
  } else if (d > 156) {
    obj.rotation.x = 0
    obj.position.y = 0
  }
}
export function bossStep(g, dt) {
  const air = g.air,
    d = g.distance,
    t = g.chaseTime
  for (const b of g.obstacles) {
    if (!b.slide) continue
    const { start, end, icon } = b.slide
    const gap = -b.o.position.z - d
    b.o.position.x = mix(start, end, range(32 - gap, 0, 16))
    icon.visible = gap > 0 && gap < 35
  }
  if (d > 114 && d < 157) g.nextShot = Math.max(1.1, g.nextShot)
  if (d > 124 && !air.ramp) {
    air.ramp = true
    g.notice('Bridge out! Hold your lane', 1.26)
  }
  if (d > 139 && !air.launched) {
    air.launched = true
    fx(104, 540, 0.61, 'triangle', 0.21)
    burst(g, g.car.position, 12, true)
  }
  if (d > 156 && !air.landed) {
    air.landed = true
    fx(186, 39, 0.29, 'triangle', 0.45)
    burst(g, V(g.car.position.x, 0.53, -156), 18)
  }
  jump(g.car, d, g.reduced)
  const { h, top, tail, spot, cone, lamp } = air
  const exit = g.finishLine - 11
  h.visible = d > 22 && d < exit
  if (!h.visible) {
    spot.visible = cone.visible = false
    return
  }
  const side = Math.sin(t * 0.68)
  h.position.set(
    side * 4.85,
    5.45 + Math.sin(t * 2) * 0.34 + 10 * (1 - range(d, 22, 42) + range(d, exit - 22, exit)),
    -d - 11.54,
  )
  h.rotation.set(0.051, -side * 0.64, g.reduced ? 0 : Math.cos(0.68 * t) * 0.17)
  top.rotation.y = t * (g.reduced ? 2 : 21)
  tail.rotation.x = t * 19
  if (!g.reduced && Math.floor(t * 6) !== air.buzz) {
    air.buzz = Math.floor(t * 6)
    fx(96, 48, 0.123, 'triangle', 0.105)
  }
  if (d >= air.next) {
    air.next = air.next === 53 ? 91 : air.next === 91 ? 163 : air.next + 59 - 12 * g.race.power
    if (air.next > exit - 27) air.next = Infinity
    air.target = g.car.position.x
    air.lock = 1.42
    g.notice('Spotlight! Change lanes', 1.13)
    fx(626, 1062, 0.28)
  }
  spot.visible = cone.visible = !!air.lock
  if (!air.lock) return
  g.nextShot = Math.max(g.nextShot, 1.18)
  air.lock = Math.max(0, air.lock - dt)
  const pos = lamp.getWorldPosition(V(0, 0, 0)),
    dest = V(air.target, 0.08, -d)
  const direction = pos.clone().sub(dest)
  cone.position.lerpVectors(pos, dest, 0.5)
  cone.scale.y = direction.length()
  cone.quaternion.setFromUnitVectors(V(0, 1, 0), direction.normalize())
  spot.position.copy(dest)
  if (air.lock === 0) {
    spot.visible = cone.visible = false
    const caughtInBeam = Math.abs(air.target - g.car.position.x) < 1.56
    if (caughtInBeam && g.cover <= 0) {
      g.lives--
      g.stats.hits++
      g.wobble = 0.47
      g.notice('Spotted! One hit', 1)
      fx(514, 95, 0.3, 'sawtooth', 0.14)
      if (g.lives === 0) caught(g, 'Caught in the helicopter spotlight')
    } else {
      g.stats.evaded = (g.stats.evaded || 0) + 1
      g.notice(caughtInBeam ? 'Shield blocked the beam!' : 'Lost the chopper!', 1)
    }
    burst(g, dest, 20, true)
  }
}
export function patrolJump(g) {
  for (const c of g.cops) if (!c.wreck) jump(c.car, -c.car.position.z, g.reduced)
}
