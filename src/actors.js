import * as C from 'cannon-es'
import { T, group, box, ball, cyl, ring, ink, gold, skin, blob } from './art'
import { save, looks, roster, rand } from './progression'
import { dress } from './undercover'
import { fx } from './audio'
export const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
export const clamp = (n, a, b) => Math.max(a, Math.min(b, n))
export function actor(g, name, x, z, visitor = false) {
  const uniforms = { Teller: '#118b8e', Clerk: '#2874bf', Customer: '#bd5b45', Courier: '#927acf' }
  const officer = name === 'Officer'
  const player = name === 'You',
    color = player
      ? looks[save.look][1]
      : officer
        ? '#254e96'
        : roster[name]?.color || uniforms[name] || '#6b4768'
  const root = group(g.scene),
    torso = group(root),
    head = group(torso, 0, 1.39, 0.015)
  const bulk = name === 'Kevin' ? 1.23 : name === 'Dave' ? 0.88 : 1
  box(torso, ink, 0, 0.49, 0, 0.61 * bulk, 0.38, 0.46, 0.16)
  box(torso, color, 0, 0.81, 0, 0.75 * bulk, 0.7, 0.53, 0.215)
  ball(torso, color, 0, 1, -0.195, 0.42 * bulk, 0.21, 0.22)
  box(torso, color, 0, 0.68, 0.26, 0.46, 0.2, 0.06, 0.03)
  for (const side of [-1, 1])
    box(torso, 'white', side * 0.09, 0.95, 0.265, 0.035, 0.18, 0.03).rotation.z = side * 0.25
  ball(head, skin, 0, 0, 0, 0.57, 0.51, 0.51)
  for (const s of [-1, 1]) ball(head, skin, s * 0.53, 0.02, 0, 0.11, 0.14, 0.1)
  if (!visitor) ball(head, '#171624', 0, 0.04, 0.15, 0.592, 0.239, 0.396)
  const eyes = []
  for (const s of [-1, 1]) {
    const eye = group(head, s * 0.197, 0.05, 0.477)
    eyes.push(eye)
    ball(eye, 'white', 0, 0, 0, 0.177, 0.178, 0.113)
    ball(eye, '#1c1420', -s * 0.035, 0.006, 0.105, 0.056, 0.069, 0.035)
    ball(eye, 'white', -s * 0.035 + 0.016, 0.032, 0.135, 0.015)
    ball(eye, ink, 0, 0.161, 0.04, 0.125, 0.039, 0.055).rotation.z = s * (name === 'Dave' ? -0.43 : 0.29)
    if (name === 'Bob') ring(eye, ink, 0, 0, 0.07, 0.184, 0.024)
  }
  ball(head, '#ff845d', 0, -0.075, 0.55, 0.145, 0.109, 0.126)
  const mouth = group(head, 0, -0.232, 0.45)
  ball(mouth, '#521c30', 0, 0, 0, 0.17, 0.09, 0.05)
  box(mouth, '#fffadd', -0.048, 0.045, 0.048, 0.078, 0.078, 0.019, 0.01)
  ball(mouth, '#ff6177', 0.04, -0.044, 0.03, 0.071, 0.034, 0.022)
  ball(head, color, 0, 0.32, -0.035, 0.596, 0.41, 0.57)
  cyl(head, color, 0, 0.293, 0, 0.615, 0.168)
  for (let i = 0; i < 28; i++) {
    const a = (i * Math.PI) / 14
    cyl(head, color, Math.sin(a) * 0.607, 0.295, Math.cos(a) * 0.607, 0.017, 0.15)
  }
  if (name === 'Bob') {
    ring(head, ink, 0, 0.152, -0.064, 0.601, 0.054)
    for (const s of [-1, 1]) {
      ball(head, ink, s * 0.594, 0.029, -0.063, 0.145, 0.256, 0.208)
      ball(head, '#4effc3', s * 0.704, 0.029, -0.063, 0.049, 0.142, 0.116)
    }
    box(head, ink, 0.547, -0.068, 0.21, 0.041, 0.043, 0.561).rotation.x = 0.35
    ball(head, ink, 0.522, -0.16, 0.465, 0.073)
  }
  if (officer) {
    cyl(head, ink, 0, 0.324, 0, 0.635, 0.12)
    ball(head, ink, 0, 0.24, 0.53, 0.535, 0.053, 0.32)
    cyl(head, color, 0, 0.52, 0, 0.665, 0.23)
    for (const [parent, x, y, z] of [
      [head, 0, 0.486, 0.666],
      [torso, 0.218, 0.924, 0.293],
    ]) {
      box(parent, gold, x, y, z, 0.173, 0.17, 0.045, 0.033).rotation.z = 0.785
      ball(parent, '#fff7bb', x, y, z + 0.022, 0.052)
    }
    box(torso, ink, 0, 0.582, 0, 0.75, 0.108, 0.562, 0.042)
    box(torso, gold, 0, 0.582, 0.285, 0.165, 0.106, 0.036)
    ball(head, ink, 0, -0.164, 0.526, 0.225, 0.052, 0.062)
  } else ball(head, color, 0, 0.72, -0.04, 0.135)
  if ((save.look === 3 && player) || name === 'Steve') {
    cyl(head, gold, 0, 0.65, 0, 0.42, 0.14)
    for (let i = 0; i < 6; i++)
      ball(head, gold, Math.sin(i * 1.047) * 0.35, 0.76, Math.cos(i * 1.047) * 0.35, 0.087, 0.175, 0.087)
  }
  if (save.look === 4 && player) {
    ball(head, 'orange', 0, 0.42, 0.58, 0.32, 0.085, 0.19)
    for (let s of [-1, 1]) ball(head, ink, s * 0.14, 0.54, 0.48, 0.04)
  }
  if (save.look === 5 && player) ring(head, '#eee', 0, 0.1, 0.18, 0.64, 0.076)
  if (name === 'Alien') {
    for (let s of [-1, 1]) {
      cyl(head, '#6ceaa3', s * 0.26, 0.72, 0, 0.026, 0.38)
      ball(head, '#66fa9c', s * 0.26, 0.94, 0, 0.091)
    }
  }
  if (visitor || name === 'Jimmy') box(head, color, 0, 0.247, 0.5, 0.87, 0.057, 0.53, 0.024)
  if (player) dress(head, torso)
  const limbs = []
  for (const s of [-1, 1]) {
    const arm = group(torso, s * 0.435 * bulk, 0.984, 0)
    ball(arm, color, 0, -0.165, 0, 0.15, 0.26, 0.149)
    ball(arm, ink, 0, -0.41, 0, 0.161, 0.17, 0.17)
    ball(arm, ink, -s * 0.1, -0.37, 0.1, 0.08)
    const leg = group(torso, s * 0.176, 0.46, 0)
    cyl(leg, ink, 0, -0.148, 0, 0.138, 0.29)
    box(leg, '#191827', 0, -0.309, 0.048, 0.302, 0.24, 0.45, 0.096)
    box(leg, '#e0e3e6', 0, -0.406, 0.048, 0.31, 0.082, 0.46, 0.038)
    limbs.push(arm, leg)
  }
  const body = new C.Body({
    material: g.shoes,
    mass: name === 'Kevin' ? 6 : 3,
    shape: new C.Sphere(0.46),
    position: new C.Vec3(x, 0.49, z),
    linearDamping: 0.13,
    fixedRotation: true,
    allowSleep: false,
  })
  g.world.addBody(body)
  const hiding = group(torso)
  if (name === 'Dave') {
    cyl(hiding, '#497689', 0, 0.54, 0, 0.58, 1.12)
    cyl(hiding, ink, 0, 1.1, 0, 0.62, 0.079)
    cyl(hiding, '#466076', 0, 2, 0, 0.67, 0.121).rotation.z = 0.19
  }
  hiding.visible = false
  const a = {
    hiding,
    name,
    color,
    visitor,
    player,
    body,
    p: body.position,
    root,
    torso,
    head,
    mouth,
    limbs,
    eyes,
    shadow: blob(g.scene, 1.7),
    face: Math.PI,
    pace: 0,
    fall: 0,
    panic: 0,
    think: 0,
    mode: 'Ready',
    holding: null,
    cool: 0,
    grace: 0,
    blink: rand(1, 5),
    parts: [],
  }
  g.actors.push(a)
  body.actor = a
  return a
}
export function fall(g, a, x = 0, z = 0, lift = 5, force = false) {
  if (a.fall || (a.grace > 0 && !force)) return
  g.drop(a, false)
  a.fall = rand(1.05, 1.7)
  a.mode = 'Oops'
  g.stats.accidents++
  g.shake = 0.18
  a.body.velocity.set(x, lift, z)
  a.body.fixedRotation = false
  a.body.updateMassProperties()
  a.body.angularVelocity.set(rand(-7, 7), 0, rand(-8, 8))
  fx(290, 52, 0.36, 'triangle', 0.4)
  // Limbs swing freely on point joints until the get-up animation.
  for (let i = 0; i < 4; i++) {
    const limb = a.limbs[i],
      v = new T.Vector3(0, -0.26, 0)
    limb.localToWorld(v)
    const b = new C.Body({
      mass: 0.18,
      position: new C.Vec3(v.x, v.y, v.z),
      shape: new C.Sphere(0.13),
      collisionFilterGroup: 4,
      collisionFilterMask: 1,
    })
    b.velocity.set(x + rand(-4, 4), lift + rand(-1, 3), z + rand(-4, 4))
    g.world.addBody(b)
    const joint = new C.PointToPointConstraint(
      a.body,
      new C.Vec3(limb.position.x, limb.position.y - 0.46, 0),
      b,
      new C.Vec3(0, 0.26, 0),
      40,
    )
    joint.collideConnected = false
    g.world.addConstraint(joint)
    a.parts.push({ b, joint })
  }
}
export function recover(g, a) {
  for (const { b, joint } of a.parts) {
    g.world.removeConstraint(joint)
    g.world.removeBody(b)
  }
  a.parts = []
  a.fall = 0
  a.grace = 2.1
  a.body.fixedRotation = true
  a.body.updateMassProperties()
  a.body.quaternion.set(0, 0, 0, 1)
  a.body.angularVelocity.setZero()
  a.body.velocity.y = 2.2
  a.mode = 'Regrouping'
  a.think = 0
}
export function move(g, a, dx, dz, speed, dt) {
  if (a.fall) return
  const n = Math.hypot(dx, dz),
    v = a.body.velocity
  const ice = !(a.player && save.look === 7) && (g.ice > 0 || g.spills.some((p) => dist(p, a.p) < p.r))
  const k = 1 - Math.exp(-dt * (ice ? 2.4 : a.holding?.loot ? 10 : 15))
  speed *= a.holding?.type === 'bag' ? 0.64 : 1
  v.x += ((dx / Math.max(1, n)) * speed - v.x) * k
  v.z += ((dz / Math.max(1, n)) * speed - v.z) * k
  if (n > 0.04) {
    const delta = Math.atan2(dx, dz) - a.face
    a.face += Math.atan2(Math.sin(delta), Math.cos(delta)) * Math.min(1, dt * 17)
  }
  if (a.p.y > 2.7 && v.y > 0) v.y = -1
}
export function pose(g, a, dt) {
  const { root, p, torso, head, body, limbs } = a
  a.grace -= dt
  a.cool -= dt
  if (a.fall > 0) {
    a.fall -= dt
    if (a.fall <= 0) recover(g, a)
  }
  root.position.set(p.x, p.y - 0.46, p.z)
  a.shadow.position.set(p.x, 0.052, p.z)
  const speed = Math.min(1, Math.hypot(body.velocity.x, body.velocity.z) * 0.21)
  a.pace += dt * (3 + speed * 11)
  const swing = Math.sin(a.pace) * speed,
    dance = g.disco > 0 && !a.player
  if (a.fall) {
    root.position.y = p.y
    root.quaternion.copy(body.quaternion)
    torso.position.y = -0.46
    torso.rotation.set(0, 0, 0)
    a.parts.forEach(({ b }, i) => {
      const end = torso.worldToLocal(new T.Vector3().copy(b.position)).sub(limbs[i].position).normalize()
      limbs[i].quaternion.setFromUnitVectors(new T.Vector3(0, -1, 0), end)
    })
  } else {
    root.rotation.set(0, a.face, 0)
    torso.position.y = 0.071 * Math.abs(swing) + (dance ? 0.13 * Math.abs(Math.sin(g.time * 9)) : 0)
    torso.rotation.set(speed * 0.127, 0, swing * 0.085 + (dance ? 0.26 * Math.sin(g.time * 10) : 0))
    limbs.forEach((l, i) => {
      const s = i < 2 ? -1 : 1,
        arm = i % 2 === 0
      l.rotation.set(
        arm ? (a.holding ? -1.48 : -s * swing * 0.96) : s * swing * 0.96,
        0,
        arm ? s * (dance || a.panic > 0.6 ? 2.4 : 0.19) : 0,
      )
    })
  }
  a.hiding.visible = a.name === 'Dave' && a.mode === 'Hiding' && a.arrived && !a.fall
  head.rotation.z = Math.sin(a.pace) * 0.062
  head.rotation.y = Math.sin(g.time * 2 + p.z) * (speed ? 0.075 : 0.32)
  a.blink -= dt
  if (a.blink < -0.12) a.blink = rand(2, 5)
  a.eyes.forEach((e) => (e.scale.y = a.blink < 0 ? 0.07 : a.fall ? 1.22 : 1))
  a.mouth.scale.y =
    a.fall || a.panic > 0.5 ? 1.7 : g.speaker === a.name ? 1 + 0.62 * Math.sin(g.time * 27) : 0.6
  if (a.holding) {
    const b = a.holding.body
    b.position.set(
      p.x + Math.sin(a.face) * 1.03,
      p.y + 0.61 + torso.position.y,
      p.z + Math.cos(a.face) * 1.03,
    )
    b.quaternion.setFromEuler(0, a.face, swing * 0.12)
    b.velocity.setZero()
    b.angularVelocity.setZero()
    b.aabbNeedsUpdate = true
  }
}
