import { cue, range, V } from './cinema'
import { pick } from './progression'
import { burst } from './objects'
import { fx } from './audio'
import { group, cyl, ink, gold } from './art'
let last
const incidents = {
  overshoot: [0.94, 3.05, 'Wrong building! Back up!'],
  confetti: [1.86, 4.12, 'Who packed a party cannon?'],
  tumble: [2.24, 4.32, 'The floor made the first move.'],
  Kevin: [3.04, 5.74, 'Kevin has left the vehicle. Vertically.'],
  Jimmy: [1.04, 3.46, 'Jimmy missed the bank. Again.'],
  Dave: [3.25, 5.92, 'Dave would prefer to stay in the car.'],
  Steve: [3.48, 5.84, 'Steve is leading us the wrong way.'],
  Bob: [2.99, 5.82, 'Bob paired the alarm with his headphones.'],
}
export function chooseMishap(g) {
  const options = ['overshoot', 'confetti', 'tumble', ...g.crew.map((a) => a.name)]
  const id = pick(options.filter((x) => x !== last))
  last = id
  const f = g.film
  f.mishap = id
  if (id === 'Dave') {
    const d = f.group.find((r) => r.a.name === 'Dave')
    d.leap = 4.08
  }
  if (id === 'confetti') {
    const tube = group(g.ride, g.bay ? 0.14 : 0.51, g.bay ? 2.87 : 1.52, g.bay ? 0 : -0.56)
    cyl(tube, ink, 0, 0, 0, 0.147, 0.45)
    cyl(tube, gold, 0, 0.2, 0, 0.168, 0.11)
    f.tube = tube
  }
}
export function vehicleGag(g) {
  const f = g.film,
    { mishap: id, t } = f
  const [start, end, line] = incidents[id]
  f.subtitle = t >= start && t < end ? line : ''
  if (id === 'overshoot' || id === 'Jimmy') {
    const drift = range(t, 0.57, 1.41) - range(t, 1.41, 2.09)
    g.ride.position.x += drift * (id === 'Jimmy' ? 6.7 : 5.3)
    g.ride.rotation.y += drift * 0.91
    g.ride.rotation.z -= drift * 0.15
    cue(f, 'beep', 1.4, () => {
      fx(1250, 1250, 0.11)
      fx(1250, 1250, 0.11, 'triangle', 0.26, 0.27)
    })
  }
  if (id === 'confetti')
    cue(f, 'boom', 1.88, () => {
      burst(g, f.tube.getWorldPosition(V(0, 0, 0)), 62, true)
      fx(100, 981, 0.31)
      f.tube.removeFromParent()
    })
  if (id === 'Bob') {
    if (t >= start && t < end) g.hemi.color.setHSL((t * 0.58) % 1, 0.79, 0.7)
    else g.hemi.color.set('#fffaff')
    cue(f, 'beep', 3.35, () => fx(1180, 74, 0.62, 'square', 0.059))
  }
  if (id === 'Dave' && t < 4.08 && t > 3.12) {
    const a = g.crew.find((a) => a.name === 'Dave')
    a.torso.position.y -= 0.19
    a.head.rotation.y = 0.6 * Math.sin(t * 25)
    a.mouth.scale.y = 1.8
  }
}
export function stumble(g, a, hop, arc) {
  const f = g.film,
    id = f.mishap
  if ((id === 'tumble' && a.player) || (id === 'Kevin' && a.name === 'Kevin')) {
    a.root.rotation.z += Math.PI * 2 * hop
    a.root.position.y += (1 - Math.cos(2 * Math.PI * hop)) * 0.83 + arc * (a.player ? 0.37 : 0.76)
    a.root.position.x += Math.sin(2 * Math.PI * hop) * 0.83
    a.mouth.scale.y += arc
    if (hop === 1)
      cue(f, 'smack', 0, () => {
        fx(110, 30, 0.23, 'sawtooth', 0.16)
        burst(g, a.p, 14)
      })
  }
  if (id === 'Steve' && a.name === 'Steve')
    a.root.rotation.y += Math.PI * (range(f.t, 4.42, 4.92) + range(f.t, 5.31, 5.83))
}
