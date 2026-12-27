import { T, box, ball, group, sign, ink } from './art'
import { flash, patrol, siren } from './police'
import { camera, V, cue, thud, mix, range, unit } from './cinema'
import { cast, march } from './escort'
import { fx } from './audio'

const PI = Math.PI
const ENTRY = 2.65,
  FREEZE = 4.55,
  ESCORT = 6.61
export const raidDuration = 9.18

function patrolUnit(g, side) {
  const cop = patrol(g.scene)
  cop.gun.visible = false
  const hinge = group(cop.car, side * 1.13, 0.94, -0.89)
  box(hinge, '#edf6ff', 0, 0, 0.73, 0.13, 0.66, 1.46, 0.04)
  box(hinge, ink, 0, 0.58, 0.73, 0.093, 0.63, 1.43, 0.04)
  box(hinge, '#5783ad', 0, 0.58, 0.73, 0.102, 0.5, 1.32, 0.045)
  sign(hinge, 'POLICE', side * 0.08, 0, 0.73, 1.23, 0.4, '#edf6ff', ink, (side * PI) / 2)
  const glow = new T.PointLight(side > 0 ? '#248bff' : '#ff2245', 0, 10)
  cop.car.add(glow)
  glow.position.set(0, 2.36, -0.77)
  const trail = group(g.scene)
  const puffs = Array.from({ length: 7 }, (_, i) => ball(trail, i % 2 ? '#d1e4ef' : '#fff9e9', 0, 0, 0, 0.24))
  return { ...cop, side, hinge, glow, puffs }
}

function stageRaid(g, f) {
  for (const cab of g.traffic) cab.visible = false
  for (const b of g.bits) b.visible = false
  // Freeze the world exactly as it was at the deadline. Put the cast on clean
  // rigs so a half-finished ragdoll, prop grab or hiding pose cannot leak in.
  for (const a of g.actors) {
    if (!a.visitor || Math.abs(a.root.position.x) < 4.25) a.root.visible = a.shadow.visible = false
  }
  for (const item of g.items) {
    if (item.held || (Math.abs(item.o.position.x) < 4.55 && item.o.position.z > -6))
      item.o.visible = item.shadow.visible = false
  }
  g.ride.visible = true
  g.ride.position.set(0, 0, g.bay ? 15.67 : 14.55)
  g.ride.rotation.set(0, PI, 0)
  if (g.bay) for (const door of g.bay.doors) door.rotation.y = 0
  g.hemi.color.set('#fffaff')
  cast(g, f)
  f.units = [patrolUnit(g, -1), patrolUnit(g, 1)]
  f.quip = f.people.some((a) => a.name === 'Dave')
    ? 'Dave: “I was just here to open an account!”'
    : g.open
      ? '“Can we get a receipt for the money?”'
      : '“Does the vault give partial credit?”'
}

function arrive(g, f, cop, i) {
  const { car, side: s, hinge, glow } = cop
  const t = f.t - i * 0.18
  const slide = unit(t / 2.03)
  const drift = range(t, 0.89, 2.02)
  const brake = Math.sin(PI * drift)
  car.position.set(s * (4.65 + 22 * (1 - slide) ** 1.63), 0.016, mix(19.75, 16.25, drift))
  car.rotation.set(-0.066 * brake, s * (PI / 2 - drift * 0.86 - brake * 0.19), s * 0.078 * brake)
  flash(g, cop)
  glow.intensity = (8 + 19 * (0.5 + 0.5 * Math.sin(12 * t + s * 1.5))) * (1 - range(t, 3.5, 4.4))
  const open = range(t, 1.95, 2.28) - range(t, 2.87, 3.23)
  hinge.visible = open > 0.02
  hinge.rotation.y = s * 1.08 * open
  cop.puffs.forEach((p, n) => {
    const a = unit((t - 1.26 - n * 0.086) / 0.71)
    p.visible = a > 0 && a < 1
    p.position.set(
      s * (8.87 - n * 0.43 + 1.66 * a),
      0.16 + a * (0.58 + 0.23 * (n % 3)),
      19.06 - n * 0.24 + 1.09 * a,
    )
    p.scale.setScalar(0.48 * Math.sin(PI * a))
  })
}

function enterBank(g, f) {
  f.guards.forEach((a, i) => {
    const s = i ? 1 : -1,
      t = f.t - 0.15 * i
    const jump = range(t, 2.09, 2.58)
    const sprint = unit((t - 2.51) / 2.07)
    a.root.visible = a.shadow.visible = t > 2.09
    const x = s * (mix(4.1, 3.03, jump) - 1.78 * range(t, 2.5, 3.48))
    const z = 15.05 - 0.53 * jump - 9.74 * sprint
    march(a, x, z, PI + s * 0.66 * (1 - range(t, 2.57, 3.53)), t * 1.36, 1, 0, i)
    a.root.position.y += 0.44 * Math.sin(jump * PI)
    a.root.scale.setScalar(0.73 + 0.27 * jump)
    a.torso.rotation.x = 0.23
  })
  if (f.t < ENTRY) return
  const u = range(f.t, ENTRY, FREEZE)
  camera(
    g,
    'police-entry',
    V(0.72 - 1.03 * u, 0.83 + 0.68 * u, 8.04 - 6.46 * u),
    V(0, 1.19, 13.48 - 7.82 * u),
    -0.036 * (1 - u),
  )
}

