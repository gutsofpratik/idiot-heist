import { box, ball, cyl, ring, sign, group, batch, ink, gold } from './art'
import { save, roster, rides, team } from './progression'
import { move, actor, pose, dist } from './actors'
import { solid } from './world'
import { ride } from './getaway'
import { signature } from './gestures'
import { setupJob, positionJob, jobNearby, work } from './errands'
import { foley, fx } from './audio'

const teal = '#116c76',
  wood = '#c47d4a',
  cream = '#ffeabc',
  navy = '#293d5d',
  red = '#e64f44'
export function makeBase(g) {
  g.phase = 'base'
  g.crew = []
  g.residents = []
  g.places = []
  g.pitch = 0.27
  g.zoom = 6
  g.me.p.set(0, 0.47, 1.98)
  const r = group(g.scene)
  function block(color, x, y, z, w, h, d) {
    solid(g, x, y, z, w, h, d)
    return box(r, color, x, y, z, w, h, d)
  }
  function place(id, label, x, z, reach = 2.65) {
    g.places.push({ id, label, x, z, reach })
  }
  // Old tram garage with a mezzanine, steel uprights and checker tiles.
  block('#586980', 0, -0.22, 0, 22, 0.42, 17)
  for (let i = -10; i < 11; i++)
    for (let j = -8; j <= 8; j++)
      box(r, (i + j) % 2 ? '#8793a2' : '#939fae', i, -0.012, j, 0.994, 0.028, 0.994)
  for (const side of [-1, 1]) {
    block(navy, side * 10.6, 3.54, 0, 0.26, 7.2, 17)
    block(navy, 0, 3.54, side * 8.49, 21.2, 7.2, 0.26)
    for (let j = -8; j <= 8; j += 4) {
      box(r, '#425877', j, 3.4, side * 8.29, 3.83, 6.8, 0.09)
      box(r, ink, j + 2, 3.4, side * 8.16, 0.23, 6.8, 0.26)
      box(r, teal, j, 1.12, side * 8.21, 3.86, 2.24, 0.14)
      box(r, gold, j, 2.24, side * 8.09, 3.81, 0.1, 0.09)
    }
    for (const z of [-6, -2, 2, 6]) {
      box(r, ink, side * 10.38, 4.45, z, 0.13, 2.9, 3.78)
      for (const row of [-1, 1])
        for (const col of [-1, 0, 1])
          box(
            r,
            row > 0 ? '#85cef0' : '#57a7c9',
            side * 10.29,
            4.45 + row * 0.68,
            z + col * 1.19,
            0.09,
            1.25,
            1.08,
          )
      box(r, ink, 0, 6.79, z, 21.3, 0.34, 0.23)
      box(r, '#ffefb5', side * 5, 6.58, z, 3.3, 0.14, 0.25)
    }
  }
  box(r, navy, 0, 7.2, 0, 21.2, 0.3, 17)
  // Planning board, pins and street map
  box(r, ink, 0, 3.3, -7.89, 7.24, 4.35, 0.23, 0.14)
  box(r, wood, 0, 3.23, -7.73, 6.95, 3.93, 0.12)
  sign(r, 'PLAN HEIST', 0, 5.06, -7.57, 5.3, 0.95, ink, gold)
  for (const [i, x] of [-2.43, -1.26, 0, 1.26, 2.43].entries()) {
    const note = group(r, x, 3.18 + Math.sin(i * 6.9) * 0.46, -7.59)
    note.rotation.z = Math.sin(i * 9) * 0.17
    box(note, cream, 0, 0, 0, 1.02, 1.29, 0.06)
    box(note, [red, teal, navy, red, teal][i], 0, 0.17, 0.039, 0.85, 0.66, 0.03)
    for (const k of [-1, 0, 1]) box(note, cream, k * 0.22, 0.12, 0.063, 0.079, 0.356, 0.016)
    box(note, ink, 0, -0.38, 0.04, 0.61, 0.077, 0.024)
    ball(note, red, 0, 0.56, 0.061, 0.076)
    if (i < 4) box(note, red, 0.58, -0.06, 0.098, 1.4, 0.05, 0.028).rotation.z = Math.cos(i * 9) * 0.34
  }
  block(wood, 0, 0.65, -3.49, 4.58, 1.28, 2.36)
  box(r, ink, 0, 1.27, -3.49, 4.71, 0.19, 2.49, 0.08)
  box(r, '#448491', 0, 1.38, -3.49, 3.89, 0.025, 2.02)
  for (let n = -3; n <= 3; n++) {
    box(r, cream, n * 0.51, 1.401, -3.5, 0.04, 0.01, 1.89)
    box(r, cream, 0, 1.402, -3.5 + n * 0.29, 3.73, 0.01, 0.035)
  }
  for (let i = 0; i < 7; i++) {
    const h = 0.13 + (i % 3) * 0.13
    box(
      r,
      i === 3 ? red : cream,
      (i - 3) * 0.51,
      1.41 + h / 2,
      -3.58 + Math.sin(i * 3.7) * 0.46,
      0.36,
      h,
      0.4,
    )
  }
  sign(r, 'THE NEXT JOB', 0, 0.85, -2.295, 2.95, 0.52, ink, gold)
  place('plan', 'Plan heist', 0, -2.48, 3.05)
  // Workshop
  box(r, ink, -6.79, 2.72, -7.94, 5.54, 5.44, 0.31)
  for (let i = 0; i < 12; i++) box(r, '#61758e', -6.79, 0.2 + i * 0.38, -7.75, 5.22, 0.346, 0.18)
  sign(r, 'GARAGE', -6.79, 4.88, -7.55, 4.23, 0.94, ink, '#67f7dd')
  for (const side of [-1, 1]) {
    box(r, gold, -6.64 + side * 2.32, 0.03, -3.87, 0.13, 0.025, 6.57)
    box(r, red, -6.64 + side * 2.46, 1.37, -4.39, 0.32, 2.74, 0.46)
    box(r, ink, -6.64 + side * 2.46, 0.23, -4.39, 0.57, 0.46, 0.76)
    solid(g, -6.64 + side * 2.46, 1.37, -4.39, 0.32, 2.74, 0.46)
    if (side === 1) for (let i = 0; i < 3; i++) cyl(r, ink, -9.45, 0.191 + i * 0.38, -6.47, 0.49, 0.32)
  }
  for (let i = -4; i <= 4; i++)
    box(r, gold, -6.64 + i * 0.47, 0.027, -0.63, 0.188, 0.023, 0.49).rotation.y = 0.49
  g.ride = ride(g.scene, rides[save.ride][0])
  g.ride.position.set(-6.64, 0, -3.6)
  g.ride.rotation.y = 2.84
  solid(g, -6.64, 1, -3.6, 2.78, 2, 4.11)
  place('ride', 'Upgrade ride', -6.64, -2.57, 3.55)
  // Lockers, dressing mirror and hanging hats
  for (let i = 0; i < 4; i++) {
    const x = 4.63 + i * 1.29
    block([teal, '#da7735', '#397daa', red][i], x, 1.57, -7.32, 1.21, 3.14, 1.28)
    for (let j = 0; j < 4; j++) box(r, ink, x, 2.77 - j * 0.109, -6.664, 0.67, 0.048, 0.047)
    box(r, cream, x + 0.37, 1.43, -6.609, 0.078, 0.39, 0.079)
    ball(r, [gold, red, '#75cba0', '#bb61df'][i], x, 3.15, -7.24, 0.37, 0.37, 0.37)
  }
  sign(r, 'WARDROBE', 6.56, 4.03, -7.56, 4.88, 0.92, ink, '#ffafdf')
  place('look', 'Outfits & disguises', 6.56, -6.46, 3.3)
  // Club corner
  block('#833f3e', 8.65, 0.42, 0.03, 1.84, 0.87, 5.38)
  box(r, red, 9.39, 1.07, 0, 0.52, 1.47, 5.4, 0.2)
  for (let i = -1; i <= 1; i++) box(r, '#ec7859', 8.45, 0.95, i * 1.65, 1.49, 0.42, 1.55, 0.16)
  for (const side of [-1, 1]) box(r, red, 8.48, 1.04, 2.62 * side, 1.79, 0.76, 0.39, 0.18)
  cyl(r, ['#c14649', '#a947ba', '#00a396', '#cc7422'][save.decor], 0, 0.019, 1, 3.88, 0.02)
  ring(r, cream, 0, 0.034, 1, 3.55, 0.045).rotation.x = Math.PI / 2
  block(wood, 0, 0.57, 7.59, 5.84, 1.12, 1.21)
  sign(r, 'CLUBHOUSE', 0, 3.36, 8.02, 5.48, 1.08, ink, gold, Math.PI)
  place('base', 'Redecorate', 0, 7.33)
  for (let n = -3; n <= 3; n++) {
    if (save.decor === 1) {
      cyl(r, cream, n * 0.74, 2.01, 7.52, 0.018, 1.81)
      ball(
        r,
        [gold, red, '#a971ff'][Math.abs(n) % 3],
        n * 0.74,
        3 + Math.sin(n) * 0.38,
        7.5,
        0.33,
        0.46,
        0.33,
      )
    } else if (save.decor === 2) {
      for (let i = 0; i < 5 - Math.abs(n); i++)
        box(r, '#54c564', n * 0.74, 1.21 + i * 0.17, 7.51, 0.63, 0.15, 0.45)
    } else if (save.decor === 3) {
      cyl(r, ink, n * 0.74, 1.21, 7.4, 0.31, 0.18)
      cyl(r, gold, n * 0.74, 1.42, 7.4, 0.072, 0.41)
      ball(r, gold, n * 0.74, 1.81, 7.4, 0.27, 0.35, 0.27)
    } else box(r, wood, n * 0.74, 1.51, 7.51, 0.69, 0.69, 0.69)
  }
  for (const i of [-1, 1]) {
    block(ink, -9.3, 1.24, 3 + i * 1.42, 1.48, 2.47, 1.88)
    box(r, teal, -8.53, 1.74, 3 + i * 1.42, 0.08, 0.87, 1.31)
    sign(
      r,
      i === 1 ? 'GAME OVER' : 'INSERT COIN',
      -8.48,
      1.74,
      3 + i * 1.42,
      1.31,
      0.38,
      ink,
      gold,
      Math.PI / 2,
    )
    ball(r, red, -8.4, 1.11, 3 + i * 1.42, 0.12)
  }
  // Workshop drawers, floor arrows and a rotating fan above the lockers.
  block(red, -9.76, 0.7, -1.21, 1.1, 1.4, 2.43)
  box(r, ink, -9.76, 1.42, -1.21, 1.21, 0.11, 2.54)
  for (let j = 0; j < 4; j++) {
    box(r, ink, -9.18, 0.27 + j * 0.32, -1.21, 0.06, 0.28, 2.1)
    box(r, cream, -9.14, 0.29 + j * 0.32, -1.21, 0.04, 0.046, 0.47)
  }
  for (const side of [-1, 1]) {
    for (let j = 0; j < 3; j++)
      box(r, gold, side * 0.24, 0.046, -0.55 + j * 0.48, 0.586, 0.016, 0.128).rotation.y = -side * 0.62
    for (let j = 0; j < 3; j++) {
      const pole = group(r, side * (4.5 + j * 1.45), 5.9, -6.85)
      cyl(pole, ink, 0, 0.61, 0, 0.034, 1.13)
      cyl(pole, side < 0 ? teal : red, 0, 0, 0, 0.412, 0.26)
      cyl(pole, cream, 0, -0.14, 0, 0.37, 0.062)
    }
  }
  g.fan = group(g.scene, 6.56, 5.57, -7.78)
  ring(r, ink, 6.56, 5.57, -7.9, 0.81, 0.084)
  for (let k = 0; k < 3; k++) {
    const spoke = group(g.fan)
    spoke.rotation.z = (k * Math.PI * 2) / 3
    box(spoke, '#9fcbd5', 0, 0.39, 0, 0.28, 0.663, 0.06, 0.03)
  }
  ball(g.fan, ink, 0, 0, 0.1, 0.168)
  batch(r)
  for (const [i, name] of Object.keys(roster).entries()) {
    const [x, z] = [
      [-4.2, 0.22],
      [3.86, -2.18],
      [5.66, 1.96],
      [-6.34, 3.32],
      [4.38, 5.23],
    ][i]
    const a = actor(g, name, x, z)
    a.home = { x, z }
    a.face = Math.atan2(-x, 3 - z)
    g.residents.push(a)
    const tag = sign(
      g.scene,
      name.toUpperCase(),
      x,
      2.54,
      z,
      1.62,
      0.39,
      ink,
      team().includes(name) ? '#66ffbb' : gold,
    )
    g.places.push({ id: 'chat', label: 'Talk to ' + name, x, z, reach: 2.22, a, tag })
  }
  setupJob(g)
}

