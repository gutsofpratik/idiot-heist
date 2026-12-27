import * as C from 'cannon-es'
import { group, ball, box, cyl, ring, sign, ink, gold, blob } from './art'
import { rand, pick } from './progression'
const dimensions = {
  chair: [0.86, 1.17, 0.83, 1],
  bin: [0.78, 1, 0.78, 1.2],
  plant: [0.82, 1.65, 0.82, 2],
  bag: [0.86, 1, 0.82, 7],
  duck: [0.64, 0.71, 0.63, 1],
  printer: [0.94, 0.69, 0.8, 2],
  parcel: [0.83, 0.81, 0.86, 1.2],
  cooler: [0.75, 1.77, 0.8, 3],
  snack: [1.2, 2.2, 0.9, 5],
  cone: [0.65, 0.77, 0.66, 0.55],
  robot: [0.91, 0.49, 0.91, 3],
  stanchion: [0.38, 1, 0.38, 0.85],
  ball: [0.8, 0.8, 0.8, 1],
  cake: [0.88, 0.84, 0.88, 0.8],
  lamp: [0.6, 1.49, 0.6, 1.4],
  ingot: [0.76, 0.48, 0.57, 2],
}
export function prop(g, type, x, z, y) {
  const [w, h, d, mass] = dimensions[type],
    o = group(g.scene),
    p = group(o, 0, -h / 2)
  const c = pick(['#36476e', '#bd3833', '#226396'])
  if (type === 'chair') {
    box(p, c, 0, 0.54, 0, 0.83, 0.21, 0.77, 0.088)
    box(p, c, 0, 0.88, -0.31, 0.83, 0.61, 0.18, 0.08)
    cyl(p, ink, 0, 0.32, 0, 0.08, 0.45)
    for (let i = 0; i < 5; i++) {
      const a = group(p)
      a.rotation.y = i * 1.257
      box(a, ink, 0, 0.14, 0.18, 0.071, 0.07, 0.46)
      ball(a, ink, 0, 0.082, 0.36, 0.08)
    }
  } else if (type === 'plant') {
    cyl(p, '#f2e3c9', 0, 0.283, 0, 0.32, 0.56)
    cyl(p, gold, 0, 0.55, 0, 0.34, 0.081)
    cyl(p, '#814b35', 0, 0.595, 0, 0.313, 0.03)
    for (let i = 0; i < 10; i++) {
      const a = group(p, 0, 0.53, 0)
      a.rotation.y = i * 2.4
      ball(a, i % 2 ? '#209e64' : '#66c648', 0, 0.47, 0.23, 0.14, rand(0.38, 0.65), 0.115).rotation.x = 0.5
    }
  } else if (type === 'printer') {
    box(p, ink, 0, 0.24, 0, w, 0.46, d, 0.06)
    box(p, 'white', 0, 0.535, 0, w, 0.184, d, 0.047)
    box(p, '#56ffc9', 0.31, 0.32, 0.404, 0.17, 0.07, 0.02)
    box(p, '#fff', 0, 0.24, 0.35, 0.47, 0.035, 0.47)
  } else if (type === 'bag') {
    ball(p, '#ffba3e', 0, 0.417, 0, 0.455, 0.45, 0.425)
    cyl(p, '#793519', 0, 0.81, 0, 0.14, 0.11)
    ball(p, '#f3a025', 0, 0.93, 0, 0.207, 0.124, 0.185)
    for (const i of [-1, 1])
      sign(p, '$', 0, 0.45, i * 0.436, 0.56, 0.59, 'transparent', '#512c1b', i < 0 ? Math.PI : 0)
  } else if (type === 'duck') {
    ball(p, gold, 0, 0.21, 0, 0.32, 0.21, 0.32)
    ball(p, '#ffe235', 0, 0.48, 0.095, 0.235)
    ball(p, '#ff6d0a', 0, 0.449, 0.329, 0.168, 0.06, 0.125)
    for (let i of [-1, 1]) ball(p, ink, i * 0.096, 0.55, 0.299, 0.026)
  } else if (type === 'snack') {
    box(p, '#d82856', 0, 1.1, 0, w, h, d, 0.12)
    box(p, ink, 0, 1.1, 0.45, 0.97, 1.84, 0.047)
    sign(p, 'FREE', 0, 1.81, 0.48, 0.9, 0.32, '#ffcb06', ink)
    for (let i = 0; i < 9; i++)
      box(
        p,
        pick([gold, '#51ee59', '#2dbfff']),
        (i % 3) * 0.28 - 0.28,
        0.62 + Math.floor(i / 3) * 0.38,
        0.48,
        0.202,
        0.27,
        0.08,
        0.02,
      )
  } else if (type === 'cooler') {
    box(p, '#f9ffff', 0, 0.56, 0, w, 1.12, d, 0.08)
    cyl(p, '#44bafa', 0, 1.42, 0, 0.325, 0.665)
    box(p, ink, 0, 0.74, 0.403, 0.53, 0.37, 0.04)
    for (let i of [-1, 1]) box(p, i > 0 ? 'red' : 'cyan', i * 0.143, 0.83, 0.45, 0.12, 0.11, 0.13)
  } else if (type === 'stanchion') {
    cyl(p, gold, 0, 0.49, 0, 0.048, 0.9)
    cyl(p, ink, 0, 0.06, 0, 0.2, 0.12)
    ball(p, gold, 0, 0.9, 0, 0.113)
  } else if (type === 'bin' || type === 'robot' || type === 'cake') {
    const col = type === 'cake' ? '#ff74a2' : type === 'bin' ? '#497689' : '#efeeee'
    cyl(p, col, 0, h * 0.48, 0, w * 0.47, h * 0.87)
    cyl(p, type === 'cake' ? 'white' : ink, 0, h * 0.92, 0, w * 0.5, h * 0.15)
    if (type === 'robot') box(p, 'red', 0, 0.27, 0.45, 0.46, 0.108, 0.049)
    if (type === 'cake') for (let i = -1; i < 2; i++) cyl(p, gold, i * 0.18, h, 0, 0.046, 0.32)
  } else if (type === 'ball') ball(p, pick(['#ff5e81', '#5d34f3', gold]), 0, 0.4, 0, 0.4)
  else if (type === 'lamp') {
    cyl(p, gold, 0, 0.7, 0, 0.052, 1.4)
    cyl(p, gold, 0, 0.06, 0, 0.28, 0.12)
    cyl(p, '#ffe6ac', 0, 1.25, 0, 0.32, 0.42)
  } else if (type === 'cone') {
    box(p, '#ff6626', 0, 0.064, 0, 0.65, 0.128, 0.65, 0.05)
    for (let i = 0; i < 6; i++)
      cyl(p, i === 3 ? 'white' : '#ff6626', 0, 0.173 + i * 0.11, 0, 0.245 - i * 0.035, 0.112)
  } else if (type === 'ingot') box(p, gold, 0, h / 2, 0, w, h, d, 0.12)
  else {
    box(p, '#c38a55', 0, h / 2, 0, w, h, d)
    box(p, '#f2c781', 0, h / 2, 0, 0.17, h + 0.01, d + 0.01)
  }
  const shape = type === 'ball' ? new C.Sphere(0.4) : new C.Box(new C.Vec3(w / 2, h / 2, d / 2))
  const b = new C.Body({
    mass,
    shape,
    position: new C.Vec3(x, y ?? h / 2 + 0.05, z),
    linearDamping: type === 'chair' ? 0.035 : 0.24,
    angularDamping: 0.32,
    allowSleep: true,
  })
  if (type === 'chair') b.material = g.roller
  g.world.addBody(b)
  const item = {
    type,
    loot: type === 'bag',
    body: b,
    p: b.position,
    o,
    h,
    mass,
    shadow: blob(g.scene, w * 1.9),
    immune: 0.6,
    hits: type === 'snack' ? 2 : 1,
  }
  b.item = item
  g.items.push(item)
  b.addEventListener('collide', (e) => {
    if (!item.held && !item.dead && item.immune <= 0)
      g.impacts.push({ item, other: e.body, power: Math.abs(e.contact.getImpactVelocityAlongNormal()) })
  })
  return item
}
export function remove(g, item) {
  item.dead = true
  g.world.removeBody(item.body)
  item.o.removeFromParent()
  item.shadow.removeFromParent()
  if (item.held) item.held.holding = null
}
export function grab(a, item) {
  if (item.dead || item.held || a.holding || (item.loot && !a.player && !a.hauling)) return
  item.held = a
  a.holding = item
  item.body.type = C.Body.KINEMATIC
  item.body.collisionFilterMask = 0
  item.body.wakeUp()
}
export function drop(g, a, toss) {
  const item = a.holding
  if (!item) return
  item.held = a.holding = null
  const b = item.body
  b.type = C.Body.DYNAMIC
  b.collisionFilterMask = -1
  b.wakeUp()
  const strength = toss ? (a.name === 'Kevin' ? 19 : item.type === 'bag' ? 8 : 14) : 2
  const sin = Math.sin(a.face),
    cos = Math.cos(a.face)
  b.velocity.set(
    strength * sin + a.body.velocity.x * 0.68,
    toss ? 5 + Math.max(0, a.body.velocity.y) * 0.36 : 1,
    strength * cos + a.body.velocity.z * 0.68,
  )
  b.angularVelocity.set(rand(-5, 5), 1, 2)
  item.immune = toss ? 0.06 : 0.45
  item.source = a
  if (item.type === 'bag' && (!g.open || Math.abs(b.position.z + 8) < 0.95 || Math.abs(b.position.x) > 10.8))
    b.position.copy(a.p)
}
export function burst(g, p, n = 12, confetti = false) {
  for (let i = 0; i < n && g.bits.length < 180; i++) {
    const m = box(
      g.scene,
      confetti ? pick([gold, '#ff466b', '#35d7f2', '#95fa35']) : pick(['#fff6da', '#b5e8d6', 'white']),
      p.x,
      p.y,
      p.z,
      0.24,
      0.016,
      0.15,
    )
    m.velocity = [rand(-4, 4), rand(1, 7), rand(-4, 4)]
    m.life = rand(1, 3)
    g.bits.push(m)
  }
}
export function updateItems(g, dt) {
  for (let i of g.items) {
    i.immune -= dt
    if (i.loot && !i.held && Math.abs(i.p.z + 8) < 0.76 && Math.abs(i.p.x) > 1.65) {
      i.p.z = i.p.z < -8 ? -9.46 : -6.41
      i.body.wakeUp()
    }
    if (
      !i.held &&
      (i.p.y < -0.8 || Math.abs(i.p.x) > 12 || i.p.z < -14 || i.p.z > (i.loot ? 13 : 16) || i.p.y > 9)
    ) {
      if (i.loot) {
        i.p.set(0, 1, -11)
        i.body.velocity.setZero()
        i.body.wakeUp()
      } else remove(g, i)
    }
    i.o.position.copy(i.p)
    i.o.quaternion.copy(i.body.quaternion)
    i.shadow.position.set(i.p.x, 0.044, i.p.z)
  }
  g.items = g.items.filter((i) => !i.dead)
  g.bits = g.bits.filter((o) => {
    o.life -= dt
    const v = o.velocity
    v[1] = Math.max(-2.3, v[1] - dt * 11)
    if (o.position.y > 0.06) {
      o.position.x += dt * v[0]
      o.position.y += dt * v[1]
      o.position.z += dt * v[2]
      o.rotation.x += dt * 7
      o.rotation.y += dt * 4
    }
    if (o.life <= 0) o.removeFromParent()
    return o.life > 0
  })
}
