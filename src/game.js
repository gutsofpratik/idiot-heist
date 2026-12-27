import { animateParts } from './bodywork'
import { Reel } from './reel'
import { makeBase, baseStep, baseAction } from './clubhouse'
import { blowCover, perks } from './undercover'
import * as C from 'cannon-es'
import { T, light, renderSetup, mat } from './art'
import { reactPose } from './civilians'
import { typePose } from './hacker'
import { venueStep } from './venues'
import { lock } from './puzzles'
import {
  valueOf,
  atCar,
  deliveries,
  canGrabLoot,
  load,
  animateLoad,
  loadView,
  cargoBay,
  updateBay,
} from './loading'
import { fire } from './cannons'
import { caught } from './police'
import { arrive, arrivalStep, enter } from './arrival'
import { crewPose } from './gestures'
import { victoryStep } from './victory'
import { crashStep, cell } from './arrest'
import { cash, save, rand, rides, specs, team } from './progression'
import { build, spill } from './world'
import { actor, pose, dist, fall, move, clamp, recover } from './actors'
import { prop, remove, updateItems, grab, drop, burst } from './objects'
import { cue, say, reply } from './dialogue'
import { panic, command, updateCrew, orders } from './crew'
import { trigger, updateEvents } from './events'
import { fx, hush, foley, sound } from './audio'
import { escape, animateEscape, endEscape } from './escape'
import { renderWorld } from './motion'
import { ride, driveStep } from './getaway'
let setup
const vec = new T.Vector3()
export class Game {
  constructor(ui, intro = false, base = false) {
    this.ui = ui
    setup ??= renderSetup()
    Object.assign(this, setup)
    this.scene = new T.Scene()
    this.hemi = light(this.scene)
    this.world = new C.World({ gravity: new C.Vec3(0, -19, 0), allowSleep: true })
    this.world.solver.iterations = 13
    this.world.broadphase = new C.SAPBroadphase(this.world)
    this.world.defaultContactMaterial.friction = 0.012
    this.floor = new C.Material('architecture')
    this.shoes = new C.Material('slippers')
    this.world.addContactMaterial(
      new C.ContactMaterial(this.shoes, this.floor, { friction: 0, restitution: 0 }),
    )
    this.world.defaultContactMaterial.restitution = 0.14
    this.roller = new C.Material({ friction: 0.002, restitution: 0.29 })
    this.world.addContactMaterial(
      new C.ContactMaterial(this.roller, this.floor, { friction: 0.001, restitution: 0.12 }),
    )
    Object.assign(this, {
      walls: [],
      actors: [],
      items: [],
      spills: [],
      bits: [],
      impacts: [],
      deck: [],
      keys: new Set(),
      stage: save.index,
      index: save.index % 9,
      phase: 'heist',
      open: false,
      time: 0,
      orderTime: 0,
      chat: 6,
      nextEvent: rand(6, 10),
      shake: 0,
      yaw: 0,
      pitch: 0.302,
      zoom: 6,
      order: '',
      noticeTime: 0,
      toolTime: 0,
      talking: 0,
      ice: 0,
      disco: 0,
      low: 0,
      step: 0,
      stats: { time: 0, cash: 0, chaos: 0, accidents: 0, teamwork: 0, screams: 0, rescues: 0 },
      vehicle: rides[save.ride][0],
      capacity: specs[save.ride].capacity,
      cargo: [],
      deliveries: [],
      reduced: save.reduced,
    })
    this.me = actor(this, 'You', 0, 7.75)
    if (base) {
      makeBase(this)
      this.view()
      this.last = performance.now()
      this.frame(this.last)
      return
    }
    this.reel = new Reel()
    this.undercover = !!perks[save.look]
    this.crew = team().map((n, i) =>
      actor(this, n, [-2.1, 2.1, -3.31, 3.31, -1.26][i], [6.9, 7.21, 5.02, 5.02, 4.42][i]),
    )
    this.driver = this.crew.find((a) => a.name === 'Jimmy') || this.me
    this.riders = this.crew.map((a) => (a === this.driver ? this.me : a))
    this.leader = this.crew.find((a) => a.name === 'Steve')
    for (const a of this.crew) a.face = rand(-1, 1)
    build(this)
    this.refreshRide()
    this.lock = lock(Math.min(120, save.runs + 1))
    if (!save.runs) this.nextEvent = 17
    this.loaded = 0
    this.bankLimit = save.bonusFrom ? 120 : 60
    this.policeTime = this.bankLimit
    this.notice(
      save.bonusFrom
        ? save.bonusFrom + ' earned +60s • 2:00 on the clock!'
        : this.tip || '60s • Unlock, load up and get out!',
      3,
    )
    if (intro && !this.reduced) arrive(this)
    else if (!save.arrest) cue(this, 'start')
    this.last = performance.now()
    this.frame(this.last)
  }
  disposeScene() {
    this.scene.traverse((o) => {
      if (o.isInstancedMesh) o.dispose()
      if (o.isLight) o.dispose?.()
    })
    this.scene.clear()
  }
  dispose() {
    cancelAnimationFrame(this.raf)
    this.camera.clearViewOffset()
    this.disposeScene()
    hush()
    this.renderer.renderLists.dispose()
  }
  refreshRide() {
    this.ride?.removeFromParent()
    this.ride = ride(this.scene, this.vehicle)
    this.bay = this.ride.doors ? cargoBay(this.ride) : null
    this.ride.position.set(0, 0, this.bay ? 15.67 : 14.55)
    this.ride.rotation.y = Math.PI
  }
  notice(s, t = 2) {
    this.message = s
    this.noticeTime = t
  }
  drop(a, toss) {
    drop(this, a, toss)
  }
  unlock() {
    if (this.open || this.lock.slot !== this.lock.rounds.length) return
    if (this.undercover && save.look === 8) this.stats.cash += 750
    this.undercover = false
    this.open = true
    sound('vault')
    this.world.removeBody(this.door)
    this.ui.dismissPuzzle()
    this.notice(this.crew.length ? 'Vault unlocked!' : 'Vault unlocked! E to grab cash', 3.5)
    fx(166, 866, 0.75, 'triangle', 0.55)
    burst(this, this.door.position, 32, true)
    cue(this, 'bag', true)
    if (this.leader) say(this, this.leader, 'Press 5 to send us for loot. Meet us at the exit!', true)
    if (this.rideAway > 0) {
      this.rideAway = 0
      this.refreshRide()
    }
    if (this.sideLock) this.smash()
  }
  smash() {
    if (this.broken || !this.open) return
    this.broken = true
    this.panel.visible = false
    this.world.removeBody(this.weak)
    this.stats.chaos += 24
    burst(this, this.weak.position, 50)
    panic(this, this.weak.position)
  }
  answer(n) {
    const puzzle = this.lock
    if (this.open || this.timedPanel !== 'puzzle' || this.phase !== 'heist') return
    const question = puzzle.rounds[puzzle.slot]
    if (question.key === n) {
      if (question.helper && question.discussion.pick === n) this.stats.teamwork++
      else if (question.helper) this.stats.overruled = (this.stats.overruled || 0) + 1
      puzzle.slot++
      fx(300 + puzzle.slot * 90, 720, 0.16)
      if (puzzle.slot === puzzle.rounds.length) this.unlock()
    } else {
      if (question.discussion?.pick === n) {
        question.recheck = true
        question.helper = null
        question.discussion = null
      }
      this.ui.dismissPuzzle()
      const excused = this.undercover && save.look === 6
      blowCover(this)
      if (excused) {
        this.notice('Badge used! Try again with E', 2)
        return
      }
      this.disco = 3
      fall(this, this.me, 0, 7, 5, true)
      cue(this, 'alarm', true)
      this.notice('Wrong answer! Try again', 2)
    }
  }
  get ready() {
    return this.loaded > 0 && atCar(this) && !this.loading && !this.me.holding?.loot
  }
  depart() {
    if (this.phase === 'heist' && this.ready && !this.paused) {
      deliveries(this, 1) // Settle any loot already tossed into the vehicle before the cutscene.
      escape(this)
    }
  }
  nearest() {
    const a = this.me,
      p = a.p
    if (this.loading) return
    if (this.open && a.holding?.loot && atCar(this))
      return { kind: 'load', label: 'Load ' + (a.holding.type === 'bag' ? 'cash bag' : 'gold bar') }
    if (a.holding) return { kind: 'drop', label: 'Drop ' + a.holding.type }
    if (!this.open && dist(p, { x: 0, z: -6.64 }) < 2.96)
      return { kind: 'vault', label: 'Solve vault • Level ' + this.lock.level }
    if (!this.broken && dist(p, { x: 7.2, z: -7.2 }) < 2.95)
      return this.open
        ? { kind: 'wall', label: 'Smash the panel' }
        : { kind: 'vault', side: true, label: 'Solve service lock' }
    const down = this.crew.find((b) => b.fall > 0 && dist(b.p, p) < 2.48)
    if (down) return { kind: 'help', down, label: 'Help ' + down.name }
    let best = 2.38,
      result
    for (let i of this.items) {
      if (i.held || i.dead || (!this.open && (i.loot || i.p.z < -8)) || Math.abs(i.p.y - p.y) > 2.25) continue
      const d = dist(i.p, p) - (i.loot ? 0.45 : 0)
      if (d < best) {
        best = d
        if (i.loot && !canGrabLoot(this)) {
          result = { kind: 'full', label: this.loaded === this.capacity ? 'Cargo full' : 'Last slots in use' }
          continue
        }
        result = {
          kind: 'item',
          item: i,
          label:
            'Grab ' +
            (i.loot ? (i.type === 'bag' ? 'cash bag' : 'gold bar') + ' · ' + cash(valueOf(this, i)) : i.type),
        }
      }
    }
    return result
  }
  interact() {
    const n = this.nearest(),
      a = this.me
    if (!n) {
      this.notice('Get closer to grab', 1.25)
      return
    }
    if (n.kind === 'full') {
      this.notice(n.label + ' · Return to your ride', 1.5)
      return
    }
    if (n.kind === 'load') {
      load(this)
      return
    }
    if (n.kind === 'vault') {
      this.sideLock = !!n.side
      this.ui.show('puzzle')
    }
    if (n.kind === 'wall') this.smash()
    if (n.kind === 'help') {
      recover(this, n.down)
      this.stats.rescues++
      say(this, n.down, 'fall', true)
    }
    if (n.kind === 'drop') drop(this, a, false)
    if (n.item) {
      grab(a, n.item)
      fx(230, 461, 0.2)
      if (n.item.loot) {
        cue(this, 'exit', true)
        this.notice('Carry it to your ride!', 1.8)
        if (save.level >= 3) this.spinUntil = this.time + 0.62
        if (!this.reduced)
          this.turn = Math.round((this.yaw - Math.PI) / (2 * Math.PI)) * Math.PI * 2 + Math.PI
      }
    }
  }
  action(k) {
    if (this.phase === 'base') return baseAction(this, k)
    if (this.phase === 'arrival' && k === ' ' && !this.paused) return enter(this)
    if (this.phase === 'victory' && k === ' ' && !this.paused) return this.finish()
    if (this.phase === 'drive' && k === 'f') return fire(this)
    if (this.phase === 'crash' && k === ' ' && !this.paused) return cell(this)
    if (this.phase === 'cinematic' && k === ' ' && !this.paused) {
      endEscape(this)
      return
    }
    if (this.paused || this.phase !== 'heist') return
    if (k === '5') return command(this, orders[4])
    if (this.loading || this.me.fall) return
    if (k === 'g') {
      this.depart()
      return
    }
    const a = this.me
    if (k === 'e') this.interact()
    if (k === 'v') {
      const dest = this.target()
      const theta = Math.atan2(a.p.x - dest.x, a.p.z - dest.z) - this.yaw
      const angle = this.yaw + Math.atan2(Math.sin(theta), Math.cos(theta))
      if (this.reduced) this.yaw = angle
      else this.turn = angle
    }
    if (k === 'r') fall(this, a, Math.sin(a.face) * 4, Math.cos(a.face) * 4)
    if (k === ' ' && a.p.y < 0.68) {
      a.body.velocity.y = 7.3
      fx(185, 580, 0.22)
    }
    if (k === 'f') {
      blowCover(this)
      if (a.holding) {
        drop(this, a, true)
        fx(550, 87, 0.27)
      } else if (!this.broken && dist(a.p, { x: 7.2, z: -7.2 }) < 3) {
        if (this.open) this.smash()
        else this.notice('Solve the service lock with E')
      } else this.blast(2.6, 8)
    }
    if (k === 'q' && this.toolTime <= 0) {
      this.toolTime = save.tool === 3 ? 9 : 4
      fx(336, 178, 0.43, 'sawtooth', 0.18)
      if (save.tool === 0) {
        blowCover(this)
        this.blast(5.8, 11)
        panic(this, a.p)
      }
      if (save.tool === 1) this.blast(7, -8)
      if (save.tool === 2) a.body.velocity.y = 12
      if (save.tool === 3) trigger(this)
    }
    if ('1234'.includes(k) && k.length === 1) command(this, orders[+k - 1])
  }
  blast(range, force) {
    const p = this.me.p
    for (let i of [...this.items, ...this.crew]) {
      const d = dist(p, i.p)
      if (d < range && !i.held) {
        const amp = force / Math.max(d, 0.35),
          x = (i.p.x - p.x) * amp,
          z = (i.p.z - p.z) * amp
        i.body.wakeUp()
        if (i.name) {
          if (force > 0) fall(this, i, x, z, 4)
        } else {
          i.body.velocity.set(x, 4, z)
          i.source = this.me
        }
      }
    }
    burst(this, p, 7)
    fx(175, 42, 0.21)
  }
  collisions() {
    for (const { item: i, other: b, power } of this.impacts) {
      if (i.loot && !canGrabLoot(this)) continue
      if (i.held || i.dead || i.immune > 0) continue
      const a = b.actor
      if (
        a &&
        ((power > 5.7 && a !== i.source) ||
          (power > 4.1 && ['cone', 'parcel', 'robot', 'chair'].includes(i.type) && Math.random() < 0.4))
      ) {
        fall(this, a, i.body.velocity.x, i.body.velocity.z)
        if (!a.player) say(this, a, 'fall')
      }
      if (b === this.weak && power > 4 && i.source === this.me) this.smash()
      if (power < 5.4 || i.loot) continue
      i.immune = 0.55
      this.stats.chaos += 3
      fx(rand(116, 300), 45, 0.2, 'triangle')
      if (power > 6.4 && --i.hits <= 0 && !['duck', 'ball', 'robot'].includes(i.type)) {
        if (i.source === this.me) blowCover(this)
        this.stats.chaos += 6
        if (i.type === 'cooler') spill(this, i.p.x, i.p.z)
        if (i.type === 'snack')
          for (let k = 0; k < 4; k++) prop(this, 'cake', i.p.x + rand(-1, 1), i.p.z + rand(-1, 1), 2)
        burst(this, i.p, i.type === 'printer' ? 49 : 15, i.type === 'cake')
        remove(this, i)
        panic(this, i.p)
        if (i.source?.name === 'Kevin') this.stats.teamwork++
      }
    }
    this.impacts = []
  }
  target() {
    if (!this.open && save.route === 'service') return { x: 7.2, y: 2.86, z: -6.93, label: 'Service lock' }
    if (!this.open) return { x: 0, y: 3.05, z: -6.6, label: 'Vault' }
    const bag = this.items
      .filter((i) => i.loot && !i.held && !i.dead)
      .sort(
        (a, b) =>
          Number(b.type === 'bag') - Number(a.type === 'bag') || dist(a.p, this.me.p) - dist(b.p, this.me.p),
      )[0]
    if (
      !canGrabLoot(this) ||
      !bag ||
      this.me.holding?.loot ||
      this.loading ||
      (this.loaded && this.policeTime < 7)
    )
      return { x: 0, y: 2.7, z: 12, label: 'Getaway' }
    return { ...bag.p, y: bag.p.y + 1, label: bag.type === 'bag' ? 'Cash' : 'Gold' }
  }
  draw(elapsed) {
    if (this.phase !== 'drive' && this.phase !== 'crash' && this.phase !== 'jail') {
      const time = this.film?.t ?? this.time
      animateParts(this.car || this.ride, time, this.film?.shot ? 1 : 0.08)
    }
    renderWorld(this, elapsed)
    if (!this.paused) this.reel?.capture(this, elapsed)
  }
  // The bank deadline keeps running while a quiz or order menu holds the world still.
  advanceBank(dt) {
    const before = Math.ceil(this.policeTime)
    this.policeTime = Math.max(0, this.policeTime - dt)
    if (this.policeTime < 0.00001) this.policeTime = 0
    if (Math.ceil(this.policeTime) < before && before <= 11) fx(390, 246, 0.15)
    this.hand.rotation.z = (this.policeTime * Math.PI) / 30
    if (this.policeTime > 0) return true
    if (this.timedPanel) this.ui.closeTimed()
    // A toss already started at the vehicle counts, even if the animation is still playing.
    if (this.loading) animateLoad(this, 1)
    if (this.open && atCar(this)) deliveries(this, 1)
    if (this.ready) this.depart()
    else
      caught(
        this,
        !this.open
          ? 'Time ran out at the lock'
          : !this.loaded
            ? 'No loot loaded in time'
            : 'Missed the getaway',
      )
    return false
  }
  panelTick(dt) {
    if (!this.timedPanel || this.phase !== 'heist') return
    this.time += dt
    if (this.advanceBank(dt)) this.ui.updateTimed(this, dt)
  }
  frame = (now) => {
    const elapsed = clamp((now - this.last) * 0.001, 0, 0.1)
    this.last = now
    if (this.timedPanel) this.panelTick(elapsed)
    else if (!this.paused && this.phase !== 'results') {
      this.step += elapsed
      while (this.step >= 1 / 60 && !this.paused && this.phase !== 'results') {
        this.step -= 1 / 60
        this.tick(1 / 60)
      }
      if (this.phase === 'heist' || this.phase === 'base') this.view()
      this.draw(elapsed)
      this.ui.render(this)
    }
    this.raf = requestAnimationFrame(this.frame)
  }
  tick(dt) {
    if (this.phase === 'arrival') return arrivalStep(this, dt)
    if (this.phase === 'cinematic') {
      animateEscape(this, dt)
      return
    }
    if (this.phase === 'victory') return victoryStep(this, dt)
    if (this.phase === 'crash') return crashStep(this, dt)
    this.time += dt
    this.noticeTime -= dt
    this.talking -= dt
    this.chat -= dt
    this.toolTime -= dt
    if (this.talking <= 0) this.speaker = null
    const key = (k) => Number(this.keys.has(k)),
      x = key('d') - key('a') + key('arrowright') - key('arrowleft'),
      z = key('s') - key('w') + key('arrowdown') - key('arrowup')
    if (this.phase === 'base') return baseStep(this, x, z, key('shift') ? 8 : 5.52, dt)
    if (this.phase === 'jail') return
    if (this.phase === 'drive') {
      foley(this, dt, true)
      driveStep(this, dt, x)
      updateItems(this, dt)
      return
    }
    const a = this.me,
      p = a.p
    if (this.open) {
      deliveries(this, dt)
      updateBay(this, dt)
    }
    if (!this.advanceBank(dt)) return
    if (this.loading) {
      animateLoad(this, dt)
      this.shake = 0
      return
    }
    if (this.turn != null) {
      this.yaw += (this.turn - this.yaw) * dt * 5
      if (Math.abs(this.turn - this.yaw) < 0.01) this.turn = null
    }
    const sin = Math.sin(this.yaw),
      cos = Math.cos(this.yaw)
    move(this, a, x * cos + z * sin, z * cos - x * sin, key('shift') ? 8 : 5.52, dt)
    foley(this, dt, false)
    reply(this)
    updateCrew(this, dt)
    if (!this.reduced)
      this.traffic.forEach((cab, i) => (cab.position.x = ((this.time * 6.27 + i * 24) % 72) - 36))
    updateEvents(this, dt)
    venueStep(this, dt)
    if (this.open) {
      this.vault.position.y = Math.min(7.3, this.vault.position.y + dt * 5)
      const turn = clamp((this.vault.position.y - 2.05) / 3.4, 0, 1)
      if (!this.reduced) this.handle.rotation.z = Math.PI * (1 - (1 - turn) ** 3)
      for (const { lamp, green } of this.signals) {
        green.material = mat('#13535c')
        lamp.material = mat(this.reduced || Math.sin(this.time * 6) > 0 ? '#ff344c' : '#ae263d')
      }
    }
    if (this.spring > 0 && p.z < -4.9 && p.z > -7.6 && Math.abs(p.x) < 2.34) {
      fall(this, a, 0, 9)
      this.spring = 0
    }
    this.world.step(dt)
    this.collisions()
    for (let b of this.actors) {
      if (b.p.y < -1 || Math.abs(b.p.x) > 12 || b.p.z < -14 || b.p.z > 14) {
        b.p.set(0, 0.6, 5)
        b.body.velocity.setZero()
      }
      pose(this, b, dt)
      crewPose(this, b)
      if (b.reaction) reactPose(this, b)
      if (b.typing && !b.fall) typePose(b, this.reduced ? 0 : this.time, this.desk.error && !this.desk.ready)
      if (b === a && this.spinUntil > this.time && !this.reduced)
        b.torso.rotation.y = (this.spinUntil - this.time) * 10.134
    }
    updateItems(this, dt)
    this.shake = Math.max(0, this.shake - dt)
  }
  view() {
    if (this.loading && !this.reduced) {
      loadView(this)
      return
    }
    const p = this.me.p,
      d = this.zoom,
      cos = Math.cos(this.yaw),
      sin = Math.sin(this.yaw)
    const y = Math.max(1.23, p.y + 0.82),
      height = Math.sin(this.pitch) * d
    const j = this.reduced ? 0 : this.shake
    let dx = sin * Math.cos(this.pitch) * d,
      dz = cos * Math.cos(this.pitch) * d
    // Shorten the chase arm against room boundaries and the vault facade.
    let t = 1
    for (const b of this.walls) {
      if (!b.world || b === this.gate || b.position.y <= 0 || b.shapes[0].halfExtents.y < 1.75) continue
      const { x, z, w, d: depth } = b.bounds
      const x1 = (x - w / 2 - p.x) / (dx || 0.00001),
        x2 = (x + w / 2 - p.x) / (dx || 0.00001),
        z1 = (z - depth / 2 - p.z) / (dz || 0.00001),
        z2 = (z + depth / 2 - p.z) / (dz || 0.00001)
      const enter = Math.max(Math.min(x1, x2), Math.min(z1, z2))
      if (enter >= 0 && enter <= Math.min(Math.max(x1, x2), Math.max(z1, z2)))
        t = Math.min(t, Math.max(0.06, enter - 0.05))
    }
    this.camera.position.set(
      p.x + dx * t + rand(-j, j),
      clamp(y + height + (1 - t) * 1.95 + rand(-j, j), 0.48, 7.23),
      p.z + dz * t,
    )
    this.ride.visible = this.camera.position.z < 12.2
    if (this.phase === 'base') {
      this.ride.visible = dist(this.camera.position, this.ride.position) > 2.12
      for (const a of this.residents) a.root.visible = dist(a.p, this.camera.position) > 1.17
    }
    const aim = Math.min(1.3, 0.5 + t * 1.2)
    this.camera.lookAt(p.x - sin * aim, y - 0.13, p.z - cos * aim)
    this.camera.updateMatrixWorld()
  }
  project(p) {
    vec.set(p.x, p.y, p.z).project(this.camera)
    return { x: (vec.x + 1) * 50, y: (1 - vec.y) * 50, behind: vec.z > 1 || vec.z < -1 }
  }
  finish() {
    if (this.phase !== 'victory') return
    this.film = null
    this.phase = 'results'
    fx(330, 1280, 0.73)
    this.ui.results(this)
  }
}
