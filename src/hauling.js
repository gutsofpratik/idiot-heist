import { dist, move } from './actors'
import { grab } from './objects'
import { load } from './loading'
import { save } from './progression'
import { say } from './dialogue'

export function stopHauling(g) {
  for (const a of g.crew) {
    if (a.hauling && a.holding?.loot) g.drop(a, false)
    a.hauling = false
    a.parcel = null
    a.think = 0
  }
  g.collecting = false
}
export function carryOrder(g) {
  if (!g.open || !g.crew.length || g.loaded >= g.capacity) return
  g.collecting = true
  g.notice('Crew loading the ' + g.vehicle.toLowerCase() + '!', 2)
  g.orderTime = 0
  g.order = 'Load loot'
  for (const a of g.crew) {
    if (a.holding && !a.holding.loot) g.drop(a, false)
    a.hauling = true
    a.distraction = a.early = a.lifted = 0
    a.mode = 'Fetching'
  }
  say(g, g.leader || g.crew[0], 'Grab the bags first. Gold goes in the gaps!', true)
}
// Reserve one physical item per runner. The player can always take a reserved bag.
export function haul(g, a, dt) {
  if (!a.hauling) return false
  if (
    g.loaded >= g.capacity ||
    (!g.deliveries.length && !g.loading && !g.items.some((item) => item.loot && !item.dead))
  ) {
    stopHauling(g)
    return false
  }
  // Five runners share three files at the narrow vault door.
  const index = g.crew.indexOf(a)
  const lane = ((index % 3) - (Math.min(g.crew.length, 3) - 1) / 2) * 1.04
  const carrying = a.holding?.loot
  if (!carrying) {
    if (a.parcel?.dead || a.parcel?.held) a.parcel = null
    const claimed = g.crew.filter((b) => b !== a && (b.holding?.loot || b.parcel)).length
    const free = g.capacity - g.loaded - g.deliveries.length - Number(!!g.me.holding?.loot) - claimed
    if (free <= 0) a.parcel = null
    else if (!a.parcel) {
      const score = (o) => dist(a.p, o.p) + (o.type === 'bag' ? 0 : 40)
      a.parcel = g.items
        .filter((o) => o.loot && !o.held && !o.dead && !g.crew.some((b) => b.parcel === o))
        .sort((u, v) => score(u) - score(v))[0]
    }
  }
  let target = carrying ? { x: lane, z: 11.57 } : a.parcel?.p
  if (!target) {
    a.mode = 'Waiting'
    target = { x: 3.6 * Math.sign(lane || 1), z: 8 + lane }
  } else {
    a.mode = carrying ? 'Delivering' : 'Fetching'
    if (carrying && a.p.z > 10.54 && Math.abs(a.p.x) < 3.21) {
      load(g, a)
      a.parcel = null
      a.mode = 'Loading'
      return true
    }
    if (
      !carrying &&
      dist(a.p, target) < 1.54 &&
      Math.abs(target.y - a.p.y) < 1.74 &&
      a.p.z < -8 === target.z < -8
    ) {
      grab(a, a.parcel)
      a.parcel = null
      return true
    }
  }
  // Route through the open vault and down the clear central aisle.
  const p = a.p
  if (target.z < -8 && p.z > -9.28) target = { x: lane, z: p.z > -4.2 ? -5.65 : -9.78 }
  else if (p.z < -6.2 && target.z > -7) target = { x: lane, z: Math.abs(p.x) > 1.52 ? -10.3 : -5.4 }
  else if (Math.abs(p.x) > 4.12 && p.z * target.z < 0) target = { x: lane, z: p.z }
  // Bound upstream on the return trip. Ride the conveyor when laden.
  if (
    g.belt &&
    target.z < -2.5 &&
    p.z > -2.5 &&
    p.z < 5.1 &&
    Math.abs(p.x) < 2.2 &&
    p.y < 0.56 &&
    a.body.velocity.y < 0.5
  )
    a.body.velocity.y = 6.8
  const far = dist(p, target) > 0.46
  const speed = 6.05 + (save.training[a.name] || 0) * 0.34 + (g.leader?.name === 'Steve' ? 0.48 : 0)
  move(g, a, far ? target.x - p.x : 0, far ? target.z - p.z : 0, speed, dt)
  if (far && Math.hypot(a.body.velocity.x, a.body.velocity.z) < 1.75) a.blocked = (a.blocked || 0) + dt
  else a.blocked = 0
  if (a.blocked > 0.42 && p.y < 0.64) {
    a.body.velocity.y = 7.5
    a.blocked = 0
  }
  return true
}
