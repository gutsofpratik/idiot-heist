import { ball, box, cyl, ring, ink, gold, sign } from './art'
import { save } from './progression'

export const perks = {
  6: 'Employee badge · Ignore one wrong answer without getting knocked back.',
  7: 'Grip boots · Keep your footing on spills and ice.',
  8: 'Party mascot · Get a $750 appearance fee for opening the vault in disguise.',
}

export function dress(head, torso) {
  if (save.look === 6) {
    box(head, '#167385', 0, 0.22, 0.44, 0.87, 0.07, 0.69, 0.033)
    sign(head, 'STAFF', 0, 0.42, 0.565, 0.59, 0.205, ink, 'white')
    box(torso, ink, 0, 0.862, 0.3, 0.118, 0.435, 0.062, 0.02)
    box(torso, '#fffcdf', 0.245, 0.89, 0.25, 0.212, 0.14, 0.065)
    for (const side of [-1, 1]) ring(head, ink, side * 0.196, 0.05, 0.56, 0.181, 0.024)
  } else if (save.look === 7) {
    ball(head, '#ffc235', 0, 0.433, 0, 0.642, 0.337, 0.598)
    cyl(head, gold, 0, 0.28, 0, 0.699, 0.095)
    box(torso, ink, 0, 0.81, 0.281, 0.59, 0.32, 0.054, 0.07)
    sign(torso, 'CLEAN', 0, 0.83, 0.312, 0.49, 0.155, ink, gold)
    box(torso, '#825337', -0.24, 1.012, -0.453, 0.068, 1.68, 0.068).rotation.z = 0.33
    ball(torso, '#b9eaff', -0.54, 1.86, -0.46, 0.174, 0.221, 0.171)
  } else if (save.look === 8) {
    for (const s of [-1, 1]) {
      ball(head, '#ed8352', s * 0.465, 0.679, 0, 0.264)
      ball(head, '#ffdec0', s * 0.465, 0.679, 0.137, 0.16)
    }
    ball(head, '#ea8357', 0, 0.19, -0.19, 0.717, 0.668, 0.592)
    ball(head, ink, 0, -0.065, 0.61, 0.136, 0.102, 0.098)
    box(torso, '#f7374f', 0, 1, 0.292, 0.43, 0.163, 0.103, 0.041)
    ball(torso, '#fff2cc', 0, 0.77, -0.432, 0.25)
  }
}
export function blowCover(g) {
  if (!g.undercover) return
  g.undercover = false
  g.notice('Busted disguise! They saw that.', 1.75)
}
export function bossRoute(index = save.index) {
  return save.chase === 'boss' || (save.chase !== 'standard' && index % 3 === 2)
}
