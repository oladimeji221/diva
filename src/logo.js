// Redrawn from the crest printed on her bottles. Swap when the original file arrives.
export const D_PATH = 'M0 22H30V0H56C85 0 100 20 100 46C100 61 97 72 91 80V100H0ZM30 25V78H50C65 78 74 67 74 51C74 35 65 25 50 25Z'
export const BARS = 'M3 3Q7 -3 11 3V16H3ZM18 3Q22 -3 26 3V16H18Z'

// Scroll ornament under the name. Stroked, centred on x=50.
export const FLOURISH = 'M10 3C2 5 1-5 9-5C22-5 28 6 40 6C51 6 52-6 44-6C36-6 38 6 50 6C62 6 64-6 56-6C48-6 49 6 60 6C72 6 78-5 91-5C99-5 98 5 90 3'

// Two laurel branches rising either side of the D, in the same 100-unit space.
export function laurel() {
  const out = [], f = n => n.toFixed(1)
  for (const side of [-1, 1]) for (let i = 0; i < 10; i++) {
    const a = (22 + i * 13.5) * Math.PI / 180, L = 20 - i * 0.5, w = 4.6
    const cx = 50 + side * Math.sin(a) * 76, cy = 48 + Math.cos(a) * 76
    const along = Math.atan2(-Math.sin(a), side * Math.cos(a)) // direction the branch grows
    for (const k of [-0.6, 0.6]) {
      const ux = Math.cos(along + k), uy = Math.sin(along + k)
      const ex = cx + ux * L, ey = cy + uy * L, mx = (cx + ex) / 2, my = (cy + ey) / 2
      out.push(`M${f(cx)} ${f(cy)}Q${f(mx - uy * w)} ${f(my + ux * w)} ${f(ex)} ${f(ey)}Q${f(mx + uy * w)} ${f(my - ux * w)} ${f(cx)} ${f(cy)}Z`)
    }
  }
  return out.join('')
}
