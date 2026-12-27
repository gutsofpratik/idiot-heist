import { T, group, box, ink } from './art'
import { vaultStock } from './loot'
import { remove, burst } from './objects'
import { fx, sound } from './audio'
import { cash } from './progression'
export const valueOf = (g, i) =>
  i?.loot ? (i.type === 'bag' ? vaultStock(g.stage).bag : vaultStock(g.stage).bar) : 0
export const atCar = (g) => g.me.p.z > 10.1 && Math.abs(g.me.p.x) < 3.3
export function cargoBay(van) {
  const bay = group(van, 0, 0, 2.16)
  box(bay, ink, 0, 1.59, 0, 2.03, 1.74, 0.07, 0.04)
  const doors = []
  for (const side of [-1, 1]) {
    const pivot = group(bay, side * 1.03, 1.57, 0.1)
    const dx = -side * 0.512
    box(pivot, '#fff4dc', dx, -0.54, 0, 1.012, 0.71, 0.115, 0.048)
    box(pivot, '#fff4dc', dx, 0.873, 0, 1.012, 0.084, 0.115)
    box(pivot, '#fff4dc', 0, 0.334, 0, 0.071, 1.09, 0.115)
    box(pivot, ink, dx * 1.72, -0.17, 0.11, 0.066, 0.25, 0.054, 0.02)
    box(pivot, '#e34437', dx, -0.545, 0.064, 1.01, 0.48, 0.047)
    doors.push(pivot)
  }
  return { bay, doors, open: 0 }
}
export function updateBay(g, dt) {
  if (!g.bay) return
  const { doors } = g.bay
  const open =
    g.loading ||
    g.deliveries.length ||
    g.crew.some((a) => a.holding?.loot && a.p.z > 8) ||
    (g.me.p.z > 8.5 && Math.abs(g.me.p.x) < 3.7 && g.open)
  g.bay.open = Math.max(0, Math.min(1, g.bay.open + dt * (open ? 3.6 : -3.6)))
  doors[0].rotation.y = -g.bay.open * 2.36
  doors[1].rotation.y = g.bay.open * 2.36
}
function cargoSpot(g, n) {
  if (g.bay) return new T.Vector3(((n % 3) - 1) * 0.59, 1.08 + Math.floor(n / 3) * 0.51, 2.25)
  if (g.vehicle === 'Bike')
    return new T.Vector3(n % 2 ? 0.446 : -0.446, 1.27, 0.47 + Math.floor(n / 2) * 0.397)
  return new T.Vector3(n ? 0.29 : -0.29, 1.14, -0.507)
}
export function canGrabLoot(g) {
  return g.loaded + g.deliveries.length + g.crew.filter((a) => a.holding?.loot).length < g.capacity
}
export function load(g, a = g.me) {
  const item = a.holding
  if (!item?.loot || g.loaded + g.deliveries.length + Number(!!g.loading) >= g.capacity) return
  const start = new T.Vector3().copy(item.p)
  remove(g, item)
  g.items = g.items.filter((o) => o !== item)
  g.scene.add(item.o)
  item.held = null
  a.face = 0
  a.body.velocity.setZero()
  const l = { start, item, t: 0, slot: g.loaded + g.deliveries.length }
  if (a !== g.me) {
    g.deliveries.push(l)
    return
  }
  g.keys.clear()
  g.turn = null
  g.loading = l
  g.notice('Loading ' + cash(valueOf(g, item)), 0.95)
  fx(180, 620, 0.32, 'triangle')
}
function arc(g, l, dt, manual) {
  l.t = Math.min(1, l.t + dt / (manual ? 0.95 : 0.68))
  const t = l.t,
    m = l.item.o
  const spot = cargoSpot(g, l.slot)
  const end = g.ride.localToWorld(spot.clone())
  const scale = g.vehicle === 'Bike' ? 0.38 : 0.53
  m.position.lerpVectors(l.start, end, t)
  m.position.y += Math.sin(Math.PI * t) * (g.reduced ? 0.46 : 1.42)
  m.rotation.set(g.reduced ? 0 : -t * Math.PI * 2, Math.PI, 0.21 * Math.sin(Math.PI * t))
  m.scale.setScalar(1 - (1 - scale) * t)
  if (manual) {
    g.ride.rotation.z = 0.04 * Math.sin(t * Math.PI * 4)
    g.me.limbs[0].rotation.x = g.me.limbs[2].rotation.x = -1.64 * Math.sin(t * Math.PI)
  }
  if (t < 1) return false
  g.stats.cash += valueOf(g, l.item)
  g.loaded++
  if (!manual) g.stats.teamwork++
  g.ride.add(m)
  m.position.copy(spot)
  m.rotation.set(0, 0, 0)
  g.cargo.push(m)
  burst(g, { x: 0, y: 1.6, z: 12.2 }, 15, true)
  sound('cash', 1 + g.loaded * 0.025)
  fx(800, 1800, 0.18, 'triangle', 0.18, 0.14)
  g.notice(
    g.loaded === g.capacity
      ? 'Full! G to leave at the exit'
      : (manual ? 'Loaded! ' : 'Crew loaded ') + cash(g.stats.cash),
    1.8,
  )
  return true
}
export function deliveries(g, dt) {
  g.deliveries = g.deliveries.filter((l) => !arc(g, l, dt, false))
}
export function animateLoad(g, dt) {
  if (arc(g, g.loading, dt, true)) {
    g.loading = null
    g.ride.rotation.z = 0
    if (!g.reduced && g.loaded < g.capacity && g.items.some((i) => i.loot))
      g.turn = Math.round(g.yaw / (2 * Math.PI)) * Math.PI * 2
  }
}
export function loadView(g) {
  const side = g.me.p.x < 0 ? 1 : -1
  g.camera.position.set(side * 2.32, 2.73, 8.14)
  g.camera.lookAt(0, 1.46, 13.1)
  g.ride.visible = true
  g.camera.updateMatrixWorld()
}
