import { T, box, cyl, ball, group, sign, ink, gold, ring } from './art'
const palettes = [
  ['#ed8f63', '#e05373', '#36afb1', '#ffc152'],
  ['#7564bb', '#336693', '#318dc7', '#995daa'],
  ['#ffc17b', '#ffa5a4', '#75c5ee', '#76dcb4'],
  ['#41779c', '#566598', '#424576', '#5a4b86'],
]
const shops = [
  'HOT DOGS',
  'BOB MART',
  'LOST KEYS',
  'FINE DONUTS',
  'NOODLES',
  'CASH ONLY',
  'GO AWAY',
  'BIG PIZZA',
]
const skies = ['#8cdcff', '#ffb896', '#96e8fc', '#384882']
const roads = ['#505a71', '#444c6b', '#547088', '#353557']
export function district(g, d) {
  return (Math.floor(Math.max(0, d) / 180) + g.stage) % 4
}
export function skyline(g) {
  g.sun = g.scene.children.find((o) => o.isDirectionalLight)
  g.sky = g.scene.children.find((o) => o.isHemisphereLight)
  g.streetlight = new T.Color()
  g.scenery = group(g.scene)
  for (let i = -7; i <= 7; i++) {
    const x = i * 6
    const h = 8 + 12 * Math.abs(Math.sin(i * 5.1))
    box(g.scenery, '#527bb6', x, h / 2, -86, 5, h, 5)
    box(g.scenery, '#527bb6', x, h, -86, 0.13, 7, 0.14)
    ball(g.scenery, '#ffe06b', x, h + 3.5, -86, 0.29)
  }
}
export function lightRoute(g) {
  const d = g.distance
  const id = district(g, d),
    to = (id + 1) % 4
  const u = Math.max(0, ((d % 180) - 133) / 47)
  const night = id === 3 ? 1 - u : to === 3 ? u : 0
  g.scene.background.set(skies[id]).lerp(g.streetlight.set(skies[to]), u)
  g.scene.fog.color.copy(g.scene.background)
  g.scene.fog.far = 105
  g.sky.intensity = 1.82 - 0.42 * night
  g.sun.intensity = 2.19 - 0.89 * night
  g.sun.position.z = 10 - d
  g.sun.target.position.set(0, 0, -d)
  g.sun.target.updateMatrixWorld()
  g.scenery.position.z = -d
}
export function cityBlock(g, r, i, s) {
  const id = district(g, i * 5),
    z = -i * 5,
    evening = id % 2,
    avenue = id === 2
  const facade = palettes[id][Math.abs(i * 3 + s) % 4]
  const stripe = evening ? '#5cfaff' : '#fff4c4'
  box(r, roads[id], 4 * s, 0.001, z, 8, 0.017, 5)
  box(r, stripe, 6.29 * s, 0.022, z, 0.096, 0.024, 4.99)
  box(r, '#dfdcea', 8.42 * s, 0.08, z, 3.34, 0.32, 5)
  if (i % 5 === 0)
    for (let j = 0; j < 5; j++) box(r, '#fffcdb', s * (0.57 + j * 1.21), 0.021, z, 0.58, 0.022, 1.37)
  if (avenue && s === 1) {
    box(r, '#28a9c2', 27, -1, z, 35, 0.28, 5)
    box(r, ink, 9.28, 0.69, z, 0.103, 0.096, 5)
    cyl(r, ink, 9.28, 0.54, z, 0.071, 0.75)
    box(r, '#a8f3ff', 15 + (i % 5) * 3, -0.83, z, 2.7, 0.06, 0.5)
    if (i % 5 === 1) {
      box(r, white, 19, 0.04, z, 3.4, 1, 1.56, 0.14)
      box(r, facade, 19, 0.97, z, 2, 1, 1.5)
      cyl(r, ink, 19, 2, z, 0.08, 2.51)
    }
  } else {
    const h = 4.8 + Math.abs(Math.sin(i * 2.22 + s)) * (evening ? 17 : 7)
    box(r, facade, s * 13, h / 2, z, 6, h, 4.97)
    box(r, '#ede2cc', s * 13, h, z, 6.29, 0.25, 5)
    box(r, '#1f4058', s * 9.95, 1.62, z, 0.16, 2.54, 4.04)
    for (const j of [-1, 1]) {
      box(r, white, s * 9.85, 1.63, z + j * 0.94, 0.09, 2.56, 0.1)
      for (let y = 4.12; y < h - 0.52; y += 2.2) {
        const lit = evening && (i + Math.floor(y) + j) % 3 !== 0
        box(r, lit ? '#ffdf91' : '#214067', s * 9.95, y, z + j * 1.02, 0.13, 1.22, 1.26)
        box(r, lit ? '#f69662' : '#579ecc', s * 9.86, y + 0.26, z + j * 1.02, 0.03, 0.31, 1.03)
      }
    }
    if (i % 3 === 0) {
      for (let k = -3; k <= 3; k++)
        box(r, k % 2 ? facade : white, s * 9.52, 2.95, z + k * 0.61, 1.11, 0.16, 0.61).rotation.z = s * 0.3
      sign(
        r,
        shops[Math.abs(i + 3 * s) % shops.length],
        s * 9.8,
        3.58,
        z,
        3.57,
        0.61,
        ink,
        stripe,
        (-s * Math.PI) / 2,
      )
    }
    if (i % 4 === 2) {
      box(r, ink, s * 9.09, 4.59, z, 1.91, 2.24, 0.28)
      sign(r, shops[(i + 3 * s + 8) % 8], s * 9.09, 4.59, z + 0.151, 1.73, 0.5, ink, gold)
      for (const y of [3.7, 5.48]) box(r, stripe, s * 9.12, y, z + 0.15, 1.69, 0.094, 0.12)
    }
  }
  if (i % 3 === 0) {
    cyl(r, ink, s * 7.47, 2.53, z, 0.091, 4.7)
    box(r, ink, s * 6.97, 4.79, z, 1.13, 0.132, 0.17)
    box(r, '#fff3ac', s * 6.39, 4.65, z, 0.88, 0.17, 0.39)
  } else if (i % 3 === 1) {
    cyl(r, '#875335', s * 8.32, 1.4, z, 0.179, 2.52)
    for (const y of [2.37, 3.14])
      ball(r, avenue ? '#3bc58c' : evening ? '#396f85' : '#58b965', s * 8.32, y, z, 1.07, 0.92, 1.09)
    box(r, white, s * 8.32, 0.46, z, 1.12, 0.5, 1.13)
  } else if (i % 2 === 0) {
    box(r, ink, s * 7.85, 0.76, z, 0.8, 1.07, 0.89)
    box(r, gold, s * 7.85, 1.34, z, 0.89, 0.14, 0.96)
  }
}
const white = '#ffefda'
export function bankDetail(g, root, runner) {
  const accent = ['#ffbe40', '#64e7d4', '#ff80b4', '#95b2ff'][Math.floor(g.stage / 9) % 4]
  for (const s of [-1, 1]) {
    for (const z of [-3, 3, 8]) {
      const x = s * 4.5
      cyl(root, ink, x, 6.85, z, 0.038, 2.27)
      cyl(root, accent, x, 5.77, z, 0.414, 0.26)
      ball(root, '#fffbd6', x, 5.61, z, 0.35, 0.27, 0.35)
      ring(root, gold, x, 5.65, z, 0.5, 0.038).rotation.x = Math.PI / 2
    }
    for (const x of [4.98, 11]) {
      for (let j = 0; j < 4; j++) box(root, accent, x * s, 3.81 + j * 0.136, 0.69, 0.28, 0.049, 0.082)
    }
    for (let i = -2; i <= 2; i++) {
      const x = s * 8 + i * 0.9
      box(root, runner, x, 0.66, 1.002, 0.78, 0.75, 0.03)
      box(root, accent, x, 0.28, 1.026, 0.82, 0.04, 0.04)
    }
    for (let i = 0; i < 5; i++) box(root, accent, s * 5.65, 1.76 + i * 0.46, -13.45, 2.25, 0.034, 0.09)
    const flag = group(root, s * 8.8, 5.56, 5.52)
    box(flag, runner, 0, 0, 0, 1.43, 2.71, 0.1)
    for (const dx of [-0.63, 0.63]) box(flag, accent, dx, 0, 0.069, 0.043, 2.7, 0.044)
    sign(flag, '$', 0, 0, 0.079, 1, 1.19, runner, accent)
    box(flag, accent, 0, 1.38, 0, 1.69, 0.081, 0.14)
    cyl(flag, ink, 0, 1.93, 0, 0.04, 1.12)
  }
  const clock = group(root, 0, 5.05, -7.22)
  ring(clock, gold, 0, 0, 0, 0.67, 0.081)
  cyl(clock, ink, 0, 0, 0, 0.65, 0.08).rotation.x = Math.PI / 2
  for (let i = 0; i < 12; i++)
    box(
      clock,
      white,
      0.55 * Math.sin((i * Math.PI) / 6),
      0.55 * Math.cos((i * Math.PI) / 6),
      0.07,
      0.049,
      0.082,
      0.044,
    ).rotation.z = (-i * Math.PI) / 6
  g.hand = group(g.scene, 0, 5.05, -7.09)
  box(g.hand, '#ff4654', 0, 0.19, 0, 0.048, 0.64, 0.055)
  ball(g.hand, gold, 0, 0, 0, 0.092)
}
