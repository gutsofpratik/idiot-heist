import { group, box, cyl, ink, gold } from './art'
import { recover, pose } from './actors'
import { camera, V, range, mix, thud } from './cinema'
import { fx } from './audio'

export const BOARD_AT = 2.55,
  BOARD_LENGTH = 2.83
// The little rides tow a bench. The vans have a rear-facing seat under the hatch.
export function bench(vehicle, count) {
  if (vehicle.row) return
  const van = !!vehicle.doors
  const z = van ? 2.16 : 1.56
  vehicle.row = group(vehicle)
  box(vehicle.row, ink, 0, van ? 1.35 : 0.74, z, 2.13, 0.235, 0.59, 0.068)
  if (count > 3) {
    // A second, lower bench folds out from the rear step.
    box(vehicle.row, ink, 0, 0.67, 2.51, 1.94, 0.2, 0.9, 0.07)
    box(vehicle.row, gold, 0, 0.78, 2.69, 1.84, 0.09, 0.55, 0.04)
    for (const s of [-1, 1]) box(vehicle.row, ink, s * 0.91, 0.87, 2.68, 0.085, 0.3, 0.58, 0.035)
  }
  if (!van) {
    box(vehicle.row, ink, 0, 0.45, 1.24, 0.17, 0.13, 1.15)
    box(vehicle.row, gold, 0, 0.61, z, 2.26, 0.22, 0.81, 0.06)
    for (const side of [-1, 1]) {
      cyl(vehicle.row, ink, side * 1.01, 0.32, z, 0.32, 0.22).rotation.z = Math.PI / 2
      cyl(vehicle.row, '#acc4dd', side * 1.01, 0.32, z, 0.15, 0.24).rotation.z = Math.PI / 2
    }
  }
}
function seatPosition(vehicle, i, count) {
  // Fill two split rows, keeping the lower riders visible below the upper ones.
  if (count > 3 && i >= count - 2) return { x: (i - count + 1.5) * 0.84, y: 0.64, z: 2.73, scale: 0.45 }
  const top = count > 3 ? count - 2 : count
  return {
    x: (i - (top - 1) / 2) * 0.684,
    y: vehicle.doors ? 1.213 : 0.607,
    z: vehicle.doors ? 2.186 : 1.56,
    scale: 0.503,
  }
}
function sit(a, vehicle, i, count) {
  const { x, y, z, scale } = seatPosition(vehicle, i, count)
  vehicle.add(a.root)
  a.root.visible = true
  a.hiding.visible = a.shadow.visible = false
  a.root.rotation.set(0, 0, 0)
  a.root.scale.setScalar(scale)
  a.root.position.set(x, y, z)
  a.torso.position.set(0, 0, 0)
  a.torso.rotation.set(0, 0, 0)
  a.head.rotation.set(0, 0, 0)
  a.eyes.forEach((e) => (e.scale.y = 1))
  for (const [j, l] of a.limbs.entries())
    l.rotation.set(j % 2 ? -1.33 : -0.65, 0, j % 2 ? 0 : j ? 0.15 : -0.15)
}
export function seatCrew(g, vehicle, crew = g.riders) {
  if (!g.riders.length) return
  bench(vehicle, crew.length)
  crew.forEach((a, i) => sit(a, vehicle, i, crew.length))
}
export function passengers(g, vehicle, t) {
  g.riders.forEach((a, i) => {
    if (a.root.parent !== vehicle) return
    const wave = g.reduced ? 0 : Math.sin(t * 6 + i * 2.1)
    a.head.rotation.z = wave * 0.146
    a.head.rotation.y = wave * 0.33
    a.mouth.scale.y = 1 + wave * 0.54
    a.torso.position.y = Math.abs(wave) * 0.073
    const arm = a.limbs[i === 0 ? 0 : 2]
    arm.rotation.z = (i === 0 ? -1 : 1) * (i === 1 ? 0.16 : 2.04 + wave * 0.57)
    a.eyes.forEach((e) => (e.scale.y = !g.reduced && Math.cos(t * 2.62 + i) > 0.993 ? 0.12 : 1))
  })
}
export function gather(g) {
  if (!g.riders.length) {
    g.film.boarded = true
    return
  }
  bench(g.ride, g.riders.length)
  g.riders.forEach((a, i) => {
    if (a.fall) recover(g, a)
    if (a.holding) g.drop(a, false)
    a.mode = 'Boarding'
    a.hiding.visible = false
    a.root.visible = a.shadow.visible = true
    a.root.scale.setScalar(1)
    a.face = 0
    a.p.set(((g.riders.length - 1) / 2 - i) * Math.min(2, 6 / (g.riders.length - 1)), 0.47, 4.6 - i * 0.8)
    a.body.velocity.set(0, 0, 4.2)
  })
}
export function assemble(g, dt) {
  if (g.film.boarded) return
  g.riders.forEach((a, i) => {
    a.p.z = mix(4.6 - i * 0.8, 9.78 - i * 0.34, range(g.film.t, 0, BOARD_AT))
    pose(g, a, dt)
  })
}
export function board(g, dt) {
  const f = g.film
  const end = BOARD_LENGTH - (3 - g.riders.length) * 0.527
  const t = (f.boardTime = Math.min(end, (f.boardTime || 0) + dt))
  const van = !!g.bay
  const tail = van ? 13.48 : 12.99
  if (van) {
    g.bay.doors.forEach(
      (o, i) => (o.rotation.y = (i ? 1 : -1) * 2.36 * (1 - range(t, end - 0.45, end - 0.05))),
    )
    for (const item of g.cargo) item.visible = false
  }
  g.riders.forEach((a, i) => {
    if (a.root.parent === g.ride) return
    const start = 0.59 + i * 0.527
    const run = range(t, Math.max(0, start - 1.16), start + 0.12)
    const leap = range(t, start, start + 0.69)
    const arc = Math.sin(Math.PI * leap)
    const lane = i - (g.riders.length - 1) / 2
    const seat = seatPosition(g.ride, i, g.riders.length)
    a.p.set(
      mix(-lane * Math.min(2, 6 / (g.riders.length - 1)), -seat.x, run),
      0.47,
      mix(9.78 - i * 0.34, tail - 1.64, run),
    )
    a.face = Math.atan2(lane * 1.32, 2.75) * (1 - leap)
    pose(g, a, dt)
    a.root.position.set(
      mix(a.p.x, -seat.x, leap),
      mix(0.015, seat.y, leap) + arc * 0.78,
      mix(a.p.z, g.ride.position.z - seat.z, leap),
    )
    a.root.rotation.y += Math.PI * leap
    a.root.scale.setScalar(mix(1, seat.scale, leap))
    a.torso.rotation.x -= 0.42 * arc
    a.limbs[0].rotation.z = -0.36 - arc * 2
    a.limbs[2].rotation.z = 0.36 + arc * 2
    a.limbs[1].rotation.x -= arc * 1.29
    a.mouth.scale.y = 1.2 + arc * 0.71
    a.shadow.visible = leap < 0.35
    if (t >= start && !a.hopped) {
      a.hopped = true
      fx(158 + i * 60, 590 + i * 165, 0.34, 'triangle')
    }
    if (leap === 1) {
      sit(a, g.ride, i, g.riders.length)
      fx(174, 53, 0.19, 'triangle', 0.45)
    }
  })
  passengers(g, g.ride, t)
  const pan = range(t, 0, end - 0.1)
  camera(
    g,
    'crew',
    V(mix(0.12, 0.27, pan), mix(3.73, 1.67, pan), mix(5.08, 9.32, pan)),
    V(0, van ? 1.51 : 1.13, tail - 0.46),
    0.027 * (1 - pan),
  )
  if (t >= end) {
    f.boarded = true
    if (van) thud()
  }
}
