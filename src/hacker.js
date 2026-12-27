import { group, box, ball, ring, cyl, sign, gold, ink } from './art'
import { move, dist, clamp } from './actors'
import { fx } from './audio'
import { say } from './dialogue'

const mint = '#65ffb4'
export function laptop(parent) {
  const pc = group(parent, 0, 0.94, 0.71)
  box(pc, ink, 0, 0, 0, 1.15, 0.077, 0.68, 0.038)
  box(pc, '#7391b5', 0, 0.035, 0, 1.11, 0.018, 0.64)
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 10; j++)
      box(
        pc,
        i === 2 && j === 9 ? mint : ink,
        (j - 4.5) * 0.103,
        0.054,
        (i - 1) * 0.096 + 0.088,
        0.086,
        0.012,
        0.075,
      )
  box(pc, ink, 0, 0.05, -0.188, 0.32, 0.01, 0.142)
  const hinge = group(pc, 0, 0.065, 0.312)
  box(hinge, ink, 0, 0.345, 0, 1.153, 0.705, 0.062, 0.03)
  box(hinge, '#112941', 0, 0.361, -0.033, 1.06, 0.582, 0.015)
  sign(hinge, 'B O B', 0, 0.364, 0.034, 0.649, 0.282, ink, mint)
  const labels = ['CONNECTING', 'VAULT.EXE', 'DISCO?!', 'HINT READY', 'OPEN!'].map((title, i) =>
    sign(hinge, title, 0, 0.55, -0.047, 0.94, 0.138, '#112941', i === 2 ? '#ff6ba7' : mint, Math.PI),
  )
  const bars = Array.from({ length: 4 }, (_, i) =>
    box(hinge, i % 2 ? mint : '#5cbeff', 0.39, 0.408 - i * 0.059, -0.05, 0.27, 0.027, 0.013),
  )
  const progress = box(hinge, gold, 0, 0.116, -0.046, 0.91, 0.055, 0.02)
  const led = ball(pc, mint, 0.51, 0.056, -0.28, 0.023)
  return { hinge, labels, bars, progress, led }
}
export function display(pc, t, lid, index, progress) {
  pc.hinge.rotation.x = -1.57 + 1.81 * lid
  pc.labels.forEach((o, i) => (o.visible = i === index))
  pc.bars.forEach((line, i) => {
    line.scale.x = 0.28 + 0.53 * Math.abs(Math.sin(t * 3 + i * 11))
    line.position.x = 0.46 - line.scale.x / 2
  })
  pc.progress.scale.x = 0.02 + 0.91 * progress
  pc.progress.position.x = 0.465 - pc.progress.scale.x / 2
  pc.led.visible = Math.sin(9 * t) > 0
}
export function desk(g, solid) {
  const bob = g.crew.find((a) => a.name === 'Bob')
  if (!bob) return
  const base = group(g.scene, 3.59, 0, -2.08)
  base.rotation.y = Math.PI / 2
  box(base, '#d59b64', 0, 0.86, 0.98, 2.07, 0.142, 1.03, 0.051)
  box(base, '#234861', 0, 0.41, 1.13, 1.93, 0.82, 0.67, 0.03)
  box(base, gold, 0, 0.756, 0.82, 1.9, 0.07, 0.06)
  solid(g, 4.57, 0.46, -2.08, 1.03, 0.92, 2.06)
  const mug = group(base, -0.789, 0.94, 1.23)
  cyl(mug, '#fff9eb', 0, 0.146, 0, 0.128, 0.285)
  cyl(mug, '#65402d', 0, 0.291, 0, 0.105, 0.012)
  ring(mug, '#fff9eb', -0.136, 0.146, 0, 0.076, 0.02)
  for (let i = 0; i < 3; i++)
    box(base, i % 2 ? '#7a96ff' : 'white', 0.72, 0.95 + 0.036 * i, 1.21, 0.416, 0.035, 0.504).rotation.y =
      0.18 * i
  const pc = laptop(base)
  display(pc, 0, 0, 0, 0)
  g.desk = { pc, bob, lid: 0, typed: 0, beat: 0, ready: false, stand: { x: 3.59, z: -2.08 } }
}

// Bob starts at the desk unless the player assigns another job. The puzzle
// remains locked until the player submits the answer, including after a hint.
export function runDesk(g, dt) {
  const d = g.desk
  if (!d) return
  const a = d.bob
  a.typing = false
  const available =
    !g.open &&
    !a.fall &&
    !a.hauling &&
    !g.orderTime &&
    !(a.lifted > 0) &&
    !(a.distraction > 0) &&
    !(a.early > 0)
  if (available) {
    a.atDesk = true
    const p = a.p
    const target =
      p.z > -0.93 && p.x > 3.91 ? { x: 2.22, z: p.z } : p.z > -0.93 ? { x: 2, z: -1.81 } : d.stand
    const near = dist(p, d.stand) < 0.25 && p.y < 0.72
    a.mode = near ? (d.ready ? 'Hint ready' : 'Hacking') : 'To laptop'
    move(g, a, target.x - p.x, target.z - p.z, 4.24, dt)
    if (
      !near &&
      Math.hypot(a.body.velocity.x, a.body.velocity.z) < 1.82 &&
      p.y < 0.52 &&
      dist(p, target) > 0.72
    ) {
      d.stuck = (d.stuck || 0) + dt
      if (d.stuck > 0.58) {
        a.body.velocity.y = 6.6
        d.stuck = 0
      }
    } else d.stuck = 0
    if (near) {
      a.face = Math.PI / 2
      d.lid = Math.min(1, d.lid + dt * 2.1)
      a.typing = true
      if (d.lid === 1) {
        d.typed += dt
        d.beat -= dt
        if (d.beat <= 0) {
          const key = Math.sin(d.typed * 34)
          d.beat = 0.112 + 0.037 * key
          if (dist(g.me.p, p) < 7) fx(450 + 115 * key, 104, 0.043, 'square', 0.053)
        }
        if (d.typed > 1.67 && !d.checked) {
          d.checked = true
          if (Math.random() > 0.6) {
            d.error = true
            g.disco = 3.4
            say(g, a, 'I found the vault! Oh. Volume.', true)
            fx(532, 98, 0.34, 'triangle', 0.28)
          }
        }
        if (!d.ready && d.typed > 3.41) {
          d.ready = true
          fx(560, 1410, 0.25)
          say(g, a, 'My calculator’s online! Ask me at the lock.', true)
        }
      }
    }
  } else {
    if (a.atDesk) {
      a.think = 0
      a.atDesk = false
    }
    if (!g.open) d.lid = Math.max(0, d.lid - 2.48 * dt)
  }
  display(
    d.pc,
    g.reduced ? 0 : d.typed,
    d.lid,
    g.open ? 4 : d.ready ? 3 : d.error ? 2 : d.typed > 0.72 ? 1 : 0,
    clamp(d.typed / 3.41, 0, 1),
  )
}

export function typePose(a, t, error = false) {
  const tap = Math.sin(31 * t)
  a.head.rotation.set(error ? -0.22 : 0.217 + 0.039 * Math.sin(t * 7), 0.14 * Math.sin(t * 4), 0.044 * tap)
  a.limbs[0].rotation.set(-1.94 + tap * 0.168, 0, 0.21)
  a.limbs[2].rotation.set(-1.94 - tap * 0.168, 0, -0.21)
  if (error) {
    a.limbs[2].rotation.z = 2.48
    a.mouth.scale.y = 1.6
  }
}
