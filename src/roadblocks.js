import { T, box, group, sign, ink } from './art'
import { clamp } from './actors'
import { burst } from './objects'
import { fx, sound } from './audio'
import { range } from './cinema'

const cyan = new T.MeshBasicMaterial({ color: '#83ffff' })
export function deploy(g, z, lane) {
  g.wallTrap?.gate.removeFromParent()
  const gate = group(g.scene, lane, 0, z)
  box(gate, '#0878dc', 0, 1, 0, 3.9, 1.91, 0.36, 0.09)
  box(gate, ink, 0, 1, 0.19, 3.68, 1.44, 0.06)
  for (const s of [-1, 1]) {
    box(gate, cyan, 0, 1 + s * 0.85, 0, 3.88, 0.098, 0.44)
    for (let i = 0; i < 2; i++)
      box(gate, cyan, s * (1.14 + i * 0.45), 1, 0.26, 0.22, 1.22, 0.06).rotation.z = -0.45
  }
  sign(gate, 'STOP', 0, 1, 0.25, 1.55, 0.74, ink, '#8cffff')
  gate.visible = false
  g.wallTrap = { gate, z, lane, t: 0 }
  g.cover = g.race.shield
  g.notice((lane < 0 ? 'Left' : lane > 0 ? 'Right' : 'Middle') + ' lane blocked!', 1.46)
  fx(360, 1090, 0.38)
}
export function wallStep(g, dt) {
  const trap = g.wallTrap
  if (!trap) return
  trap.t += dt
  const gap = trap.z - g.car.position.z
  const raise = range(gap, 2.18, 3.76)
  trap.gate.scale.y = raise
  trap.gate.visible = raise > 0
  if (gap > 28) {
    trap.gate.removeFromParent()
    g.wallTrap = null
  }
}
export function chaseCamera(g) {
  const t = g.wallTrap?.t || 0
  const widen = g.reduced ? 0 : range(t, 0, 0.54) - range(t, 1.24, 1.96)
  const p = g.car.position
  g.camera.position.set(p.x * (0.61 - 0.27 * widen), 9.53 + 2.54 * widen, p.z + 15.3 + 4.65 * widen)
  g.camera.lookAt(p.x * 0.65, 0.48, p.z - 4.65 + widen * 4.14)
}
export function wreck(g, cop, z) {
  if (cop.wreck) return
  sound('crash', 1.16)
  cop.wreck = { age: 0, z: z + 2.33, x: cop.car.position.x }
  cop.gun.visible = false
  cop.fill.intensity = 0
  g.stats.chaos += 12
  g.stats.accidents++
  g.stats.blocked = (g.stats.blocked || 0) + 1
  const p = cop.car.position.clone()
  p.y = 1.19
  p.z = z + 0.35
  burst(g, p, 27, true)
  fx(215, 38, 0.43, 'sawtooth', 0.24)
  fx(735, 64, 0.22, 'triangle', 0.38)
}
function tumble(g, cop, side, dt) {
  const w = cop.wreck
  w.age += dt
  const t = Math.min(w.age / 0.86, 1)
  const up = 4 * t * (1 - t)
  const o = cop.car
  o.position.set(w.x + side * t * 0.97, g.reduced ? 0 : up * 1.74, w.z + t * 1.84)
  if (!g.reduced) o.rotation.set(-0.63 * up, side * t * 2.26, side * t * Math.PI)
  if (w.age > 1.22) o.visible = false
  if (w.age < 1.84) return
  // A replacement enters from behind the camera. Only a car in pursuit may fire.
  cop.wreck = null
  cop.gap = 19
  o.rotation.set(0, 0, 0)
  const z = g.car.position.z + cop.gap
  const nearby = g.obstacles.find(
    (o) => (o.type === 'barrier' || (o.type === 'traffic' && !o.hit)) && Math.abs(o.o.position.z - z) < 12,
  )
  o.position.set(nearby && nearby.o.position.x * side > 0 ? 0 : side * 4, 0, z)
  cop.gun.visible = true
  o.visible = true
}
export function pursue(g, cop, index, dt) {
  const side = index ? 1 : -1
  if (cop.wreck) {
    tumble(g, cop, side, dt)
    return
  }
  const car = cop.car,
    p = car.position
  const gap = 6.01 + index * 0.53 + 0.18 * Math.sin(g.chaseTime * 1.8 + index)
  cop.gap = Math.max(gap, (cop.gap ?? gap) - dt * 13)
  const z = g.car.position.z + cop.gap
  const next = g.obstacles.find(
    (o) =>
      (o.type === 'barrier' || (o.type === 'traffic' && !o.hit)) &&
      z - o.o.position.z >= (o.type === 'traffic' ? -3.55 : -2.58),
  )
  const dz = next ? z - next.o.position.z : Infinity
  let target = side * (3.4 + 0.46 * Math.sin(g.chaseTime * 1.6)) + g.car.position.x * 0.18
  // Split into the two free lanes. Hold the turn until the rear bumper clears.
  if (dz < 13) {
    const lane = next.o.position.x
    target = lane * side > 0 ? 0 : side * 4
  }
  const move = clamp(target - p.x, -dt * 8.6, dt * 8.6)
  p.set(dt ? p.x + move : target, 0, z)
  car.rotation.y = dt ? (-move / dt) * 0.032 : 0
  car.rotation.z = -car.rotation.y * 0.24
  const trap = g.wallTrap
  if (trap && trap.gate.visible && Math.abs(p.x - trap.lane) < 2 && Math.abs(z - trap.z) <= 2.28)
    wreck(g, cop, trap.z)
  else if (
    Math.abs(dz) < (next?.type === 'traffic' ? 3.49 : 2.32) &&
    Math.abs(p.x - next.o.position.x) < 2.38
  )
    wreck(g, cop, next.o.position.z)
}
export const canFire = (cop) => !cop.wreck && cop.gap < 7
