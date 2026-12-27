import { T, group, box, ball, cyl, sign, ring, gold, ink } from './art'
import { fall, dist } from './actors'
import { prop, burst } from './objects'
import { fx } from './audio'
import { say } from './dialogue'
import { pick, rand } from './progression'

// Each later venue has a side challenge, a landmark and a hazard.
export const posters = [
  ['SAVE BIG', '$1', 'TERMS GET WEIRD'],
  ['HIT THE', '777', 'JUMP FOR A JACKPOT'],
  ['MY FIRST', 'BILLION', 'AGE THREE'],
  ['DO NOT', 'TOUCH', 'OR EVEN THINK ABOUT IT'],
  ['MEGA SALE', '-0%', 'TODAY ONLY'],
  ['TEST NO.', '404', 'FROG NOT FOUND'],
  ['ROOM', '13', 'PLEASE DISTURB'],
  ['ALTITUDE', '10K', 'MIND THE DROP'],
  ['WELCOME', 'EARTH', 'NO HUMAN REFUNDS'],
]
const tips = [
  '',
  'Bounce on the roulette wheel!',
  'Dodge the rolling ornaments!',
  'Jump the exhibit beams!',
  'Beware the moving walkway!',
  'Outrun the cleaning robot!',
  'Watch the luggage express!',
  'Crosswinds on the carpet!',
  'Low gravity. High stupidity.',
]
const basic = (color) => new T.MeshBasicMaterial({ color })
const red = basic('#ff2861'),
  aqua = basic('#3dfffe')
