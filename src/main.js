import './style.css'
import { startJob as takeQuest, cancelJob } from './errands'
import { planning, conversation, baseHud } from './clubhouse-ui'
import { perks } from './undercover'
import './extras.css'
import { showReel } from './reel'
import './hud.css'
import { garageAction, garageState, workshopPanel } from './garage'
import { preview, stopPreview, turntable } from './hideout'
import { beginDiscussion, updateDiscussion } from './discussion'
import { Game } from './game'
import { orders } from './crew'
import { cell, reframeCell } from './arrest'
import { valueOf } from './loading'
import {
  repay,
  specs,
  team,
  seats,
  seatUpgrade,
  sitOut,
  purchase,
  upgrades,
  owns,
  price,
  equip,
  train,
  trainingPrice,
  tunePrice,
  tuneFleet,
} from './progression'
import { tiles } from './matching'
import './chase.css'
import {
  save,
  persist,
  looks,
  tools,
  rides,
  decorations,
  roster,
  names,
  stages,
  stageName,
  rideLocked,
  cash,
  clock,
  rank,
  complete,
} from './progression'
import { startAudio, sync, fx, hush } from './audio'
import { dist, clamp } from './actors'
import {
  createIcons,
  Play,
  UsersRound,
  Settings,
  Volume2,
  VolumeX,
  Maximize,
  X,
  Menu,
  MapPin,
  Lock,
  Pause,
  Clock,
  Flame,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  House,
  Trophy,
  Banknote,
  Star,
  Triangle,
  Circle,
  Square,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Hand,
  ChevronsUp,
  Megaphone,
  Wind,
  Shirt,
  Car,
  Check,
  Goal,
} from 'lucide'
const draw = () =>
  createIcons({
    icons: {
      Play,
      UsersRound,
      Settings,
      Volume2,
      VolumeX,
      Maximize,
      X,
      Menu,
      MapPin,
      Lock,
      Pause,
      Clock,
      Flame,
      ChevronLeft,
      ChevronRight,
      RotateCcw,
      House,
      Trophy,
      Banknote,
      Star,
      Triangle,
      Circle,
      Square,
      ArrowUp,
      ArrowDown,
      ArrowLeft,
      ArrowRight,
      Hand,
      ChevronsUp,
      Megaphone,
      Wind,
      Shirt,
      Car,
      Check,
      Goal,
    },
  })
const $ = (id) => document.getElementById(id),
  menu = $('menu'),
  hud = $('hud'),
  overlay = $('overlay')
const icon = (n) => '<i data-lucide="' + n + '"></i>',
  btn = (a, s, c = '', extra = '') =>
    '<button class="' + c + '" data-action="' + a + '" ' + extra + '>' + s + '</button>'
const key = (k) => '<kbd>' + k + '</kbd>'

const icons = ['megaphone', 'wind', 'chevrons-up', 'star']
let mapPage = 0
let game,
  panel = '',
  tab = 'team',
  swap = 0,
  unlocked

