import { clamp } from './actors'
import { save } from './progression'

// Pair each hazard with the pickup in front of it. Read the moving cars' live
// positions and the marked landing lane of a sliding barrier as the ride approaches.
export function prepareDriver(g) {
  g.routeRows = []
  let row
  for (const obj of g.obstacles) {
    if (obj.type === 'traffic' || obj.type === 'barrier') {
      row = { hazard: obj }
      g.routeRows.push(row)
    } else if (row) row.item = obj
  }
  g.nextRow = 0
  g.driverSkill = save.training.Jimmy || 0
  g.driverGoal = 0
}
export function steerJimmy(g, agility, lateralSpeed) {
  let row = g.routeRows[g.nextRow]
  while (row) {
    const hazard = row.hazard
    const clearance = hazard.type === 'traffic' ? 3.55 : 2.38
    if (!hazard.hit && -hazard.o.position.z >= g.distance - clearance) break
    row = g.routeRows[++g.nextRow]
  }
  const x = g.car.position.x
  const hazard = row?.hazard,
    item = row?.item
  const lane = hazard?.slide?.end ?? hazard?.o.position.x
  const gap = hazard ? (hazard.distance ?? -hazard.o.position.z) - g.distance : Infinity
  const threat = g.air?.lock ? g.air.target : g.aim?.x
  const time = g.air?.lock || 1.475 - (g.aim?.time || 0)
  const dodge = threat != null && g.cover <= time && time < 1.03 + g.driverSkill * 0.1
  let best = Infinity
  // Hold a clear line through a row. Never cross a centre barrier to get a bonus.
  for (const target of [-4, 0, 4]) {
    if (target === lane || (lane === 0 && x * target < 0 && Math.abs(x) > 0.22)) continue
    const move = Math.abs(target - x)
    if (move > 5.2 && gap < g.race.speed * 1.07) continue
    let cost = move + (target === g.driverGoal ? -0.52 : 0)
    if (dodge && Math.abs(target - threat) < 1.73) cost += 10
    if (item && !item.hit && item.o.position.x === target && gap > 5 && move < 5.16) {
      const value = item.type === 'cover' ? 8 : item.type === 'repair' && g.lives < g.maxLives ? 7 : 4.55
      cost -= value + 0.16 * g.driverSkill
    }
    if (cost < best) {
      best = cost
      g.driverGoal = target
    }
  }
  // Ease off early enough for a laden vehicle's steering inertia. The normal
  // movement, weapon, collision and damage code still applies.
  const coast = (g.steer * lateralSpeed) / agility
  return clamp((g.driverGoal - x - coast) * 2.65, -1, 1)
}
export function chaseNotice(g) {
  g.notice(
    g.driver !== g.me
      ? 'Jimmy’s driving!' + (g.guns.length ? ' Fire foam with F.' : ' Hold on!')
      : g.boss
        ? 'Boss chase! Dodge the spotlight'
        : 'Dodge orange. Blue blocks one lane!',
    2.4,
  )
}
