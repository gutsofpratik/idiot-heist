import { chooseMishap, vehicleGag, stumble } from './mishaps'
import { camera, cue, mix, range, thud, unit, V } from './cinema'
import { pose } from './actors'
import { seat } from './getaway'
import { seatCrew, passengers } from './passengers'
import { signature } from './gestures'
import { burst, updateItems } from './objects'
import { reactPose } from './civilians'
import { fx, foley } from './audio'
import { cue as line } from './dialogue'

const PI = Math.PI

// Use the actual roster, costumes and ride. Save spawn positions before seating
// anyone so a skip from any camera restores exactly the same playable scene.
export function arrive(g) {
  const van = !!g.bay
  const n = g.crew.length
  const cast = [...g.crew, g.me].sort((a, b) => a.p.x - b.p.x)
  const riders = cast.filter((a) => a !== g.driver)
  const group = cast.map((a, i) => {
    const lane = (i - n / 2) * Math.min(1.62, 6.32 / n)
    const index = riders.indexOf(a)
    const leap = a === g.driver ? 2.32 : 3.16 + (n > 3 ? 0.265 : 0.357) * index
    return { a, lane, index, leap, spawn: a.p.clone() }
  })
  g.phase = 'arrival'
  g.film = { t: 0, shot: 'approach', group, park: g.ride.position.z, enter: n ? 5.96 : 4.95 }
  chooseMishap(g)
  for (const cab of g.traffic) cab.visible = false
  seat(g, g.ride, -1)
  seatCrew(g, g.ride, riders.reverse())
  if (van) {
    if (g.ride.row) g.ride.row.visible = false
    for (const a of g.riders) a.root.visible = false
  }
  updateItems(g, 0)
  arrivalStep(g, 0)
}

function prepare(a, g) {
  g.scene.add(a.root)
  a.root.visible = a.shadow.visible = true
  a.root.scale.setScalar(1)
  a.head.rotation.set(0, 0, 0)
  a.torso.position.set(0, 0, 0)
}

export function enter(g) {
  const f = g.film
  if (g.phase !== 'arrival') return
  g.phase = 'heist'
  g.keys.clear()
  f.tube?.removeFromParent()
  g.hemi.color.set('#fffaff')
  g.film = null
  for (const { a, spawn } of f.group) {
    prepare(a, g)
    a.p.copy(spawn)
    a.body.aabbNeedsUpdate = true
    a.body.velocity.setZero()
    a.face = PI
    pose(g, a, 0)
  }
  g.ride.position.set(0, 0, f.park)
  g.ride.rotation.set(0, PI, 0)
  if (g.ride.row) {
    g.ride.row.removeFromParent()
    g.ride.row = null
  }
  if (g.bay) {
    g.ride.doors[-1].rotation.y = 0
    for (const door of g.bay.doors) door.rotation.y = 0
  }
  for (const cab of g.traffic) cab.visible = true
  for (const a of g.actors)
    if (a.reaction) {
      a.reaction.alarm = g.undercover ? 0 : 2.86
      a.body.velocity.setZero()
    }
  g.beat = 0
  g.view()
  line(g, 'start')
}

