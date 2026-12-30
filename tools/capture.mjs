// Renders the 3D scenes to public/frames, for browsers where live 3D is switched off.
// Run `npm run frames` after changing shades, the crest or the 3D models. Needs Google Chrome.
// Optional: npm run frames -- wide 0 40   (which set, first frame, last frame)
import { mkdirSync, writeFileSync } from 'node:fs'
import { createServer } from 'vite'
import puppeteer from 'puppeteer-core'
const [only, from = 0, to = 1e9] = process.argv.slice(2)
const root = new URL('..', import.meta.url).pathname
const server = await createServer({ root, server: { port: 5300, hmr: false }, logLevel: 'error' }); await server.listen()
const url = server.resolvedUrls.local[0] + 'tools/capture.html'
const browser = await puppeteer.launch({ executablePath: process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', protocolTimeout: 120000, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
try {
  for (const [set, width, height] of [['wide', 1280, 800], ['tall', 500, 1000]].filter(s => !only || s[0] === only)) {
    const dir = `${root}public/frames/${set}`; mkdirSync(dir, { recursive: true })
    const page = await browser.newPage(); await page.setViewport({ width, height })
    page.on('pageerror', e => console.error(e.message))
    await page.goto(url); await page.waitForFunction('window.ready', { timeout: 60000 })
    const names = await page.evaluate('names')
    for (let i = +from; i < Math.min(names.length, +to); i++) {
      const t = Date.now(), data = await page.evaluate(i => shoot(i), i)
      const bytes = Buffer.from(data.split(',')[1], 'base64'); writeFileSync(`${dir}/${names[i]}.webp`, bytes)
      console.log(set, names[i], `${i + 1}/${names.length}`, `${Date.now() - t}ms`, `${Math.round(bytes.length / 1024)}kB`)
    }
    await page.close()
  }
} finally { await browser.close(); await server.close() }
