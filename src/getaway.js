import { T, group, box, ball, cyl, sign, ring, ink, gold, batch, blob, light } from './art'
import { bossRoute } from './undercover'
import { bridge, bossSetup, bossStep, patrolJump } from './boss'
import { finishGate, victory } from './victory'
import { prepareDriver, steerJimmy, chaseNotice } from './driver'
import { seatCrew, passengers } from './passengers'
import { mount, cannonStep } from './cannons'
import { skyline, cityBlock, lightRoute } from './districts'
import { trafficCar, moveTraffic, trafficHit } from './traffic'
import { raceSpec, raceRows } from './race'
import { pickup, collect } from './powerups'
import { chaseCamera } from './roadblocks'
import { pursuit, chase, caught } from './police'
import { addBodywork, animateParts } from './bodywork'
import { setupFor, paintFor, applyParts } from './workshop'
import { rand, pick, save, rides } from './progression'
import { clamp } from './actors'
import { burst } from './objects'
import { fx } from './audio'
const glass = new T.MeshStandardMaterial({
  color: '#77d7ff',
  transparent: true,
  opacity: 0.14,
  roughness: 0.21,
  depthWrite: false,
  side: T.DoubleSide,
})
function pane(o, x, y, z, w, h, d) {
  const window = box(o, glass, x, y, z, w, h, d)
  window.castShadow = false
}
function cabin(o, c, id) {
  const cream = id === 5 ? ink : id === 6 ? '#47516b' : id === 10 ? '#42b8cb' : '#fff5df'
  box(o, c, 0, 0.677, 0, 2.39, 0.49, 4.12, 0.17)
  box(o, c, 0, 1.125, -1.65, 2.37, 0.63, 0.8, 0.13)
  box(o, c, 0, 1.16, 1.092, 2.39, 0.812, 1.92, 0.12)
  box(o, cream, 0, 1.95, 1.098, 2.31, 1.49, 1.91, 0.175)
  box(o, cream, 0, 2.57, 0.32, 2.32, 0.28, 3.48, 0.117)
  box(o, ink, 0, 1.64, 0.145, 2.1, 1.61, 0.065)
  box(o, ink, 0, 1.29, -1.27, 2.13, 0.34, 0.21, 0.061)
  pane(o, 0, 1.95, -1.305, 2.05, 1, 0.038)
  o.doors = {}
  o.wheel = ring(o, ink, -0.52, 1.49, -1.109, 0.246, 0.042)
  o.wheel.rotation.x = -0.45
  box(o, ink, 0, 1.07, -2.059, 1.2, 0.298, 0.052, 0.026)
  for (const y of [0.99, 1.07, 1.15]) box(o, '#7e8798', 0, y, -2.09, 1.08, 0.026, 0.022)
  box(o, ink, 0, 0.586, -2.02, 2.43, 0.187, 0.21, 0.06)
  sign(o, 'OOPS', 0, 0.696, -2.136, 0.665, 0.204, gold, ink, Math.PI)
  for (const s of [-1, 1]) {
    box(o, cream, s * 1.07, 1.97, -1.31, 0.135, 1.13, 0.16, 0.052)
    box(o, ink, s * 0.53, 0.98, -0.39, 0.92, 0.23, 0.91, 0.1)

    const door = group(o, s * 1.124, 0, -1.25)
    o.doors[s] = door
    box(door, c, 0, 1.159, 0.707, 0.144, 0.706, 1.409, 0.062)
    box(door, cream, 0, 1.51, 0.707, 0.119, 0.116, 1.41, 0.028)
    box(door, cream, 0, 1.99, 1.377, 0.119, 0.994, 0.092, 0.023)
    pane(door, 0, 1.99, 0.696, 0.027, 0.894, 1.29)
    box(door, ink, s * 0.092, 1.311, 1.16, 0.082, 0.091, 0.241, 0.038)
    box(door, ink, s * 0.174, 1.662, 0.119, 0.344, 0.061, 0.082)
    box(door, ink, s * 0.31, 1.764, 0.119, 0.22, 0.274, 0.103, 0.052)
  }
}
export function ride(scene, type, kit) {
  const id = rides.findIndex(([name]) => name === type)
  kit ??= setupFor(id)
  const o = group(scene),
    turbo = id === 4,
    c = paintFor(id, kit)
  o.bodyColor = c
  const bike = type === 'Bike',
    cart = type === 'Cart'
  if (!bike && !cart) {
    cabin(o, c, id)
    if (turbo) {
      for (const s of [-1, 1]) {
        box(o, '#49ffdb', s * 0.27, 2.6, 0.28, 0.21, 0.062, 3.57)
        box(o, ink, s * 0.76, 2.73, 1.68, 0.13, 0.38, 0.19)
        cyl(o, ink, s * 0.68, 0.38, 2.16, 0.157, 0.49).rotation.x = Math.PI / 2
        cyl(o, '#46f8ff', s * 0.68, 0.38, 2.41, 0.117, 0.03).rotation.x = Math.PI / 2
        box(o, '#49ffdb', s * 1.166, 1.4, 1.28, 0.04, 0.08, 1.61)
      }
      box(o, '#49ffdb', 0, 2.94, 1.7, 2.51, 0.14, 0.62, 0.05)
    }
    for (let s of [-1, 1]) {
      box(o, ink, s * 0.544, 1.939, 2.05, 1.1, 1.12, 0.08)
      box(o, gold, s * 0.88, 0.96, -2.034, 0.44, 0.28, 0.07, 0.029)
      box(o, '#ff8e33', s * 0.86, 0.89, 2.065, 0.34, 0.287, 0.093)
      if (![5, 6, 7, 8].includes(id))
        sign(
          o,
          id >= 9 ? type.toUpperCase() : turbo ? 'TURBO EXPRESS' : 'TOTALLY LEGAL',
          s * 1.17,
          1.93,
          1.08,
          1.55,
          0.413,
          c,
          'white',
          (s * Math.PI) / 2,
        )
    }
    box(o, ink, 0, 0.51, 2.04, 2.41, 0.21, 0.21, 0.056)
    sign(o, 'OOPS', 0, 0.92, 2.08, 0.8, 0.31, gold, ink)
  } else {
    if (cart) {
      for (let s of [-1, 1]) {
        for (let i = 0; i < 9; i++)
          box(o, kit.paint ? c : '#bfd0e6', s * 0.61, 0.99, i * 0.21 - 0.86, 0.056, 1, 0.056)
        for (let j = 0; j < 4; j++) box(o, ink, s * 0.61, 0.62 + j * 0.26, 0, 0.05, 0.055, 2)
      }
      box(o, c, 0, 1.47, 0.99, 1.59, 0.11, 0.12)
      box(o, ink, 0, 0.51, 0, 1.34, 0.12, 1.76)
    } else {
      box(o, c, 0, 0.59, 0, 0.17, 0.18, 1.95)
      box(o, ink, 0, 1, -0.83, 0.14, 0.89, 0.15)
      box(o, ink, 0, 1.45, -0.83, 1, 0.12, 0.12)
    }
    if (bike) {
      box(o, c, 0, 0.85, 0.035, 0.108, 0.47, 0.108)
      box(o, ink, 0, 1.05, 0.04, 0.36, 0.109, 0.49, 0.05)
      for (const z of [-0.4, 0.4])
        box(o, c, 0, 0.744, z, 0.105, 0.112, 0.949).rotation.x = Math.sign(z) * 0.52
      box(o, ink, 0, 0.73, 0.876, 0.58, 0.12, 0.54)
      for (const s of [-1, 1]) {
        const pack = group(o, s * 0.446, 0.838, 0.667)
        box(pack, '#633a2b', 0, 0, 0, 0.57, 0.68, 0.91, 0.11)
        box(pack, kit.paint ? c : '#d88936', 0, 0.237, 0, 0.596, 0.27, 0.938, 0.079)
        for (const dz of [-0.26, 0.26]) {
          box(pack, ink, 0, 0.02, dz, 0.605, 0.71, 0.109, 0.03)
          box(pack, gold, s * 0.306, 0.109, dz, 0.047, 0.158, 0.139)
        }
        sign(pack, '$', 0, -0.02, 0.465, 0.37, 0.38, 'transparent', gold)
        sign(pack, '$', s * 0.299, -0.039, 0, 0.347, 0.36, 'transparent', gold, (s * Math.PI) / 2)
      }
    }
  }
  o.wheels = []
  for (let x of bike ? [0] : [-1, 1])
    for (let z of id === 6 ? [-1, 0.265, 1] : [-1, 1]) {
      const big = id === 5 || id === 9
      const w = group(o, x * (cart ? 0.54 : 1.1), big ? 0.506 : 0.37, z * (bike || cart ? 0.83 : 1.31))
      if (big) w.scale.setScalar(1.33)
      w.rotation.z = 1.57
      o.wheels.push(w)
      for (const s of [-1, 1]) box(w, ink, 0, s * (bike ? 0.083 : 0.189), 0.117, 0.047, 0.013, 0.133)
      cyl(w, ink, 0, 0, 0, 0.39, bike ? 0.147 : 0.34)
      cyl(w, '#b3c2d6', 0, 0, 0, 0.214, bike ? 0.16 : 0.36)
    }
  addBodywork(o, id, kit, c)
  blob(o, 3.7)
  return o
}
export function seat(g, vehicle, side) {
  const a = g.driver
  vehicle.driver = a
  a.root.visible = true
  a.hiding.visible = false
  vehicle.add(a.root)
  if (vehicle.wheel) vehicle.wheel.position.x = side * 0.52

  a.root.scale.setScalar(0.815)
  a.root.position.set(vehicle.doors ? side * 0.52 : 0, vehicle.doors ? 0.76 : 0.74, vehicle.doors ? -0.48 : 0)
  a.root.rotation.set(0, Math.PI, 0)
  a.torso.rotation.set(0.055, 0, 0)
  a.torso.position.set(0, 0, 0)
  a.head.rotation.set(0, 0, 0)
  a.shadow.visible = false
  for (let i = 0; i < 4; i++)
    a.limbs[i].rotation.set(i % 2 ? -0.96 : -1.44, 0, i % 2 ? 0 : i < 2 ? 0.16 : -0.16)
}
export function drive(g) {
  g.items = []
  g.policeTime = 0
  g.talking = 0
  g.speaker = null
  g.keys.clear()
  g.disposeScene()
  g.scene = new T.Scene()
  light(g.scene)
  g.scene.fog = new T.Fog('#9ee4ff', 19, 78)
  g.phase = 'drive'
  g.bits = []
  skyline(g)
  const r = group(g.scene)
  g.boss = bossRoute(g.index)
  g.race = applyParts(raceSpec(g.lock.level - 1, g.vehicle, save.tune), save.ride)
  g.race.reach = save.mods.scoop ? 2.48 : 1.83
  g.maxLives = g.race.lives
  g.grip = 0
  g.finishLine = g.race.distance
  const end = g.finishLine + 64
  if (g.boss) bridge(r, end)
  else box(r, '#515c78', 0, -0.161, (52 - end) / 2, 16, 0.32, end + 52)
  finishGate(r, -g.finishLine)
  batch(r)
  // Cull whole blocks beyond the fog on long routes.
  g.blocks = []
  let street
  for (let i = -5; i <= Math.ceil(end / 5); i++) {
    if ((i + 5) % 18 === 0) {
      if (street) batch(street)
      street = group(g.scene)
      g.blocks.push({ o: street, d: i * 5 })
    }
    const r = street
    for (let s of [-1, 1]) {
      if (g.boss && i >= 27 && i <= 31) continue
      box(r, '#ffefbe', s * 1.93, 0.02, -i * 5, 0.135, 0.04, 2.67)
      if (g.boss && i >= 13 && i <= 37) continue
      cityBlock(g, r, i, s)
    }
  }
  batch(street)
  g.car = ride(g.scene, g.vehicle)
  seat(g, g.car, -(g.film?.side || 1))
  seatCrew(g, g.car)
  if (!g.bay) for (const o of g.cargo) g.car.add(o)
  g.steer = 0
  g.distance = 0
  g.obstacles = []
  g.wobble = 0
  pursuit(g)
  mount(g)
  let previous
  for (const row of raceRows(g.race, g.boss)) {
    const z = -row.distance
    const lane = pick([-4, 0, 4].filter((x) => g.race.level < 3 || x !== previous))
    previous = lane
    if (row.traffic) {
      trafficCar(g, lane, row.distance, Math.floor(row.distance / 17) % 4)
    } else {
      const o = group(g.scene, lane, 0, z)
      for (const s of [-1, 1]) {
        box(o, ink, s * 0.96, 0.41, 0, 0.18, 0.82, 0.36)
        box(o, '#ff5118', s * 0.96, 1.51, 0, 0.25, 0.25, 0.25, 0.07)
      }
      box(o, '#ff510e', 0, 0.84, 0, 2.41, 1.12, 0.6, 0.09)
      for (let j = -1; j <= 1; j++)
        box(o, '#fff4dd', j * 0.74, 0.84, 0.308, 0.29, 1.06, 0.04).rotation.z = -0.41
      g.obstacles.push({ o, type: 'barrier' })
    }
    if (row.pickup) pickup(g, row.pickup, pick([-4, 0, 4].filter((x) => x !== lane)), z + 5)
  }
  if (g.boss) bossSetup(g)
  if (g.driver !== g.me) prepareDriver(g)
  chaseNotice(g)
  fx(80, 230, 0.56, 'triangle')
  driveStep(g, 0, 0)
}
export function driveStep(g, dt, dx) {
  const o = g.car,
    p = o.position
  dx = clamp(dx, -1, 1)
  // Inertia varies with the vehicle and the weight of the haul.
  g.grip = Math.max(0, g.grip - dt)
  const steering = g.race.handling * (g.grip > 0 ? 1.22 : 1)
  const agility = ((g.vehicle === 'Bike' ? 25 : g.vehicle === 'Cart' ? 19 : 18) - g.loaded * 0.59) * steering
  const lateralSpeed = 9.65 * Math.sqrt(steering)
  if (g.driver !== g.me) dx = steerJimmy(g, agility, lateralSpeed)
  g.steer += (dx - g.steer) * (1 - Math.exp(-dt * agility))
  p.x = clamp(p.x + g.steer * dt * lateralSpeed, -5.04, 5.04)
  if (Math.abs(p.x) >= 5.04) g.steer = 0
  g.distance += dt * g.race.speed
  p.z = -g.distance
  o.rotation.y = -g.steer * 0.21
  for (const wheel of o.wheels) wheel.rotation.set(0, -g.distance / 0.39, Math.PI / 2, 'ZXY')
  if (!g.reduced) {
    g.driver.torso.rotation.z = 0.19 * g.steer
    if (g.driver !== g.me) g.driver.head.rotation.y = -0.52 * g.steer
    if (o.wheel) o.wheel.rotation.z = -g.steer * 0.8
    o.position.y = 0.015 * Math.sin(g.distance * 2.3)
  }
  g.wobble = Math.max(0, g.wobble - dt)
  o.rotation.z =
    g.wobble && !g.reduced ? Math.sin(g.time * 30) * 0.12 : g.steer * (g.vehicle === 'Bike' ? -0.18 : 0.061)
  animateParts(o, g.chaseTime, 1, g.wobble)
  passengers(g, o, g.chaseTime)
  if (g.boss) {
    bossStep(g, dt)
    if (g.phase !== 'drive') return
  }
  lightRoute(g)
  chaseCamera(g)
  for (const block of g.blocks) block.o.visible = block.d < g.distance + 88 && block.d > g.distance - 126
  for (const obj of g.obstacles) {
    const b = obj.o
    b.visible = !obj.hit && -b.position.z > g.distance - 30 && -b.position.z < g.distance + 84
    if (!b.visible) continue
    if (obj.type === 'traffic') moveTraffic(g, obj)
    else if (obj.type !== 'barrier' && !g.reduced) b.position.y = 0.21 * Math.sin(g.time * 3.6)
    if (
      !obj.hit &&
      Math.abs(b.position.z - p.z) < (obj.type === 'traffic' ? 3.37 : 2.18) &&
      Math.abs(b.position.x - p.x) <
        (obj.type === 'barrier' ? 2.24 : obj.type === 'traffic' ? 1.95 : g.race.reach)
    ) {
      obj.hit = true
      if (obj.type === 'barrier') {
        g.stats.chaos += 14
        caught(g, 'Crashed into a roadblock', b)
        return
      }
      if (obj.type === 'traffic') {
        trafficHit(g, obj)
        if (g.phase !== 'drive') return
      } else collect(g, obj)
    }
  }
  cannonStep(g, dt)
  chase(g, dt)
  if (g.boss) patrolJump(g)
  if (g.phase === 'drive' && g.distance >= g.finishLine) victory(g)
}