function park(g, dt) {
  const { ride: r, film: f } = g
  const t = f.t
  const van = !!g.bay
  const u = unit(t / 2.06),
    brake = range(t, 1.15, 2.08)
  const wobble = Math.sin(PI * brake)
  r.position.set(-15 * (1 - u) ** 1.36, 0, mix(16.52, f.park, brake))
  r.rotation.set(0.063 * wobble, -PI * 0.5 * (1 + brake) - 0.24 * wobble, (van ? 0.08 : 0.18) * wobble)
  for (const wheel of r.wheels) wheel.rotation.set(0, -(15 + r.position.x) / 0.39, PI / 2, 'ZXY')
  if (t < 2) foley(g, dt, true)
  cue(f, 'toot', 0.83, () => {
    fx(370, 362, 0.15, 'triangle', 0.24)
    fx(292, 269, 0.21, 'square', 0.051, 0.19)
  })
  if (t < 2.32) {
    g.driver.head.rotation.y = 0.72 * wobble
    g.driver.torso.rotation.x = 0.31 * wobble
    if (g.vehicle === 'Bike')
      for (const i of [1, 3]) g.driver.limbs[i].rotation.x = -0.93 + (i - 2) * 0.6 * Math.sin(t * 16)
  }
  if (van) {
    r.doors[-1].rotation.y = -1.32 * (range(t, 1.98, 2.43) - range(t, 3.08, 3.41))
    const doors = range(t, 2.47, 3.15) - range(t, 4.68, 5.17)
    g.bay.doors.forEach((d, i) => (d.rotation.y = (i ? 1 : -1) * doors * 2.32))
    if (r.row) r.row.visible = doors > 0.52
    for (const a of g.riders) if (a.root.parent === r) a.root.visible = doors > 0.52
  }
  passengers(g, r, t)
  vehicleGag(g)
  cue(f, 'engine', 0.02, () =>
    fx(van ? 98 : 238, van ? 185 : 418, 0.92, van ? 'sawtooth' : 'triangle', 0.091),
  )
  cue(f, 'brake', 1.19, () => fx(van ? 845 : 1250, 192, 0.8, 'triangle', 0.26))
  cue(f, 'stop', 2.02, thud)
  if (van) cue(f, 'door', 3.37, thud)
}

// The driver vaults the side of the cart or steps through the cab door.
// Passengers jump off the rear bench, one at a time, into separate lanes.
function dismount(g, role, dt) {
  const { a, leap, lane, spawn, index } = role
  const { t, enter: door } = g.film
  if (t < leap) return
  if (!role.origin) {
    role.origin = a.root.getWorldPosition(V(0, 0, 0))
    role.scale = a.root.scale.x
    prepare(a, g)
    fx(145 + index * 19, 460 + index * 60, 0.23, 'triangle', 0.17)
  }
  const start = role.origin
  const van = !!g.bay
  const hop = range(t, leap, leap + 0.63)
  const arc = 4 * hop * (1 - hop)
  const land = leap + 0.63
  const end = door - 0.29
  const run = range(t, land, end)
  const fan = range(t, door + 0.93, door + 2.56)
  if (a === g.driver && t >= land && t < door + 0.93) foley(g, dt, false)
  const step = range(t, land, land + 0.24) - range(t, end - 0.37, end)
  const settle = range(t, door + 0.93, door + 1.24) - range(t, door + 2.23, door + 2.56)
  const right = van ? 2.11 : 1.42
  const x = a === g.driver ? mix(right, lane, range(t, land + 0.55, end)) : lane
  const z = a === g.driver ? start.z : 11.83 - index * 0.16
  const walkZ = mix(z, 10.03 + (a === g.driver ? -0.45 : 0), run)
  a.p.set(mix(mix(start.x, x, hop), spawn.x, fan), 0.47, mix(mix(start.z, walkZ, hop), spawn.z, fan))
  // The outer runner hops over the end of the queue instead of cutting through a post.
  if (Math.abs(spawn.x) > 3 && fan > 0.49) {
    a.p.y += 1.13 * Math.sin(PI * range(fan, 0.49, 1))
  }
  a.face = a === g.driver ? PI * range(t, leap, land + 0.23) : PI
  a.body.velocity.set(0, 0, -4.8 * (step + settle))
  pose(g, a, dt)
  a.root.scale.setScalar(mix(role.scale, 1, hop))
  a.root.position.y += start.y * (1 - hop) + arc * (a === g.driver && !van ? 0.91 : 0.43)
  a.torso.rotation.z += arc * (index % 2 ? 0.21 : -0.19)
  a.torso.position.y -= 0.13 * Math.sin(PI * range(t, land, land + 0.22))
  a.limbs[1].rotation.x -= arc * 1.15
  a.limbs[3].rotation.x += arc * 0.73
  for (const i of [0, 2]) a.limbs[i].rotation.z += (i - 1) * arc * 2.16
  a.mouth.scale.y += arc * 0.83
  a.shadow.visible = hop > 0.31
  cue(g.film, 'land' + index, land, () => fx(a.name === 'Kevin' ? 118 : 169, 42, 0.163, 'triangle', 0.38))
  const show = range(t, end - 0.84, end - 0.35) - range(t, door + 0.91, door + 1.16)
  if (t > door + 0.93 && a === g.driver) foley(g, dt, false)
  signature(a, t - leap, show)
  stumble(g, a, hop, arc)
}

