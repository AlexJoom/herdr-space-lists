// Records the stage for one loop and prints its box, for ffmpeg to crop.
// STAGESHOW: the Stageshow kit folder (default: the current folder)
const { launch } = await import((process.env.STAGESHOW ?? process.cwd()) + '/scripts/browser.mjs')
const out = process.argv[2]
const browser = await launch()
const context = await browser.newContext({ viewport: { width: 900, height: 560 }, deviceScaleFactor: 1, recordVideo: { dir: out, size: { width: 900, height: 560 } } })
const page = await context.newPage()
const t0 = Date.now()
await page.goto('http://127.0.0.1:5199/?capture=space-groups')
const stage = page.locator('.ss-stage').first()
await stage.waitFor()
const box = await stage.boundingBox()
const ready = (Date.now() - t0) / 1000
await page.waitForTimeout(24000)
await context.close()
await browser.close()
console.log(JSON.stringify({ box, ready }))
