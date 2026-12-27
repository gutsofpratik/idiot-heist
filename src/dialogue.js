import { pick } from './progression'
import { speak } from './audio'
const lines = {
  Kevin: {
    start: ['I brought my lucky elbow.', 'Which wall is the door?', 'Can I keep the building?'],
    break: ['Fixed it.', 'It was like that tomorrow.', 'That was load-bearing?', 'I opened the wall!'],
    bag: ['I got the heavy baby.', 'Do we have to pay for this?'],
    fall: ['The floor just hit me.', 'I found a penny.'],
    alarm: ['Is that the lunch bell?', "I'll punch the sound."],
    exit: ['I call the trunk!', 'I forgot my other elbow.'],
  },
  Bob: {
    start: ['Which one is the vault?', 'I brought the TV remote.', 'Do they have Wi-Fi?'],
    break: ["That's going to need a reboot.", 'Have we tried unbreaking it?'],
    bag: ['I thought we were going cashless.', 'That bag has no USB port.'],
    fall: ["System down. Me. I'm the system."],
    alarm: ['Why is it asking for my birthday?', 'I clicked remind me later!'],
    exit: ['I knew that would work.', 'I think I left my toaster.'],
  },
  Dave: {
    start: ['Hi. I work here now.', 'Can I be the guy who waits outside?', 'What if they tell my mum?'],
    break: ['AAAH! THE PRINTER IS ALIVE!', 'I just resigned.', 'Was that a noise?!'],
    bag: ["It's making money noises!", 'IT MOVED.'],
    fall: ["I'm hiding. On the floor."],
    alarm: ['NOPE NOPE NOPE!', 'I CAN HEAR MY KNEES!'],
    exit: ["Please tell me that's our car."],
  },
  Jimmy: {
    start: ['Are we doing the mission today?', 'Pretty sure I parked inside.'],
    break: ["That sounded like 'go'!"],
    bag: ['Can we pay for parking now?'],
    fall: ['Speed bump.'],
    alarm: ['Who moved the entire street?'],
    exit: ['I left the keys in my bike.'],
  },
  Steve: {
    start: ['Phase one. Skip to phase four.', 'Remember to breathe manually.'],
    break: ['That chair had one job.'],
    bag: ['All thanks to my leadership.'],
    fall: ['Sabotage by furniture!'],
    alarm: ['Everyone panic in alphabetical order.'],
    exit: ['Just as I drew it on the napkin.'],
  },
}
const exchanges = {
  'I brought the TV remote.': ['Kevin', 'Good. Pause the manager.'],
  'I already opened the wall.': ['Bob', 'Great. Now close it.'],
  'Which one is the vault?': ['Dave', 'The one with the giant dollar sign, Bob.'],
  'I brought my lucky elbow.': ['Dave', 'Where is the other one?'],
  'I think I left my toaster.': ['Kevin', 'I got it. It prints paper.'],
  'Can I keep the building?': ['Bob', 'Fine. You carry it.'],
  'Hi. I work here now.': ['Kevin', 'Can I have a loan?'],
  'I clicked remind me later!': ['Dave', 'WHEN IS LATER?!'],
  'I left the keys in my bike.': ['Steve', 'Exactly as planned.'],
  'Phase one. Skip to phase four.': ['Jimmy', 'I parked at phase two.'],
  'Was that a noise?!': ['Bob', 'That was you.'],
  'That was load-bearing?': ['Dave', 'IT WAS A CHAIR.'],
  'Got it. One toasted vault.': ['Kevin', 'Extra butter.'],
}
export function reply(g) {
  if (!g.response || g.time < g.response.at) return
  const { name, line } = g.response
  g.response = null
  if (g.talking <= 0) say(g, name, line)
}
export function say(g, a, topic, priority = false) {
  if (!a || (g.talking > 0 && !priority)) return
  const name = typeof a === 'string' ? a : a.name
  const line = lines[name]?.[topic]
    ? pick(lines[name][topic])
    : topic === 'fall'
      ? 'That floor needs a warning sign!'
      : topic
  const response = exchanges[line]
  g.response =
    response && g.crew.some((m) => m.name === response[0])
      ? { name: response[0], line: response[1], at: g.time + 3.05 }
      : null
  g.talking = 2.65
  g.speaker = name
  g.line = line
  speak(name, line)
}
export function cue(g, topic, priority = false) {
  say(g, pick(g.crew), topic, priority)
}
