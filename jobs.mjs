import { chromium } from 'playwright'
import { createServer } from 'vite'
import assert from 'node:assert/strict'
const server = await createServer({ server: { port: 5208, host: '127.0.0.1' } })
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
      money: 58000,
      level: 8,
      index: 8,
      runs: 8,
      muted: true,
      ride: 4,
      owned: { 'ride:4': true },
    }),
  )
  await click('crew')
  for (const name of ['Steve', 'Bob', 'Kevin', 'Dave']) await click('swap:' + name)
  await snap('crewFour')
  await click('buy:turboSeat')
  await click('swap:Jimmy')
  await snap('crewFive')
  await click('sitOut')
  assert.equal(await p.locator('.seat-row button').count(), 4)
  await click('swap:Jimmy')
  assert.equal(await p.evaluate(() => state.money), 12500)
  assert.equal(await p.locator('.seat-row button').count(), 5)
  await click('tab:ride')
  await click('custom')
  await click('seating')
  await click('tab:base')
  await snap('fiveBase')
  await click('close')
  await click('base')
  await step(15)
  for (const name of ['Bob', 'Jimmy', 'Kevin', 'Steve', 'Dave']) {
    await p.evaluate((name) => {
      const g = G(),
        a = g.residents.find((a) => a.name === name)
      g.me.p.set(a.p.x, 0.47, a.p.z + 1.17)
      g.me.body.velocity.setZero()
      step(1)
      g.action('e')
    }, name)
    assert.equal(await p.locator('header h1').textContent(), name)
    for (const topic of [1, 2]) {
      const lines = new Set()
      for (let i = 0; i < 4; i++) {
        await p.locator('[data-action="ask:' + topic + '"]').evaluate((b) => b.click())
        lines.add(await p.locator('.chatline').textContent())
      }
      assert.equal(lines.size, 4)
    }
    await snap('job' + name)
    await click('takeJob')
    await step(4)
    await snap('work' + name)
    const max = name === 'Kevin' ? 4 : 3
    for (let i = 0; i <= max; i++) {
      assert.equal(await p.evaluate(() => state.errand?.step), i)
      if (name === 'Bob' && i === 1) {
        await p.reload({ waitUntil: 'networkidle' })
        await click('base')
        assert.equal(await p.evaluate(() => state.errand?.step), 1)
      }
      await p.evaluate(async () => {
        const { taskInfo } = await import('/src/errands.js')
        const g = G(),
          { x, z } = taskInfo(g)
        g.me.p.set(x, 0.47, z + 1.13)
        g.me.body.velocity.setZero()
        step(1)
        g.action('e')
      })
      if (i === 1) {
        await step(1)
        await snap('during' + name)
      }
    }
    assert.deepEqual(await p.evaluate(() => [state.bonusFrom, state.errand]), [name, null])
    await snap('earned' + name)
    await click('close')
    if (name !== 'Dave')
      await p.evaluate(async () => {
        const { complete } = await import('/src/progression.js')
        complete(0, { time: 43, cash: 0, chaos: 0, accidents: 0, teamwork: 0, screams: 0, rescues: 0 })
        if (state.bonusFrom) throw Error('Bonus not spent')
      })
    console.log(name, 'chats, side quest and time reward passed')
  }
  await p.reload({ waitUntil: 'networkidle' })
  await click('start')
  await step(247)
  await snap('bigArrival')
  await step(267)
  await snap('bigBank')
  assert.equal(await p.evaluate(() => G().crew.length), 5)
  const time = await p.evaluate(() => G().policeTime)
  assert.ok(time > 119 && time <= 120)
  const loaded = await p.evaluate(() => {
    const g = G()
    g.me.p.set(0, 0.46, -5.7)
    g.action('e')
    if (g.lock.rounds[0].discussion.turns.length !== 6) throw Error('Missing speaker')
    for (const q of g.lock.rounds) g.answer(q.key)
    g.action('5')
    g.nextEvent = 200
    g.me.p.set(2.48, 0.46, 11)
    for (let i = 0; i < 2100 && g.loaded < 9; i++) g.tick(1 / 60)
    return [g.loaded, g.crew.map((a) => [a.mode, a.p.x.toFixed(2), a.p.z.toFixed(2)])]
  })
  console.log('Haul', loaded)
  assert.equal(loaded[0], 9)
  await p.keyboard.press('g')
  await step(381)
  await snap('bigBoard')
  await step(224)
  await snap('bigChase')
  assert.equal(await p.evaluate(() => G().car.driver.name), 'Jimmy')
  await p.evaluate(() => {
    G().keys.add('a')
    step(900)
    G().keys.clear()
  })
  assert.equal(await p.evaluate(() => G().phase), 'drive')
  assert.deepEqual(
    await p.evaluate(() => [G().phase, G().crew.filter((a) => a.root.parent === G().car).length]),
    ['drive', 5],
  )
  await p.evaluate(async () => {
    const { caught } = await import('/src/police.js')
    caught(G(), 'Captured')
  })
  await step(467)
  await snap('bigCell')
  assert.equal(
    await p.evaluate(() => G().film.people.filter((a) => Number.isFinite(a.root.position.x)).length),
    6,
  )
  await step(33)
  await click('retry')
  assert.equal(await p.evaluate(() => G().policeTime), 120)
  await step(12)
  const level = await p.evaluate(() => state.index)
  await p.evaluate(() => {
    G().advanceBank(120)
    step(350)
  })
  assert.deepEqual(
    await p.evaluate(() => [
      G().film.shot,
      G().film.guards.length,
      G().film.units.length,
      G()
        .film.people.map((a) => a.name)
        .sort(),
    ]),
    ['surrender', 2, 2, ['Bob', 'Dave', 'Jimmy', 'Kevin', 'Steve', 'You']],
  )
  await p.keyboard.press('Space')
  await click('retry')
  assert.deepEqual(await p.evaluate(() => [state.index, G().policeTime]), [level, 120])
  await p.evaluate(() => {
    const g = G()
    g.open = true
    g.loaded = 1
    g.me.p.set(0, 0.46, 11)
    g.advanceBank(120)
  })
  assert.equal(await p.evaluate(() => G().phase), 'cinematic')
  assert.equal(errors.length, 0)
  console.log('Five hires, full crew loading, boarding, jail and 120s retry passed')
} finally {
  await browser.close()
  await server.close()
}
