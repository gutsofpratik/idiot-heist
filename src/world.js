import { bankDetail } from './districts'
import { vaultStock } from './loot'
import { desk } from './hacker'
import { civilian } from './civilians'
import { exterior } from './street'
import { decorate, posters } from './venues'
import * as C from 'cannon-es'
import { T, group, box, cyl, ball, ring, sign, ink, gold, batch } from './art'
import { prop } from './objects'
import { names, pick, rand } from './progression'
import { actor } from './actors'
const themes = [
  ['#1c5270', '#cd3545', 'TELLER', 'LOANS', 'Manager', 'printer', 'LOOSE CHANGE'],
  ['#61195f', '#15906c', 'JACKPOT', 'CASH OUT', 'Dealer', 'duck', 'DOUBLE OR DUCK'],
  ['#552f30', '#ac2969', 'PORTRAITS', 'GARAGE', 'Butler', 'lamp', 'FAMILY SILVER'],
  ['#406055', '#e47921', 'GIFT SHOP', 'EXHIBITS', 'Curator', 'cone', 'PRICELESS JUNK'],
  ['#097993', '#e24886', 'FOOD COURT', 'SHOES', 'Mall cop', 'parcel', 'CLEARANCE'],
  ['#233556', '#18ac78', 'SPECIMENS', 'TESTING', 'Scientist', 'robot', 'FROG FUNDS'],
  ['#491d33', '#ac2938', 'CONCIERGE', 'CHECK IN', 'Bellhop', 'cake', 'MINIBAR FUND'],
  ['#3988bb', '#903ab8', 'DEPARTURES', 'ARRIVALS', 'Pilot', 'ball', 'CLOUD CASH'],
  ['#332481', '#10bcc1', 'DOCK 01', 'OXYGEN', 'Alien', 'ingot', 'MOON BUCKS'],
]
export function solid(g, x, y, z, w, h, d) {
  const b = new C.Body({
    material: g.floor,
    position: new C.Vec3(x, y, z),
    shape: new C.Box(new C.Vec3(w / 2, h / 2, d / 2)),
  })
  b.bounds = { x, z, w, d }
  g.world.addBody(b)
  g.walls.push(b)
  return b
}
export function spill(g, x, z, r = 2) {
  const o = cyl(g.scene, '#64cded', x, 0.041, z, r, 0.01)
  for (let i = 0; i < 4; i++) cyl(o, '#bdf8ff', rand(-0.65, 0.65), 1, rand(-0.5, 0.5), 0.117, 1)
  g.spills.push({ x, z, r })
}
export function build(g) {
  const [base, runner, left, right, npc, feature, treasure] = themes[g.index]
  const root = group(g.scene),
    white = '#fff1cf',
    dark = '#1c2843',
    marble = g.index === 8 ? '#95abda' : '#ffeed4'
  const wall = (x, y, z, w, h, d, c) => {
    box(root, c, x, y, z, w, h, d)
    return solid(g, x, y, z, w, h, d)
  }
  wall(0, -0.21, -1.2, 24, 0.4, 30.4, marble)
  solid(g, 0, 8.13, -1, 24, 0.26, 26)
  for (let x = -11; x <= 11; x += 2)
    for (let z = -13; z <= 11; z += 2) {
      box(root, (x + z) % 4 ? '#eed9c0' : marble, x, 0, z, 1.975, 0.021, 1.975)
    }
  box(root, runner, 0, 0.017, 3, 4.9, 0.025, 22)
  for (const s of [-1, 1]) {
    box(root, gold, s * 2.29, 0.034, 3, 0.06, 0.005, 22)
    box(root, gold, s * 2.15, 0.034, 3, 0.023, 0.005, 22)
  }
  for (let z of [-4, 1, 6]) {
    const b = box(root, gold, 0, 0.036, z, 0.56, 0.01, 0.56)
    b.rotation.y = 0.785
    box(b, runner, 0, 0.006, 0, 0.4, 0.01, 0.4)
  }
  for (let s of [-1, 1]) {
    // The collider is continuous, but the walls have real window openings.
    solid(g, s * 12, 4, -1, 0.4, 8, 26)
    box(root, base, s * 12, 0.7, -1, 0.4, 1.4, 26)
    box(root, base, s * 12, 7.1, -1, 0.4, 1.8, 26)
    for (const [z, length] of [
      [-10.705, 6.59],
      [-2, 1.18],
      [4, 1.18],
      [10.705, 2.59],
    ])
      box(root, base, s * 12, 3.8, z, 0.4, 4.8, length)
    wall(s * 8, 4, 12, 8, 8, 0.38, base)
    if (s < 0) wall(-6.9, 4, -8, 9.8, 8, 0.65, base)
    for (let z of [-8, 12]) {
      const side = z < 0 ? 1 : -1
      box(root, gold, s * 7, 5.89, z + side * 0.38, 10, 0.13, 0.18)
      box(root, white, s * 7, 6.2, z + side * 0.36, 10, 0.44, 0.37)
      if (s < 0 || z > 0)
        box(root, white, s * (z > 0 ? 8 : 7), 0.32, z + side * 0.4, z > 0 ? 8 : 10, 0.64, 0.18)
    }
    for (let z of [-5, 1, 7]) {
      for (const side of [-1, 1]) {
        box(root, white, s * 11.74, 3.81, z + side * 2.28, 0.27, 5.21, 0.33)
        box(root, white, s * 11.74, 3.81 + side * 2.43, z, 0.27, 0.32, 4.66)
      }
      if (g.index === 8) box(root, '#271548', s * 11.58, 3.8, z, 0.15, 4.82, 4.23)
      for (let j of [-0.8, 0.8]) box(root, white, s * 11.47, 3.8, z + j, 0.14, 4.89, 0.086)
      box(root, white, s * 11.47, 4.28, z, 0.18, 0.11, 4.4)
      box(root, gold, s * 11.49, 1.19, z, 0.65, 0.23, 4.95)
    }
    for (let x of [3.58, 10.51]) {
      const col = group(root, s * x, 0, -7.37)
      cyl(col, white, 0, 3.46, 0, 0.47, 6.5)
      for (let y of [0.41, 0.68, 5.86, 6.07]) cyl(col, gold, 0, y, 0, 0.56, 0.134)
      for (let y of [0.22, 6.33]) box(col, white, 0, y, 0, 1.3, 0.43, 1.3, 0.067)
      solid(g, s * x, 3, -7.37, 1.1, 6, 1.1)
    }
    const x = s * 7.24
    if (s === -1) {
      box(root, gold, x, 3, -7.58, 4.17, 4.32, 0.15)
      sign(root, posters[g.index][0], x, 3.96, -7.48, 4, 1, runner)
      sign(root, posters[g.index][1], x, 2.45, -7.48, 4, 2.12, runner, '#fff495')
      sign(root, posters[g.index][2], x, 1.23, -7.48, 4, 0.5, runner)
    } else {
      // A wooden panel hides a service entrance.
      g.panel = group(g.scene, x, 0, -7.31)
      for (let i = 0; i < 6; i++)
        box(g.panel, i % 2 ? '#ae6342' : '#cf7947', 0, 0.32 + i * 0.629, 0, 4.56, 0.59, 0.26, 0.04)
      box(g.panel, '#efad5d', 0, 1.82, 0.14, 4.85, 0.35, 0.19, 0.038).rotation.z = 0.57
      sign(g.panel, 'SERVICE LOCK', 0, 2, 0.3, 3.21, 0.65, '#f4c62a', ink)
      for (let [cx, w] of [
        [3.5, 3],
        [10.6, 2.4],
      ])
        box(root, base, cx, 4, -8, w, 8, 0.65)
      box(root, base, 7.2, 5.9, -8, 4.4, 4.2, 0.65)
      solid(g, 3.5, 4, -8, 3, 8, 0.65)
      solid(g, 10.6, 4, -8, 2.4, 8, 0.65)
      g.weak = solid(g, x, 2, -7.58, 4.5, 4, 0.77)
    }
    const counter = group(root, s * 8, 0, 0.29)
    wall(s * 8, 0.66, 0.29, 6.3, 1.32, 1.39, base)
    box(counter, gold, 0, 1.23, 0, 6.4, 0.075, 1.48)
    box(counter, white, 0, 1.39, 0, 6.57, 0.19, 1.58, 0.035)
    for (let j of [-2.8, 0, 2.8]) {
      cyl(counter, gold, j, 2.65, 0, 0.054, 2.53)
      box(counter, gold, j, 0.7, 0.72, 0.063, 0.9, 0.049)
    }
    for (let j of [-1.64, 1.64]) {
      sign(counter, 'BANK', j, 1.862, 0.129, 0.79, 0.25, ink, '#76ddfe')
      sign(counter, '$ 0.01', j, 1.862, -0.05, 0.86, 0.38, '#13395a', '#59ebad', Math.PI)
      box(counter, ink, j, 1.501, -0.48, 0.846, 0.035, 0.263)
      for (let n = 0; n < 3; n++) box(counter, '#63748a', j, 1.523, -0.55 + n * 0.076, 0.725, 0.017, 0.035)
      for (let n = 0; n < 4; n++)
        box(
          counter,
          n % 2 ? white : '#81b7d4',
          j * 0.54,
          1.52 + n * 0.036,
          0.432,
          0.511,
          0.039,
          0.383,
        ).rotation.y = 0.08 * n
      box(counter, '#ea3d44', j * 1.39, 1.528, 0.457, 0.354, 0.089, 0.387, 0.035)
      cyl(counter, gold, j * 1.39, 1.61, 0.457, 0.096, 0.09)
      box(counter, ink, j, 1.85, 0.04, 1.08, 0.66, 0.16, 0.047)
      cyl(counter, ink, j, 1.64, 0, 0.097, 0.39)
      sign(counter, '$', j, 0.66, 0.722, 0.86, 0.74, 'transparent', gold)
    }
    box(counter, base, 0, 4, 0, 6.36, 0.9, 0.67, 0.12)
    sign(counter, s < 0 ? left : right, 0, 4, 0.352, 4, 0.73, base, '#ffdf68')
    for (let i = 0; i < 3; i++) prop(g, 'stanchion', s * 3.02, 1 + i * 2.6)
    prop(g, 'plant', s * 4.29, 1.49)
    prop(g, 'plant', s * 2.93, -5.9)
    prop(g, 'chair', s * 6, 2.35)
    prop(g, 'chair', s * 8, -2.41)
    prop(g, s < 0 ? 'cooler' : 'snack', s * 10, 4)
    prop(g, 'bin', s * 6, 7)
    prop(g, 'printer', s * 6, -4.89)
    for (let i = 0; i < 4; i++)
      prop(g, pick([feature, 'parcel', 'cone', 'chair']), s * rand(4.2, 10.2), rand(8.4, 10.84))
    for (let i = 0; i < (g.index ? 1 : 3); i++) prop(g, feature, s * (4.7 + i * 1.8), 4.97)
    prop(g, 'cone', s * 3.5, 11)
  }

  bankDetail(g, root, runner)
  wall(0, 4, -14, 24, 8, 0.42, base)
  for (let z of [-13.67, -9.57]) {
    for (let i of [-1, 1]) {
      const x = i * 7.74
      box(root, '#455778', x, 1.56, z, 6, 3, 0.53)
      for (let j = 0; j < 25; j++)
        box(
          root,
          '#90abd2',
          x + ((j % 5) - 2) * 1.19,
          0.41 + Math.floor(j / 5) * 0.58,
          z + 0.28,
          1.136,
          0.525,
          0.12,
          0.043,
        )
    }
  }
  sign(root, treasure, 0, 3.94, -13.6, 7.2, 1.08, base, gold)
  sign(root, names[g.index].toUpperCase(), 0, 6.79, -7.17, 10.4, 1.19, base, '#ffdf6c')
  box(root, base, 0, 5.99, -8, 4.3, 4.08, 0.66)
  for (const x of [-1.98, 1.98]) box(root, gold, x, 2, -7.6, 0.22, 4.05, 0.33)
  box(root, gold, 0, 4.04, -7.6, 4.18, 0.22, 0.33)
  g.vault = group(g.scene, 0, 2.05, -7.42)
  box(g.vault, dark, 0, 0, 0, 4, 4, 0.57, 0.12)
  for (let [r, color, z] of [
    [1.94, '#a2b9cd', 0.31],
    [1.79, '#3b4b69', 0.43],
    [1.54, '#8297b4', 0.53],
  ]) {
    cyl(g.vault, color, 0, 0, z, r, 0.22).rotation.x = Math.PI / 2
  }
  for (let i = 0; i < 12; i++)
    ball(g.vault, gold, Math.sin(i * 0.524) * 1.665, Math.cos(i * 0.524) * 1.665, 0.55, 0.068)
  g.handle = group(g.vault)
  ring(g.handle, gold, 0, 0, 0.8, 0.865, 0.088)
  for (let j = 0; j < 3; j++) box(g.handle, gold, 0, 0, 0.8, 0.114, 2.09, 0.123).rotation.z = 1.047 * j
  ball(g.vault, ink, 0, 0, 0.81, 0.39, 0.39, 0.14)
  sign(g.vault, '$', 0, 0, 0.965, 0.55, 0.61, 'transparent', gold)
  g.signals = [-1, 1].map((side) => {
    const base = group(g.scene, side * 2.38, 2.92, -7.51)
    box(base, ink, 0, 0, 0, 0.46, 0.98, 0.3, 0.1)
    const lamp = ball(base, '#5a263b', 0, 0.202, 0.17, 0.154, 0.154, 0.091)
    const green = ball(base, '#27faae', 0, -0.202, 0.17, 0.154, 0.154, 0.091)
    return { lamp, green }
  })
  g.door = solid(g, 0, 2, -7.6, 4, 4, 1.71)
  const stock = vaultStock(g.stage)
  for (const x of [0, -1.6, 1.6].slice(0, stock.bags)) prop(g, 'bag', x, -11.16)
  for (let j = 0; j < stock.bars; j++)
    prop(g, 'ingot', (j % 2 ? -1 : 1) * (3.4 + Math.floor(j / 2)), -12.15).loot = true
  solid(g, 0, 1, 14, 24, 3, 0.5)
  sign(root, 'GETAWAY', 0, 4.5, 11.8, 6, 1.17, '#139d69', 'white', Math.PI)
  g.gate = solid(g, 0, 1.5, 12.8, 8, 3, 0.3)
  for (let x of [-1, 1]) box(root, white, x * 4.1, 3.21, 12, 0.47, 6.45, 0.8)
  box(root, white, 0, 5.84, 12, 8, 3, 0.8)
  box(root, '#626782', 0, -0.04, 19, 92, 0.08, 13)
  exterior(g)
  spill(g, -4.61, -2.18)
  if (g.index > 0) spill(g, rand(-2, 2), rand(-4, 5), 1.4)
  decorate(g, root, solid)
  batch(root)
  actor(g, npc, -5, -2.8, true)
  g.locals = npc
  for (const side of [-1, 1]) {
    const staff = actor(g, side < 0 ? 'Teller' : 'Clerk', side * 7.7, -1.25, true)
    staff.desk = side
    staff.face = 0
    staff.root.scale.setScalar(1.31)
    box(staff.torso, 'white', -0.16, 0.86, 0.279, 0.24, 0.143, 0.034, 0.012)
    box(staff.torso, gold, -0.16, 0.884, 0.308, 0.17, 0.034, 0.022)
    for (const [i, role] of ['Customer', 'Courier'].entries()) {
      const guest = actor(g, role, side * (7 + i * 1.47), 2.18 + i * 1.9, true)
      guest.queue = side
      guest.face = Math.PI
    }
  }
  for (const a of g.actors) if (a.visitor) civilian(a)
  desk(g, solid)
}
