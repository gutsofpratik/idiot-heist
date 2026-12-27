import { group, box, sign } from './art'
import { deploy } from './roadblocks'
import { burst } from './objects'
import { fx } from './audio'

const styles = {
  cover: ['#178cea', '#0a57a4', 'BLOCK'],
  repair: ['#ed3c6b', '#931843', 'FIX'],
  grip: ['#00ab7b', '#096752', 'GRIP'],
}
export function pickup(g, type, x, z) {
  const [paint, dark, label] = styles[type]
  const b = group(g.scene, x, 0, z)
  box(b, paint, 0, 1.21, 0, 1.76, 1.75, 0.26, 0.12)
  sign(b, label, 0, 1.65, 0.15, 1.62, 0.53, dark, 'white')
  const icon = group(b, 0, 0.94, 0.16)
  if (type === 'cover') {
    box(icon, '#7dffff', 0, 0, 0, 0.72, 0.57, 0.12, 0.06)
    box(icon, '#7dffff', 0, -0.13, 0, 0.52, 0.52, 0.12, 0.04).rotation.z = 0.785
  } else if (type === 'repair') {
    for (const s of [0, 1])
      box(icon, 'white', 0, -0.08, 0, 0.88, 0.29, 0.1, 0.04).rotation.z = (Math.PI * s) / 2
  } else {
    for (const s of [-1, 1])
      for (const y of [-0.21, 0.17])
        box(icon, '#fff8ad', s * 0.2, y, 0, 0.59, 0.18, 0.12, 0.025).rotation.z = -s * 0.62
  }
  g.obstacles.push({ o: b, type })
}

export function collect(g, obj) {
  const { o, type } = obj
  o.visible = false
  g.stats.pickups = (g.stats.pickups || 0) + 1
  if (type === 'cover') return deploy(g, o.position.z, o.position.x)
  if (type === 'repair') {
    const damaged = g.lives < g.maxLives
    if (damaged) g.lives++
    else g.stats.cash += 75
    g.notice(damaged ? 'Repaired one hit!' : 'Full health! +$75', 1.32)
  } else {
    g.grip = 5
    g.reload = 0
    g.notice(g.guns.length ? 'Grip boost + cannons ready!' : 'Grip boost! Faster steering', 1.32)
  }
  fx(410, 1170, 0.24, 'triangle', 0.3)
  burst(g, o.position, 15, true)
}
