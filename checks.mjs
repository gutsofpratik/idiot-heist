import { chromium } from 'playwright'
import { createServer } from 'vite'
import assert from 'node:assert/strict'
const server = await createServer({ server: { port: 5197, host: '127.0.0.1' } })
await server.listen()
let browser
try {
  browser = await chromium.launch({
    channel: process.env.BROWSER_CHANNEL || 'chrome',
    args: ['--enable-unsafe-swiftshader'],
  })
  const p = await browser.newPage({ viewport: { width: 1152, height: 688 } })
  const errors = []
  p.on('console', (m) => {
    if (m.type() === 'error') {
      console.log(m.text())
      errors.push(m.text())
    }
  })
  p.on('pageerror', (e) => {
    errors.push(e)
    console.error(e.stack)
  })
  // Inject a test clock and state access only in this isolated browser.
  await p.route('**/src/main.js*', async (route) => {
    const res = await route.fetch()
    const body =
      (await res.text()) +
      `
   let seed=135
   Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
   document.addEventListener('click',e=>{
     if(e.target.closest('[data-action="start"]'))seed=135
   },true)
   document.addEventListener('click',()=>{if(game)cancelAnimationFrame(game.raf)})
   window.getGame=()=>game
   window.testSave=save
   window.stepGame=frames=>{
    const g=game
    cancelAnimationFrame(g.raf)
    for(let i=0;i<frames&&!g.paused;i++)g.tick(1/60)
    if(g.phase==='heist')g.view()
    g.draw(frames/60)
    ui.render(g)
   }
  `
    await route.fulfill({ response: res, body })
  })
  await p.goto(server.resolvedUrls.local[0], { waitUntil: 'networkidle' })
  const step = (n) => p.evaluate((n) => stepGame(n), n)
  const pos = () =>
    p.evaluate(() => {
      const g = getGame()
      return { z: g.me.p.z, phase: g.phase, open: g.open, item: g.me.holding?.type }
    })
  const walk = async (key, n) => {
    await p.keyboard.down(key)
    await step(n)
    await p.keyboard.up(key)
  }
  const click = (k) =>
    p
      .locator('button[data-action="' + k + '"]:visible')
      .first()
      .click({ timeout: 4000 })
  const begin = async () => {
    await click('start')
    if (await p.evaluate(() => getGame().phase === 'arrival')) await p.keyboard.press('Space')
    assert.equal((await pos()).phase, 'heist')
  }
  await click('crew')
  await click('tab:look')
  assert.ok(await p.locator('[data-action="equip:1"]').isDisabled())
  await click('equip:0')
  await click('close')
  await click('settings')
  await p.locator('#muted').check()
  await click('close')
  await click('start')
  assert.equal((await pos()).phase, 'arrival')
  await step(98)
  assert.ok(await p.evaluate(() => getGame().me.root.parent === getGame().ride))
  await step(152)
  assert.ok(await p.evaluate(() => getGame().me.root.parent === getGame().scene))
  await step(201)
  assert.ok(await p.evaluate(() => getGame().time === 0 && getGame().policeTime === 60))
  await step(1)
  assert.equal((await pos()).phase, 'heist')
  console.log('Solo cart arrival and clock handoff passed')
  await step(120)
  if (process.env.SNAPS) await p.screenshot({ path: '.qa/lobby.jpg' })
  await walk('w', 181)
  assert.ok((await pos()).z < -4, 'Walking after idle')
  await p.keyboard.press('e')
  const snap = async (n) => {
    if (process.env.SNAPS) await p.screenshot({ path: '.qa/' + n + '.jpg', quality: 90 })
  }
  const solve = async () => {
    const order = await p.evaluate(() => getGame().lock.rounds.map((r) => r.key))
    for (let i of order) await p.keyboard.press(String(i))
    assert.equal((await pos()).open, true)
  }
  const atLock = await p.evaluate(() => getGame().policeTime)
  assert.ok(atLock < 56 && atLock > 54)
  await p.evaluate(() => getGame().panelTick(2))
  assert.equal(await p.locator('#bankTime').innerText(), '0:53')
  await snap('new-lock')
  assert.deepEqual(await p.evaluate(() => [getGame().vehicle, getGame().crew.length, getGame().capacity]), [
    'Cart',
    0,
    2,
  ])
  assert.equal(await p.locator('#jobs').count(), 0)
  assert.equal(await p.evaluate(() => getGame().items.filter((i) => i.loot).length), 3)
  await p.keyboard.press(String(await p.evaluate(() => getGame().lock.rounds[0].key)))
  await snap('shapes')
  assert.equal(await p.locator('.options svg').count(), 4)
  await click('answer:' + (await p.evaluate(() => getGame().lock.rounds[1].key)))
  assert.equal(await p.evaluate(() => getGame().policeTime), atLock - 2)
  assert.ok(await p.locator('#loadCrew').isHidden())
  await walk('w', 65)
  await p.keyboard.press('e')
  assert.equal((await pos()).item, 'bag')
  await step(86)
  await walk('w', 465)
  // The crew can bump into the carrier while running back.
  for (let retry = 0; retry < 4 && (await pos()).z <= 10.1; retry++) await walk('w', 100)
  assert.ok((await pos()).z > 10.1, JSON.stringify(await pos()))
  await snap('new-car')
  await p.keyboard.press('e')
  await step(28)
  assert.equal(await p.evaluate(() => !!getGame().loading), true)
  await snap('new-load')
  await step(34)
  assert.deepEqual(await p.evaluate(() => [getGame().stats.cash, getGame().loaded]), [1250, 1])
  await snap('new-loaded')
  // Move the player beside a second bag, then back to the trunk.
  const second = async () =>
    p.evaluate(() => {
      const g = getGame(),
        b = g.items.find((i) => i.type === 'bag')
      g.me.p.set(b.p.x, 0.46, b.p.z + 1)
      g.action('e')
      if (!g.me.holding?.loot) throw Error('second bag')
      g.me.p.set(0, 0.46, 11)
      g.action('e')
      stepGame(60)
    })
  await second()
  assert.deepEqual(await p.evaluate(() => [getGame().stats.cash, getGame().loaded]), [2500, 2])
  await p.evaluate(() => {
    const g = getGame(),
      b = g.items.find((i) => i.loot)
    g.me.p.set(b.p.x, 0.46, b.p.z)
    if (g.nearest()?.item?.loot) throw Error('Cart over capacity')
    g.me.p.set(0, 0.46, 11)
  })
  await p.keyboard.press('g')
  assert.equal((await pos()).phase, 'cinematic')
  const filmTime = await p.evaluate(() => getGame().time)
  let frame = 0
  for (const n of [15, 43, 76, 90, 107, 130, 151, 175, 199, 225, 250, 277, 309, 348]) {
    await step(n - frame - 1)
    await step(1)
    frame = n
    await snap('film' + n)
  }
  assert.equal(await p.evaluate(() => getGame().time), filmTime)
  assert.equal(await p.evaluate(() => getGame().me.root.parent === getGame().car), true)
  assert.equal(await p.evaluate(() => getGame().crew.every((a) => a.root.parent === getGame().car)), true)
  await step(51)
  assert.equal(await p.evaluate(() => getGame().lives), 3)
  assert.equal((await pos()).phase, 'drive')
  await snap('new-chase')
  // Deliberately drive into the first roadblock.
  await p.evaluate(() => {
    const g = getGame()
    g.car.position.x = g.obstacles[0].o.position.x
    stepGame(110)
  })
  assert.equal((await pos()).phase, 'crash')
  for (const t of [0.36, 0.87, 1.44, 2.72, 3.53, 4.61, 5.53, 6.56, 7.08, 7.72]) {
    await step(Math.round(t * 60) - Math.round((await p.evaluate(() => getGame().film.t)) * 60))
    await snap('bust' + Math.round(t * 100))
    if (t === 2.72) assert.equal(await p.evaluate(() => getGame().film.units.length), 4)
    if (t === 3.53) assert.equal(await p.evaluate(() => getGame().film.people.length), 1)
  }
  await step(27)
  await snap('new-jail')
  assert.deepEqual(
    await p.evaluate(() =>
      getGame()
        .actors.filter((a) => !a.visitor)
        .map((a) => a.name),
    ),
    ['You'],
  )
  assert.equal((await pos()).phase, 'jail')
  await p.keyboard.press('Escape')
  if (process.env.SNAPS) {
    for (const [width, height] of [
      [390, 844],
      [844, 390],
      [1440, 810],
      [600, 420],
    ]) {
      await p.setViewportSize({ width, height })
      await p.reload({ waitUntil: 'networkidle' })
      await snap('jail' + width)
    }
    await p.setViewportSize({ width: 1152, height: 688 })
  }
  await p.reload({ waitUntil: 'networkidle' })
  assert.deepEqual(
    await p.evaluate(() => [getGame().phase, testSave.arrest.amount, testSave.level, testSave.money]),
    ['jail', 2500, 0, 0],
  )
  await click('retry')
  assert.deepEqual(await p.evaluate(() => [testSave.arrest, testSave.returned]), [null, 2500])
  await step(1)
  assert.deepEqual(
    await p.evaluate(() => [getGame().lock.level, getGame().index, testSave.level, testSave.runs]),
    [1, 0, 0, 0],
  )
  console.log('Maths, riddles, manual loading, collision, jail, repayment and same-level retry passed')
  await p.keyboard.press('2')
  await step(950)
  assert.equal((await pos()).open, false)
  assert.equal(await p.evaluate(() => getGame().crew.some((a) => !!a.holding?.loot)), false)
  await p.evaluate(() => {
    const g = getGame()
    g.me.p.set(0, 0.46, -5.7)
    g.me.fall = 0
    g.action('e')
  })
  await solve()
  await second()
  await p.evaluate(() => {
    const g = getGame()
    g.policeTime = 1
    stepGame(59)
    if (g.phase !== 'heist') throw Error('early chase')
    stepGame(2)
  })
  assert.equal((await pos()).phase, 'cinematic')
  await p.keyboard.press('Space')
  assert.equal((await pos()).phase, 'drive')
  // Steer around the generated barriers and evade the marked shots.
  await p.evaluate(() => {
    const g = getGame()
    for (let i = 0; i < 2500 && g.phase === 'drive'; i++) {
      const next = g.obstacles.find((o) => o.type === 'barrier' && -o.o.position.z > g.distance - 2.3)
      // Commit to the safe side of a central roadblock before dodging shots.
      // Plan for shield pickups early enough to change two lanes.
      const xNow = g.car.position.x
      const shield =
        next && g.obstacles.find((o) => o.type === 'cover' && o.o.position.z === next.o.position.z + 5)
      const options = [-4, 0, 4].filter(
        (x) =>
          x !== next?.o.position.x &&
          (next?.o.position.x !== 0 || x * xNow >= 0 || -next.o.position.z - g.distance > 13),
      )
      const safe = options.filter((x) => !g.aim || g.cover > 0 || Math.abs(x - g.aim.x) > 1.65)
      const goal =
        shield && options.includes(shield.o.position.x)
          ? shield.o.position.x
          : (safe.length ? safe : options).sort((a, b) => Math.abs(a - xNow) - Math.abs(b - xNow))[0]
      const diff = goal - xNow
      g.keys.clear()
      if (Math.abs(diff) > 0.14) g.keys.add(diff < 0 ? 'a' : 'd')
      g.tick(1 / 60)
    }
  })
  assert.equal((await pos()).phase, 'victory')
  const payout = await p.evaluate(() => [testSave.level, testSave.money, testSave.runs])
  assert.deepEqual(payout, [1, 1250, 1])
  await step(114)
  await snap('drift')
  assert.equal(await p.evaluate(() => getGame().film.shot), 'skid')
  await step(72)
  const stopped = await p.evaluate(() => getGame().cops.map((c) => [c.car.position.z, c.car.rotation.y]))
  assert.ok(stopped.every(([z, y]) => z > -360 && Math.abs(y) > 1.2))
  await step(42)
  await snap('safe-zone')
  assert.deepEqual(
    await p.evaluate(() => getGame().cops.map((c) => [c.car.position.z, c.car.rotation.y])),
    stopped,
  )
  assert.ok(await p.evaluate(() => getGame().car.position.z < -240))
  await step(60)
  await snap('victory-wave')
  await step(75)
  assert.equal((await pos()).phase, 'results')
  assert.deepEqual(await p.evaluate(() => [testSave.level, testSave.money, testSave.runs]), payout)
  console.log('Safe zone, cruiser drift, crew exit and single payout passed')
  assert.equal(await p.evaluate(() => testSave.level), 1)
  assert.deepEqual(await p.evaluate(() => [testSave.ride, testSave.team, testSave.money]), [0, [], 1250])
  await click('home')
  await click('crew')
  await click('tab:ride')
  assert.ok(await p.locator('button[data-action="equip:1"]').isDisabled())
  await snap('saving')
  await click('close')
  await p.evaluate(() => {
    testSave.money = 11700
  })
  await click('crew')
  await click('tab:ride')
  await click('equip:1')
  assert.equal(await p.evaluate(() => testSave.money), 5200)
  await click('equip:0')
  await click('equip:1')
  assert.equal(await p.evaluate(() => testSave.money), 5200)
  await click('tab:team')
  await click('swap:Jimmy')
  assert.equal(await p.evaluate(() => testSave.money), 1200)
  assert.ok(await p.locator('button[data-action="train:Jimmy"]').isDisabled())
  await click('close')
  await begin()
  assert.deepEqual(
    await p.evaluate(() => [
      getGame().lock.level,
      getGame().vehicle,
      getGame().crew.length,
      getGame().capacity,
    ]),
    [2, 'Bike', 1, 4],
  )
  await step(12)
  assert.equal((await pos()).phase, 'heist')
  await p.keyboard.press('Escape')
  await click('home')
  await p.reload({ waitUntil: 'networkidle' })
  assert.deepEqual(await p.evaluate(() => [testSave.level, testSave.muted, testSave.look]), [1, true, 0])
  assert.ok(await p.evaluate(() => testSave.owned['crew:Jimmy'] && testSave.owned['ride:1']))
  await p.evaluate(() => {
    testSave.money += 9500
  })
  await click('crew')
  await click('train:Jimmy')
  await click('tab:ride')
  await click('buy:rack')
  assert.equal(await p.evaluate(() => testSave.money), 1700)
  await snap('garage')
  await click('close')
  await begin()
  await step(1)
  console.log('NPC restrictions, timer, escape, unlock, training and recruitment passed')
  const report = await p.evaluate(async () => {
    const { events } = await import('/src/events.js')
    const g = getGame(),
      run = []
    for (const [name, fn] of events) {
      fn(g)
      for (let i = 0; i < 60; i++) g.tick(1 / 60)
      if (g.actors.some((a) => !Number.isFinite(a.p.x + a.p.y + a.p.z))) throw Error(name)
      run.push(name)
    }
    return run.length
  })
  console.log(report, 'events passed')
  await p.keyboard.press('Escape')
  await click('home')
  for (let index = 0; index < 9; index++) {
    await p.evaluate((index) => {
      testSave.index = index
      testSave.owned['crew:Kevin'] = true
      testSave.team = ['Jimmy', 'Kevin']
    }, index)
    await begin()
    await step(22)
    if (process.env.SNAPS) await p.screenshot({ path: '.qa/level' + index + '.jpg' })
    await p.evaluate(() => {
      const g = getGame(),
        m = g.me
      m.p.set(7, 0.55, -5.7)
      g.action('e')
      if (g.broken || g.open || !g.weak.world || !g.paused) throw Error('panel bypass')
      for (const q of g.lock.rounds) g.answer(q.key)
      if (!g.broken || !g.open || g.weak.world) throw Error('panel lock')
      m.p.set(0, 0.5, 1)
      const o = g.items.find((i) => i.type === 'chair')
      o.p.set(0, 0.5, 1.98)
      g.action('e')
      if (!m.holding) throw Error('grab')
      g.action('f')
      if (m.holding) throw Error('throw')
      g.action('r')
      if (m.parts.length !== 4) throw Error('ragdoll')
      stepGame(125)
      if (m.parts.length) throw Error('recovery')
      stepGame(240)
    })
    await p.keyboard.press('Escape')
    await click('home')
  }
  console.log('All nine scenes, panel, grab/throw and ragdoll recovery passed')
  // Keep the car stationary in its lane for the incoming-fire damage test.
  await click('crew')
  await click('tab:team')
  await click('sitOut')
  await click('close')
  const banked = await p.evaluate(() => testSave.money)
  const openLock = async () => {
    await begin()
    await step(10)
    await p.evaluate(() => {
      const g = getGame()
      g.me.p.set(0, 0.46, -5.7)
      g.action('e')
    })
    await solve()
  }
  await openLock()
  await second()
  await p.keyboard.press('g')
  await step(20)
  await click('key: ')
  assert.equal((await pos()).phase, 'drive')
  await p.evaluate(() => {
    const g = getGame()
    if (g.car.driver !== g.me) throw Error('Manual steering was not restored')
    const cover = g.obstacles.find((o) => o.type === 'cover')
    cover.o.position.x = -4
    g.obstacles = [cover]
    g.car.position.x = cover.o.position.x
    stepGame(164)
  })
  await snap('new-cover')
  assert.equal(
    await p.evaluate(
      () =>
        !!getGame().cops[0].wreck &&
        !getGame().cops[1].wreck &&
        getGame().wallTrap.gate.visible &&
        getGame().wallTrap.lane === -4,
    ),
    true,
  )
  assert.equal(await p.evaluate(() => getGame().stats.blocked), 1)
  await step(12)
  await snap('spinout')
  await step(106)
  assert.deepEqual(await p.evaluate(() => [getGame().lives, getGame().cover > 0]), [3, true])
  await step(475)
  await snap('new-aim')
  await p.evaluate(() => {
    for (let i = 0; i < 520 && getGame().phase === 'drive'; i++) getGame().tick(1 / 60)
  })
  assert.equal((await pos()).phase, 'crash')
  await p.keyboard.press('Space')
  assert.equal((await pos()).phase, 'jail')
  assert.equal(await p.evaluate(() => getGame().lives), 0)
  await click('pay')
  await openLock()
  await step(3602)
  assert.equal((await pos()).phase, 'crash')
  for (const [frames, shot] of [
    [29, 'response'],
    [103, 'blockade'],
    [76, 'police-entry'],
    [133, 'surrender'],
    [120, 'bank-escort'],
    [148, 'cell'],
  ]) {
    await step(frames)
    assert.equal(await p.evaluate(() => getGame().film.shot), shot)
    await snap('timeout-' + shot)
  }
  await step(180)
  assert.equal((await pos()).phase, 'jail')
  await click('pay')
  assert.equal(await p.evaluate(() => testSave.money), banked)
  await begin()
  await p.evaluate(() => {
    const g = getGame()
    g.me.p.set(0, 0.46, -5.7)
    g.action('e')
    g.panelTick(59)
  })
  assert.equal(await p.locator('#bankTime').innerText(), '0:01')
  await p.evaluate(() => getGame().panelTick(1))
  assert.equal((await pos()).phase, 'crash')
  assert.equal(await p.locator('#bankTime').count(), 0)
  await step(200)
  assert.equal(await p.evaluate(() => getGame().film.shot), 'police-entry')
  await p.keyboard.press('Space')
  assert.equal((await pos()).phase, 'jail')
  await click('retry')
  assert.equal(await p.evaluate(() => getGame().policeTime), 60)
  await p.keyboard.press('Escape')
  await click('home')
  console.log('Shield, shots, capture, one-minute timer, quiz timeout, lockdown and prior savings passed')
  await p.evaluate(() => {
    testSave.reduced = true
  })
  await openLock()
  await second()
  await p.keyboard.press('g')
  await step(2)
  assert.equal((await pos()).phase, 'drive')
  await p.evaluate(() => {
    const g = getGame()
    const b = g.obstacles[0].o
    g.car.position.x = b.position.x
    g.distance = -b.position.z - 2.22
    stepGame(4)
  })
  assert.equal((await pos()).phase, 'jail')
  await click('retry')
  await step(1)
  assert.deepEqual(
    await p.evaluate(() => [
      getGame().index,
      getGame().lock.level,
      testSave.level,
      testSave.runs,
      testSave.money,
    ]),
    [8, 2, 1, 1, banked],
  )
  console.log('Reduced motion bypassed both cinematics and the same venue restarted')
  await p.evaluate(async () => {
    const { drive } = await import('/src/getaway.js')
    const { pursue } = await import('/src/roadblocks.js')
    const g = getGame()
    drive(g)
    const dt = 1 / 60
    for (let i = 0; i < 1150; i++) {
      g.car.position.z -= 13 * dt
      g.chaseTime += dt
      for (const [idx, c] of g.cops.entries()) {
        pursue(g, c, idx, dt)
        if (c.wreck) throw Error('Patrol failed to steer around normal block')
        if (
          g.obstacles.some(
            (b) =>
              b.type === 'barrier' &&
              Math.abs(b.o.position.z - c.car.position.z) < 2.3 &&
              Math.abs(b.o.position.x - c.car.position.x) < 2.3,
          )
        )
          throw Error('Patrol clipped barrier')
      }
    }
    const cop = g.cops[0],
      b = g.obstacles[0].o
    g.car.position.z = b.position.z - 4
    cop.car.position.x = b.position.x
    pursue(g, cop, 0, dt)
    if (!cop.wreck) throw Error('Forced patrol collision ignored')
    const { deploy } = await import('/src/roadblocks.js')
    g.obstacles = []
    for (const lane of [0, -4, 4]) {
      deploy(g, g.car.position.z + 6, lane)
      g.wallTrap.gate.visible = true
      for (const x of [0, -4, 4]) {
        cop.wreck = null
        cop.car.position.x = x
        pursue(g, cop, 0, dt)
        if (!!cop.wreck !== (lane === x)) throw Error('Lane block mismatch at ' + x + ' for gate ' + lane)
      }
    }
  })
  console.log('Patrol avoidance and forced collision passed')
  assert.equal(errors.length, 0)
} finally {
  await browser?.close()
  await server.close()
}
