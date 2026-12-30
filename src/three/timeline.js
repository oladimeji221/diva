// Scroll positions where the choreography changes. Shared by the live 3D and the pre-rendered frames.
export function anchors(sections, H) {
  const box = k => { const r = sections[k].getBoundingClientRect(); return { top: r.top + scrollY, run: Math.max(1, r.height - H) } }
  const o = box('open'), s = box('shades'), c = box('scrub')
  return [0, o.top, o.top + o.run * 0.5, o.top + o.run, s.top, s.top + s.run, c.top, c.top + c.run * 0.18, c.top + c.run * 0.62, c.top + c.run]
}
// Frames rendered between each pair of anchors
export const SEGMENTS = [9, 10, 10, 11, 2, 8, 4, 14, 12]
export const TOTAL = SEGMENTS.reduce((a, b) => a + b, 0) + 1
export const SWAY = 20 // extra frames for the idle movement in the opening
export const SHADE_SEGMENT = 4
