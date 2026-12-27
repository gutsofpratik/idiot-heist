import { roster, save } from './progression'
import { speak } from './audio'
import { solverPortrait } from './hideout'

function dialogue(name, q, laptop, slot) {
  const shape = q.kind === 'Shape match'
  const clue = q.kind === 'Riddle'
  const lines = {
    Steve: ['Team, compare notes!', 'Check it twice, people!', 'Everyone got the same one?'],
    Dave: ['Is it ticking louder?', 'I’m double-checking!', 'Nobody touch anything.'],
    Kevin: ['Counting on my fists.', 'Can I borrow a thumb?', 'I brought a pencil. It broke.'],
    Bob: ['Running the numbers.', 'Checking each option.', 'Let me test that.'],
    Jimmy: ['Checking the last one.', 'I wrote it on the dash.', 'Let me try it backwards.'],
  }
  if (name === 'Bob' && laptop) return 'Checking the laptop!'
  if (shape)
    return {
      Steve: 'Check the shapes!',
      Bob: 'Comparing outlines.',
      Dave: 'Left to right, right?',
      Kevin: 'Counting corners.',
      Jimmy: 'Like road signs!',
    }[name]
  if (clue)
    return {
      Steve: 'Read every clue!',
      Bob: 'Checking the clues.',
      Dave: 'Is it a trick?',
      Kevin: 'Is the answer food?',
      Jimmy: 'I know this one!',
    }[name]
  if (q.kind === 'Number match') return 'Check the digit order!'
  if (q.kind === 'Next in the sequence') return 'Look at the gaps!'
  return lines[name][slot % 3]
}

// The question owns its discussion so closing the panel never rerolls a delay or leaks a later answer.
export function beginDiscussion(g, first) {
  const { rounds, slot } = g.lock
  const q = rounds[slot]
  if (q.discussion || !g.crew.some((a) => a.name === first)) return
  const names = [first, ...g.crew.map((a) => a.name).filter((n) => n !== first)]
  const laptop = !!g.desk?.ready
  const skill = names.reduce((v, n) => v + roster[n].iq + 0.15 * (save.training[n] || 0), 0) / names.length
  const duration = Math.max(
    1.5 * names.length,
    3,
    4.7 + names.length * 0.68 + Math.min(0.9, slot * 0.22) - skill - (laptop ? 1 : 0),
  )
  const turns = names.map((name) => ({ name, line: dialogue(name, q, laptop, slot) }))
  // Rotate the spokesperson, including on jobs Steve coordinates.
  const speaker = names[(slot + 1) % names.length]
  // A bad consensus is stable for this attempt. Once rejected by the lock, the crew double-checks.
  const errorChance = q.recheck ? 0 : Math.max(0.04, 0.155 - 0.075 * skill - (laptop ? 0.04 : 0))
  const wrong = Math.random() < errorChance
  const pick = wrong ? ((q.key + Math.floor(Math.random() * 3)) % 4) + 1 : q.key
  if (q.recheck) turns[0].line = 'Let’s check that again.'
  turns.push({ name: speaker, line: 'Pick ' + pick + ' — ' + q.choices[pick - 1] + '.' })
  q.discussion = { duration, elapsed: 0, turns, pick }
}

export function updateDiscussion(g, dt, jobs) {
  const q = g.lock.rounds[g.lock.slot]
  const d = q.discussion
  if (!d) return
  if (!jobs.querySelector('#helper')) {
    jobs.innerHTML =
      '<div id="helper"></div><div aria-live="polite"><b id="speaker"></b><span id="advice"></span></div><div class="debate"><small>Crew hint</small><b id="hintTime"></b><div><i></i></div></div>'
  }
  d.elapsed = Math.min(d.duration, d.elapsed + dt)
  const ready = d.elapsed >= d.duration
  const fraction = d.elapsed / d.duration
  const turn = ready ? d.turns.length - 1 : Math.floor(fraction * (d.turns.length - 1))
  const { name, line } = d.turns[turn]
  const label = ready ? 'Ready' : Math.ceil(d.duration - d.elapsed) + 's'
  const counter = jobs.querySelector('#hintTime')
  if (counter.textContent !== label) counter.textContent = label
  jobs.querySelector('.debate i').style.transform = 'scaleX(' + fraction + ')'
  if (jobs.dataset.turn === String(turn)) return
  jobs.dataset.turn = turn
  jobs.classList.toggle('agreed', ready)
  if (ready) q.helper = name
  jobs.querySelector('#speaker').textContent = name + (ready && g.crew.length > 1 ? ' · Crew agrees' : '')
  jobs.querySelector('#advice').textContent = line
  solverPortrait(jobs.querySelector('#helper'), name, d.duration / g.crew.length, ready)
  speak(name, line)
}
