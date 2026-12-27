// Wins scale the road and police. Only a paid fleet tune improves the controls.
export function raceSpec(wins, vehicle, tune = 0) {
  wins = Math.min(119, wins)
  const power = wins / (wins + 16)
  const tuning = tune / (tune + 7)
  const turbo = vehicle === 'Turbo van'
  const distance = 360 + 52 * Math.min(wins, 9) + 22 * Math.max(0, wins - 9)
  const offset = vehicle === 'Cart' ? 0 : vehicle === 'Bike' ? 0.3 : vehicle === 'Gold van' ? 1.45 : 1.15
  return {
    level: wins + 1,
    distance,
    speed: 11 + offset + 6 * power,
    handling: (1 + 0.4 * tuning) * (turbo ? 1.13 : 1),
    reload: (1 - 0.31 * tuning) * (turbo ? 0.85 : 1),
    shotDelay: 1.585 - 0.99 * power,
    spacing: 20 - 4.5 * power,
    power,
  }
}

// Reserve the drawbridge and a clear run-out at the finish. Every row leaves two lanes open.
export function raceRows(race, boss) {
  const rows = []
  for (let d = 27; d <= race.distance - 19; d += d < 67 ? 20 : race.spacing) {
    if (boss && d > 130 && d < 162) continue
    const interval = Math.max(2, 6 - Math.floor(race.level / 20))
    rows.push({ distance: d, traffic: race.level >= 2 && d > 180 && rows.length % interval === 2 % interval })
  }
  // Spread pickups out, keeping the first shield in the tutorial position.
  const count = Math.min(rows.length, 7 + Math.floor((race.distance - 360) / 30))
  const cycle =
    race.level === 1
      ? ['cover']
      : race.level === 2
        ? ['cover', 'repair', 'cover']
        : ['cover', 'grip', 'cover', 'repair', 'grip']
  for (let i = 0; i < count; i++) {
    const row = rows[Math.round((i * (rows.length - 1)) / (count - 1))]
    row.pickup = cycle[i % cycle.length]
  }
  return rows
}
