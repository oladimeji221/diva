// Puts the page's real text and links into dist/index.html, so search engines and slow phones get them without JavaScript.
import { readFileSync, writeFileSync } from 'node:fs'
const { render } = await import('../node_modules/.ssr/entry-server.js')
const file = new URL('../dist/index.html', import.meta.url), html = readFileSync(file, 'utf8'), slot = '<div id="app"></div>'
if (!html.includes(slot)) throw new Error('No empty #app element found in dist/index.html')
const body = await render()
writeFileSync(file, html.replace(slot, () => `<div id="app">${body}</div>`))
console.log(`prerendered ${Math.round(body.length / 1024)} kB of page content`)
