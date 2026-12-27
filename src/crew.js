import { react, startle } from './civilians'
import { runDesk } from './hacker'
import { roster, save, pick, rand } from './progression'
import { carryOrder, stopHauling, haul } from './hauling'
import { say, cue } from './dialogue'
import { move, dist, fall } from './actors'
export const orders = ['Follow me', 'Start a disco', 'Find snacks', 'Get out', 'Load loot']
export function command(g, order) {
  if (!g.crew.length) return g.notice('Solo run • Buy a ride and hire crew')
  if (order === 'Load loot') {
    if (!g.open) return g.notice('Solve the vault first')
    if (g.loaded >= g.capacity) return g.notice('No cargo space left')
    return carryOrder(g)
  }
  stopHauling(g)
  g.order = order
  g.orderTime = 10
  g.notice(order, 2)
  for (const a of g.crew) {
    a.think = 0
    a.distraction = 0
    a.obey = null
  }
  if (order === 'Start a disco') {
    g.disco = 6
    say(g, pick(g.crew), 'Finally! A job I can do.', true)
  }
}
export function panic(g, p) {
  startle(g, p)
  const dave = g.crew.find((a) => a.name === 'Dave')
  for (let a of g.crew)
    if (dist(a.p, p) < 9 || a === dave) a.panic = Math.min(1, a.panic + 1.2 - roster[a.name].confidence)
  if (dave && dave.cool <= 0) {
    g.stats.screams++
    dave.cool = 6
    g.drop(dave, false)
    say(g, dave, pick(['alarm', 'break']))
    dave.think = 0
  }
  const jim = g.crew.find((a) => a.name === 'Jimmy')
  if (jim && Math.random() < 0.4) {
    jim.early = 5
    jim.think = 0
    say(g, jim, 'break')
  }
  const bob = g.crew.find((a) => a.name === 'Bob')
  if (bob && Math.random() < 0.48 && !bob.atDesk) {
    bob.distraction = 3
    bob.target = p
    bob.mode = 'Repairing'
  }
}
const closest = (g, a, type) =>
  g.items.filter((i) => !i.held && i.type === type).sort((i, j) => dist(i.p, a.p) - dist(j.p, a.p))[0]
