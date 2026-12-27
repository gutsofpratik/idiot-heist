import { rides, save, price, owns, cash, rideLocked, equip, specs, seats, seatUpgrade } from './progression'
import { parts, labels, setupFor, paintFor, fit, fittedBefore, applyParts } from './workshop'
import { raceSpec } from './race'
import { fx } from './audio'
import './garage.css'

let id, category, choice, installed
const reset = () => {
  choice = setupFor(id)[category]
  installed = false
}
export function garageAction(action, v) {
  installed = false
  if (action === 'custom') {
    id = v === '' || v == null ? save.ride : +v
    category = 'paint'
    reset()
  } else if (action === 'browse') {
    id = (id + rides.length + Number(v)) % rides.length
    reset()
  } else if (action === 'parts') {
    category = v
    reset()
  } else if (action === 'sample') choice = +v
  else if (action === 'takeRide') {
    if (!equip('ride', id)) return false
    reset()
    installed = true
  } else if (action === 'fit') {
    if (!fit(id, category, choice)) return false
    installed = true
  } else return false
  if (installed) {
    fx(152, 73, 0.17, 'triangle', 0.46)
    fx(260, 730, 0.28, 'triangle', 0.29, 0.32)
  }
  return true
}
export function garageState() {
  return { id, category, kit: { ...setupFor(id), [category]: choice }, installed }
}
export function workshopPanel(btn, icon) {
  const name = rides[id][0],
    kit = garageState().kit,
    locked = rideLocked(id)
  const isRide = save.ride === id
  const chosen = setupFor(id)[category] === choice
  const part = parts[category][choice]
  const race = applyParts(raceSpec(save.runs, name, save.tune), id, kit)
  const cost = isRide
    ? fittedBefore(id, category, choice)
      ? 0
      : part[2]
    : owns('ride', id)
      ? 0
      : price('ride', id)
  const block = locked || (isRide && part[1] > save.level ? 'Win ' + part[1] : '')
  const confirm = block
    ? icon('lock') + block + (cost ? ' · ' + cash(cost) : '')
    : isRide
      ? chosen
        ? installed
          ? 'Installed!'
          : 'Equipped'
        : cost
          ? 'Buy & fit · ' + cash(cost)
          : 'Fit part'
      : cost
        ? 'Buy ride · ' + cash(cost)
        : 'Equip ride'
  const categories = Object.keys(parts)
    .map((k) =>
      btn(
        'parts:' + k,
        labels[k],
        category === k ? 'selected' : '',
        'aria-pressed="' + (category === k) + '"',
      ),
    )
    .join('')
  const choices = parts[category]
    .map(([label, unlock], i) => {
      const paint = category === 'paint'
      const tint = paint ? paintFor(id, { paint: i }) : ''
      const text = paint ? '<span style="background:' + tint + '"></span>' : label
      return btn(
        'sample:' + i,
        text,
        (paint ? 'swatch ' : '') + (choice === i ? 'marked' : ''),
        'aria-pressed="' + (choice === i) + '" title="' + label + '" aria-label="' + label + '"',
      )
    })
    .join('')
  return (
    '<div class="garage"><div class="fleetNav">' +
    btn('browse:-1', icon('chevron-left'), '', 'aria-label="Previous ride"') +
    '<div><b>' +
    name +
    '</b><small>' +
    specs[id].capacity +
    ' cargo · ' +
    (isRide && seats(id)
      ? btn('seating', seats(id) + ' crew' + (seatUpgrade(id) ? ' +1' : '') + ' ›', 'seat-link')
      : seats(id) + ' crew' + (seatUpgrade(id) ? ' (+1)' : '')) +
    ' · ' +
    (isRide ? 'Active ride' : owns('ride', id) ? 'Owned' : cash(price('ride', id))) +
    '</small></div>' +
    btn('browse:1', icon('chevron-right'), '', 'aria-label="Next ride"') +
    '</div>' +
    '<div id="turntable"><span>Drag to rotate</span></div>' +
    '<div class="performance"><b>' +
    Math.round(race.speed * 3.6) +
    ' km/h</b><b>+' +
    Math.round((race.handling - 1) * 100) +
    '% steering</b><b>' +
    race.lives +
    ' hearts</b></div>' +
    '<div class="parts">' +
    categories +
    '</div><div class="samples">' +
    choices +
    '</div>' +
    '<div class="fitSummary"><div><b>' +
    part[0] +
    '</b><small>' +
    (!isRide ? specs[id].detail : category === 'paint' ? 'Paint for this ride only' : part[3]) +
    '</small>' +
    (!block && cost > save.money
      ? '<small class="missing">' + cash(cost - save.money) + ' more needed</small>'
      : '') +
    '</div>' +
    btn(
      isRide ? 'fit' : 'takeRide',
      confirm,
      'play',
      block || cost > save.money || (isRide && chosen) ? 'disabled' : '',
    ) +
    '</div></div>'
  )
}
