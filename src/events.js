import { save, pick, rand } from './progression'
import { dist, fall } from './actors'
import { prop, burst } from './objects'
import { spill } from './world'
import { say } from './dialogue'
import { panic } from './crew'
import { fx } from './audio'
function shower(g, type, n) {
  for (let j = 0; j < n; j++) prop(g, type, rand(-4, 4), rand(-5, 7), rand(4, 7))
}
function vehicle(g, type) {
  // The player's equipped vehicle keeps its cargo and seating through every event.
  const toy = prop(g, type === 'Cart' ? 'chair' : 'robot', 3, 8, 2)
  toy.body.velocity.set(-6, 2, -3)
  say(
    g,
    g.crew.find((a) => a.name === 'Jimmy') || g.locals,
    type === 'Cart' ? 'The spare cart lost two wheels!' : 'Is this the loaner bike?',
    true,
  )
}
export const events = [
  [
    'Surprise birthday!',
    (g) => {
      g.disco = 6
      burst(g, g.me.p, 65, true)
      shower(g, 'cake', 6)
    },
  ],
  [
    'Mandatory dance battle',
    (g) => {
      g.disco = 9
      say(g, g.locals, 'Hands up! Now jazz hands!', true)
      g.actors.at(-1).target = g.me.p
    },
  ],
  [
    'Free snacks!',
    (g) => {
      const a = pick(g.crew) || g.actors.find((a) => a.visitor)
      a.target = prop(g, 'snack', 4, 3).p
      a.mode = 'Snacking'
      a.distraction = 7
      say(g, a, 'We can retire. They have pretzels.', true)
    },
  ],
  ['Budget cuts', (g) => vehicle(g, 'Cart')],
  [
    'Roomba of doom',
    (g) => {
      g.robot = prop(g, 'robot', 3, 3)
      g.hunt = 14
      panic(g, g.robot.p)
    },
  ],
  [
    'Wrong vault. All ducks.',
    (g) => {
      for (let i = 0; i < 17; i++) prop(g, 'duck', rand(-2, 2), rand(-12, -9), rand(1, 5))
      say(g, g.crew.find((a) => a.name === 'Bob') || g.locals, 'The real money is under the ducks.', true)
    },
  ],
  [
    'New intern!',
    (g) => {
      const a = g.actors.find((a) => a.visitor)
      a.join = true
      a.think = 0
      g.stats.teamwork++
      say(g, a.name, 'Do I get dental?', true)
    },
  ],
  [
    'Gravity on lunch break',
    (g) => {
      g.low = 5
      for (let o of g.items) {
        o.body.wakeUp()
        o.body.velocity.y = rand(1, 2)
      }
      for (let a of g.actors) a.body.velocity.y = 2
    },
  ],
  [
    'Revolving door incident',
    (g) => {
      const a = pick(g.crew) || g.actors.find((a) => a.visitor)
      g.spin = a
      g.whirl = 3
      say(g, a, 'I have seen this door before!', true)
    },
  ],
  [
    'Maintenance mix-up',
    (g) => {
      say(g, g.locals, 'You are here for the leak, right?', true)
      spill(g, 1, -2)
      prop(g, 'cooler', 2, 2, 4)
    },
  ],
  [
    'Floor freshly buttered',
    (g) => {
      g.ice = 10
      spill(g, 0, 1, 2.6)
    },
  ],
  [
    'Chair race!',
    (g) => {
      for (let i = 0; i < 6; i++) {
        const o = prop(g, 'chair', -4, -4 + i * 2)
        o.body.velocity.x = rand(7, 14)
      }
    },
  ],
  [
    'Paperwork avalanche',
    (g) => {
      burst(g, g.me.p, 80)
      shower(g, 'printer', 3)
      panic(g, g.me.p)
    },
  ],
  [
    'Surprise fire drill',
    (g) => {
      for (const a of g.crew) {
        a.panic = 1
        a.early = 5
        a.think = 0
      }
      panic(g, g.me.p)
      fx(435, 830, 1)
    },
  ],
  ['Emergency bicycle', (g) => vehicle(g, 'Bike')],
  ['Ball pit protocol', (g) => shower(g, 'ball', 16)],
  [
    'Spring-loaded vault',
    (g) => {
      g.spring = 10
      for (const a of g.actors) if (a.p.z < -3 && a.p.z > -8) fall(g, a, 2, 9)
    },
  ],
  [
    'Corporate downsizing',
    (g) => {
      g.tiny = 9
      for (const a of g.actors) a.root.scale.setScalar(0.61)
    },
  ],
  [
    'Sudden cash bonus',
    (g) => {
      prop(g, 'bag', 1, -10, 5)
      burst(g, g.me.p, 25, true)
      say(g, g.locals, 'Another bag in the vault. Who ordered that?', true)
    },
  ],
  [
    'Pneumatic mail!',
    (g) => {
      for (let i = 0; i < 6; i++) prop(g, 'parcel', -2 + i, -5, 2).body.velocity.z = 13
    },
  ],
]
export function trigger(g) {
  if (!g.deck.length) g.deck = events.slice()
  const [msg, run] = g.deck.splice(Math.floor(Math.random() * g.deck.length), 1)[0]
  run(g)
  g.notice(msg, 3)
  fx(348, 936, 0.25)
  g.nextEvent = rand(10, 16)
}
export function updateEvents(g, dt) {
  if ((g.nextEvent -= dt) <= 0) trigger(g)
  g.world.gravity.y = g.low > 0 ? -0.68 : -19
  if (g.disco > 0 && !g.reduced) g.hemi.color.setHSL((g.time * 0.38) % 1, 0.88, 0.69)
  else g.hemi.color.setHex(0xfffaff)
  if (g.hunt > 0 && !g.robot.dead) {
    const bot = g.robot,
      goal = g.actors.reduce((a, b) => (dist(bot.p, b.p) < dist(bot.p, a.p) ? b : a))
    const n = dist(bot.p, goal.p) + 0.01
    bot.body.wakeUp()
    bot.body.velocity.set(((goal.p.x - bot.p.x) / n) * 6, bot.body.velocity.y, ((goal.p.z - bot.p.z) / n) * 6)
    if (n < 1.05) fall(g, goal, rand(-4, 4), 4)
  }
  if (g.rideAway > 0) {
    g.rideAway -= dt
    g.ride.position.x += dt * 6
    if (g.rideAway <= 0) {
      g.refreshRide()
      g.notice('Jimmy found the parking brake')
    }
  }
  if (g.whirl > 0) {
    const a = g.spin
    a.face += dt * 17
    a.body.velocity.set(Math.sin(a.face) * 5, 0, Math.cos(a.face) * 5)
    if (g.whirl <= dt) fall(g, a, 2, 4)
  }
  if (g.tiny > 0 && g.tiny <= dt) for (const a of g.actors) a.root.scale.setScalar(1)
  for (const key of ['low', 'ice', 'disco', 'hunt', 'whirl', 'tiny', 'spring']) if (g[key] > 0) g[key] -= dt
}