function choose(g, a) {
  const profile = roster[a.name],
    bonus = (save.training[a.name] || 0) * 0.09
  a.think = rand(1.7, 4.1)
  if (a.visitor) {
    a.mode = a.join ? 'Helping' : 'On duty'
    a.target = a.join
      ? g.me.p
      : a.queue
        ? { x: a.queue * rand(5.7, 9.3), z: g.open ? rand(6.6, 10.3) : rand(1.89, 6.52) }
        : { x: rand(-8, 8), z: rand(-5, -1.8) }
    return
  }
  const { confidence, focus, iq, loyalty } = profile
  a.understanding = Math.min(1, iq * 0.34 + loyalty * 0.62 + bonus - 0.28 * a.panic)
  if (!g.orderTime) a.obey = null
  else a.obey ??= Math.random() < a.understanding
  const order = a.obey ? g.order : ''
  a.targetItem = null
  if (a.name === 'Dave' && a.panic > 0.55) {
    a.mode = 'Hiding'
    a.target = closest(g, a, 'bin')?.p || { x: 8, z: 7 }
    return
  }
  if (a.early > 0 || order === 'Get out') {
    a.target = { x: 0, z: 11.35 }
    a.mode = 'Escaping'
    return
  }
  if (order === 'Follow me') {
    a.mode = 'Following'
    a.target = g.me.p
    return
  }
  if (order === 'Find snacks') {
    a.mode = 'Snacking'
    a.target = closest(g, a, 'snack')?.p || { x: 9, z: 4 }
    return
  }
  if (a.name === 'Kevin' && Math.random() < 0.69) {
    if (Math.random() < 0.16) {
      a.target = { x: 7, z: -6.3 }
      a.mode = 'Demolishing'
      return
    }
    const o = pick(g.items.filter((i) => !i.held && i.p.z > -7 && !i.loot && dist(a.p, i.p) < 8))
    if (o) {
      a.targetItem = o
      a.target = o.p
      a.mode = 'Smashing'
      return
    }
  }
  if (Math.random() > focus + bonus) {
    a.target = closest(g, a, 'snack')?.p || { x: rand(-9, 9), z: rand(-4, 8) }
    a.mode = a.name === 'Dave' ? 'On payroll' : a.name === 'Jimmy' ? 'Lost' : 'Distracted'
    if (a.name === 'Steve') say(g, a, 'start')
    return
  }
  a.mode = 'Scouting'
  a.target = { x: rand(-4, 4), z: rand(-5, 6) }
  if (a.panic > confidence && Math.random() < 0.4) say(g, a, 'alarm')
}
function arrive(g, a) {
  const i = a.targetItem
  if (a.mode === 'Demolishing' && !g.open && a.p.z < -5) {
    a.mode = 'Stuck'
    a.think = 2.8
    say(g, a, 'I live in this door now.')
  } else if (i && !i.dead && !i.held && !i.loot && a.mode === 'Smashing') {
    i.body.wakeUp()
    i.body.velocity.set(rand(-8, 8), 6, -10)
    i.source = a
    a.mode = 'Helping'
    say(g, a, 'break')
  }
}
export function updateCrew(g, dt) {
  g.orderTime = Math.max(0, g.orderTime - dt)
  runDesk(g, dt)
  for (const a of g.actors) {
    if (a.player) continue
    a.panic = Math.max(0, a.panic - dt * 0.12)
    if (a.fall) continue
    if (a.atDesk || react(g, a, dt)) continue
    if (haul(g, a, dt)) continue
    a.think -= dt
    if (a.early > 0) a.early -= dt
    if (a.distraction > 0) a.distraction -= dt
    else if (a.think <= 0 || !a.target) {
      choose(g, a)
      a.arrived = false
    }
    let target = a.target
    if (!target) continue
    if (a.mode === 'Escaping' && a.name === 'Jimmy' && a.p.z > 9 && a.early > 0 && !g.lostRide && !g.open) {
      g.lostRide = true
      g.rideAway = 4
      say(g, a, 'I made it! Where is everyone?', true)
    }
    if (a.p.z < -7.9 !== target.z < -7.9 && Math.abs(a.p.x) > 1.25)
      target = { x: 0, z: a.p.z < -7.9 ? -10 : -5 }
    let x = target.x - a.p.x,
      z = target.z - a.p.z
    const near = dist(a.p, target) < (a.mode === 'Following' ? 2 : 1.27)
    if (near && target === a.target && !a.arrived) {
      a.arrived = true
      arrive(g, a)
    }
    if (near) {
      x = 0
      z = 0
    }
    if (a.mode === 'Hiding' && near) a.root.scale.y = 0.84
    else a.root.scale.y = g.tiny > 0 ? 0.61 : 1
    if (Math.abs(a.p.z) < 2 && Math.abs(a.p.x) > 4.2 && a.p.z * z < 0) x = -Math.sign(a.p.x) * 8
    for (const b of g.actors)
      if (b !== a && dist(a.p, b.p) < 1.38) {
        x += (a.p.x - b.p.x) * 1.8
        z += (a.p.z - b.p.z) * 1.8
        if (
          a.name === 'Kevin' &&
          !b.player &&
          !b.visitor &&
          a.cool <= 0 &&
          !b.fall &&
          Math.random() < dt * 0.42
        ) {
          a.cool = 8
          b.lifted = 0.8
          b.carrier = a
          say(g, a, 'This bag has legs!', true)
        }
      }
    if (a.lifted > 0) {
      a.lifted -= dt
      a.p.copy(a.carrier.p)
      a.p.y += 1.72
      if (a.lifted <= 0) fall(g, a, 3, -4, 3)
    } else move(g, a, x, z, a.visitor ? 2.3 : a.panic > 0.55 ? 5.6 : a.name === 'Jimmy' ? 5 : 3.45, dt)
  }
  if (g.chat <= 0) {
    cue(g, g.me.holding ? 'bag' : g.open ? 'exit' : 'start')
    g.chat = rand(6, 12)
  }
}