function surrender(g, f) {
  const t = f.t - FREEZE,
    n = f.people.length
  const dolly = range(t, 0, ESCORT - FREEZE)
  const stride = Math.min(1.66, 7.45 / Math.max(1, n - 1))
  f.people.forEach((a, i) => {
    const offset = i - (n - 1) * 0.5
    const panic = range(t, 0.12 + 0.09 * i, 0.52 + 0.09 * i)
    const hop = Math.sin(panic * PI)
    a.root.visible = a.shadow.visible = true
    march(a, offset * stride, -2.93 + 0.34 * Math.cos(i * 3), 0, t, 0, panic, i)
    a.root.position.y += hop * (a.name === 'Dave' ? 0.77 : 0.31)
    a.head.rotation.x = -0.11 + 0.18 * panic
    a.head.rotation.y += 0.46 * (1 - panic) * Math.sign(-offset)
    a.mouth.scale.y = 0.8 + panic * 0.86
    a.torso.rotation.z = 0.043 * Math.sin(17 * t + i) * panic
    for (const k of [0, 2]) a.limbs[k].rotation.z += (k - 1) * panic * (0.21 + 0.12 * Math.sin(10 * t + i))
  })
  if (t < 0) return
  f.guards.forEach((a, i) => {
    const s = i ? 1 : -1
    const approach = range(t, 0, 1.12)
    a.torso.rotation.x = 0
    march(
      a,
      s * mix(2.05, Math.min(4.3, 1.7 + n * 0.46), approach),
      mix(2.66, -0.91, approach),
      PI + s * 0.42,
      t,
      1 - approach,
      0,
      i,
    )
    a.limbs[i ? 2 : 0].rotation.x = -1.25 * approach
  })
  camera(
    g,
    'surrender',
    V(
      mix(-0.56, 0.32, dolly),
      mix(1.43, 2.16, dolly),
      mix(Math.max(3.32, n * 0.74), Math.max(1.34, n * 0.62), dolly),
    ),
    V(0, 1.24, -2.94),
    0.034 * (1 - dolly),
  )
}

function walkOut(g, f) {
  const t = f.t - ESCORT,
    u = t / (raidDuration - ESCORT)
  const count = f.people.length
  const z = 1.85 + u * 10.45
  const width = Math.min(count, 3)
  f.people.forEach((a, i) => {
    // Keep the player in the front row even when all five seats are occupied.
    const slot = count === 6 && (i === 1 || i === 3) ? 4 - i : i
    const row = Math.floor(slot / 3)
    const rowCount = Math.min(count - row * 3, 3)
    const x = ((slot % 3) - (rowCount - 1) / 2) * 1.44 + (row ? 0.65 : 0)
    march(a, x, z - row * 1.48, 0, t * 1.16, 1, 0.72 - 0.51 * range(t, 0.07, 1.6), i * 2.1)
    a.torso.rotation.x = 0.1
    a.head.rotation.x = 0.25 + 0.12 * Math.sin(4 * t + i)
  })
  f.guards.forEach((a, i) => {
    const s = i ? 1 : -1
    march(a, s * (0.8 + 0.64 * width), z - 0.28, -s * 0.23, t * 1.16, 1, 0, i * 2)
    a.limbs[i ? 0 : 2].rotation.x = -1.11
  })
  camera(g, 'bank-escort', V(0.6 - 1.08 * u, 3.36 - u * 1.8, z + 5.68), V(0, 1.23, z - 0.25), 0.013)
}

export function bankArrest(g) {
  const f = g.film,
    t = f.t
  if (!f.units) stageRaid(g, f)
  f.units.forEach((cop, i) => arrive(g, f, cop, i))
  cue(f, 'brakes', 1.23, () => fx(1170, 208, 0.76, 'triangle', 0.32))
  cue(f, 'backup', 1.03, siren)
  cue(f, 'doorsOpen', 2.05, thud)
  cue(f, 'doorsClose', 3.08, thud)
  cue(f, 'whistle', 4.25, () => fx(1190, 836, 0.37, 'sine', 0.25))
  for (let i = 0; i < 6; i++) {
    cue(f, 'run' + i, 2.72 + i * 0.28, () => fx(140, 44, 0.1, 'triangle', 0.34))
    cue(f, 'march' + i, 6.69 + i * 0.37, () => fx(121, 32, 0.16, 'triangle', 0.41))
  }
  f.subtitle =
    t < ENTRY
      ? 'Time’s up! The police are here.'
      : t < FREEZE
        ? 'Police: “Hands where we can see them!”'
        : t < ESCORT
          ? f.quip
          : 'Next stop, Cell 404.'
  if (t < ESCORT) surrender(g, f)
  if (t < FREEZE) enterBank(g, f)
  if (t < ENTRY) {
    if (t < 1.04) {
      const p = f.units[0].car.position
      camera(
        g,
        'response',
        V(p.x + 3.34, 0.91 + 0.55 * t, p.z + 3.54),
        V(p.x + 0.22, 1.22, p.z),
        -0.062 + 0.042 * t,
      )
    } else {
      const u = range(t, 1.04, ENTRY)
      camera(
        g,
        'blockade',
        V(
          0.84 - 1.57 * u,
          6.88 - 2.45 * u,
          15.39 + 7.97 / Math.min(1.67, Math.max(1, 1.33 / g.camera.aspect)),
        ),
        V(0, 1.46 + 0.99 * u, 15.39),
        0.025 * (1 - u),
      )
    }
  } else if (t >= ESCORT) {
    g.ride.visible = false
    walkOut(g, f)
  }
}
