// Makes the browser/phone icons and the picture shown when the link is shared.
// Run `npm run icons` after changing the logo or public/frames. Needs Google Chrome.
import { readFileSync, writeFileSync } from 'node:fs'
import puppeteer from 'puppeteer-core'
import { contact, tagline } from '../src/brand.js'
const pub = new URL('../public/', import.meta.url).pathname
const svg = readFileSync(pub + 'favicon.svg', 'utf8')
const b64 = f => readFileSync(new URL(f, import.meta.url)).toString('base64')
const browser = await puppeteer.launch({ executablePath: process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new' })
try {
  const page = await browser.newPage()
  const icon = async (size, art = svg) => {
    await page.setViewport({ width: size, height: size })
    await page.setContent(`<style>body{margin:0}svg{display:block;width:100vw;height:100vh}</style>${art}`)
    return Buffer.from(await page.screenshot({ type: 'png', omitBackground: true }))
  }
  const square = svg.replace('rx="36"', '') // phones round the corners themselves
  const safe = square.replace('viewBox="-32 -32 164 164"', 'viewBox="-60 -60 220 220"').replace('x="-32" y="-32" width="164" height="164"', 'x="-60" y="-60" width="220" height="220"')
  writeFileSync(pub + 'icons/icon-192.png', await icon(192))
  writeFileSync(pub + 'icons/icon-512.png', await icon(512))
  writeFileSync(pub + 'icons/maskable-512.png', await icon(512, safe))
  writeFileSync(pub + 'icons/apple-touch-icon.png', await icon(180, square))
  // favicon.ico holding three PNG sizes
  const sizes = [16, 32, 48], pngs = []
  for (const s of sizes) pngs.push(await icon(s))
  const head = Buffer.alloc(6 + 16 * sizes.length); head.writeUInt16LE(1, 2); head.writeUInt16LE(sizes.length, 4)
  let at = head.length
  sizes.forEach((s, i) => { const o = 6 + 16 * i; head[o] = s; head[o + 1] = s; head.writeUInt16LE(1, o + 4); head.writeUInt16LE(32, o + 6); head.writeUInt32LE(pngs[i].length, o + 8); head.writeUInt32LE(at, o + 12); at += pngs[i].length })
  writeFileSync(pub + 'favicon.ico', Buffer.concat([head, ...pngs]))

  const font = '../node_modules/@fontsource-variable/', face = (n, st, f) => `@font-face{font-family:${n};font-style:${st};font-weight:400 900;src:url(data:font/woff2;base64,${b64(font + f)})}`
  await page.setViewport({ width: 1200, height: 630 })
  await page.setContent(`<style>${face('B', 'italic', 'bodoni-moda/files/bodoni-moda-latin-wght-italic.woff2')}${face('I', 'normal', 'instrument-sans/files/instrument-sans-latin-wght-normal.woff2')}
    body{margin:0;width:1200px;height:630px;overflow:hidden;position:relative;color:#fff;font:600 27px I}
    img{position:absolute;width:1200px;top:-62px}
    div{position:absolute;inset:auto 0 0;padding:120px 56px 38px;display:flex;justify-content:space-between;align-items:end;background:linear-gradient(#1c010700,#1c0107e6 62%)}
    b{font:italic 700 50px/1 B;color:#ffe0a0}</style>
    <img src="data:image/webp;base64,${b64('../public/frames/wide/f0.webp')}"><div><b>${tagline}</b><span>Order on WhatsApp ${contact.phoneShown}</span></div>`)
  await page.evaluate(() => document.fonts.ready)
  writeFileSync(pub + 'share.jpg', await page.screenshot({ type: 'jpeg', quality: 86 }))
} finally { await browser.close() }
