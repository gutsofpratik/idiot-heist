import { chromium } from 'playwright'
import { createServer } from 'vite'
import assert from 'node:assert/strict'
const server = await createServer({ server: { port: 5199, host: '127.0.0.1' } })
await server.listen()
const browser = await chromium.launch({
  channel: process.env.BROWSER_CHANNEL || 'chrome',
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const p = await browser.newPage({ viewport: { width: 1152, height: 688 } })
  const errors = []
  p.on('pageerror', (e) => {
    console.error(e)
    errors.push(e)
  })
  await p.route('**/src/main.js*', async (route) => {
    const res = await route.fetch()
    await route.fulfill({
      response: res,
      body:
        (await res.text()) +
        `\nlet seed=220;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
    window.state=save
    window.G=()=>game
    window.startJob=()=>{start(false);cancelAnimationFrame(game.raf)}
    document.addEventListener('click',()=>{if(game)cancelAnimationFrame(game.raf)})
    window.step=n=>{
      for(let i=0;i<n&&!game.paused;i++)game.tick(1/60)
      if(game.phase==='heist'||game.phase==='base')game.view()
      game.draw(n/60)
      ui.render(game)
    }`,
    })
  })
  const click = (k) =>
    p
      .locator('[data-action="' + k + '"]:visible')
      .first()
      .click({ timeout: 4000 })
  const step = (n) => p.evaluate((n) => window.step(n), n)
  const snap = async (n) => {
    if (process.env.SNAPS) await p.screenshot({ path: '.qa/x-' + n + '.jpg', quality: 93 })
  }
  await p.goto(server.resolvedUrls.local[0], { waitUntil: 'networkidle' })

  await p.evaluate(() =>
    Object.assign(state, {
      level: 5,
      money: 35000,
      ride: 2,
      owned: { 'ride:2': true, 'crew:Jimmy': true, 'crew:Bob': true, 'crew:Dave': true },
      team: ['Jimmy', 'Bob', 'Dave'],
      muted: true,
    }),
  )
  const go = async (x, z) => {
    await p.evaluate(
      ([x, z]) => {
        const g = G()
        g.me.p.set(x, 0.46, z)
        g.me.body.velocity.setZero()
        step(1)
      },
      [x, z],
    )
    await p.keyboard.press('e')
  }
  await click('base')
  await step(26)
  await snap('hideout')
  assert.equal(await p.evaluate(() => G().residents.length), 5)
  const talk = await p.evaluate(() => G().residents.map((a) => [a.name, a.p.x, a.p.z]))
  for (const [name, x, z] of talk) {
    await go(x, z + 1.08)
    assert.equal(await p.locator('header h1').textContent(), name)
    const initial = await p.locator('.chatline').textContent()
    await click('ask:1')
    assert.notEqual(initial, await p.locator('.chatline').textContent())
    await click('close')
  }
  await go(-6.51, -1.02)
  await click('buy:bench')
  await click('close')
  assert.equal(await p.evaluate(() => state.money), 26500)
  await go(6.62, -5.6)
  await click('equip:6')
  await snap('employee')
  await click('close')
  await go(0, -1.23)
  await click('route:service')
  await click('chase:boss')
  await snap('board')
  await click('start')
  await step(110)
  await snap('gag')
  const firstGag = await p.evaluate(() => G().film.mishap)
  assert.ok(firstGag)
  await p.keyboard.press('Space')
  await step(32)
  assert.ok(
    await p.evaluate(
      () =>
        G().undercover &&
        G().target().x === 7.2 &&
        G()
          .actors.filter((a) => a.visitor)
          .every((a) => !a.fear),
    ),
  )
  await go(7.2, -5.81)
  await p.evaluate(() => {
    const g = G()
    for (const q of g.lock.rounds) g.answer(q.key)
    g.action('5')
  })
  assert.ok(await p.evaluate(() => G().policeTime < 60 && G().policeTime > 59))
  console.log('Hideout, crew dialogue, bench purchase, disguise, planning and selected service lock passed')
  await p.evaluate(() => {
    const g = G()
    g.me.p.set(1.88, 0.46, 11)
    g.nextEvent = 80
    for (let i = 0; i < 3000 && g.loaded < 2; i++) g.tick(1 / 60)
    g.action('g')
    g.action(' ')
    step(1)
  })
  assert.equal(await p.evaluate(() => G().phase), 'drive')
  assert.equal(await p.evaluate(() => G().boss), true)
  assert.equal(await p.evaluate(() => G().car.driver.name), 'Jimmy')
  const steer = async (d) =>
    p.evaluate((d) => {
      const g = G()
      while (g.phase === 'drive' && g.distance < d) {
        const b = g.obstacles.find(
          (o) => (o.type === 'barrier' || o.type === 'traffic') && -o.o.position.z > g.distance - 3.6,
        )
        const shield = g.obstacles.find((o) => o.type === 'cover' && o.o.position.z === b?.o.position.z + 5)
        const lane = b?.slide?.end ?? b?.o.position.x
        const lanes = [-4, 0, 4].filter(
          (x) => x !== lane && (lane !== 0 || x * g.car.position.x >= 0 || -b.o.position.z - g.distance > 13),
        )
        const danger = g.cover > 0 ? null : g.air.lock ? g.air.target : g.aim?.x
        const safe = lanes.filter((x) => danger == null || Math.abs(danger - x) > 1.65)
        const goal = lanes.includes(shield?.o.position.x)
          ? shield.o.position.x
          : (safe.length ? safe : lanes).sort(
              (a, b) => Math.abs(a - g.car.position.x) - Math.abs(b - g.car.position.x),
            )[0]
        const diff = goal - g.car.position.x
        g.keys.clear()
        if (g.driver === g.me && Math.abs(diff) > 0.15) g.keys.add(diff < 0 ? 'a' : 'd')
        g.tick(1 / 60)
        for (const c of g.cops) {
          const z = -c.car.position.z
          if (!c.wreck && z > 143 && z < 151 && c.car.position.y < 1) throw Error('Patrol missed the jump')
        }
        if (Math.round(g.chaseTime * 60) % 12 === 0) g.draw(0.2)
      }
      g.draw(0.07)
      g.ui.render(g)
      return [g.phase, g.distance, g.lives, g.air.lock, g.car.position.y, g.stats.evaded]
    }, d)
  for (const d of [25, 38, 58, 78, 98, 134, 145, 150, 164, 181, 206, 361]) {
    const result = await steer(d)
    console.log(d, result)
    await snap('boss' + d)
    assert.equal(result[0], d === 361 ? 'victory' : 'drive')
    if (d === 145) assert.ok(result[4] > 2)
    if (d === 58) assert.ok(result[3] > 0)
  }
  assert.ok(await p.evaluate(() => G().air.landed))
  await p.keyboard.press('Space')
  const cash = await p.evaluate(() => state.money)
  await click('watch')
  await snap('reel')
  await p.locator('[data-speed="0.25"],[data-speed=".25"]').click()
  await p.locator('.reel .square').click()
  assert.equal(await p.evaluate(() => state.money), cash)
  await click('base')
  await step(4)
  assert.equal(await p.evaluate(() => G().phase), 'base')
  console.log('Boss escape, bridge jump, replay and return to base passed')
  await p.keyboard.down('w')
  await step(44)
  await p.keyboard.up('w')
  await p.keyboard.press('e')
  await click('start')
  const nextGag = await p.evaluate(() => G().film.mishap)
  assert.notEqual(nextGag, firstGag)
  await p.keyboard.press('Space')
  await p.keyboard.press('q')
  assert.equal(await p.evaluate(() => G().undercover), false)
  await p.evaluate(async () => {
    const g = G(),
      { drive } = await import('/src/getaway.js')
    g.stats.cash = 5250
    drive(g)
    g.distance = 52.93
    g.car.position.x = 0
    g.nextShot = 20
    step(1)
    const { bossStep } = await import('/src/boss.js')
    g.air.lock = 0.01
    g.air.target = g.car.position.x
    g.cover = 0
    bossStep(g, 0.02)
    if (g.lives !== 2) throw Error('Unshielded spotlight missed')
    const b = g.obstacles.find((o) => o.type === 'barrier' && -o.o.position.z === 67)
    // Start inside the impact window so even Jimmy cannot steer around this forced crash.
    g.distance = -b.o.position.z - 2.22
    g.car.position.x = b.o.position.x
    for (let i = 0; i < 36; i++) step(4)
  })
  assert.equal(await p.evaluate(() => G().phase), 'crash')
  await p.keyboard.press('Space')
  assert.ok(await p.evaluate(() => state.arrest.amount === 5250))
  await click('watch')
  await p.locator('.reel .toggle').click()
  await p.locator('.reel input').fill('1.1')
  await snap('crash-watch')
  await p.keyboard.press('Escape')
  assert.equal(await p.evaluate(() => state.arrest.amount), 5250)
  await click('retry')
  assert.deepEqual(await p.evaluate(() => [G().phase, state.money, state.arrest, state.returned]), [
    'heist',
    cash,
    null,
    5250,
  ])
  console.log('Disguise loss, randomized arrival, crash replay and same-job retry passed')
  const [regular, boots] = await p.evaluate(async () => {
    const { move } = await import('/src/actors.js')
    const g = G()
    g.ice = 1
    return [6, 7].map((look) => {
      state.look = look
      g.me.body.velocity.setZero()
      move(g, g.me, 1, 0, 5, 1 / 60)
      return g.me.body.velocity.x
    })
  })
  assert.ok(boots > regular * 4)
  await p.evaluate(() => {
    state.look = 8
    window.startJob()
  })
  await go(7.2, -5.81)
  await p.evaluate(() => {
    const g = G()
    for (const q of g.lock.rounds) g.answer(q.key)
  })
  assert.equal(await p.evaluate(() => G().stats.cash), 750)
  console.log('Cleaner grip and mascot vault bonus passed')
  // Migrate a staffed legacy van, then spend banked money through the real garage.
  await p.evaluate(() =>
    localStorage.setItem(
      'idiot.heist.1',
      JSON.stringify({
        garageVersion: 2,
        level: 8,
        runs: 8,
        money: 125000,
        ride: 2,
        team: ['Steve', 'Bob', 'Kevin'],
        training: { Dave: 1 },
        look: 7,
        mods: { bench: true, foam: true },
        chase: 'boss',
        muted: true,
      }),
    ),
  )
  await p.reload({ waitUntil: 'networkidle' })
  assert.ok(
    await p.evaluate(
      () =>
        state.owned['ride:2'] &&
        state.owned['crew:Dave'] &&
        state.owned['crew:Steve'] &&
        state.owned['look:7'],
    ),
  )
  await click('crew')
  await click('tab:ride')
  await snap('garage-price')
  await click('equip:4')
  await snap('turbo')
  for (const k of ['tune', 'buy:scoop', 'buy:capacitor', 'buy:armor']) await click(k)
  await snap('tuning')
  assert.equal(await p.evaluate(() => state.money), 8500)
  await click('equip:2')
  await click('equip:4')
  assert.equal(await p.evaluate(() => state.money), 8500)
  await click('close')
  await p.reload({ waitUntil: 'networkidle' })
  await click('start')
  await p.keyboard.press('Space')
  const route = await p.evaluate(async () => {
    const { drive } = await import('/src/getaway.js')
    const { raceSpec, raceRows } = await import('/src/race.js')
    const g = G()
    drive(g)
    step(1)
    for (let i = 0; i < 9; i++) {
      const a = raceSpec(i, 'Van'),
        b = raceSpec(i + 1, 'Van')
      const count = (r) => raceRows(r, true).filter((row) => row.pickup).length
      if (
        b.distance / b.speed <= a.distance / a.speed ||
        b.shotDelay >= a.shotDelay ||
        a.handling !== b.handling ||
        count(b) <= count(a)
      )
        throw Error('Race scaling failed')
    }
    return [
      g.vehicle,
      g.race.distance,
      g.maxLives,
      g.race.shield,
      g.race.reach,
      g.crew.length,
      g.obstacles.filter((b) => b.type !== 'barrier' && b.type !== 'traffic').length,
    ]
  })
  assert.deepEqual(route, ['Turbo van', 776, 4, 6.75, 2.48, 3, 20])
  await p.evaluate(async () => {
    const g = G()
    const { collect } = await import('/src/powerups.js')
    g.lives = 3
    g.reload = 2
    for (const type of ['repair', 'grip']) {
      const pickup = g.obstacles.findLast((o) => o.type === type)
      collect(g, pickup)
      pickup.hit = true
    }
    if (!g.grip || g.reload || g.lives !== 4) throw Error('Pickup effects failed')
  })
  for (const d of [58, 145, 250, 405, 541, 777]) {
    const result = await steer(d)
    if (result[0] !== (d === 777 ? 'victory' : 'drive')) throw Error(JSON.stringify(result))
    if (d === 405) await snap('turbo-highway')
  }
  console.log('Legacy garage, paid Turbo van, fleet tune, extra armor, power-ups and 776m boss run passed')

  assert.equal(errors.length, 0)
} finally {
  await browser.close()
  await server.close()
}
