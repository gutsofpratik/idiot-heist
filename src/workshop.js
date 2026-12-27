import { save, rides, owns, persist, rideLocked } from './progression'

export const factory = [
  '#ed4145',
  '#ed4145',
  '#ed4145',
  '#ffb723',
  '#5d37cc',
  '#ff7623',
  '#237594',
  '#f9b622',
  '#ff70a7',
  '#84cd38',
  '#75deff',
  '#673ab3',
]
export const labels = { paint: 'Color', tires: 'Tires', engine: 'Engine', armor: 'Armor' }
export const parts = {
  paint: [
    ['Factory', 0, 0],
    ['Cherry bomb', 1, 1500, '#f3324d'],
    ['Deep sea', 1, 1500, '#278cff'],
    ['Mint chip', 1, 1500, '#13cf9e'],
    ['Lemon drop', 1, 1500, '#ffcc16'],
    ['Bubblegum', 2, 2400, '#ff62b9'],
    ['Night shift', 3, 3000, '#30384c'],
    ['Grape soda', 3, 3000, '#8756ff'],
    ['Snowball', 4, 3500, '#ecf9ff'],
  ],
  tires: [
    ['Stock', 0, 0, 'Standard steering.'],
    ['Rally tread', 1, 4500, 'Chunky blocks give 12% more steering response.', 0.12],
    ['Neon slicks', 4, 11500, 'Racing rims give 22% more steering response.', 0.22],
    ['Plasma wheels', 35, 39000, 'Light-up hubs give 32% more steering response.', 0.32],
  ],
  engine: [
    ['Stock', 0, 0, 'Standard cruising speed.'],
    ['Blower', 2, 7000, 'A belt-driven intake adds 7% speed.', 0.07],
    ['Jet pack', 5, 16500, 'Twin exhaust jets add 14% speed.', 0.14],
    ['Fusion', 55, 52000, 'A spinning reactor adds 19% speed.', 0.19],
  ],
  armor: [
    ['Stock', 0, 0, 'Standard bodywork.'],
    ['Bumper cage', 2, 12000, 'Steel rails absorb one extra police hit.', 1],
    ['Heavy plates', 6, 28500, 'Riveted panels absorb two extra police hits.', 2],
    ['Titanium', 80, 85000, 'Layered shields absorb three extra police hits.', 3],
  ],
}
export function setupFor(id) {
  const config = { paint: 0, tires: 0, engine: 0, armor: 0, ...save.builds[id] }
  for (const key of Object.keys(parts)) if (!parts[key][config[key]]) config[key] = 0
  return config
}
export const paintFor = (id, config) => parts.paint[config.paint][3] || factory[id]
const code = (id, category, index) => 'part:' + id + ':' + category + ':' + index
export const fittedBefore = (id, category, index) => index === 0 || !!save.owned[code(id, category, index)]
export function fit(id, category, index) {
  const part = parts[category]?.[index]
  if (!part || rideLocked(id) || !owns('ride', id) || part[1] > save.level || id !== save.ride) return false
  if (!fittedBefore(id, category, index)) {
    if (save.money < part[2]) return false
    save.money -= part[2]
    save.owned[code(id, category, index)] = true
  }
  save.builds[id] = { ...setupFor(id), [category]: index }
  persist()
  return true
}
export function vehicleStats(id, config = setupFor(id)) {
  const name = rides[id][0]
  return {
    handling:
      (1 + (parts.tires[config.tires][4] || 0)) *
      (name === 'Rally 4×4' ? 1.24 : name === 'Rocket Bus' ? 1.14 : name === 'UFO Express' ? 1.3 : 1),
    speed: 1 + (parts.engine[config.engine][4] || 0),
    lives:
      3 +
      Number(!!save.mods.armor) +
      Number(name === 'Vault Truck') +
      (['Dino Hauler', 'Crown Cruiser'].includes(name) ? 2 : 0) +
      (parts.armor[config.armor][4] || 0),
    shield: 5.5 + (save.mods.capacitor ? 1.25 : 0) + (['Rocket Bus', 'UFO Express'].includes(name) ? 2 : 0),
    reload: name === 'Ice Scream' ? 0.7 : name === 'Crown Cruiser' ? 0.65 : 1,
  }
}
export function applyParts(race, id, config) {
  const stats = vehicleStats(id, config)
  return {
    ...race,
    reload: race.reload * stats.reload,
    handling: race.handling * stats.handling,
    speed: race.speed * stats.speed,
    shield: stats.shield,
    lives: stats.lives,
  }
}
