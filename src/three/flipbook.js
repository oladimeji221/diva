import { anchors, SEGMENTS, TOTAL, SWAY, SHADE_SEGMENT } from './timeline.js'

/** Plays pre-rendered frames of the 3D stage, for browsers with no usable WebGL. Same interface as createStage. */
export async function createFlipbook(canvas, sections, { still, base }) {
  const ctx = canvas.getContext('2d', { alpha: false }), sets = {}
  const starts = SEGMENTS.map((_, i) => SEGMENTS.slice(0, i).reduce((a, b) => a + b, 0))
  const shadeFrom = starts[SHADE_SEGMENT], shadeTo = shadeFrom + SEGMENTS[SHADE_SEGMENT]
  let W, H, A, set, dead = false, raf = 0, prev = 0, u = null, sway = 0, clock = 0, last = scrollY, idle = 0, drawn = ''
  let shade = 0, from = 0, fade = 1

  const load = (store, name) => store[name] ??= new Promise(done => {
    fetch(`${base}${store.dir}/${name}.webp?v=2`).then(r => r.ok ? r.blob() : Promise.reject()).then(b => {
      if (!b.type.startsWith('image/')) throw 0
      store.blob[name] = b; done(true)
    }).catch(() => done(false))
  })
  // Frames are decoded off the main thread, just ahead of when they're needed; the oldest are released.
  const KEEP = 34
  function decode(name) {
    const store = set
    if (!store.blob[name] || store.busy[name] || store.ok[name]) return
    store.busy[name] = true
    return createImageBitmap(store.blob[name]).then(im => {
      delete store.busy[name]
      if (dead) return im.close()
      store.ok[name] = im; drawn = ''
      const names = Object.keys(store.ok)
      if (names.length > KEEP) {
        const old = names.filter(n => n !== name).sort((a, b) => (store.used[a] || 0) - (store.used[b] || 0))[0]
        store.ok[old].close(); delete store.ok[old]
      }
    }, () => { delete store.busy[name] })
  }
  function get(name) { set.used[name] = performance.now(); const im = set.ok[name]; if (!im) decode(name); return im }

  // Coarse frames first, so scrolling works almost at once and sharpens as the rest arrive
  async function fill(store) {
    const q = [], add = n => q.includes(n) || q.push(n)
    for (const step of [8, 4]) for (let i = 0; i < TOTAL; i += step) add(`f${i}`)
    if (!still) for (let i = 1; i <= SWAY; i++) add(`h${i}`)
    for (let i = 1; i <= 5; i++) add(`s${i}`)
    for (const step of [2, 1]) for (let i = 0; i < TOTAL; i += step) add(`f${i}`)
    await Promise.all(Array.from({ length: 6 }, async () => { while (q.length && !dead) await load(store, q.shift()) }))
  }
  function layout() {
    W = canvas.clientWidth; H = canvas.clientHeight
    A = anchors(sections, H); drawn = ''
    const dir = W / H > 0.95 ? 'wide' : 'tall'
    if (!sets[dir]) { sets[dir] = { dir, ok: {}, blob: {}, busy: {}, used: {} }; load(sets[dir], 'f0').then(ok => ok && fill(sets[dir])) }
    set = sets[dir]
    // Drawn 1:1 at the frames' own size; CSS object-fit does the scaling
    const [w, h] = dir === 'wide' ? [1280, 800] : [500, 1000]
    if (canvas.width !== w) { canvas.width = w; canvas.height = h }
  }
  function toFrame(y) {
    let i = 0
    while (i < SEGMENTS.length - 1 && y > A[i + 1]) i++
    return starts[i] + SEGMENTS[i] * Math.min(1, Math.max(0, (y - A[i]) / Math.max(1, A[i + 1] - A[i])))
  }
  function paint(im, alpha = 1) {
    if (!im || alpha <= 0) return
    ctx.globalAlpha = alpha; ctx.drawImage(im, 0, 0)
  }
  function near(i) {
    const exact = get(`f${i}`); if (exact) return exact
    for (let d = 0; d < TOTAL; d++) { const im = set.ok[`f${i - d}`] || set.ok[`f${i + d}`]; if (im) return im }
  }

  function frame(now) {
    raf = requestAnimationFrame(frame)
    const dt = Math.min(0.05, (now - prev) / 1000 || 0.016); prev = now
    if (scrollY > A[9] + H + 60) return
    idle = scrollY === last ? idle + dt : 0; last = scrollY
    let goal = toFrame(scrollY)
    if (idle > 0.15) goal = Math.round(goal) // come to rest on a crisp frame
    u = u === null || still ? goal : u + (goal - u) * (1 - Math.exp(-dt * 9))
    if (Math.abs(goal - u) < 0.01) u = goal
    if (!still) {
      if (u < 0.02) { clock += dt; sway += ((0.5 - 0.5 * Math.cos(clock * 0.95)) * SWAY - sway) * (1 - Math.exp(-dt * 8)) }
      else { sway *= Math.exp(-dt * 14); clock = 0 }
    }
    fade = still ? 1 : Math.min(1, fade + dt / 0.45)
    const ahead = Math.sign(goal - u) || 1
    for (let i = -1; i < 7; i++) decode(`f${Math.round(u) + i * ahead}`)
    if (u < 1 && !still) for (let i = -1; i < 4; i++) { decode(`h${Math.round(sway) + i}`); decode(`h${Math.round(sway) - i}`) }
    const tint = Math.max(0, 1 - Math.max(shadeFrom - u, u - shadeTo, 0) / 2)
    const key = [u.toFixed(2), sway.toFixed(2), shade, fade.toFixed(2)].join()
    if (key === drawn) return
    drawn = key
    const lo = Math.floor(u), hi = Math.min(TOTAL - 1, lo + 1)
    paint(near(lo)); if (u > lo) paint(get(`f${hi}`), u - lo)
    if (sway > 0.05) {
      const s = Math.floor(sway); if (s) paint(get(`h${s}`)); paint(get(`h${Math.min(SWAY, s + 1)}`), sway - s)
    }
    if (tint > 0) { if (from && fade < 1) paint(get(`s${from}`), tint); shade ? paint(get(`s${shade}`), tint * fade) : from && fade < 1 && paint(near(Math.round(u)), fade) }
  }

  layout()
  if (!await load(set, 'f0')) throw new Error('Pre-rendered frames are missing')
  await decode('f0')
  const ro = new ResizeObserver(layout); ro.observe(canvas); ro.observe(document.body)
  raf = requestAnimationFrame(frame)
  return {
    setShade(i) { from = shade; shade = i; fade = 0 },
    destroy() { dead = true; cancelAnimationFrame(raf); ro.disconnect(); for (const s of Object.values(sets)) for (const im of Object.values(s.ok)) im.close() },
  }
}