function menuState() {
  menu.querySelector('[data-action=mute]').innerHTML = icon(save.muted ? 'volume-x' : 'volume-2')
  menu.querySelector('[data-action=mute]').title = save.muted ? 'Enable audio' : 'Mute audio'
  menu.querySelector('[data-action=mute]').ariaLabel = save.muted ? 'Enable audio' : 'Mute audio'
  $('location').hidden = !save.level
  $('location').innerHTML = icon('map-pin') + stageName(save.index) + icon('chevron-right')
  draw()
}
function dismiss() {
  if (save.arrest) return
  overlay.classList.remove('jail')
  stopPreview()
  panel = ''
  overlay.hidden = true
  overlay.replaceChildren()
  if (game) {
    if (game.timedPanel) hush()
    game.timedPanel = null
    game.paused = false
    game.keys.clear()
    game.last = performance.now()
  }
}
function close() {
  if (panel === 'settings' && game) show('pause')
  else if (panel === 'custom') show('crew')
  else if (panel === 'location' && game?.phase === 'base') show('plan')
  else if (panel === 'crew' && game?.phase === 'base') {
    const prior = game
    openBase(prior)
    if (prior.backToPlan) show('plan')
  } else dismiss()
}
function openBase(previous) {
  if (save.arrest) return
  if (game?.phase === 'results' && save.index < stages - 1 && save.index < save.level) {
    save.index++
    persist()
  }
  dismiss()
  game?.dispose()
  menu.hidden = hud.hidden = true
  game = new Game(ui, false, true)
  if (previous) {
    game.me.p.copy(previous.me.p)
    game.yaw = previous.yaw
    game.pitch = previous.pitch
    game.zoom = previous.zoom
    game.view()
  }
  hud.hidden = false
  hud.className = 'club'
  hudLayout()
  ui.render(game)
}
function start(intro = true) {
  if (save.arrest) return show('jail')
  dismiss()
  game?.dispose()
  menu.hidden = hud.hidden = true
  startAudio()
  game = new Game(ui, intro)
  hud.hidden = false
  hud.className = ''
  hudLayout()
  ui.render(game)
}
function home() {
  dismiss()
  game?.dispose()
  game = null
  menu.hidden = false
  hud.hidden = true
  menuState()
}
function hudLayout() {
  hud.innerHTML = `<div class="mission"><small id="place"></small><b id="objective"></b><div id="clock"></div></div>
 <div id="topright"><div class="loot"><b id="cash"></b><small id="cargo"></small><div class="flex chaos">${icon('flame')} Chaos <span><i id="meter"></i></span></div></div>
 ${btn('pause', icon('pause'), 'square', 'aria-label="Pause"')}</div>
 <div id="alertBar" hidden><span id="alertLabel"></span><b id="alarm"></b></div>
 <button id="loadCrew" class="play" data-action="key:5" hidden><kbd>5</kbd> Send crew for cash</button>
 <button id="leave" class="play" data-action="key:g" hidden><kbd>G</kbd> Leave now</button>
 <button id="fire" class="play" data-action="key:f" hidden></button>
 <b id="quip" hidden></b><button id="skip" data-action="key: "><kbd>Space</kbd> Skip</button>
 <div id="team"></div><div id="marks"></div><div id="target"></div>
 <b id="message"></b><div id="caption"></div><div id="prompt"></div>
 <div id="hints">${key('WASD')} Move · Drag to look ${key('Space')} Jump ${key('F')} Push / Throw ${game.crew.length ? key('C') + ' Crew' : ''} ${key('R')} Flop</div>
 <button id="gear" data-action="key:q">${icon(icons[save.tool])}<span id="tool"></span>${key('Q')}</button>
 <div id="touch"><div class="pad">${['up', 'left', 'down', 'right'].map((d, i) => btn('hold:' + 'wasd'[i], icon('arrow-' + d), d)).join('')}</div><div class="actions">
 ${btn('key:c', icon('users-round'))}${btn('key: ', icon('chevrons-up'))}${btn('key:f', 'Toss')}${btn('key:e', icon('hand'), 'play')}</div></div>`
  if (!game.crew.length) hud.querySelector('[data-action="key:c"]').hidden = true
  const team = $('team'),
    marks = $('marks')
  for (const a of game.crew) {
    team.insertAdjacentHTML(
      'beforeend',
      `<div style="--c:${a.color}"><span class="head"></span><div><b>${a.name}</b><small id="s${a.name}"></small></div></div>`,
    )
    marks.insertAdjacentHTML('beforeend', `<span id="m${a.name}" style="color:${a.color}">${a.name}</span>`)
  }
  draw()
}
function put(id, s) {
  const e = $(id)
  if (e.textContent !== s) e.textContent = s
}
const ui = {
  show,
  station(p) {
    if (p.id === 'plan') return show('plan')
    if (p.id === 'chat') {
      game.contact = p.a.name
      game.thanks = p.thanks
      game.reply = 0
      return show('chat')
    }
    tab = p.id
    show('crew')
  },
  closeTimed: dismiss,
  updateTimed(g, dt) {
    const left = clock(Math.ceil(g.policeTime))
    put('alarm', left)
    put('bankTime', left)
    $('bankTime').parentElement.classList.toggle('urgent', g.policeTime <= 10)
    if (panel === 'puzzle' && g.crew.length) updateDiscussion(g, dt, $('jobs'))
  },
  dismissPuzzle() {
    if (panel === 'puzzle') dismiss()
  },
  bank(g) {
    unlocked = complete(g.stage, g.stats)
  },
  results() {
    hud.hidden = true
    show('results')
  },
  render(g) {
    if (!game || g !== game || g.phase === 'results') return
    if (g.phase === 'jail') return
    if (g.phase === 'base') return baseHud(g, put, $)
    hud.classList.toggle('cinematic', !!g.film)
    $('quip').hidden = !save.captions || !g.film?.subtitle
    if (g.film?.subtitle) put('quip', g.film.subtitle)
    if (g.film) return
    const driving = !!g.car
    const carrying = valueOf(g, g.me.holding)
    const danger = g.policeTime <= 10
    const remaining = g.loaded >= g.capacity ? 0 : g.items.filter((i) => i.loot && !i.held).length
    hud.classList.toggle('driving', driving)
    hud.classList.toggle('autoDrive', driving && g.driver !== g.me)
    hud.classList.add('alarm')
    hud.classList.toggle('loading', !!g.loading)
    put(
      'place',
      driving
        ? g.driver !== g.me
          ? 'Jimmy driving'
          : g.boss
            ? 'Boss chase'
            : 'Police chase'
        : stageName(g.stage),
    )
    put(
      'objective',
      driving
        ? 'Escape • ' + Math.max(0, Math.ceil(g.finishLine - g.distance)) + ' m'
        : g.loading
          ? 'Loading the ' + g.vehicle.toLowerCase()
          : carrying
            ? 'Load the ' + g.vehicle.toLowerCase()
            : !g.open
              ? save.route === 'service'
                ? 'Open service lock'
                : 'Open the vault'
              : !remaining || (danger && g.loaded)
                ? 'Get to the car'
                : g.loaded
                  ? 'Grab more or leave'
                  : 'Collect the loot',
    )
    put(
      'clock',
      driving
        ? 'Race ' +
            g.race.level +
            ' · ' +
            (g.grip > 0
              ? 'Grip ' + g.grip.toFixed(1) + 's'
              : 'Hits ' + (g.maxLives - g.lives) + ' / ' + g.maxLives)
        : g.open
          ? g.collecting
            ? 'Crew loading'
            : remaining && !g.loaded
              ? remaining + ' items left'
              : 'G at your ride to leave'
          : g.undercover
            ? 'In disguise'
            : 'Lock level ' + g.lock.level,
    )
    put('cash', cash(g.stats.cash))
    put(
      'cargo',
      g.vehicle +
        ' · ' +
        g.loaded +
        '/' +
        g.capacity +
        (carrying ? ' + ' + cash(carrying) : g.loaded >= g.capacity ? ' FULL' : ''),
    )
    $('alertBar').hidden = false
    $('alertBar').classList.toggle('urgent', driving ? !!(g.aim || g.air?.lock) && !g.cover : danger)
    $('alertBar').classList.toggle('protected', driving && g.cover > 0)
    put(
      'alertLabel',
      driving
        ? g.cover > 0
          ? 'Shield active'
          : g.air?.lock
            ? 'Spotlight'
            : g.aim
              ? 'Incoming fire'
              : 'Getaway health'
        : 'Get out in',
    )
    put(
      'alarm',
      driving
        ? g.cover > 0
          ? g.cover.toFixed(1) + 's'
          : g.aim || g.air?.lock
            ? g.driver === g.me
              ? 'DODGE!'
              : 'Incoming!'
            : '♥'.repeat(g.lives) + '♡'.repeat(g.maxLives - g.lives)
        : clock(Math.ceil(g.policeTime)),
    )
    $('loadCrew').hidden = !g.open || driving || !g.crew.length || !!g.collecting || !remaining || !!g.loading
    $('leave').hidden = !g.ready || driving || !!g.me.fall
    $('meter').style.width = Math.min(100, g.stats.chaos) + '%'
    $('message').hidden = g.noticeTime <= 0
    put('message', g.message)
    $('caption').hidden = !g.speaker || !save.captions || !!g.loading || driving
    if (g.speaker) put('caption', g.speaker + '  “' + g.line + '”')
    $('fire').hidden = !driving || !g.guns?.length
    if (driving) {
      if (g.guns.length) {
        put('fire', g.reload > 0 ? 'Refill · ' + g.reload.toFixed(1) + 's' : 'F · Fire foam')
        $('fire').disabled = g.reload > 0
      }
      put(
        'hints',
        g.driver !== g.me
          ? g.guns.length
            ? 'Jimmy steers  ·  F to fire foam'
            : 'Jimmy steers  ·  Buckle up!'
          : g.race.level > 1
            ? 'A / D Steer   ·   Blue blocks one lane   ·   Pink repairs' +
              (g.race.level > 2 ? '   ·   Green boosts grip' : '')
            : 'A / D  •  Steer     |     Orange crashes     |     Blue blocks one lane',
      )
      return
    }
    for (let a of g.crew) {
      put('s' + a.name, a.mode)
      const m = $('m' + a.name),
        u = g.project({ x: a.p.x, y: a.p.y + 1.93, z: a.p.z })
      m.style.left = u.x + '%'
      m.style.top = u.y + '%'
      m.hidden = u.behind || u.x < 3 || u.x > 97 || u.y < 16 || u.y > 82 || dist(g.me.p, a.p) > 12
    }
    const t = g.target(),
      u = g.project(t),
      e = $('target'),
      d = dist(t, g.me.p)
    e.hidden = d < 2.35
    const behind = u.behind || u.x < 3 || u.x > 97 || u.y > 96
    e.style.left = (behind ? 50 : clamp(u.x, 10, 90)) + '%'
    e.style.top = (behind ? 72 : clamp(u.y, 18, 73)) + '%'
    put('target', (behind ? '↶  ' : '') + t.label + '  ' + Math.ceil(d) + 'm')
    const n = g.nearest()
    $('prompt').hidden = !n || !!g.me.fall
    if (n) put('prompt', 'E   •   ' + n.label)
    put('tool', g.toolTime > 0 ? g.toolTime.toFixed(1) + 's' : tools[save.tool][0])
  },
}
const row = (a, b) => '<div class="row">' + a + b + '</div>'
function offer(action, verb, amount, blocked = false) {
  const short = amount - save.money
  const detail = short > 0 ? '<small>' + cash(short) + ' more needed</small>' : ''
  return btn(action, verb + ' ' + cash(amount) + detail, 'offer', blocked || short > 0 ? 'disabled' : '')
}
function seatOffer() {
  const key = seatUpgrade()
  if (!key) return ''
  const u = upgrades[key]
  return row(
    '<div><b>' +
      u.name +
      '</b><small>' +
      seats() +
      ' → ' +
      (seats() + 1) +
      ' crew seats · Hire separately</small></div>',
    offer('buy:' + key, 'Add seat', u.price),
  )
}
function crew() {
  const cols = [
    ['team', 'Crew', 'users-round'],
    ['look', 'Outfit', 'shirt'],
    ['tool', 'Gadget', 'megaphone'],
    ['ride', 'Ride', 'car'],
    ['base', 'Hideout', 'house'],
  ]
  let s =
    '<div class="flex tabs">' +
    cols.map(([k, label, n]) => btn('tab:' + k, icon(n) + label, tab === k ? 'selected' : '')).join('') +
    '</div>'
  if (['look', 'ride', 'base'].includes(tab)) s += '<div id="preview"></div>'
  if (tab === 'ride')
    s +=
      '<div class="worklink"><div><b>' +
      rides[save.ride][0] +
      '</b><small>Color · Tires · Engine · Armor</small></div>' +
      btn('custom', 'Customize', 'play') +
      '</div>' +
      (seats()
        ? '<div class="seat-summary">' +
          row(
            '<b>' + team().length + ' / ' + seats() + ' crew seats filled</b>',
            btn('tab:team', 'Assign crew'),
          ) +
          seatOffer() +
          '</div>'
        : '')
  if (tab === 'team') {
    const activeTeam = team()
    swap = Math.min(swap, Math.max(0, activeTeam.length - 1))
    if (seats()) {
      const full = activeTeam.length === seats()
      const expandable = seatUpgrade()
      s +=
        '<div class="seat-summary"><div class="seat-title"><b>' +
        rides[save.ride][0] +
        '</b><span>' +
        activeTeam.length +
        ' / ' +
        seats() +
        ' crew seats</span></div>'
      s +=
        '<div class="seat-row">' +
        Array.from({ length: seats() }, (_, i) => {
          const name = activeTeam[i]
          return name
            ? btn(
                'slot:' + i,
                '<i style="background:' + roster[name].color + '"></i>' + name,
                full && i === swap && seats() < 5 ? 'selected' : '',
                !full || seats() === 5 ? 'disabled' : '',
              )
            : '<span>Open</span>'
        }).join('') +
        '</div>'
      s +=
        '<small>' +
        (!full
          ? 'Hire or assign a teammate below to fill the next seat.'
          : seats() === 5
            ? 'Everyone’s aboard.'
            : 'Select a seat to swap. The next recruit replaces ' + activeTeam[swap] + '.') +
        '</small>'
      if (activeTeam.includes('Jimmy'))
        s += row(
          '<div><b>Jimmy drives</b><small>Automatic steering' +
            (save.mods.foam ? ' · You fire foam' : '') +
            '</small></div>',
          btn('sitOut', 'Bench Jimmy'),
        )
      s += seatOffer()
      if (!expandable && seats() < 5) s += row('<b>Need more seats?</b>', btn('tab:ride', 'Upgrade ride'))
      s += '</div>'
    } else {
      s +=
        '<p>' +
        (save.level
          ? 'Buy a ride with passenger seats before hiring your crew.'
          : 'Clear the first bank to put the bike and recruits on sale.') +
        '</p>'
      if (save.level) s += btn('tab:ride', 'Visit garage', 'play')
    }
    for (const [name, a] of Object.entries(roster)) {
      const active = activeTeam.includes(name),
        locked = a.unlock > save.level,
        lvl = save.training[name] || 0
      s += row(
        `<div class="bio" style="--c:${a.color}"><span class="head"></span><div><b>${name} · ${a.role}</b><small>${a.blurb}</small></div></div>`,
        locked
          ? btn('', icon('lock') + ' Win ' + a.unlock, '', 'disabled')
          : active
            ? lvl >= (save.level >= 7 ? 4 : 2)
              ? btn('', 'Max', '', 'disabled')
              : offer('train:' + name, 'Train', trainingPrice(name))
            : owns('crew', name)
              ? btn('swap:' + name, 'Assign', '', seats() ? '' : 'disabled')
              : offer('swap:' + name, 'Hire', price('crew', name), !seats()),
      )
    }
  } else {
    const field = tab === 'base' ? 'decor' : tab
    const options = Array.from({ look: looks, tool: tools, ride: rides, base: decorations }[tab].entries())
    if (tab === 'look') {
      s += '<small>Disguises keep staff calm until you cause trouble or open the vault.</small>'
      options.sort(([a], [b]) => Number(!!perks[b]) - Number(!!perks[a]))
    }
    for (const [i, data] of options) {
      const [label, info] = data,
        unlock = data.at(-1)
      s += row(
        '<div class="bio" style="--c:' +
          info +
          '">' +
          (tab === 'look'
            ? '<span class="head"></span>'
            : icon(tab === 'tool' ? icons[i] : tab === 'base' ? 'house' : 'car')) +
          '<div><b>' +
          label +
          '</b><small>' +
          (tab === 'tool'
            ? info
            : tab === 'ride'
              ? specs[i].detail +
                ' · ' +
                specs[i].capacity +
                ' loot · ' +
                seats(i) +
                ' crew' +
                (seatUpgrade(i) ? ' (+1 available)' : '') +
                (save.level < unlock ? ' · ' + cash(price(field, i)) : '')
              : tab === 'look'
                ? perks[i] || ''
                : '') +
          '</small></div></div>',
        (tab === 'ride' ? rideLocked(i) : save.level < unlock)
          ? btn('', icon('lock') + ' Win ' + unlock, '', 'disabled')
          : !owns(field, i)
            ? offer('equip:' + i, 'Buy', price(field, i))
            : btn(
                'equip:' + i,
                save[field] === i ? 'Equipped' : 'Equip',
                save[field] === i ? 'selected' : '',
              ),
      )
    }
  }
  if (tab === 'ride') {
    s += '<h3>Garage upgrades</h3>'
    const available = save.tune < save.runs
    s += row(
      '<div><b>Fleet tune · ' +
        save.tune +
        ' / ' +
        save.runs +
        '</b><small>Sharper steering and quicker cannon reloads. One tune unlocks per escape.</small></div>',
      available ? offer('tune', 'Buy', tunePrice()) : btn('tune', 'Win again', '', 'disabled'),
    )
    for (const [id, u] of Object.entries(upgrades)) {
      if (u.ride != null) continue
      const locked = save.level < u.level
      const req =
        id === 'twin' && !save.mods.foam
          ? 'Buy foam first'
          : u.ride != null && !owns('ride', u.ride)
            ? 'Buy ' + rides[u.ride][0] + ' first'
            : ''
      s += row(
        '<div><b>' + u.name + '</b><small>' + u.info + '</small></div>',
        save.mods[id]
          ? btn('buy:' + id, 'Owned', 'selected', 'disabled')
          : locked || req
            ? btn('buy:' + id, locked ? icon('lock') + ' Win ' + u.level : req, '', 'disabled')
            : offer('buy:' + id, 'Buy', u.price),
      )
    }
  }
  return s
}
function askCrew(name) {
  if (panel !== 'puzzle') return
  beginDiscussion(game, name)
  $('jobs').nextElementSibling.textContent = 'Answer now or wait for a hint. The crew can be wrong!'
  ui.updateTimed(game, 0)
}
function show(which) {
  stopPreview()
  if (save.arrest && which !== 'jail') return
  panel = which
  overlay.hidden = false
  overlay.classList.toggle('jail', which === 'jail')
  if (game) {
    game.timedPanel = which === 'puzzle' || which === 'commands' ? which : null
    game.paused = true
    game.keys.clear()
    hush()
  }
  let title = '',
    body = '',
    footer = '',
    extra = ''
  if (which === 'crew') {
    title = tab === 'ride' ? 'Garage' : 'The crew'
    body = crew()
    extra = '<b class="balance">' + cash(save.money) + '</b>'
  }
  if (which === 'custom') {
    title = 'Workshop'
    extra = '<b class="balance">' + cash(save.money) + '</b>'
    body = workshopPanel(btn, icon)
  }
  if (which === 'plan') ({ title, body, footer } = planning(btn, row, icon))
  if (which === 'chat') ({ title, body, footer } = conversation(game, btn, icon))
  if (which === 'pause' && game.phase === 'base') {
    title = 'The hideout'
    body =
      '<p>Talk to any teammate for a side quest worth +60 seconds. Follow the green arrow and press E at each stop. Use the table to plan your getaway.</p>'
    footer = btn('resume', 'Resume', 'play') + btn('settings', 'Settings') + btn('home', 'Menu')
  } else if (which === 'pause') {
    title = 'Heist paused'
    body =
      (game.phase === 'drive'
        ? '<p>' +
          (game.driver === game.me
            ? 'Steer with A and D.'
            : 'Jimmy handles steering. Bench him in Crew for manual driving.') +
          ' Blue shields block shots and raise a gate in that lane. Pink kits repair one hit. Green boosts steering and reloads your cannons. One orange roadblock or losing all hearts lands you in jail.</p>'
        : '<p>You have ' +
          game.bankLimit +
          ' seconds from entry to solve the lock, load loot and reach your ride. The clock runs during crew discussions. Choose an answer at any time. Press E to grab and load loot, 5 to send your crew and G to leave.</p>') +
      controls()
    footer =
      btn('resume', icon('play') + 'Resume', 'play') +
      btn('settings', icon('settings') + 'Settings') +
      btn('start', 'Restart') +
      btn('home', 'Quit')
  }
  if (which === 'settings') {
    title = 'Settings'
    body =
      [
        ['music', 'Music'],
        ['effects', 'Sound effects'],
        ['captions', 'Dialogue captions'],
        ['speech', 'Read dialogue aloud'],
        ['large', 'Large HUD text'],
        ['motionBlur', 'Motion blur'],
        ['reduced', 'Reduce motion'],
        ['muted', 'Mute all'],
      ]
        .map(([k, l]) =>
          row(
            '<label for="' + k + '">' + l + '</label>',
            typeof save[k] === 'boolean'
              ? '<input id="' + k + '" type="checkbox" ' + (save[k] ? 'checked' : '') + '>'
              : '<input id="' + k + '" type="range" value="' + save[k] + '">',
          ),
        )
        .join('') + controls()
  }
  if (which === 'location') {
    title = 'Choose a heist'
    extra = '<b class="balance">' + save.level + ' / ' + stages + '</b>'
    const start = mapPage * 10
    body =
      '<div class="flex">' +
      btn(
        'page:' + (mapPage - 1),
        icon('chevron-left'),
        '',
        'aria-label="Previous levels" ' + (!mapPage ? 'disabled' : ''),
      ) +
      '<b>Levels ' +
      (start + 1) +
      ' – ' +
      (start + 10) +
      '</b>' +
      btn(
        'page:' + (mapPage + 1),
        icon('chevron-right'),
        '',
        'aria-label="More levels" ' + (start + 10 >= stages ? 'disabled' : ''),
      ) +
      btn('latest', 'Latest') +
      '</div>' +
      Array.from({ length: 10 }, (_, i) => i + start)
        .map((i) =>
          row(
            '<b>' +
              String(i + 1).padStart(2, '0') +
              ' &nbsp; ' +
              names[i % 9] +
              ((i + 1) % 3 === 0 ? ' · Boss' : '') +
              '</b>',
            btn(
              'map:' + i,
              save.level < i ? icon('lock') : 'Select',
              i === save.index ? 'selected' : '',
              save.level < i ? 'disabled' : '',
            ),
          ),
        )
        .join('')
  }
  if (which === 'commands') {
    title = 'Crew orders'
    body =
      (game.open
        ? '<p>Choose Load loot to send everyone for bags and gold. A new order cancels the job.</p>'
        : '<p>Unlock the vault to send the crew for loot.</p>') +
      orders
        .map((s, i) =>
          btn(
            'key:' + (i + 1),
            key(i + 1) + s,
            i === 4 ? 'order play' : 'order',
            i === 4 && (!game.open || game.loaded >= game.capacity) ? 'disabled' : '',
          ),
        )
        .join('')
  }
  if (which === 'puzzle') {
    const { slot, level, rounds } = game.lock
    const current = rounds[slot]
    title = game.sideLock ? 'Service lock' : 'Vault lock'
    title += ' · ' + level
    body =
      '<div class="tumblers">' +
      rounds
        .map(
          (q, i) =>
            '<span class="' +
            (i === slot ? 'current' : i < slot ? 'solved' : '') +
            '">' +
            icon(i < slot ? 'check' : 'lock') +
            '</span>',
        )
        .join('') +
      '</div>' +
      '<div class="quiz"><small>' +
      current.kind +
      ' &nbsp; • &nbsp; ' +
      (slot + 1) +
      ' of ' +
      rounds.length +
      '</small><h3>' +
      current.text +
      (current.tiles ? tiles(current.tiles) : '') +
      '</h3></div>' +
      '<div class="options">' +
      current.choices
        .map((c, i) =>
          btn('answer:' + (i + 1), key(i + 1) + '<span>' + (current.tiles ? tiles(c) : c) + '</span>'),
        )
        .join('') +
      '</div>' +
      (!game.crew.length
        ? '<p class="tip">Solo run · Choose the answer yourself.</p>'
        : '<div id="jobs"><b>Start discussion</b>' +
          game.crew
            .map((a) =>
              btn('assist:' + a.name, '<i style="background:' + a.color + '"></i>' + a.name, 'helper-button'),
            )
            .join('') +
          '</div>' +
          '<p class="tip">' +
          (game.leader || current.discussion
            ? 'Answer now or wait for a hint. The crew can be wrong!'
            : 'Ask the crew or answer now. Their guesses can be wrong!') +
          '</p>')
  }
  if (which === 'jail') {
    const { reason, amount, index = save.index } = save.arrest
    title = 'Busted!'
    body =
      '<h3>' +
      reason +
      '</h3><p>' +
      (amount
        ? 'Return ' + cash(amount) + ' from this run to free the crew.'
        : 'The crew got caught empty-handed.') +
      '</p><div class="retry-level">' +
      icon('map-pin') +
      stageName(index) +
      ' · Lock ' +
      Math.min(stages, save.runs + 1) +
      '</div>'
    footer =
      btn('retry', icon('rotate-ccw') + (amount ? 'Return loot & retry' : 'Retry mission'), 'play') +
      btn('pay', amount ? 'Return loot & quit' : 'Back to menu')
    hud.hidden = true
  }
  if (which === 'results') {
    title = game.stage === stages - 1 ? 'Campaign complete!' : 'Heist complete!'
    const s = game.stats,
      r = rank(s)
    body =
      '<h2>' +
      icon('trophy') +
      ' ' +
      r.title +
      '</h2><div class="scores">' +
      [
        ['Loot', cash(s.cash)],
        ['Time', clock(s.time)],
        ['Items loaded', game.loaded],
        ['Police hits', s.hits],
        ['Power-ups collected', s.pickups || 0],
        ...(s.overruled ? [['Bad hints spotted', s.overruled]] : []),
        ...(game.boss ? [['Spotlights escaped', s.evaded || 0]] : []),
        ['Patrol cars stopped', game.stats.blocked || 0],
        ['Property chaos', s.chaos],
        ['Crew rescued', s.rescues],
        ['Accidents', s.accidents],
        ['Screams', s.screams],
        ['Teamwork', s.teamwork],
        ['Stupidity', r.stupid + '%'],
      ]
        .map(([label, n]) => row(label, '<b>' + n + '</b>'))
        .join('') +
      '</div>' +
      row('Total score', '<b>' + r.score.toLocaleString() + '</b>') +
      row('Personal best', '<b>' + save.best[game.stage].toLocaleString() + '</b>') +
      (game.stage === stages - 1
        ? '<p>All ' + stages + ' jobs cleared! Replay any level from the map.</p>'
        : '<p>A new fleet tune is for sale in the garage.</p>') +
      (unlocked ? '<p>New unlocks · ' + unlocked + '. Buy gear and hires at the hideout.</p>' : '')
    footer =
      btn('base', icon('house') + 'Hideout') +
      btn('start', icon('rotate-ccw') + 'Replay') +
      btn('home', 'Menu') +
      (game.stage < stages - 1 ? btn('next', 'Next heist ' + icon('chevron-right'), 'play') : '')
  }
  if ((which === 'results' || which === 'jail') && game.reel?.available())
    body =
      '<div class="flex">' +
      btn('watch', icon('play') + 'Chaos cam · Slow motion', 'highlight') +
      '</div>' +
      body
  if (game?.timedPanel)
    extra = '<div class="deadline">' + icon('clock') + '<span>Get out in</span><b id="bankTime"></b></div>'
  overlay.innerHTML =
    '<section role="dialog" aria-modal="true" aria-label="' +
    title +
    '"><header><h1>' +
    title +
    '</h1>' +
    extra +
    (!['results', 'jail'].includes(which) ? btn('close', icon('x'), 'square', 'aria-label="Close"') : '') +
    '</header>' +
    body +
    (footer ? '<footer>' + footer + '</footer>' : '') +
    '</section>'
  draw()
  if (which === 'puzzle' && game.leader) beginDiscussion(game, game.leader.name)
  if (game?.timedPanel) ui.updateTimed(game, 0)
  if (which === 'custom') turntable($('turntable'), garageState())
  if ($('preview')) preview($('preview'), tab)
}
function controls() {
  return (
    '<details><summary>Controls</summary>' +
    [
      ['Move / sprint', 'WASD / Shift'],
      ['Look / zoom', 'Drag / scroll'],
      ['Face objective', 'V'],
      ['Grab, drop, load or rescue', 'E'],
      ['Leave early at car', 'G'],
      game?.driver && game.driver !== game.me ? ['Driver', 'Jimmy'] : ['Steer in chase', 'A / D'],
      ['Fire purchased cannon', 'F'],
      ['Skip cinematic', 'Space'],
      ['Choose an answer', '1–4'],
      ['Throw or push', 'F'],
      ['Gadget', 'Q'],
      ['Jump / flop', 'Space / R'],
      ['Crew orders / Load loot', 'C / 5'],
      ['Pause', 'Esc'],
    ]
      .map(([a, b]) => row(a, key(b)))
      .join('') +
    '</details>'
  )
}
function settingChanged() {
  document.body.classList.toggle('large', save.large)
  if (game) game.reduced = save.reduced
  sync()
  persist()
}
overlay.oninput = (e) => {
  const o = e.target
  save[o.id] = o.type === 'checkbox' ? o.checked : +o.value
  settingChanged()
}
function input(k) {
  if (panel === 'puzzle' && ['1', '2', '3', '4'].includes(k)) {
    game.answer(+k)
    if (panel === 'puzzle') show('puzzle')
    return
  }
  if (panel === 'commands' && '12345'.includes(k)) dismiss()
  if (panel) return
  if (k === 'c' && game.phase === 'heist')
    game.crew.length ? show('commands') : game.notice('Solo run • No teammates yet')
  else game.action(k)
}
document.addEventListener('click', (e) => {
  const button = e.target.closest('button')
  if (!button) {
    if (e.target === overlay && !['results', 'jail'].includes(panel)) close()
    return
  }
  const [k, v] = button.dataset.action.split(':')
  if (k === 'watch') return showReel(game?.reel)
  if (panel === 'jail') {
    if (!save.arrest || (k !== 'retry' && k !== 'pay')) return
    repay()
    if (k === 'retry') start(false)
    else home()
    return
  }
  startAudio()
  fx(349, 501, 0.09)
  if (k === 'base') return openBase()
  if (panel === 'chat' && (k === 'takeJob' || k === 'cancelJob')) {
    if (k === 'takeJob') takeQuest(game)
    else cancelJob(game)
    return dismiss()
  }
  if (k === 'ask') {
    game.thanks = null
    game.reply = +v
    return show('chat')
  }
  if (k === 'manage') {
    game.backToPlan = panel === 'plan'
    tab = seats() ? 'team' : 'ride'
    swap = Math.max(0, team().indexOf(game.contact))
    return show('crew')
  }
  if (k === 'route' || k === 'chase') {
    save[k] = v
    persist()
    return show('plan')
  }
  if (k === 'location') mapPage = Math.floor(save.index / 10)
  if (k === 'page' || k === 'latest') {
    mapPage = k === 'latest' ? Math.floor(Math.min(stages - 1, save.level) / 10) : clamp(+v, 0, 11)
    return show('location')
  }
  if (['crew', 'settings', 'pause', 'location'].includes(k)) return show(k)
  if (k === 'assist') return askCrew(v)
  if (k === 'start') start(panel !== 'pause')
  if (k === 'home') home()
  if (k === 'next') {
    save.index++
    persist()
    start()
  }
  if (k === 'resume') dismiss()
  if (k === 'close') close()
  if (k === 'mute') {
    save.muted = !save.muted
    settingChanged()
    menuState()
  }
  if (k === 'full') {
    if (document.fullscreenElement) document.exitFullscreen()
    else document.documentElement.requestFullscreen?.().catch(() => {})
  }
  if (k === 'key' || k === 'answer') input(v)
  if (k === 'map') {
    if (+v >= stages || +v > save.level) return
    save.index = +v
    persist()
    if (game?.phase === 'base') return show('plan')
    dismiss()
    menuState()
  }
  if (panel === 'custom' && k === 'seating') {
    tab = 'team'
    return show('crew')
  }
  if ((panel === 'crew' && k === 'custom') || panel === 'custom') {
    if (garageAction(k, v)) show('custom')
    return
  }
  if (panel !== 'crew') return
  const scroll = overlay.querySelector('section').scrollTop
  if (k === 'sitOut') sitOut('Jimmy')
  else if (k === 'slot') swap = +v
  else if (k === 'tab') tab = v
  else if (k === 'buy') {
    if (!purchase(v)) return
  } else if (k === 'tune') {
    if (!tuneFleet()) return
  } else if (k === 'equip') {
    if (!equip(tab === 'base' ? 'decor' : tab, +v)) return
  } else if (k === 'train') {
    if (!train(v)) return
  } else if (k === 'swap') {
    if (!equip('crew', v, swap)) return
    swap = team().indexOf(v)
    if (game?.phase === 'base') game.contact = v
  } else return
  show('crew')
  if (k !== 'tab' && !(k === 'equip' && tab === 'ride')) overlay.querySelector('section').scrollTop = scroll
})
document.addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase()
  if (k === 'escape' || k === 'p') {
    if (e.repeat) return
    if (panel && !['results', 'jail'].includes(panel)) close()
    else if (game && !panel) show('pause')
    return
  }
  if (!game) return
  if (!panel) {
    if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) e.preventDefault()
    game.keys.add(k)
  }
  if (!e.repeat) input(k)
})
document.addEventListener('keyup', (e) => game?.keys.delete(e.key.toLowerCase()))
window.addEventListener('blur', () => {
  if (game?.timedPanel) dismiss()
  if (game && !panel && !save.arrest) show('pause')
})
let drag
const held = new Map()
hud.onpointerdown = (e) => {
  const b = e.target.closest('button')
  if (b?.dataset.action.startsWith('hold:')) {
    const k = b.dataset.action.at(-1)
    game.keys.add(k)
    held.set(e.pointerId, k)
    b.setPointerCapture(e.pointerId)
  } else if (!b) {
    drag = { x: e.clientX, y: e.clientY, id: e.pointerId }
    hud.setPointerCapture(e.pointerId)
  }
}
hud.onpointermove = (e) => {
  if (drag?.id !== e.pointerId || game.film) return
  game.turn = null
  game.yaw -= (e.clientX - drag.x) * 0.006
  game.pitch = clamp(game.pitch + (e.clientY - drag.y) * 0.005, -0.19, 1)
  drag.x = e.clientX
  drag.y = e.clientY
}
hud.onpointercancel = hud.onpointerup = (e) => {
  if (drag?.id === e.pointerId) drag = null
  game.keys.delete(held.get(e.pointerId))
  held.delete(e.pointerId)
}
hud.onwheel = (e) => (game.zoom = clamp(game.zoom + e.deltaY * 0.005, 3.5, 8.5))
menuState()
settingChanged()
if (save.arrest) {
  menu.hidden = true
  game = new Game(ui)
  cell(game)
}
// A paused jail still needs to redraw when a phone rotates.
window.addEventListener('resize', () =>
  requestAnimationFrame(() => {
    if (game?.phase === 'jail') reframeCell(game)
  }),
)
