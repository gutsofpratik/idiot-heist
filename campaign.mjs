import { chromium } from 'playwright'
import { createServer } from 'vite'
import assert from 'node:assert/strict'
const server = await createServer({ server: { port: 5201, host: '127.0.0.1' } })
await server.listen()
const browser = await chromium.launch({
  channel: process.env.BROWSER_CHANNEL || 'chrome',
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const p = await browser.newPage({ viewport: { width: 1280, height: 768 } })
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

  // A win opens the catalog. No paid item should be granted just for clearing a stage.
  await p.evaluate(async () => {
    const { equip, looks, decorations, tools, rides, price, owns, roster, upgrades, purchase, tuneFleet } =
      await import('/src/progression.js')
    const { parts, fit, fittedBefore } = await import('/src/workshop.js')
    state.level = state.runs = 120
    for (const [kind, list] of Object.entries({
      look: looks,
      decor: decorations,
      tool: tools,
      ride: rides,
    })) {
      for (let i = 1; i < list.length; i++) {
        const charge = price(kind, i)
        state.money = charge - 1
        if (!(charge > 0) || owns(kind, i) || equip(kind, i) || state.money !== charge - 1)
          throw Error('Underpriced ' + kind + i)
      }
    }
    state.money = 0
    for (const [kind, list] of Object.entries(parts))
      for (let i = 1; i < list.length; i++) {
        if (!(list[i][2] > 0) || fittedBefore(0, kind, i) || fit(0, kind, i))
          throw Error('Free part ' + kind + i)
      }
    if (Object.keys(upgrades).some((k) => purchase(k)) || tuneFleet()) throw Error('Unpaid upgrade')
    state.ride = 4
    state.owned['ride:4'] = true
    if (Object.keys(roster).some((k) => equip('crew', k))) throw Error('Free hire')
    state.level = state.runs = 0
    state.ride = 0
    state.money = 1000000
    if (fit(0, 'engine', 3) || equip('ride', 11)) throw Error('Win gate missing')
    state.money = 950
    if (!equip('look', 1) || state.money !== 0 || !owns('look', 1)) throw Error('Hoodie charge')
    equip('look', 0)
  })
  await p.evaluate(() =>
    Object.assign(state, {
      money: 2000000,
      runs: 119,
      level: 119,
      index: 119,
      muted: true,
      ride: 4,
      team: ['Bob', 'Kevin', 'Steve'],
      owned: { 'ride:4': true, 'crew:Steve': true, 'crew:Kevin': true, 'crew:Bob': true },
    }),
  )
  await click('crew')
  await click('tab:ride')
  await click('custom')
  await snap('work')
  for (let id = 5; id < 12; id++) {
    await click('browse:1')
    await click('takeRide')
    if (process.env.SNAPS) await p.waitForTimeout(840)
    await snap('ride' + id)
    assert.equal(await p.evaluate(() => state.ride), id)
  }
  for (const [cat, i] of [
    ['paint', 3],
    ['tires', 3],
    ['engine', 3],
    ['armor', 3],
  ]) {
    await click('parts:' + cat)
    await click('sample:' + i)
    await click('fit')
  }
  assert.equal(await p.evaluate(() => state.money), 490000)
  await click('sample:0')
  await click('fit')
  await click('sample:3')
  await click('fit')
  assert.equal(await p.evaluate(() => state.money), 490000)
  if (process.env.SNAPS) await p.waitForTimeout(980)
  await snap('fitted')
  await p.setViewportSize({ width: 390, height: 844 })
  await p.waitForTimeout(410)
  await snap('phone')
  await click('close')
  await click('close')
  await p.setViewportSize({ width: 1280, height: 768 })
  await p.reload({ waitUntil: 'networkidle' })
  await click('location')
  await snap('levels')
  await click('page:10')
  await click('latest')
  await click('map:119')
  await click('start')
  await step(88)
  await snap('arrival120')
  await p.keyboard.press('Space')
  await step(2)
  await snap('bank120')
  const test = await p.evaluate(async () => {
    const g = G()
    g.me.p.set(0, 0.46, -5.7)
    g.action('e')
    for (const q of g.lock.rounds) g.answer(q.key)
    g.action('5')
    g.nextEvent = 100
    g.me.p.set(1.8, 0.46, 11)
    for (let i = 0; i < 2100 && g.loaded < 3; i++) g.tick(1 / 60)
    if (!g.loaded) throw Error('No delivery')
    g.action('g')
    for (let i = 0; i < 750 && g.phase === 'cinematic'; i++) g.tick(1 / 60)
    if (g.phase !== 'drive') throw Error(g.phase)
    step(1)
    return [g.car.kit, g.finishLine, g.lives, g.stage, g.obstacles.filter((b) => b.type === 'traffic').length]
  })
  console.log(test)
  assert.deepEqual(test, [{ paint: 3, tires: 3, engine: 3, armor: 3 }, 3248, 8, 119, 95])
  for (const d of [33, 230, 460, 642, 777, 1605, 3180, 3249]) {
    const result = await p.evaluate((d) => {
      const g = G()
      while (g.phase === 'drive' && g.distance < d) {
        const b = g.obstacles.find(
          (o) =>
            (o.type === 'barrier' || o.type === 'traffic') &&
            -o.o.position.z > g.distance - (o.type === 'traffic' ? 3.6 : 2.4),
        )
        const lane = b?.slide?.end ?? b?.o.position.x
        const dist = (b?.distance ?? -b?.o.position.z) - g.distance
        const power = g.obstacles.find(
          (o) => o.type === 'cover' && -o.o.position.z === (b?.distance ?? -b?.o.position.z) - 5,
        )
        const px = g.car.position.x
        const danger = g.cover > 0.65 ? null : g.air.lock ? g.air.target : g.aim?.x
        const opts = [-4, 0, 4].filter((x) => x !== lane && (lane !== 0 || x * px >= 0 || Math.abs(px) < 0.2))
        const cost = (x) =>
          Math.abs(px - x) +
          (danger != null && Math.abs(x - danger) < 1.65 ? 6 : 0) -
          (power?.o.position.x === x && Math.abs(x - px) < 5 && dist > 6 ? 8 : 0)
        const goal = opts.sort((a, b) => cost(a) - cost(b))[0]
        g.keys.clear()
        if (Math.abs(goal - px) > 0.18) g.keys.add(goal < px ? 'a' : 'd')
        g.tick(1 / 60)
      }
      g.draw(0.04)
      g.ui.render(g)
      return [g.phase, g.distance, g.lives, state.arrest?.reason]
    }, d)
    console.log(result)
    await snap('long' + d)
    assert.equal(result[0], d === 3249 ? 'victory' : 'drive')
  }
  await p.keyboard.press('Space')
  await snap('won120')
  assert.deepEqual(await p.evaluate(() => [state.level, G().phase]), [120, 'results'])
  assert.equal(await p.locator('[data-action="next"]').count(), 0)
  console.log('All workshop purchases, saved build, level 120 vault and full 3248m escape passed')
  assert.equal(errors.length, 0)
} finally {
  await browser.close()
  await server.close()
}
