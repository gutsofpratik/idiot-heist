import { group, box, ball, ring, cyl, sign, gold, ink } from './art'
import { save, persist, pick, roster } from './progression'
import { fx } from './audio'

const jobs = {
  Kevin: [
    'Leg day',
    'Bring my two dumbbells back, one at a time. I’m resting both legs.',
    'Two whole weights! You’re promoted to forklift.',
  ],
  Bob: [
    'Reboot camp',
    'Restart the three laptops in the order I call out. The wrong one resets the sequence.',
    'They all booted! Two of them were just asleep.',
  ],
  Jimmy: [
    'Loose wheels',
    'Catch three rolling wheels before the garage notices.',
    'That explains why the ride leaned left.',
  ],
  Dave: [
    'Duck patrol',
    'Find the three squeaky ducks. Stand still before picking each one up or I’ll panic.',
    'At last. A perfectly silent flock.',
  ],
  Steve: [
    'Special delivery',
    'Deliver my plan to three teammates in order. Each gets one word.',
    'Excellent. Nobody has enough information to stop us.',
  ],
}
const mint = '#68ffe1'
const pads = [
  [-6.5, 0.94],
  [5.68, -4.64],
  [1.62, 5.28],
  [-3.71, 5.8],
  [6.46, -0.36],
  [-2.92, -2.66],
]
const symbols = ['STAR', 'MOON', 'SUN']
const colors = ['#ffcc36', '#a78eff', '#ff715d']
function sample(pool, n) {
  const left = [...pool]
  return Array.from({ length: n }, () => left.splice(left.indexOf(pick(left)), 1)[0])
}
export function jobCard(g, btn) {
  const job = save.errand,
    name = g.contact
  if (save.bonusFrom)
    return (
      '<div class="errand"><strong>+60s earned · ' +
      save.bonusFrom +
      '</strong><small>2:00 in the bank until your next successful escape.</small></div>'
    )
  const owner = job?.name || name
  const [title, blurb] = jobs[owner]
  return (
    '<div class="errand"><div class="row"><b>' +
    title +
    '</b><strong>+60s</strong></div><p>' +
    (job ? owner + ' · ' + taskInfo(g).label : blurb) +
    '</p><div class="row">' +
    (job
      ? btn('close', 'Continue job', 'play') + btn('cancelJob', 'Drop job')
      : btn('takeJob', 'Start side quest', 'play') + '<small>Extra bank time</small>') +
    '</div></div>'
  )
}
export function startJob(g) {
  if (save.bonusFrom || save.errand || !jobs[g.contact]) return
  const name = g.contact
  const order =
    name === 'Steve'
      ? sample(
          Object.keys(roster).filter((n) => n !== name),
          3,
        )
      : name === 'Bob'
        ? sample([0, 1, 2], 3)
        : sample([0, 1, 2, 3, 4, 5], 3)
  save.errand = { name, order, step: 0 }
  persist()
  setupJob(g)
  g.notice(jobs[name][0] + ' • Follow the green arrow', 2.7)
  fx(360, 830, 0.28, 'triangle')
}
export function cancelJob(g) {
  save.errand = null
  persist()
  setupJob(g)
}
function model(parent, name, i) {
  const o = group(parent)
  if (name === 'Kevin') {
    box(o, '#c1d7ed', 0, 0, 0, 1.25, 0.11, 0.11)
    for (const s of [-1, 1]) {
      cyl(o, ink, 0.47 * s, 0, 0, 0.34, 0.29).rotation.z = 1.57
      cyl(o, '#549bff', 0.47 * s, 0, 0, 0.35, 0.095).rotation.z = 1.57
    }
  } else if (name === 'Jimmy') {
    for (const x of [-0.09, 0.09]) ring(o, ink, x, 0, 0, 0.39, 0.135).rotation.y = 1.57
    cyl(o, '#a0bfd7', 0, 0, 0, 0.33, 0.29).rotation.z = 1.57
    for (const s of [-1, 1]) cyl(o, gold, s * 0.16, 0, 0, 0.14, 0.08).rotation.z = 1.57
  } else if (name === 'Dave') {
    ball(o, gold, 0, 0, 0, 0.4, 0.32, 0.48)
    ball(o, gold, 0, 0.33, 0.22, 0.32)
    box(o, '#ff6a28', 0, 0.29, 0.56, 0.39, 0.12, 0.25, 0.05)
    for (const s of [-1, 1]) ball(o, ink, s * 0.14, 0.43, 0.49, 0.05)
  } else if (name === 'Bob') {
    box(o, ink, 0, 0, 0, 1.1, 0.12, 0.76, 0.046)
    box(o, ink, 0, 0.4, -0.29, 1.1, 0.82, 0.087, 0.03)
    sign(o, symbols[i], 0, 0.4, -0.227, 0.96, 0.63, colors[i], ink)
    for (let j = -2; j <= 2; j++) box(o, colors[i], j * 0.17, 0.07, 0.02, 0.12, 0.03, 0.36)
  } else {
    box(o, '#fff6d6', 0, 0, 0, 0.78, 0.53, 0.12, 0.04)
    for (const s of [-1, 1]) box(o, ink, 0.18 * s, 0.09, 0.073, 0.45, 0.032, 0.02).rotation.z = 0.56 * s
    ball(o, '#e6414e', 0, -0.04, 0.08, 0.085)
  }
  return o
}
export function setupJob(g) {
  g.jobProps?.removeFromParent()
  g.jobProps = null
  const j = save.errand
  if (!j) return
  const root = (g.jobProps = group(g.scene))
  root.marker = group(root)
  ring(root.marker, mint, 0, 0.1, 0, 0.93, 0.054).rotation.x = Math.PI / 2
  const arrow = (root.arrow = group(root))
  for (const s of [-1, 1]) box(arrow, mint, 0.16 * s, 0, 0, 0.46, 0.09, 0.16, 0.035).rotation.y = 0.71 * s
  root.label = sign(root.marker, 'JOB', 0, 1.67, 0, 1.08, 0.42, ink, mint)
  root.items = Array.from({ length: j.name === 'Bob' ? 3 : 1 }, (_, i) => model(root, j.name, i))
  positionJob(g)
}
const steps = (name) => (name === 'Kevin' ? 4 : 3)
export function taskInfo(g) {
  const j = save.errand
  if (!j) return null
  const { name, order, step } = j,
    n = steps(name),
    k = order[step]
  const person = (who) => g.residents.find((a) => a.name === who).p
  let pos,
    label,
    carry = false
  if (step === n) {
    pos = person(name)
    label = 'Report to ' + name
  } else if (name === 'Steve') {
    pos = person(k)
    label = 'Deliver to ' + k
    carry = true
  } else if (name === 'Kevin') {
    carry = step % 2 === 1
    pos = carry ? person(name) : pads[order[step / 2]]
    label = carry ? 'Bring weight to Kevin' : 'Lift dumbbell'
  } else if (name === 'Bob') {
    pos = pads[k]
    label = 'Reboot ' + symbols[k]
  } else {
    const [x, z] = pads[k]
    const roll = name === 'Jimmy' && !g.reduced
    pos = [x + (roll ? Math.sin(g.time * 2) * 1.1 : 0), z]
    label = name === 'Jimmy' ? 'Catch wheel' : 'Quietly collect duck'
  }
  return { x: pos.x ?? pos[0], z: pos.z ?? pos[1], label, carry, n, done: step === n }
}
export function positionJob(g) {
  const j = save.errand,
    root = g.jobProps
  if (!root || !j) return
  const { x, z, carry, done } = taskInfo(g)
  const p = g.me.p,
    t = g.reduced ? 0 : g.time
  const yaw = Math.atan2(x - p.x, z - p.z)
  root.marker.position.set(x, 0, z)
  root.label.rotation.y = g.yaw
  root.label.position.y = (done || j.name === 'Steve' || carry ? 3.23 : 1.75) + 0.085 * Math.sin(t * 4)
  root.arrow.rotation.y = yaw
  root.arrow.visible = Math.hypot(x - p.x, z - p.z) > 1.6
  root.arrow.position.set(p.x + Math.sin(yaw) * 1.39, 0.15, p.z + Math.cos(yaw) * 1.39)
  root.items.forEach((o, i) => {
    const terminal = j.name === 'Bob'
    o.visible = !done && (!terminal || !j.order.slice(0, j.step).includes(i))
    if (!o.visible) return
    o.position.set(terminal ? pads[i][0] : x, 0.61 + 0.04 * Math.sin(t * 5), terminal ? pads[i][1] : z)
    o.rotation.set(0, g.yaw, 0)
    if (j.name === 'Jimmy') o.rotation.set(t * 5, 1.57, 0)
    if (carry) {
      o.position.set(p.x + 0.78 * Math.sin(g.me.face), p.y + 0.54, p.z + 0.78 * Math.cos(g.me.face))
      o.rotation.y = g.me.face
      for (const i of [0, 2]) g.me.limbs[i].rotation.x = -1.32
    }
  })
}
export function jobNearby(g) {
  const j = save.errand
  if (!j) return
  const goal = taskInfo(g),
    p = g.me.p
  if (Math.hypot(goal.x - p.x, goal.z - p.z) < 1.84) return { id: 'job', ...goal }
  if (j.name === 'Bob' && !goal.done) {
    for (const i of j.order.slice(j.step + 1)) {
      const [x, z] = pads[i]
      if (Math.hypot(x - p.x, z - p.z) < 1.35)
        return { id: 'job', wrong: true, label: 'Reboot ' + symbols[i] }
    }
  }
}
export function work(g, task) {
  const j = save.errand
  if (!j) return
  if (task.done) {
    save.bonusFrom = j.name
    cancelJob(g)
    fx(442, 887, 0.28, 'triangle')
    fx(670, 1320, 0.23, 'triangle', 0.35, 0.19)
    g.notice('+60s • Next heist 2:00', 4)
    g.ui.station({ id: 'chat', a: { name: j.name }, thanks: jobs[j.name][2] })
    return
  }
  if (task.wrong) {
    j.step = 0
    g.notice('Wrong laptop! Try the sequence again.', 2)
    fx(338, 81, 0.37)
  } else {
    const v = g.me.body.velocity
    if (j.name === 'Dave' && Math.hypot(v.x, v.z) > 0.8) {
      fx(606, 1130, 0.19)
      return g.notice('SQUEAK! Stop moving, then collect.', 1.6)
    }
    j.step++
    fx(310 + j.step * 100, 670 + j.step * 110, 0.2, 'triangle')
    g.notice(taskInfo(g).label, 1.7)
  }
  persist()
  positionJob(g)
}
