import { group, cyl, ball, box, ink, gold, T } from './art'
import { canFire, wreck } from './roadblocks'
import { burst } from './objects'
import { fx, sound } from './audio'
import { save } from './progression'

export function mount(g) {
  g.guns = []
  g.reload = 0
  if (!save.mods.foam) return
  for (const side of save.mods.twin ? [-1, 1] : [1]) {
    const van = !!g.car.doors
    const base = group(g.car, side * (van ? 1.09 : 0.78), van ? 2.76 : 1.34, van ? 1.14 : 0.28)
    box(base, ink, 0, -0.15, 0, 0.36, 0.58, 0.54, 0.08)
    const tube = group(base)
    for (const [z, r, len, color] of [
      [0.12, 0.22, 0.83, '#35c9ff'],
      [0.5, 0.24, 0.15, gold],
      [0.59, 0.19, 0.08, ink],
    ]) {
      cyl(tube, color, 0, 0, z, r, len).rotation.x = Math.PI / 2
    }
    const shot = group(g.scene)
    ball(shot, '#73ffde', 0, 0, 0, 0.283)
    ball(shot, '#d9fff5', 0.085, 0.128, 0.16, 0.112)
    shot.visible = false
    g.guns.push({ tube, shot, side })
  }
}
export function fire(g) {
  if (!g.guns.length || g.reload > 0 || g.paused) return
  const targets = [...g.cops]
    .filter(canFire)
    .sort((a, b) => Number(b === g.cops[g.shooter]) - Number(a === g.cops[g.shooter]))
  if (!targets.length) return g.notice('Waiting for backup…', 0.62)
  g.reload = (g.guns.length > 1 ? 6 : 4) * g.race.reload
  sound('pop')
  g.guns.forEach((gun, i) => {
    const cop = targets[i]
    if (!cop) return
    gun.target = cop
    gun.age = 0
    gun.start = gun.tube.getWorldPosition(new T.Vector3())
    gun.shot.visible = true
    gun.shot.position.copy(gun.start)
  })
}
export function cannonStep(g, dt) {
  g.reload = Math.max(0, g.reload - dt)
  for (const gun of g.guns) {
    const cop = gun.target
    if (!cop) continue
    gun.age += dt
    const u = Math.min(1, gun.age / 0.32)
    const target = cop.car.position.clone()
    target.y = 1.48
    gun.tube.lookAt(target)
    gun.tube.position.z = -0.26 * Math.sin(Math.PI * u)
    gun.shot.position.lerpVectors(gun.start, target, u)
    gun.shot.position.y += Math.sin(Math.PI * u) * 0.85
    if (u === 1 || cop.wreck) {
      if (!cop.wreck) {
        burst(g, target, 16)
        wreck(g, cop, target.z - 2.33)
        fx(710, 116, 0.24, 'triangle')
        g.notice('Foam direct hit!', 0.91)
      }
      gun.target = null
      gun.shot.visible = false
      gun.tube.rotation.set(0, 0, 0)
      gun.tube.position.z = 0
    }
  }
}