function lobby(g, dt) {
  const { t, enter: door } = g.film
  const alarm = t - door
  for (const a of g.actors) {
    if (!a.reaction) continue
    const delay = a.desk === -1 ? 0.15 : a.desk ? 0.32 : 0.47
    a.reaction.age = Math.max(0, alarm - delay)
    a.fear = g.undercover ? 0 : range(alarm, delay, delay + 0.23)
    if (a.queue) a.face = PI * (1 - a.fear)
    pose(g, a, dt)
    reactPose(g, a, t)
    if (a.desk && a.fear) {
      a.root.position.y += 0.37 * Math.sin(a.fear * PI) + a.fear * 0.103
      a.head.rotation.y *= 0.22
    }
  }
  if (g.undercover && alarm >= 0 && alarm < 1.13) g.film.subtitle = 'The disguise is working. Act normal.'
  if (!g.undercover)
    cue(g.film, 'panic', door + 0.17, () => {
      fx(380, 1050, 0.2, 'triangle', 0.23)
      fx(961, 438, 0.26, 'triangle', 0.16, 0.19)
      burst(g, V(-6.53, 1.61, 0.58), 12)
      burst(g, V(7, 1.61, 0.93), 12)
    })
  if (g.bits.length) updateItems(g, dt)
}

export function arrivalStep(g, dt) {
  const f = g.film
  const t = (f.t += dt)
  const door = f.enter
  if (t >= door + 2.56 || g.reduced) return enter(g)
  park(g, dt)
  for (const role of f.group) dismount(g, role, dt)
  lobby(g, dt)
  // Keep the camera between the two storefronts on narrow screens.
  const widen = Math.min(1.67, Math.max(1, 1.33 / g.camera.aspect))
  if (t < 2.11) {
    const p = g.ride.position,
      u = range(t, 0, 2.11)
    camera(
      g,
      'approach',
      V(p.x + 6.4 - 4 * u, 1.42 + 2.05 * u, mix(p.z - u * 1.46, 21.93, 1 / widen)),
      V(p.x + 0.59 - 0.84 * u, 1.25 + 0.97 * u, p.z - u * 1.46),
      0.038 * (1 - u),
    )
  } else if (t < 3.29) {
    const s = range(t, 2.11, 3.29)
    camera(
      g,
      'hop',
      V(5.12, 1.97 - s * 0.9, f.park + (g.bay ? -2.22 + s * 0.78 : -0.63 + s * 1.4) / widen),
      V(0.83 + s, 1.25 + (g.bay ? 0.16 : 0.37) * Math.sin(PI * s), f.park + 0.04),
      0.039 * s,
    )
  } else if (t < door) {
    const p = range(t, 3.29, door)
    const z = 12.71 - p * 2.73
    camera(
      g,
      'entrance',
      V(
        1.19 - 1.19 * p,
        2.17 - 1.12 * p,
        z - (g.crew.length ? 5.2 + 0.45 * Math.max(0, g.crew.length - 3) + 1.12 * (widen - 1) : 3.69),
      ),
      V(0, 1.26, z),
      -0.029 * (1 - p),
    )
  } else if (t < door + 1.13) {
    const p = range(t, door, door + 1.13)
    camera(
      g,
      'teller',
      V(-7.14, 2.59, mix(-1.27, 1.74 - p * 0.49, 1 / widen)),
      V(-7.62, 2.23, -1.27),
      0.042 * p,
    )
  } else {
    const u = range(t, door + 1.13, door + 2.56)
    g.ride.visible = false
    camera(
      g,
      'lobby',
      V(
        0,
        mix(2.3, 1.31 + Math.sin(g.pitch) * g.zoom, u),
        mix(mix(8.39, 6.45, u), mix(14.65, 7.75 + Math.cos(g.pitch) * g.zoom, u), 1 / widen),
      ),
      V(0, 1.18, mix(8.39, 6.45, u)),
    )
  }
}
