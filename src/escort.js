import { actor } from './actors'

// Build fresh character rigs so the previous ragdoll, disguises or held props
// cannot distort a shot. Keep the selected outfit and the active crew.
export function cast(g, f) {
  const make = (name) => actor(g, name, 0, 0, name === 'Officer')
  const names = g.crew.map((a) => a.name)
  names.splice(Math.floor(names.length / 2), 0, 'You')
  f.people = names.map(make)
  f.guards = [make('Officer'), make('Officer')]
}
export function march(a, x, z, yaw, t, stride, hands, phase) {
  const wave = Math.sin(t * 13 + phase) * stride
  a.root.position.set(x, 0.017 + 0.086 * Math.abs(wave), z)
  a.root.rotation.y = yaw
  a.shadow.position.set(x, 0.046, z)
  a.torso.rotation.z = wave * 0.063
  a.head.rotation.set(
    (a.visitor ? 0 : 0.16) + Math.sin(t * 6 + phase) * 0.03,
    Math.sin(t * 3 + phase) * 0.19,
    wave * 0.061,
  )
  a.mouth.scale.y = a.visitor ? 0.46 : a.name === 'Dave' ? 1.62 : 0.76
  a.eyes.forEach((e) => (e.scale.y = Math.abs(Math.sin(t * 1.8 + phase)) < 0.048 ? 0.12 : 1))
  for (const [i, side] of [
    [0, -1],
    [2, 1],
  ]) {
    a.limbs[i + 1].rotation.x = side * wave * 0.63
    a.limbs[i].rotation.set(-side * wave * 0.53 * (1 - hands), 0, side * (0.15 + hands * 2.06))
  }
}
