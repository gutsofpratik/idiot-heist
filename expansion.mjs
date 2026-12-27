import { chromium } from 'playwright'
import { createServer } from 'vite'
import assert from 'node:assert/strict'
const server = await createServer({ server: { port: 5198, host: '127.0.0.1' } })
await server.listen()
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] })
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
    document.addEventListener('click',()=>{if(game)cancelAnimationFrame(game.raf)})
    window.step=n=>{
      for(let i=0;i<n&&!game.paused;i++)game.tick(1/60)
      if(game.phase==='heist')game.view()
      game.draw(1/60)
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
      money: 75500,
      level: 4,
      ride: 0,
      runs: 3,
      muted: true,
      index: 2,
      team: ['Kevin', 'Bob', 'Dave'],
      owned: { 'crew:Kevin': true, 'crew:Bob': true, 'crew:Dave': true },
    }),
  )
  await click('crew')
  await click('tab:ride')
  await click('equip:2')
  await click('tab:team')
  await click('swap:Steve')
  await click('tab:ride')
  await snap('shop')
  await click('buy:bench')
  await click('buy:foam')
  await click('buy:twin')
  await snap('purchased')
  assert.equal(await p.evaluate(() => state.money), 11500)
  await click('close')
  await p.reload({ waitUntil: 'networkidle' })
  await click('start')
  await step(90)
  assert.ok(await p.evaluate(() => [G().me, ...G().crew].every((a) => a.root.parent === G().ride)))
  await snap('arrival')
  await step(138)
  assert.ok(
    await p.evaluate(
      () => G().crew.some((a) => a.root.parent === G().ride) && G().me.root.parent === G().scene,
    ),
  )
  await snap('arrival-jump')
  await step(100)
  assert.ok(
    await p.evaluate(() => [G().me, ...G().crew].every((a) => a.root.parent === G().scene && a.p.z < 12)),
  )
  await snap('arrival-crew')
  await step(64)
  assert.ok(
    await p.evaluate(() =>
      G()
        .actors.filter((a) => a.desk)
        .every((a) => a.reaction.mark.visible && a.fear > 0.9),
    ),
  )
  await snap('arrival-panic')
  await step(120)
  assert.deepEqual(await p.evaluate(() => [G().time, G().phase, G().ride.row, G().film]), [
    0,
    'heist',
    null,
    null,
  ])
  console.log('Full crew arrival, dismount, teller panic and clock handoff passed')
  await step(60)
  assert.deepEqual(await p.evaluate(() => [G().vehicle, G().crew.length, G().leader.name, G().capacity]), [
    'Van',
    3,
    'Steve',
    6,
  ])
  await p.keyboard.press('5')
  assert.equal(await p.evaluate(() => !!G().collecting), false)
  await p.evaluate(() => {
    G().pitch = -0.12
    step(1)
  })
  await snap('roof')
  await p.evaluate(() => {
    const g = G()
    g.me.p.set(0, 0.46, -5.7)
    g.pitch = 0.36
    g.action('e')
  })
  const rounds = await p.evaluate(() => G().lock.rounds)
  const replies = new Set()
  for (const [index, q] of rounds.entries()) {
    assert.equal(await p.locator('#speaker').textContent(), 'Steve')
    assert.doesNotMatch(await p.locator('#advice').innerText(), /Pick \d/)
    const delay = await p.evaluate(() => G().lock.rounds[G().lock.slot].discussion.duration)
    assert.ok(delay >= 3)
    if (index === 0) {
      await p.evaluate(() => G().panelTick(1))
      await snap('talk')
      await click('answer:' + q.key)
      assert.equal(await p.evaluate(() => G().lock.rounds[0].helper), undefined)
      continue
    }
    if (index === 1)
      await p.evaluate(async () => {
        const { beginDiscussion } = await import('/src/discussion.js')
        const g = G(),
          q = g.lock.rounds[1]
        for (let i = 0; i < 150 && q.discussion.pick === q.key; i++) {
          q.discussion = null
          beginDiscussion(g, 'Steve')
        }
        if (q.discussion.pick === q.key) throw Error('No mistaken suggestions')
      })
    const participants = new Set()
    for (let i = 0; i < 3; i++) {
      participants.add(await p.locator('#speaker').textContent())
      await p.evaluate((t) => G().panelTick(t), delay / 3 + 0.001)
    }
    assert.equal(participants.size, 3)
    replies.add(await p.locator('#speaker').textContent())
    const advice = await p.locator('#advice').innerText({ timeout: 2000 })
    const pick = await p.evaluate(() => G().lock.rounds[G().lock.slot].discussion.pick)
    assert.ok(advice.includes('Pick ' + pick + ' — ' + q.choices[pick - 1]), advice)
    assert.equal(await p.evaluate(() => G().open), false)
    await snap(q.kind)
    await click('answer:' + q.key)
  }
  assert.equal(replies.size, 3)
  assert.ok(await p.evaluate(() => G().stats.overruled >= 1))
  await step(1)
  await snap('vault-open')
  assert.match(await p.locator('#message').innerText(), /Vault unlocked/i)
  assert.ok(await p.locator('#loadCrew').isVisible())
  await p.locator('#loadCrew').click()
  await step(1)
  assert.ok(await p.evaluate(() => G().collecting))
  assert.ok(await p.locator('#loadCrew').isHidden())
  console.log('All crew took turns, early answers worked, timed hints and load button passed')
  await p.keyboard.press('c')
  await snap('orders')
  await click('key:5')
  await p.evaluate(() => {
    G().me.p.set(1.95, 0.46, 5)
    G().nextEvent = 90
  })
  for (let j = 0; j < 10; j++) {
    await step(300)
    await snap('haul' + j)
    const progress = await p.evaluate(() => [
      G().loaded,
      G().crew.map((a) => [a.mode, a.p.x.toFixed(1), a.p.z.toFixed(1), a.holding?.type]),
    ])
    console.log(j, progress)
    if (progress[0] >= 6) break
  }
  assert.equal(await p.evaluate(() => G().loaded), 6)
  await p.evaluate(() => {
    G().me.p.set(0, 0.46, 11)
    G().action('g')
    step(540)
  })
  await snap('cannons')
  await p.keyboard.press('f')
  await step(9)
  await snap('shot')
  await step(16)
  assert.equal(await p.evaluate(() => G().cops.filter((c) => !!c.wreck).length), 2)
  assert.ok(await p.evaluate(() => G().reload > 0 && G().lives === 3))
  await snap('impact')
  console.log('Cargo limit, automatic loading and twin cannons passed')
  await p.evaluate(() => {
    const g = G()
    g.distance = g.finishLine - 0.12
    step(2)
  })
  assert.equal(await p.evaluate(() => G().phase), 'victory')
  const paid = await p.evaluate(() => state.money)
  await p.keyboard.press('Space')
  assert.deepEqual(await p.evaluate(() => [G().phase, state.money]), ['results', paid])
  await click('home')
  await p.evaluate(() =>
    Object.assign(state, {
      team: ['Bob'],
      ride: 1,
      owned: { ...state.owned, 'ride:1': true },
      index: 0,
      runs: 2,
    }),
  )
  await click('start')
  await step(153)
  await click('key: ')
  assert.equal(await p.evaluate(() => G().phase), 'heist')
  await p.evaluate(() => {
    const g = G()
    g.nextEvent = 90
    g.me.p.set(-6, 0.46, 2.67)
    step(46)
  })
  assert.ok(
    await p.evaluate(() => G().actors.some((a) => a.desk === -1 && a.fear > 0.9 && a.reaction.mark.visible)),
  )
  await snap('staff')
  await step(511)
  assert.ok(await p.evaluate(() => G().desk.ready && G().desk.bob.typing && G().desk.lid === 1))
  await p.evaluate(() => {
    const g = G()
    g.me.p.set(0, 0.46, -5.7)
    g.action('e')
  })
  await click('assist:Bob')
  assert.match(await p.locator('#advice').innerText(), /Checking the laptop/)
  await p.evaluate(() => G().panelTick(5))
  assert.match(await p.locator('#advice').innerText(), /Pick \d/)
  assert.equal(await p.evaluate(() => G().open), false)
  await p.evaluate(() => {
    const g = G()
    for (const q of g.lock.rounds) g.answer(q.key)
    g.action('5')
    step(60)
  })
  assert.ok(await p.evaluate(() => G().desk.bob.hauling && !G().desk.bob.typing))
  console.log('Victory skip, staff fear, Bob’s laptop and handoff to loading passed')
  assert.equal(errors.length, 0)
} finally {
  await browser.close()
  await server.close()
}
