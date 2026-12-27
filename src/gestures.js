import { range, mix } from './cinema'

// Layer a character's gesture on top of this frame's running or standing pose.
export function signature(a, t, strength) {
  if (strength <= 0) return
  const [left, , right] = a.limbs
  const swing = Math.sin(t * 9)
  function arm(limb, x, z) {
    limb.rotation.x = mix(limb.rotation.x, x, strength)
    limb.rotation.z = mix(limb.rotation.z, z, strength)
  }
  const tilt = (yaw, roll) => {
    a.head.rotation.y = mix(a.head.rotation.y, yaw, strength)
    a.head.rotation.z = mix(a.head.rotation.z, roll, strength)
  }
  switch (a.name) {
    case 'Kevin':
      // Flex, then pound his chest.
      arm(left, -0.39, -2.19 + 0.17 * swing)
      arm(right, -1.04 - 0.43 * swing, 2.28 - 2.97 * range(swing, -0.45, 0.9))
      a.torso.rotation.x -= 0.19 * strength
      a.torso.position.y += Math.abs(swing) * strength * 0.087
      tilt(0.17 * swing, -0.11)
      break
    case 'Bob':
      arm(left, -0.4, -2.68 + 0.12 * swing)
      arm(right, -1.25 + 0.27 * swing, -0.37)
      tilt(0.38 * Math.sin(5 * t), -0.22)
      a.torso.rotation.x += 0.11 * strength
      break
    case 'Dave':
      arm(left, -0.81, -2.7 + 0.15 * swing)
      arm(right, -0.81, 2.7 + 0.15 * swing)
      a.torso.position.y -= strength * (0.15 + 0.05 * swing)
      a.torso.rotation.z += strength * 0.1 * Math.sin(t * 28)
      a.mouth.scale.y = mix(a.mouth.scale.y, 1.63, strength)
      tilt(0.56 * Math.sin(t * 5), 0.12 * swing)
      break
    case 'Jimmy':
      // Steering an imaginary car while checking both mirrors.
      arm(left, -1.46 + 0.39 * swing, 0.32)
      arm(right, -1.46 - 0.39 * swing, -0.32)
      a.torso.rotation.z -= strength * 0.21 * swing
      tilt(0.97 * Math.sin(4 * t), -0.13 * swing)
      break
    case 'Steve':
      arm(left, -0.29, -0.94)
      arm(right, -1.97 + 0.32 * swing, 1.18 + 0.41 * Math.sin(4 * t))
      a.torso.rotation.y += strength * 0.35
      tilt(-0.54, 0.14)
      break
    case 'You':
      tilt(0.16, 0.11 * Math.sin(t * 6))
      a.torso.rotation.x -= strength * 0.11
      arm(left, -0.48, -0.79)
      break
  }
}

export function crewPose(g, a) {
  if (g.reduced || a.player || a.visitor || a.fall || a.typing || a.hiding.visible || g.disco > 0) return
  if (a.holding) {
    // Each bag pulls the carrier forward, with a heavier step for lighter crew.
    const load = a.holding.type === 'bag' ? (a.name === 'Kevin' ? 0.38 : 1) : 0.29
    a.torso.rotation.x += load * 0.12
    a.torso.position.y -= load * 0.13 * Math.abs(Math.sin(a.pace))
    a.head.rotation.z += load * 0.1 * Math.sin(a.pace)
    return
  }
  const age = g.time - (a.lastGesture ?? -20)
  const mode = (a.name === 'Dave' && a.panic > 0.53) || (a.name === 'Jimmy' && a.mode === 'Lost')
  if (
    age > 2 &&
    (mode || (g.speaker === a.name && g.talking > 2.1) || (age > 7 && a.arrived && !a.hauling))
  ) {
    a.lastGesture = g.time
  }
  const t = g.time - (a.lastGesture ?? -20)
  if (t < 1.5) signature(a, t, range(t, 0, 0.21) - range(t, 1.14, 1.5))
}
