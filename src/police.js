import { T, group, box, ball, cyl, sign, ring, blob, ink, gold } from './art'
import { book } from './progression'
import { burst } from './objects'
import { fx, gunshot, sound } from './audio'
import { valueOf } from './loading'
import { wallStep, pursue, canFire } from './roadblocks'

const red = new T.MeshBasicMaterial({ color: '#ff1747' }),
  blue = new T.MeshBasicMaterial({ color: '#26ceff' })
const glow = new T.MeshBasicMaterial({ color: '#ffcf19' })
const whiteHot = new T.MeshBasicMaterial({ color: '#fffdd3' })
const lightRed = new T.MeshBasicMaterial({ color: '#ffada7' })
const lightBlue = new T.MeshBasicMaterial({ color: '#bcfaff' })
export function siren() {
  fx(451, 918, 0.52, 'triangle', 0.16)
  fx(918, 451, 0.52, 'triangle', 0.16, 0.5)
}
export function patrol(scene) {
  const car = group(scene)
  box(car, ink, 0, 0.78, 0, 2.2, 0.95, 4, 0.23)
  box(car, '#e4efff', 0, 1.32, 0.08, 2.06, 1.01, 2.37, 0.24)
  for (const s of [-1, 1]) {
    box(car, '#365a83', 0, 1.5, s * 1.1 + 0.08, 1.89, 0.51, 0.31, 0.099)
    box(car, 'white', s * 1.07, 0.91, 0, 0.1, 0.53, 1.88)
    sign(car, 'POLICE', s * 1.13, 0.91, 0, 1.63, 0.44, 'white', ink, s * 1.571)
    box(car, '#f34b32', s * 0.75, 0.83, 2, 0.49, 0.25, 0.06, 0.03)
    box(car, '#fff6ac', s * 0.75, 0.83, -2, 0.49, 0.25, 0.06, 0.03)
    for (let z of [-1.28, 1.28]) {
      cyl(car, ink, s * 1.04, 0.42, z, 0.425, 0.28).rotation.z = Math.PI / 2
      cyl(car, '#a4bbd2', s * 1.04, 0.42, z, 0.225, 0.31).rotation.z = Math.PI / 2
    }
  }
  sign(car, 'POLICE', 0, 0.82, -2.01, 0.99, 0.34, ink, 'white', Math.PI)
  sign(car, 'POLICE', 0, 0.84, 2.01, 0.97, 0.35, ink, 'white')
  const decal = sign(car, 'POLICE', 0, 1.844, 0.25, 1.43, 0.49, '#e4efff', ink)
  decal.rotation.x = -Math.PI / 2
  box(car, ink, 0, 1.91, -0.34, 1.61, 0.14, 0.36, 0.05)
  const lamps = [
    box(car, red, -0.42, 2.05, -0.34, 0.73, 0.21, 0.35, 0.081),
    box(car, blue, 0.42, 2.05, -0.34, 0.73, 0.21, 0.35, 0.081),
  ]
  const gun = group(car, 0, 1.59, -1.45)
  ball(gun, ink, 0, 0, 0, 0.24)
  cyl(gun, ink, 0, 0, -0.32, 0.142, 0.717).rotation.x = Math.PI / 2
  cyl(gun, gold, 0, 0, -0.68, 0.158, 0.162).rotation.x = Math.PI / 2
  const muzzle = group(gun, 0, 0, -0.79)
  const flare = group(muzzle)
  ball(flare, whiteHot, 0, 0, -0.27, 0.236, 0.236, 0.531)
  for (let i = 0; i < 7; i++) {
    const ray = group(flare)
    ray.rotation.z = (i * 2 * Math.PI) / 7
    ball(ray, glow, 0, 0.217, -0.13, 0.082, 0.47, 0.08).rotation.x = -0.52
  }
  const fill = new T.PointLight(0xffae28, 0, 4)
  flare.add(fill)
  flare.visible = false
  blob(car, 3.9)
  return { car, lamps, gun, muzzle, flare, fill }
}
export function flash(g, cop) {
  const pulse = Math.floor((g.time + (g.film?.t || 0)) * 4) % 2
  cop.lamps.forEach((o, i) => {
    const lit = !g.reduced && pulse === i
    o.material = i ? (lit ? lightBlue : blue) : lit ? lightRed : red
    o.scale.y = lit ? 1.35 : 0.91
  })
}
export function fireEffects(g, cop, age) {
  // A pair of short pops share one marked lane and one damage check.
  const dt = age < 0.165 ? age : age - 0.165
  const showing = age >= 0 && age < 0.31 && dt < 0.119
  cop.flare.visible = showing
  cop.fill.intensity = g.reduced ? 0 : showing ? 7 : 0
  cop.flare.scale.setScalar((g.reduced ? 0.48 : 1) * (1 - Math.min(0.8, Math.max(0, dt) * 6)))
  cop.gun.position.z = -1.45 + (showing ? 0.104 : 0)
}
export function tracer(mesh, origin, dest, t) {
  mesh.visible = t >= 0 && t < 1
  if (!mesh.visible) return
  mesh.position.lerpVectors(origin, dest, t)
  mesh.lookAt(dest)
}
export function aimCannon(cop, x, z) {
  const base = cop.gun.getWorldPosition(new T.Vector3())
  cop.gun.rotation.y = Math.atan2(base.x - x, base.z - z) - cop.car.rotation.y
}
export function pursuit(g) {
  g.cops = [patrol(g.scene), patrol(g.scene)]
  g.lives = g.maxLives
  g.stats.hits = 0
  g.nextShot = 2.55
  g.cover = 0
  g.chaseTime = 0
  g.sirenTime = 0
  g.screen = group(g.scene)
  for (const y of [0.6, 1.3, 2]) box(g.screen, blue, 0, y, 0, 2.72, 0.096, 0.11)
  for (const x of [-1.31, 1.31]) box(g.screen, blue, x, 1.3, 0, 0.12, 1.48, 0.11)
  g.screen.visible = false
  g.reticle = group(g.scene)
  const aim = ring(g.reticle, red, 0, 0.07, 0, 1.56, 0.086)
  aim.rotation.x = -Math.PI / 2
  for (let x of [-1.56, 1.56]) box(g.reticle, red, x, 0.06, 0, 0.1, 0.06, 5.8)
  g.reticle.visible = false
  g.tracers = [0, 1].map(() => {
    const bolt = group(g.scene)
    ball(bolt, glow, 0, 0, -0.35, 0.095, 0.095, 0.59)
    ball(bolt, whiteHot, 0, 0, 0.047, 0.135, 0.135, 0.31)
    ball(bolt, red, 0, 0, 0.28, 0.132)
    bolt.visible = false
    return bolt
  })
  g.shooter = 0
}
export function chase(g, dt) {
  g.chaseTime += dt
  const p = g.car.position
  wallStep(g, dt)
  g.cops.forEach((cop, i) => {
    pursue(g, cop, i, dt)
    if (!canFire(cop)) return
    flash(g, cop)
    if (!g.aim || g.shooter !== i) aimCannon(cop, p.x, p.z + 1.4)
  })
  if (g.aim && !canFire(g.cops[g.shooter])) {
    g.aim = null
    g.reticle.visible = false
    for (const bolt of g.tracers) bolt.visible = false
    fireEffects(g, g.cops[g.shooter], -1)
    g.nextShot = 1.6
  }
  const backup = g.cops.some(canFire)
  if (backup && g.chaseTime >= g.sirenTime) {
    siren()
    g.sirenTime = g.chaseTime + 4.6
  }
  g.screen.position.set(p.x, 0, p.z + 2.34)
  g.cover = Math.max(0, g.cover - dt)
  g.screen.visible = g.cover > 0
  g.nextShot -= dt
  if (backup && !g.aim && g.nextShot <= 0) {
    g.aim = { x: p.x, time: 0 }
    g.reticle.visible = true
    if (canFire(g.cops[1 - g.shooter])) g.shooter = 1 - g.shooter
    fx(825, 495, 0.14)
  }
  if (g.aim) {
    const a = g.aim
    a.time += dt
    g.reticle.position.set(a.x, 0, p.z)
    const cop = g.cops[g.shooter]
    aimCannon(cop, a.x, p.z + 1.4)
    fireEffects(g, cop, a.time - 1)
    if (a.time >= 1) {
      if (!a.fired) {
        gunshot()
        a.fired = true
        const muzzle = cop.muzzle.getWorldPosition(new T.Vector3())
        burst(g, muzzle, 5, true)
      }
      if (!a.second && a.time >= 1.165) {
        a.second = true
        gunshot()
      }
      const start = cop.muzzle.getWorldPosition(new T.Vector3())
      const dest = new T.Vector3(a.x, 1.42, p.z + (g.cover > 0 ? 2.35 : 1.82))
      g.tracers.forEach((bolt, i) => tracer(bolt, start, dest, (a.time - 1 - i * 0.165) / 0.31))
      if (a.time >= 1.475) {
        if (Math.abs(a.x - p.x) < 1.34) {
          burst(g, dest, 23, true)
          if (g.cover > 0) {
            g.notice('Shot blocked!', 0.88)
            fx(960, 370, 0.17)
          } else {
            g.lives--
            g.stats.hits++
            g.stats.chaos += 4
            g.wobble = 0.37
            g.notice('Hit! Change lanes!', 1)
            fx(96, 39, 0.28, 'sawtooth', 0.33)
            if (!g.lives) caught(g, 'Police disabled the getaway')
          }
        }
        g.nextShot = g.race.shotDelay
        g.aim = null
        g.reticle.visible = false
        for (const bolt of g.tracers) bolt.visible = false
        fireEffects(g, cop, -1)
      }
    }
  }
}
export function caught(g, reason, barrier = null) {
  if (g.phase === 'crash' || g.phase === 'jail') return
  // Commit before the first frame so a reload can't bypass repayment.
  book(reason, g.stats.cash + valueOf(g, g.me.holding))
  if (g.car) sound('crash')
  g.phase = 'crash'
  g.film = { t: 0, shot: 'impact', barrier }
  g.stats.accidents++
  g.keys.clear()
  fx(217, 29, 0.61, 'sawtooth', 0.34)
  siren()
}
