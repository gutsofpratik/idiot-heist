import { box, group, ball, cyl, sign, batch, gold, ink } from './art'
import { names } from './progression'
export function exterior(g) {
  const street = group(g.scene)
  const cream = '#ffedc8'
  const ceiling = box(street, cream, 0, 8.1, -0.85, 24.6, 0.2, 26.9)
  ceiling.castShadow = false
  for (let x = -9; x <= 9; x += 6)
    for (let z = -8; z <= 8; z += 4) {
      box(street, ink, x, 7.96, z, 3, 0.1, 1.1)
      box(street, 'white', x, 7.89, z, 2.77, 0.06, 0.88)
    }
  box(street, '#5d6380', 0, -0.11, 18, 155, 0.17, 22)
  box(street, cream, 0, 6.65, 12.22, 24, 0.39, 1.32)
  box(street, ink, 0, 5.57, 12.47, 8.9, 1.67, 0.24, 0.09)
  sign(street, names[g.index].toUpperCase(), 0, 5.59, 12.603, 8.45, 1.23, ink, gold)
  for (const side of [-1, 1]) {
    for (let x of [4.36, 10.3]) {
      cyl(street, cream, side * x, 3.05, 12.48, 0.369, 6.17)
      for (let y of [0.24, 5.92]) cyl(street, gold, side * x, y, 12.48, 0.49, 0.24)
    }
    box(street, cream, side * 7.36, 2.74, 12.2, 4.63, 3.77, 0.14)
    box(street, '#70c8f4', side * 7.36, 2.76, 12.3, 4.23, 3.43, 0.14)
    for (let n of [-1, 0, 1]) box(street, cream, side * 7.36 + n, 2.76, 12.4, 0.084, 3.5, 0.053)
    for (let k = 0; k < 10; k++) {
      const x = side * (14.87 + 5.82 * k),
        height = 6.93 + (k % 3) * 3.22
      box(street, ['#f59967', '#26a4c3', '#ebb845', '#eb596e'][k % 4], x, height / 2, 8, 5.76, height, 7.78)
      box(street, cream, x, 0.055, 10.89, 5.81, 0.16, 5.54)
      for (let row = 1.6; row < height - 0.69; row += 2.12)
        for (let n of [-1, 0, 1]) box(street, ink, x + n * 1.49, row, 11.96, 0.83, 1.21, 0.16)
      for (let row = 1.6; row < height - 0.69; row += 2.12)
        box(street, ink, x - side * 2.89, row, 10.22, 0.09, 1.21, 1.06)
      if (k % 2 === 0) {
        cyl(street, '#704131', x, 1.28, 13, 0.178, 2.7)
        ball(street, '#48bf73', x, 3.1, 13, 1.48, 1.63, 1.53)
      }
    }
    for (let i = 0; i < 14; i++) {
      const x = side * (5.4 + i * 4.1)
      box(street, '#feeab6', x, 0.025, 19.11, 2.3, 0.032, 0.128)
      const h = 4 + (i % 3) * 2.36
      box(street, i % 2 ? '#ed8567' : '#40abbe', x, h * 0.5, 24.92, 4, h, 1.32)
      for (let j of [-1, 0, 1])
        for (let y = 1.4; y < h - 0.3; y += 1.86) box(street, '#304564', x + j, y, 24.21, 0.65, 0.97, 0.073)
      if (i % 2 === 0) {
        cyl(street, '#8f552a', x, 1.11, 23.01, 0.123, 2.2)
        ball(street, '#51b668', x, 2.79, 23, 1.11, 1.43, 1.1)
      }
    }
  }
  // A row of shops faces the lobby. Their awnings frame the parked getaway.
  for (const [i, label] of ['DONUTS', 'BEAN THERE', 'NEWS'].entries()) {
    const x = (i - 1) * 6.48
    const color = ['#cc395d', '#0b8875', '#e66e35'][i]
    const h = [9, 11, 7][i]
    box(street, cream, x, h / 2, 26, 6.4, h, 4.24)
    box(street, color, x, h, 26, 6.51, 0.29, 4.46)
    for (let y = 5; y < h - 1; y += 2.08)
      for (let j = -1; j <= 1; j++) {
        box(street, ink, x + j * 1.87, y, 23.78, 1.26, 1.52, 0.14)
        box(street, '#88cde4', x + j * 1.87, y, 23.695, 1.02, 1.34, 0.055)
        box(street, color, x + j * 1.87, y - 0.78, 23.69, 1.45, 0.14, 0.37)
      }
    box(street, ink, x, 1.44, 23.72, 5.91, 2.82, 0.23)
    for (let j = -2; j <= 2; j++) box(street, '#56a7be', x + j * 1.12, 1.52, 23.58, 1.013, 2.27, 0.16)
    sign(street, label, x, 3.66, 23.59, 5.68, 0.94, color, 'white', Math.PI)
    for (let j = -5; j <= 5; j++) {
      box(street, j % 2 ? cream : color, x + j * 0.54, 2.88, 23.08, 0.55, 0.15, 1.43).rotation.x = -0.32
      box(street, j % 2 ? cream : color, x + j * 0.54, 2.53, 22.43, 0.55, 0.39, 0.12, 0.06)
    }
  }
  box(street, cream, 0, 0.05, 23.24, 125, 0.25, 3.48)
  for (let i = 0; i < 6; i++) box(street, '#fff5d3', 0, 0.025, 16.61 + i * 0.87, 3.61, 0.035, 0.36)
  for (const s of [-1, 1]) {
    cyl(street, ink, s * 2.98, 2.14, 22.07, 0.092, 4.28)
    ball(street, '#fff6ba', s * 2.98, 4.23, 22.07, 0.32, 0.45, 0.32)
    cyl(street, ink, s * 2.98, 4.64, 22.07, 0.34, 0.094)
    box(street, ink, s * 2.98, 2.85, 21.97, 0.73, 1.47, 0.25, 0.114)
    for (let i = 0; i < 3; i++)
      ball(street, ['#ff3344', gold, '#32dd80'][i], s * 2.98, 3.31 - i * 0.45, 21.8, 0.166, 0.166, 0.071)
    for (let z of [-7.22, -1.3, 4.6, 10.51]) box(street, '#ceb780', s * 6, 7.77, z, 11.93, 0.39, 0.32)
    box(street, '#ceb780', s * 2.85, 7.77, 1.64, 0.28, 0.39, 20.56)
    for (let i = 0; i < 3; i++) {
      const z = -4 + i * 6
      cyl(street, ink, s * 4.6, 7.41, z, 0.044, 0.97)
      cyl(street, gold, s * 4.6, 6.9, z, 0.63, 0.17)
      ball(street, '#fff7d1', s * 4.6, 6.79, z, 0.54, 0.24, 0.54)
    }
  }
  for (const s of [-1, 1]) {
    box(street, '#5d6380', s * 17, -0.08, -2, 10.4, 0.15, 36)
    box(street, cream, s * 13, 0.04, -2, 2, 0.16, 33)
    for (let i = -3; i <= 1; i++) {
      const z = i * 5.38,
        h = 8 + ((i + 4) % 3) * 2.43
      box(street, ['#fa975e', '#198aaa', '#e45d70'][(i + 3) % 3], s * 23, h / 2, z, 4, h, 5.34)
      box(street, cream, s * 23, h, z, 4.35, 0.41, 5.41)
      for (let y = 1.89; y < h - 1; y += 2.32)
        for (let k of [-1, 0, 1]) {
          box(street, ink, s * 20.97, y, z + k * 1.62, 0.1, 1.61, 1.27)
          box(street, '#92dbf4', s * 20.9, y, z + k * 1.62, 0.084, 1.37, 1.05)
          box(street, cream, s * 20.84, y - 0.84, z + k * 1.62, 0.28, 0.15, 1.45)
        }
      cyl(street, '#824327', s * 19, 1.42, z, 0.174, 2.82)
      ball(street, '#3fb876', s * 19, 3.46, z, 1.32, 1.72, 1.34)
    }
  }
  batch(street)
  g.traffic = ['#ffb420', '#70c9f4', '#e24659'].map((c, i) => {
    const cab = group(g.scene)
    box(cab, c, 0, 0.79, 0, 3.25, 0.86, 1.52, 0.19)
    box(cab, ink, 0, 1.34, 0, 1.95, 0.74, 1.37, 0.19)
    box(cab, c, 0, 1.7, 0, 1.91, 0.17, 1.33, 0.084)
    for (let j of [-1, 1]) {
      box(cab, '#a2ddef', j * 0.447, 1.37, -0.688, 0.73, 0.44, 0.043)
      for (let k of [-1, 1]) {
        cyl(cab, ink, j * 1.11, 0.42, k * 0.74, 0.38, 0.18).rotation.x = Math.PI / 2
        cyl(cab, cream, j * 1.11, 0.42, k * 0.74, 0.18, 0.206).rotation.x = Math.PI / 2
      }
    }
    if (i === 0) sign(cab, 'TAXI', 0, 1.92, 0, 0.84, 0.34, gold, ink, Math.PI)
    cab.position.set(18 - i * 23, 0, 20.16)
    return cab
  })
  g.street = street
}
