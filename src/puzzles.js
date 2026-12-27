import { pick, rand } from './progression'

const int = (a, b) => Math.floor(rand(a, b + 1))
function shuffled(list) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = int(0, i)
    ;[list[i], list[j]] = [list[j], list[i]]
  }
  return list
}
function question(kind, text, answer, others = []) {
  const values = new Set([answer, ...others])
  while (values.size < 4) {
    const offset = pick([-1, 1]) * int(1, Math.max(4, Math.ceil(Math.abs(answer) * 0.16)))
    if (answer + offset >= 0) values.add(answer + offset)
  }
  const choices = shuffled([...values])
  return { kind, text, choices, key: choices.indexOf(answer) + 1 }
}
function maths(level) {
  const n = level + 6,
    a = int(n, n * 2),
    b = int(3, n),
    c = int(2, Math.min(n, 11))
  if (level === 1) return question('Quick maths', a + ' + ' + b + ' = ?', a + b)
  if (level === 2) return question('Missing number', a + ' − ? = ' + (a - b), b)
  if (level === 3) return question('Quick maths', c + ' × ' + b + ' = ?', c * b)
  if (level <= 5) return question('Order of operations', a + ' + ' + b + ' × ' + c + ' = ?', a + b * c)
  if (level <= 8) return question('Missing number', '(? − ' + b + ') × ' + c + ' = ' + a * c, a + b)
  return question(
    'Order of operations',
    '(' + a + ' + ' + b + ') × ' + c + ' − ' + n + ' = ?',
    (a + b) * c - n,
  )
}
function pattern(level) {
  const a = int(2, 6 + level),
    b = int(2, 4 + level),
    values = [a]
  const terms = level >= 9 ? 6 : 4
  for (let i = 1; i <= terms; i++) {
    let last = values.at(-1)
    values.push(
      level < 3
        ? last + b
        : level < 6
          ? last + b * i
          : level < 9
            ? last * 2 + b
            : last * (i % 2 ? 2 : 1) + (i % 2 ? 0 : b),
    )
  }
  const answer = values.pop()
  return question('Next in the sequence', values.join(',  ') + ',  ?', answer)
}
function riddle(level) {
  const a = int(2, level + 3),
    b = int(2, level + 4)
  if (level < 3) {
    const options = pick([
      ['I have keys, a space and an Enter button. What am I?', 'Keyboard', 'Vault', 'Car', 'Map'],
      ['The more you take, the more you leave behind. What am I?', 'Footsteps', 'Sandwiches', 'Cash', 'Time'],
      ['I have two hands and a face but no arms. What am I?', 'Clock', 'Glove', 'Guard', 'Mask'],
      ['I get wetter as I dry you. What am I?', 'Towel', 'Duck', 'Soap', 'Raincoat'],
    ])
    return question('Riddle', options[0], options[1], options.slice(2))
  }
  if (level < 6)
    return question(
      'Bag count',
      'Bob has twice as many bags as Kevin. Dave has ' +
        b +
        '. Together they carry ' +
        (3 * a + b) +
        '. How many does Kevin have?',
      a,
    )
  if (level < 9)
    return question(
      'Riddle',
      'There are ' + (a + b) + ' bikes and vans with ' + (a * 2 + b * 4) + ' wheels in total. How many vans?',
      b,
    )
  return question(
    'Riddle',
    'Two bags weigh ' +
      (a * 2 + b) +
      ' kg together. One weighs ' +
      b +
      ' kg more than the other. How heavy is the lighter bag in kg?',
    a,
  )
}
const tiles = ['Rectangle', 'Circle', 'Triangle', 'Diamond', 'Star', 'Square']
function match(level, numbers) {
  const pool = numbers ? shuffled(Array.from({ length: 9 }, (_, i) => String(i + 1))) : shuffled(tiles)
  const target = pool.slice(0, level < 3 ? 1 : level < 6 ? 2 : 3)
  const answer = target.join(' ')
  const wrong = target.map((_, i) => target.map((v, j) => (i === j ? pool[target.length] : v)).join(' '))
  while (wrong.length < 3) wrong.push([pool[target.length + wrong.length], ...target.slice(1)].join(' '))
  return {
    ...question(
      numbers ? 'Number match' : 'Shape match',
      numbers ? 'Match the digits' : 'Match the shapes',
      answer,
      wrong,
    ),
    tiles: answer,
  }
}
export function lock(level) {
  const rounds = [maths(level), match(level, false)]
  if (level >= 2) rounds.push(riddle(level))
  if (level >= 3) rounds.push(match(level, true))
  if (level >= 4) rounds.push(pattern(level))
  if (level >= 7) rounds.push(maths(level + 2))
  return { level, rounds, slot: 0 }
}
