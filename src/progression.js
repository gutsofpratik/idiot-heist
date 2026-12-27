export const roster = {
  Kevin: {
    color: '#368bff',
    role: 'The Muscle',
    blurb: 'Breaks things. Sometimes the right things.',
    unlock: 1,
    iq: 0.17,
    confidence: 1,
    loyalty: 0.76,
    focus: 0.48,
    voice: 0.65,
  },
  Bob: {
    color: '#39cc62',
    role: 'The Hacker',
    blurb: 'Confuses the vault keypad with a DJ booth.',
    unlock: 1,
    iq: 0.77,
    confidence: 0.8,
    loyalty: 0.9,
    focus: 0.69,
    voice: 1.24,
  },
  Dave: {
    color: '#ffbf13',
    role: 'The Coward',
    blurb: 'Screams at printers. Hides in bins.',
    unlock: 1,
    iq: 0.5,
    confidence: 0.12,
    loyalty: 0.84,
    focus: 0.55,
    voice: 1.62,
  },
  Jimmy: {
    color: '#ff8339',
    role: 'The Driver',
    blurb: 'Drives automatically when assigned. You handle the cannon.',
    unlock: 1,
    iq: 0.32,
    confidence: 0.65,
    loyalty: 0.42,
    focus: 0.33,
    voice: 0.86,
  },
  Steve: {
    color: '#de72f9',
    role: 'The Leader',
    blurb: 'Rallies the team and takes all the credit.',
    unlock: 2,
    iq: 0.25,
    confidence: 1,
    loyalty: 0.65,
    focus: 0.62,
    voice: 1.04,
  },
}
export const looks = [
  ['Red hoodie', '#f42b31', 0],
  ['Bubblegum', '#fe56b3', 0],
  ['Midnight', '#32344a', 0],
  ['Royal fool', '#7a4ee0', 1],
  ['Duck suit', '#ffca12', 3],
  ['Space cadet', '#00dbdc', 6],
  ['Bank employee', '#167385', 0],
  ['Cleaner', '#2793cc', 1],
  ['Bear mascot', '#ef8a4e', 2],
]
export const tools = [
  ['Air horn', 'Blasts nearby junk away', 0],
  ['Cash magnet', 'Pulls loose props and cash closer', 1],
  ['Moon boots', 'Launches you over obstacles', 2],
  ['Panic button', 'Starts a surprise event', 4],
]
export const rides = [
  ['Cart', 0],
  ['Bike', 1],
  ['Van', 2],
  ['Gold van', 5],
  ['Turbo van', 7],
  ['Rally 4×4', 8],
  ['Vault Truck', 9],
  ['Rocket Bus', 12],
  ['Ice Scream', 22],
  ['Dino Hauler', 40],
  ['UFO Express', 70],
  ['Crown Cruiser', 100],
]
export const specs = [
  { capacity: 2, seats: 0, detail: 'Shopping basket' },
  { capacity: 4, seats: 1, detail: 'Twin saddlebags' },
  { capacity: 6, seats: 2, detail: 'Cargo bay' },
  { capacity: 9, seats: 3, detail: 'Extended cargo bay' },
  { capacity: 9, seats: 4, detail: 'Sport suspension · 15% faster reload' },
  { capacity: 9, seats: 4, detail: 'Trail suspension · +24% steering' },
  { capacity: 9, seats: 4, detail: 'Six wheels · +1 heart' },
  { capacity: 9, seats: 5, detail: 'Twin thrusters · +2s shields' },
  { capacity: 9, seats: 5, detail: 'Freezer · 30% faster reload' },
  { capacity: 9, seats: 5, detail: 'Dino scales · +2 hearts' },
  { capacity: 9, seats: 5, detail: 'Alien drive · +30% steering and +2s shields' },
  { capacity: 9, seats: 5, detail: 'Royal guard · +2 hearts and 35% faster reload' },
]
export const upgrades = {
  rack: { ride: 1, name: 'Bike sidecar', level: 1, price: 5500, info: 'One more bike passenger' },
  bench: { ride: 2, name: 'Van bench', level: 2, price: 8500, info: 'One more van passenger' },
  goldSeat: { ride: 3, name: 'Gold van jump seat', level: 5, price: 13500, info: 'Bring a fourth teammate' },
  turboSeat: {
    ride: 4,
    name: 'Turbo van jump seat',
    level: 7,
    price: 19000,
    info: 'Bring all five teammates',
  },
  rallySeat: {
    ride: 5,
    name: 'Rally 4×4 jump seat',
    level: 8,
    price: 20500,
    info: 'Bring all five teammates',
  },
  vaultSeat: {
    ride: 6,
    name: 'Vault Truck jump seat',
    level: 9,
    price: 22500,
    info: 'Bring all five teammates',
  },
  foam: { name: 'Foam cannon', level: 2, price: 9000, info: 'F to spin out one patrol car' },
  scoop: { name: 'Pickup magnet', level: 3, price: 9500, info: 'Collect lane power-ups from further away' },
  capacitor: { name: 'Shield battery', level: 5, price: 15000, info: 'Shields last 1.25 seconds longer' },
  armor: {
    name: 'Reinforced frame',
    level: 6,
    price: 24000,
    info: 'Survive one extra police hit. Orange barriers still wreck you.',
  },
  twin: { name: 'Twin cannons', level: 4, price: 17500, info: 'Fire at both patrol cars' },
}
export function purchase(id) {
  const u = upgrades[id]
  if (
    !u ||
    (u.ride != null && !owns('ride', u.ride)) ||
    save.mods[id] ||
    save.level < u.level ||
    save.money < u.price ||
    (id === 'twin' && !save.mods.foam)
  )
    return false
  save.money -= u.price
  save.mods[id] = true
  persist()
  return true
}
const prices = {
  crew: { Kevin: 3500, Bob: 5000, Jimmy: 4000, Dave: 3000, Steve: 11000 },
  ride: [0, 6500, 18000, 39500, 65000, 82500, 105000, 145000, 175000, 215000, 270000, 340000],
  look: [0, 950, 1250, 2000, 4000, 9000, 2800, 3500, 6200],
  tool: [0, 4500, 7500, 11500],
  decor: [0, 5000, 9500, 15500],
}
export function price(field, id) {
  return prices[field]?.[id]
}
export function owns(field, id) {
  return price(field, id) === 0 || !!save.owned[field + ':' + id]
}
export function rideLocked(i) {
  if (!rides[i]) return 'Unavailable'
  if (save.level < rides[i][1]) return 'Win ' + rides[i][1]
  return ''
}
export function equip(field, id, slot = 0) {
  const cost = price(field, id)
  if (!Number.isFinite(cost)) return false
  const required =
    field === 'crew'
      ? roster[id].unlock
      : { ride: rides, tool: tools, look: looks, decor: decorations }[field][id].at(-1)
  if (required > save.level || (field === 'ride' && rideLocked(id))) return false
  if (field === 'crew' && (!seats() || team().includes(id))) return false
  if (!owns(field, id)) {
    if (save.money < cost) return false
    save.money -= cost
    save.owned[field + ':' + id] = true
  }
  if (field === 'crew') {
    const active = team()
    const dest = active.length < seats() ? active.length : Math.min(slot, active.length - 1)
    const prior = save.team.indexOf(id)
    if (prior >= 0) save.team.splice(prior, 1)
    save.team[dest] = id
  } else save[field] = id
  persist()
  return true
}
export const trainingPrice = (name) => 3500 * ((save.training[name] || 0) + 1)
export function train(name) {
  const level = save.training[name] || 0,
    cost = trainingPrice(name)
  if (!team().includes(name) || level >= (save.level >= 7 ? 4 : 2) || save.money < cost) return false
  save.money -= cost
  save.training[name] = level + 1
  persist()
  return true
}
export const tunePrice = () => 3000 + 1500 * save.tune
export function tuneFleet() {
  if (save.tune >= save.runs || save.money < tunePrice()) return false
  save.money -= tunePrice()
  save.tune++
  persist()
  return true
}
const seatMods = new Map(
  Object.entries(upgrades)
    .filter(([, u]) => u.ride != null)
    .map(([key, u]) => [u.ride, key]),
)
export function seatUpgrade(i = save.ride) {
  const key = seatMods.get(i)
  return key && !save.mods[key] ? key : null
}
export function seats(i = save.ride) {
  return specs[i].seats + Number(!!save.mods[seatMods.get(i)])
}
export function sitOut(name) {
  if (!team().includes(name)) return
  save.team = save.team.filter((n) => n !== name)
  persist()
}
export function team() {
  return save.team.filter((n) => roster[n]?.unlock <= save.level && owns('crew', n)).slice(0, seats())
}
export const decorations = [
  ['Cardboard chic', 0],
  ['Birthday suite', 2],
  ['Cash stacks', 5],
  ['Trophy room', 8],
]
export const rewards = [
  'Bike, first teammate, crown & magnet',
  'Van, Steve, cannon shop & moon boots',
  'Duck suit & victory spin',
  'Panic button & twin cannon shop',
  'Gold van & cash stacks',
  'Space cadet suit',
  'Turbo van and double training cap',
  'Rally 4×4 and golden trophy',
  'Vault Truck',
]
export const names = [
  'Small-Town Bank',
  'Lucky Duck Casino',
  'Billionaire Mansion',
  'Museum of Useless Things',
  'Mega Mall',
  'Secret Laboratory',
  'Grand Hotel',
  'Floating Bank',
  'Alien Currency Station',
]
export const stages = 120
export function stageName(stage) {
  return 'Lv. ' + (stage + 1) + ' · ' + names[stage % names.length]
}
export function rank(s) {
  const stupid = Math.min(100, Math.round(s.chaos * 0.45 + s.accidents * 5 + s.screams * 3 + s.teamwork * 2))
  return {
    stupid,
    title: [
      'Criminal Mastermind',
      'Surprisingly Competent',
      'Professional Idiot',
      'Certified Disaster',
      'Please Never Rob Again',
    ][Math.min(4, Math.floor(stupid / 20))],
    score: Math.round(
      s.cash +
        s.chaos * 25 +
        s.accidents * 100 +
        s.screams * 50 +
        s.rescues * 300 +
        s.teamwork * 250 +
        Math.max(0, 120 - s.time) * 15,
    ),
  }
}
export function complete(index, s) {
  const fresh = index === save.level
  if (fresh) {
    save.level++
  }
  save.bonusFrom = null
  save.money += s.cash
  save.best[index] = Math.max(save.best[index] || 0, rank(s).score)
  save.runs++
  persist()
  if (!fresh) return null
  return rewards[index] || rides.find((r) => r[1] === save.level)?.[0] || null
}
export const save = {
  level: 0,
  index: 0,
  money: 0,
  runs: 0,
  arrest: null,
  errand: null,
  bonusFrom: null,
  conversations: {},
  best: {},
  decor: 0,
  look: 0,
  tool: 0,
  ride: 0,
  garageVersion: 3,
  owned: {},
  builds: {},
  tune: 0,
  chase: 'auto',
  route: 'vault',
  mods: {},
  team: [],
  training: {},
  muted: false,
  music: 45,
  effects: 65,
  captions: true,
  speech: false,
  motionBlur: true,
  reduced: matchMedia('(prefers-reduced-motion: reduce)').matches,
  large: false,
}
try {
  const prior = JSON.parse(localStorage.getItem('idiot.heist.1'))
  Object.assign(save, prior)
  if (prior && !prior.garageVersion) {
    save.ride = save.level >= 5 && prior.ride === 3 ? 3 : Math.min(2, save.level)
    if (save.level >= 2) save.mods.bench = true
  }
  if (prior && !(prior.garageVersion >= 3)) {
    // Preserve equipped gear, paid training, installed seats and the active legacy crew.
    for (const field of ['ride', 'look', 'tool', 'decor']) save.owned[field + ':' + save[field]] = true
    if (save.mods.rack) save.owned['ride:1'] = true
    if (save.mods.bench) save.owned['ride:2'] = true
    save.team = save.team.slice(0, seats()).filter((n) => roster[n]?.unlock <= save.level)
    for (const n of [...save.team, ...Object.keys(save.training)]) save.owned['crew:' + n] = true
    save.garageVersion = 3
    persist()
  }
  // Keep the hoodie worn in older saves when the two alternate colors went on sale.
  if (prior && (save.look === 1 || save.look === 2)) save.owned['look:' + save.look] = true
  delete save.vaults // Legacy saves counted failed attempts. Only escapes advance the lock.
} catch {}
export function persist() {
  try {
    localStorage.setItem('idiot.heist.1', JSON.stringify(save))
  } catch {}
}
// The take stays separate from banked winnings until a successful escape.
export function book(reason, amount) {
  save.arrest = { reason, amount, index: save.index }
  persist()
}
export function repay() {
  if (!save.arrest) return
  save.index = save.arrest.index ?? save.index
  save.returned = (save.returned || 0) + save.arrest.amount
  save.arrest = null
  persist()
}
export const cash = (n) => '$' + n.toLocaleString('en-US')
export const clock = (s) => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0')
export const pick = (a) => a[Math.floor(Math.random() * a.length)]
export const rand = (a, b) => a + (b - a) * Math.random()