export function nearby(g) {
  const task = jobNearby(g)
  if (task) return task
  let best,
    d = Infinity
  for (const place of g.places) {
    const delta = dist(g.me.p, place.a?.p || place)
    if (delta < place.reach && delta < d) {
      d = delta
      best = place
    }
  }
  return best
}
export function baseAction(g, k) {
  if (g.paused) return
  if (k === ' ' && g.me.p.y < 0.57) g.me.body.velocity.y = 7
  if (k === 'v') {
    g.yaw = 0
    g.pitch = 0.27
  }
  if (k !== 'e') return
  const p = nearby(g)
  if (!p) return g.notice('Move closer to a teammate or station', 1.5)
  fx(250, 541, 0.16)
  if (p.id === 'job') return work(g, p)
  if (p.a) p.a.face = Math.atan2(g.me.p.x - p.a.p.x, g.me.p.z - p.a.p.z)
  g.ui.station(p)
}
export function baseStep(g, x, z, speed, dt) {
  const s = Math.sin(g.yaw),
    c = Math.cos(g.yaw)
  if (save.errand?.name === 'Kevin' && save.errand.step % 2) speed *= 0.62
  move(g, g.me, x * c + z * s, z * c - x * s, speed, dt)
  foley(g, dt, false)
  for (const a of g.residents) {
    move(g, a, a.home.x - a.p.x, a.home.z - a.p.z, 2, dt)
    a.face = Math.atan2(g.me.p.x - a.p.x, g.me.p.z - a.p.z)
  }
  if (!g.reduced) g.fan.rotation.z += dt * 4
  g.world.step(dt)
  for (const [i, a] of g.actors.entries()) {
    pose(g, a, dt)
    if (!i || g.reduced) continue
    const t = g.time + i * 1.44
    signature(a, t, Math.max(0, Math.sin(t * 1.63)))
  }
  positionJob(g)
  for (const p of g.places)
    if (p.tag) {
      p.tag.rotation.y = g.yaw
      p.tag.position.set(p.a.p.x, p.a.p.y + 2.13, p.a.p.z)
    }
}
