import { group, box, ball, gold, ink } from './art'
import { move, dist, clamp } from './actors'
import { say } from './dialogue'
import { fx } from './audio'

export function civilian(a) {
  const mark = group(a.root, 0, 2.65, 0)
  box(mark, ink, 0, 0.1, 0, 0.22, 0.55, 0.13, 0.06)
  box(mark, gold, 0, 0.1, 0.02, 0.143, 0.48, 0.16, 0.05)
  ball(mark, ink, 0, -0.32, 0, 0.128)
  ball(mark, gold, 0, -0.32, 0.033, 0.11)
  mark.visible = false
  const drops = [-1, 1].map((s) => ball(a.head, '#42d8ff', s * 0.58, 0.13, 0.23, 0.055, 0.115, 0.066))
  for (const d of drops) d.visible = false
  a.reaction = { mark, drops, alarm: 0, age: 0, offset: a.p.x * 1.42 }
  a.fear = 0
  if (!a.queue) {
    box(a.torso, ink, 0, 0.9, 0.29, 0.116, 0.43, 0.055, 0.023)
    box(a.torso, gold, 0, 0.78, 0.324, 0.146, 0.037, 0.025)
    for (const side of [-1, 1])
      box(a.torso, '#f6f6ff', side * 0.123, 1.045, 0.283, 0.191, 0.126, 0.075, 0.015).rotation.z = 0.38 * side
  }
}

export function startle(g, p) {
  for (const a of g.actors) if (a.reaction && dist(a.p, p) < 10) a.reaction.alarm = 3.1
}

// A teller can duck behind the counter. Guests take the nearest side aisle,
// leaving the center free for the crew carrying bags.
export function react(g, a, dt) {
  const r = a.reaction
  if (!r) return false
  r.alarm = Math.max(0, r.alarm - dt)
  const close =
    dist(a.p, g.me.p) < (a.desk ? 9.85 : 6.2) || g.crew.some((b) => dist(a.p, b.p) < (a.desk ? 5.8 : 3.5))
  const threat = !g.undercover && !a.join && (r.alarm > 0 || g.open || close)
  if (threat && !r.active) {
    r.active = true
    r.age = 0
    r.side = a.queue || a.desk || Math.sign(a.p.x) || 1
    r.back = a.p.z < -0.52
    if (!g.nextGasp || g.time > g.nextGasp) {
      g.nextGasp = g.time + 4
      fx(324, 947, 0.154, 'triangle', 0.17)
      if (!g.talking) say(g, a, a.desk ? 'I just work here!' : 'I was only here for a pen!')
    }
  }
  a.fear = clamp(a.fear + (threat ? dt * 5 : -dt * 0.49), 0, 1)
  r.age += dt
  if (!threat && !a.fear) r.active = false
  if (a.join || a.distraction > 0) return false
  if (a.desk) {
    a.mode = a.fear ? 'Hands up' : 'Typing'
    const x = a.desk * (7.53 - 0.09 * a.fear) + Math.sin(g.time * 0.8) * 0.31
    move(g, a, x - a.p.x, -1.12 - a.p.z - 0.54 * a.fear, 2.48, dt)
    a.face = clamp(Math.atan2(g.me.p.x - a.p.x, Math.max(1, g.me.p.z - a.p.z)), -0.72, 0.72) * a.fear
    return true
  }
  if (!r.active) return false
  a.think = 0
  const x = r.side * (a.name === 'Courier' ? 10.46 : 8.72)
  const z = r.back ? -5.89 : a.name === 'Courier' ? 9.9 : 7.48
  const hide = r.age < 0.49 || dist(a.p, { x, z }) < 0.75
  a.mode = hide ? 'Cowering' : 'Fleeing'
  move(g, a, hide ? 0 : x - a.p.x, hide ? 0 : z - a.p.z, 5.12, dt)
  if (hide) a.face = Math.atan2(g.me.p.x - a.p.x, g.me.p.z - a.p.z)
  return true
}

export function reactPose(g, a, clock = g.time) {
  const { mark, drops, age, offset } = a.reaction
  const fear = a.join || a.fall ? 0 : a.fear
  const time = clock + offset
  if (a.desk) a.root.scale.setScalar(g.tiny > 0 ? 0.61 : 1.31)
  mark.visible = fear > 0 && age < 1.43
  mark.position.y = 2.62 + (g.reduced ? 0 : 0.17 * Math.sin(age * 8))
  mark.rotation.y = g.yaw - a.face
  drops.forEach((d, i) => {
    d.visible = !!fear
    d.position.y = g.reduced ? 0.13 : 0.21 - ((((time * 1.73 + i * 0.57) % 1) + 1) % 1) * 0.4
  })
  if (a.fall) return
  const beat = g.reduced ? 0 : Math.sin(28 * time)
  const duck = a.desk && age > 1.2 ? Math.max(0, Math.sin(time * 2.62)) ** 3 : 0
  if (a.desk && !a.join) {
    a.limbs[0].rotation.x = -1.54 + 0.16 * Math.sin(time * 9)
    a.limbs[2].rotation.x = -1.54 - 0.16 * Math.sin(time * 9)
  }
  if (!fear) return
  a.torso.position.y -= fear * (duck * 0.67 + (a.mode === 'Cowering' ? 0.24 : 0))
  a.torso.rotation.z += fear * 0.042 * beat
  a.head.rotation.z = fear * beat * 0.086
  if (a.desk) a.head.rotation.y = clamp(Math.atan2(g.me.p.x - a.p.x, g.me.p.z - a.p.z) - a.face, -0.67, 0.67)
  a.mouth.scale.y = 1 + fear * (0.74 + 0.21 * beat)
  a.eyes.forEach((e, i) => {
    if (a.blink > 0) e.scale.y = 1 + 0.21 * fear
    const arm = a.limbs[i * 2]
    arm.rotation.x = arm.rotation.x * (1 - fear) - 0.29 * fear
    arm.rotation.z = (i ? 1 : -1) * (0.19 + fear * (2.23 + 0.14 * beat))
  })
}