export function decorate(g, root, solid) {
  const id = g.index
  if (!id) return
  g.tip = tips[id]
  g.timer = 2.5
  const desk = (x, z, color, w = 1.42, h = 1.18, d = 1.42) => {
    box(root, color, x, h / 2, z, w, h, d, 0.08)
    solid(g, x, h / 2, z, w, h, d)
  }
  for (const s of [-1, 1]) {
    const x = s * 4.32
    if (id === 1) {
      for (let j = 0; j < 3; j++) {
        const m = group(root, s * (5.3 + j * 1.92), 0, 5.63)
        box(m, '#7b225b', 0, 1.29, 0, 1.47, 2.58, 1.13, 0.14)
        solid(g, m.position.x, 1.27, 5.63, 1.47, 2.58, 1.13)
        sign(m, '777', 0, 1.82, 0.59, 1.21, 0.88, '#fcdf9b', '#e62a4d')
        box(m, gold, 0, 1.06, 0.7, 1.43, 0.16, 0.47)
        ball(m, red, 0.53, 1.23, 0.8, 0.13)
        for (let k = 0; k < 5; k++) ball(m, gold, k * 0.26 - 0.52, 2.4, 0.58, 0.076)
      }
    }
    if (id === 2 || id === 3) {
      for (let z of [-3.71, 3.57]) {
        desk(x, z, '#fff8ee')
        box(root, gold, x, 1.23, z, 1.56, 0.13, 1.56)
        if (id === 2) {
          ball(root, gold, x, 2, z, 0.7)
          ring(root, gold, x, 2.77, z, 0.145, 0.052)
        } else {
          box(root, ink, x, 1.53, z, 1, 0.42, 0.68, 0.14)
          box(root, 'white', x, 1.34, z, 1.04, 0.12, 0.75, 0.05)
          sign(root, 'LEFT SHOE', x, 0.84, z + 0.73, 1.16, 0.27, ink, gold)
        }
      }
    }
    if (id === 4) {
      for (let j = 0; j < 7; j++)
        box(root, j % 2 ? 'white' : '#f04465', s * (5 + j), 3.28, 0.95, 0.995, 0.32, 1.3, 0.13).rotation.x =
          0.26
      for (let j = 0; j < 3; j++)
        desk(s * (6 + j * 1.59), -3.78, pick(['#28bfad', '#ef3158', gold]), 1.3, 0.65 + j * 0.44, 1.1)
    }
    if (id === 5 || id === 8) {
      for (let z of [-4, 3.8]) {
        const pod = group(root, x, 0, z)
        for (let y of [0.3, 3.6]) cyl(pod, ink, 0, y, 0, 0.94, 0.6)
        cyl(pod, '#18899b', 0, 2, 0, 0.79, 3.12)
        for (let y of [0.63, 3.23]) cyl(pod, aqua, 0, y, 0, 0.84, 0.096)
        ball(pod, '#6def66', 0, 1.91, 0.63, 0.6, 0.69, 0.53)
        for (let k of [-1, 1]) ball(pod, ink, k * 0.235, 2, 1.08, 0.12, 0.167, 0.12)
        solid(g, x, 2, z, 1.66, 4, 1.66)
      }
    }
    if (id === 6) {
      for (let j = 0; j < 3; j++) {
        const m = group(root, s * 11.22, 0, j * 5 - 3.85)
        m.rotation.y = (-s * Math.PI) / 2
        box(m, '#883733', 0, 1.63, 0, 2.26, 3.26, 0.25)
        sign(m, String(301 + j + (s > 0 ? 3 : 0)), 0, 2.09, 0.134, 0.9, 0.46, ink, gold)
        ball(m, gold, 0.74, 1.23, 0.2, 0.114)
      }
      for (let z of [-4, 4]) {
        desk(x, z, '#913851', 0.98, 0.86, 0.78)
        ring(root, gold, x, 0.89, z, 0.17, 0.045)
      }
    }
    if (id === 7) {
      for (let z of [-4, 4]) {
        const engine = group(root, x, 1.64, z)
        cyl(engine, ink, 0, -0.81, 0, 0.29, 1.65)
        ring(engine, gold, 0, 0.35, 0, 1.42, 0.15)
        solid(g, x, 1.65, z, 1.7, 3.3, 0.5)
        const rotor = group(g.scene, x, 1.99, z)
        ball(rotor, ink, 0, 0, 0, 0.265)
        for (let k = 0; k < 3; k++)
          box(rotor, 'white', 0, 0, 0, 0.157, 2.63, 0.08, 0.037).rotation.z = k * 1.047
        ;(g.rotors ??= []).push(rotor)
      }
    }
  }
  if (id === 1) {
    g.wheel = group(g.scene, 0, 0.052, 1.82)
    cyl(g.wheel, ink, 0, 0, 0, 2.24, 0.024)
    for (let i = 0; i < 16; i++) {
      const m = group(g.wheel)
      m.rotation.y = (i * Math.PI) / 8
      box(m, i % 2 ? '#ea3540' : gold, 0, 0.02, 1.65, 0.566, 0.011, 0.93)
    }
    cyl(g.wheel, gold, 0, 0.056, 0, 0.64, 0.08)
  }
  if (id === 3) {
    g.beams = [-2.86, 2.2].map((z) => box(g.scene, red, 0, 0.42, z, 7.25, 0.07, 0.07))
  }
  if (id === 4) {
    box(root, ink, 0, 0.053, 1, 4.4, 0.055, 7)
    g.belt = Array.from({ length: 8 }, () => box(g.scene, '#a6b6d4', 0, 0.09, 0, 4.16, 0.016, 0.19))
  }
  if (id === 5) {
    g.robot = prop(g, 'robot', -3.4, -3.2)
    g.hunt = 24
  }
  if (id === 8) {
    g.hemi.groundColor.set('#918cea')
    for (let i = 0; i < 130; i++) ball(root, aqua, rand(-11, 11), rand(2, 7), -7.633, 0.034)
  }
}
export function venueStep(g, dt) {
  if (!g.index) return
  const id = g.index
  if (g.timer > 0 && (g.timer -= dt) <= 0) {
    if (id === 6 || id === 2) {
      const cone = id === 6 ? 'parcel' : 'ball',
        s = Math.random() > 0.5 ? 1 : -1
      let item = prop(g, cone, 9 * s, rand(1.5, 4.7), 0.7)
      item.body.velocity.x = -s * 12
      item.immune = 0.12
      g.timer = rand(3, 5)
    }
  }
  if (g.wheel) g.wheel.rotation.y += dt * 2.5
  g.beams?.forEach((o, i) => (o.position.z = (i ? 2.6 : -3) + Math.sin(g.time * 1.56 + i) * 1.22))
  g.belt?.forEach((o, i) => (o.position.z = ((g.time * 3 + i * 0.875) % 7) - 2.5))
  g.rotors?.forEach((o) => (o.rotation.z += dt * 4))
  if (id === 8 && g.low <= 0) g.world.gravity.y = -6.6
  for (const a of g.actors) {
    if (a.fall) continue
    const v = a.body.velocity,
      p = a.p
    if (g.wheel && dist(p, g.wheel.position) < 2.02 && p.y < 0.56) {
      v.y = 7
      v.x += rand(-4, 4)
      fx(264, 741, 0.21)
      if (a.player && !g.jackpot) {
        g.jackpot = true
        g.stats.cash += 777
        burst(g, p, 29, true)
        g.notice('Jackpot! +$777')
      }
    }
    if (
      g.beams &&
      Math.abs(p.x) < 3.6 &&
      p.y < 1.01 &&
      g.beams.some((b) => Math.abs(b.position.z - p.z) < 0.18)
    ) {
      fall(g, a, rand(-3, 3), 2, 5)
      if (a.player) say(g, g.locals, 'You touched the art. You are the art.', true)
    }
    if (g.belt && Math.abs(p.x) < 2.2 && Math.abs(p.z - 1) < 3.5 && p.y < 0.7) v.z += dt * 26
    if (id === 7 && Math.abs(p.z) < 5) v.x += dt * 28 * Math.sin(2 * g.time)
  }
}
