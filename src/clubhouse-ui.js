import { vaultStock } from './loot'
import { jobCard, taskInfo } from './errands'
import { chatLine } from './chats'
import { nearby } from './clubhouse'
import { bossRoute } from './undercover'
import { stageName, save, roster, team, cash, rides, seats, looks, owns, price } from './progression'
import { applyParts } from './workshop'
import { raceSpec, raceRows } from './race'
import { speak } from './audio'

export function baseHud(g, put, $) {
  const n = nearby(g)
  const task = taskInfo(g)
  put('place', task ? save.errand.name + ' · Side quest' : 'The hideout')
  put('objective', task ? task.label : stageName(save.index))
  put(
    'clock',
    task
      ? save.errand.step +
          '/' +
          task.n +
          ' · ' +
          Math.ceil(Math.hypot(task.x - g.me.p.x, task.z - g.me.p.z)) +
          ' m · +60s'
      : save.bonusFrom
        ? '2:00 · +60s earned'
        : rides[save.ride][0] + ' · ' + team().length + '/' + seats() + ' crew',
  )
  put('cash', cash(save.money))
  put('cargo', 'Banked')
  put('hints', 'WASD  Move   ·   Drag to look   ·   E  Interact   ·   V  Face map')
  $('prompt').hidden = !n
  if (n) put('prompt', 'E   •   ' + n.label)
  $('message').hidden = g.noticeTime <= 0
  put('message', g.message || '')
}

export function planning(btn, row, icon) {
  const crew = team()
  const stock = vaultStock(save.index)
  const race = applyParts(raceSpec(save.runs, rides[save.ride][0], save.tune), save.ride)
  const pickups = raceRows(race, bossRoute()).filter((r) => r.pickup).length
  const choices = (action, options) =>
    '<div class="flex route">' +
    options
      .map(([id, label]) => btn(action + ':' + id, label, save[action] === id ? 'selected' : ''))
      .join('') +
    '</div>'
  const body =
    row(
      '<div><b>' +
        stageName(save.index) +
        '</b><small>' +
        stock.bags +
        ' bags · ' +
        stock.bars +
        ' gold · ' +
        cash(stock.total) +
        ' in vault</small></div>',
      btn('location', icon('map-pin') + 'Change'),
    ) +
    row(
      '<div><b>' +
        rides[save.ride][0] +
        ' · ' +
        looks[save.look][0] +
        '</b><small>' +
        (seats()
          ? crew.length + '/' + seats() + ' crew · ' + (crew.join(' / ') || 'No crew assigned')
          : 'Solo job') +
        '</small></div>',
      btn('manage', 'Loadout'),
    ) +
    '<small>' +
    (save.bonusFrom
      ? '2:00 bank time · +60s from ' + save.bonusFrom
      : save.errand
        ? '1:00 bank time · Finish ' + save.errand.name + '’s side quest for +60s'
        : '1:00 bank time · Talk to a teammate for a +60s side quest') +
    '</small>' +
    '<h3>Entry objective</h3>' +
    choices('route', [
      ['vault', 'Vault door'],
      ['service', 'Service lock'],
    ]) +
    '<small>' +
    (crew.includes('Jimmy') ? 'Jimmy drives · Automatic steering' : 'You drive · Manual steering') +
    '</small>' +
    '<h3>Getaway · Race ' +
    race.level +
    '</h3>' +
    choices('chase', [
      ['auto', 'Story'],
      ['standard', 'Standard'],
      ['boss', 'Boss'],
    ]) +
    '<p><b>' +
    race.distance +
    ' m · ' +
    pickups +
    ' power-ups · +' +
    Math.round((race.handling - 1) * 100) +
    '% steering</b><br>' +
    (bossRoute()
      ? 'Boss route · Cross the drawbridge and dodge the helicopter spotlight. Watch for sliding barriers.'
      : 'City route · Dodge orange barriers. Blue shields block one lane behind you.') +
    '</p>'
  return { title: 'Plan the heist', body, footer: btn('start', icon('play') + 'Start heist', 'play') }
}
export function conversation(g, btn, icon) {
  const name = g.contact,
    data = roster[name],
    active = team().includes(name)
  const line = g.thanks || chatLine(name, g.reply)
  speak(name, line)
  const locked = data.unlock > save.level
  return {
    title: name,
    body:
      '<div class="bio" style="--c:' +
      data.color +
      '"><span class="head"></span><b>' +
      data.role +
      ' · ' +
      (active
        ? 'On crew'
        : locked
          ? 'Available after win ' + data.unlock
          : owns('crew', name)
            ? 'Hired'
            : 'Hire for ' + cash(price('crew', name))) +
      '</b></div>' +
      '<p class="chatline">“' +
      line +
      '”</p><div class="flex">' +
      btn('ask:1', 'Any advice?') +
      btn('ask:2', 'Tell me a story') +
      '</div>' +
      jobCard(g, btn),
    footer:
      btn(
        'manage',
        icon('users-round') +
          (active
            ? 'Train or swap'
            : locked
              ? 'Crew roster'
              : seats()
                ? owns('crew', name)
                  ? 'Assign seat'
                  : 'Recruit'
                : 'Choose ride'),
        'play',
      ) + btn('close', 'See you'),
  }
}
