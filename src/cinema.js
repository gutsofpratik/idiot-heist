import { T } from './art'
import { clamp } from './actors'
import { fx } from './audio'
export const unit = (v) => clamp(v, 0, 1)
export const mix = (a, b, f) => a + (b - a) * f
const smooth = (t) => unit(t) ** 2 * (3 - 2 * unit(t))
export const range = (t, a, b) => smooth((t - a) / (b - a))
export const V = (x, y, z) => new T.Vector3(x, y, z)
export function camera(g, shot, eye, focus, roll = 0) {
  const f = g.film
  f.shot = shot
  const cam = g.camera
  if (cam.aspect < 1.33) eye.lerp(focus, 1 - Math.min(1.67, 1.33 / cam.aspect))
  cam.position.copy(eye)
  cam.lookAt(focus)
  cam.rotateZ(roll)
  cam.updateMatrixWorld()
}
export function thud() {
  fx(139, 38, 0.28, 'triangle', 0.68)
  fx(376, 79, 0.12, 'sawtooth', 0.17)
}
export function cue(f, key, at, run) {
  if (f.t >= at && !f[key]) {
    f[key] = true
    run()
  }
}
