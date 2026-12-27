import { box, cyl, sign, group, ink, gold } from './art'
import { fx } from './audio'
import { burst } from './objects'
import { caught } from './police'

// Each vehicle replaces a roadblock. The lane is signalled well before reaching it.
export function trafficCar(g, x, d, kind) {
  const o = group(g.scene, x, 0, -d)
  const c = [gold, '#11af94', '#e44763', '#8776ec'][kind]
  box(o, c, 0, 0.71, 0, 2.13, 0.83, 3.59, 0.17)
  box(o, ink, 0, 1.32, -0.18, 1.88, 0.81, 2.14, 0.18)
  box(o, c, 0, 1.77, -0.18, 1.97, 0.14, 2.23, 0.06)
  box(o, ink, 0, 0.48, 1.82, 2.07, 0.2, 0.17, 0.046)
  box(o, ink, 0, 0.78, 1.82, 0.82, 0.24, 0.09)
  const label = ['TAXI', 'PIZZA', 'LATE!', 'STUDENT'][kind]
  box(o, c, 0, 1.99, -0.2, 1.68, 0.46, 0.38, 0.05)
  sign(o, label, 0, 1.99, 0.005, 1.53, 0.35, ink, 'white')
  for (const s of [-1, 1]) {
    box(o, '#fff9be', s * 0.74, 0.85, 1.81, 0.42, 0.29, 0.105, 0.06)
    for (const z of [-1.12, 1.12]) cyl(o, ink, 1.03 * s, 0.38, z, 0.38, 0.24).rotation.z = 1.57
  }
  const arrow = group(o, 0, 0.045, 3)
  for (const s of [-1, 1]) box(arrow, '#ffcf34', s * 0.47, 0, 0, 1.21, 0.045, 0.22).rotation.y = s * 0.56
  g.obstacles.push({ o, type: 'traffic', distance: d, arrow })
}
export function moveTraffic(g, obj) {
  const gap = obj.distance - g.distance
  obj.o.position.z = -obj.distance - Math.max(-6, Math.min(6, gap * 0.2))
  obj.arrow.visible = gap > 3 && gap < 43
  if (gap < 20 && !obj.honked) {
    obj.honked = true
    if (Math.abs(g.car.position.x - obj.o.position.x) < 2.4) fx(338, 356, 0.31, 'triangle', 0.32)
  }
}
export function trafficHit(g, obj) {
  obj.arrow.visible = false
  if (!g.cover) {
    g.lives--
    g.stats.hits++
    if (!g.lives) return caught(g, 'Stuck in rush hour', obj.o)
  }
  burst(g, obj.o.position, 17, true)
  g.stats.accidents++
  g.stats.chaos += 8
  g.wobble = 0.42
  g.notice(g.cover ? 'Shield bounced the traffic!' : 'Fender bender! One hit', 1.1)
  fx(188, 40, 0.3, 'triangle', 0.4)
  obj.o.visible = false
}
