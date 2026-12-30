import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js'
import { D_PATH, BARS, FLOURISH, laurel } from '../logo.js'

const lathe = (pts, seg = 64) => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), seg)
const mesh = (g, m, y = 0) => { const o = new THREE.Mesh(g, m); o.position.y = y; return o }

export const glass = new THREE.MeshPhysicalMaterial({
  color: '#ffffff', roughness: 0.02, transmission: 1, thickness: 0.55, ior: 1.46,
  attenuationColor: '#ffe3e8', attenuationDistance: 6, specularIntensity: 1, envMapIntensity: 1.3,
})
// transparent keeps the crest out of the refraction pass, so it never ghosts through its own glass
const GOLD = { color: '#f3b84e', metalness: 1, roughness: 0.24, envMapIntensity: 1.5, emissive: '#a5630c', emissiveIntensity: 0.9, transparent: true }
const gold = new THREE.MeshStandardMaterial(GOLD)
const white = new THREE.MeshPhysicalMaterial({ color: '#f3e9ea', roughness: 0.35, clearcoat: 0.6 })

function crestTexture() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 1300
  const x = c.getContext('2d')
  x.fillStyle = '#000'; x.fillRect(0, 0, 1024, 1300)
  x.fillStyle = '#fff'
  x.save(); x.translate(262, 250); x.scale(5, 5); x.fill(new Path2D(laurel())); x.restore()
  x.save(); x.translate(212, 1082); x.scale(6, 4.4); x.lineWidth = 1.7; x.strokeStyle = '#fff'; x.stroke(new Path2D(FLOURISH)); x.restore()
  x.textAlign = 'center'; x.font = 'italic 700 76px "Bodoni Moda Variable", Didot, serif'
  x.fillText('Shine Like You Mean It', 512, 1220)
  x.font = '700 134px "Bodoni Moda Variable", Didot, serif'
  x.fillText("DIVA'S LUX", 512, 1010)
  const t = new THREE.CanvasTexture(c); t.anisotropy = 8
  return t
}

let crestCache
function crest() {
  if (!crestCache) {
    const g = new THREE.Group()
    const s = 0.0036
    for (const p of new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" d="${D_PATH}"/><path d="${BARS}"/></svg>`).paths) {
      const geo = new THREE.ExtrudeGeometry(p.toShapes(), { depth: 5, bevelEnabled: true, bevelSize: 0.8, bevelThickness: 1, bevelSegments: 2, curveSegments: 20 })
      // Mirror y in the vertices and flip the winding so the faces still point outward.
      geo.applyMatrix4(new THREE.Matrix4().makeScale(s, -s, s)); 
      const a = geo.attributes.position, n = geo.attributes.normal
      for (let i = 0; i < a.count; i += 3) for (const at of [a, n]) {
        const v = [at.getX(i), at.getY(i), at.getZ(i)]
        at.setXYZ(i, at.getX(i + 1), at.getY(i + 1), at.getZ(i + 1)); at.setXYZ(i + 1, ...v)
      }
      const m = new THREE.Mesh(geo, gold); m.position.set(-50 * s, 50 * s, 0); g.add(m)
    }
    const print = new THREE.Mesh(new THREE.PlaneGeometry(1024 / 5 * s, 1300 / 5 * s),
      new THREE.MeshStandardMaterial({ ...GOLD, alphaMap: crestTexture(), depthWrite: false }))
    print.position.y = -30 * s
    g.add(print)
    crestCache = g
  }
  return crestCache.clone()
}

const sliceTextures = {}
function sliceTexture(kind) {
  if (sliceTextures[kind]) return sliceTextures[kind]
  const [rind, pith, flesh] = { lemon: ['#2f8f55', '#fff3c4', '#ffc91f'], lime: ['#17653a', '#dff2c4', '#5fae3c'], berry: ['#e8331c', '#ffe9e2', '#ff6a4d'] }[kind]
  const c = document.createElement('canvas'); c.width = c.height = 128
  const x = c.getContext('2d'), disc = (r, f) => { x.fillStyle = f; x.beginPath(); x.arc(64, 64, r, 0, 7); x.fill() }
  disc(64, rind); disc(53, pith); x.fillStyle = flesh
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; x.beginPath(); x.moveTo(64 + Math.cos(a) * 7, 64 + Math.sin(a) * 7); x.arc(64, 64, 47, a - 0.32, a + 0.32); x.fill() }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace
  return (sliceTextures[kind] = t)
}
export function slice(kind, r) {
  const face = new THREE.MeshPhysicalMaterial({ map: sliceTexture(kind), roughness: 0.35, clearcoat: 0.5 })
  const side = new THREE.MeshStandardMaterial({ color: { lemon: '#2f8f55', lime: '#17653a', berry: '#e8331c' }[kind], roughness: 0.4 })
  return new THREE.Mesh(new THREE.CylinderGeometry(r, r, r * 0.22, 28), [side, face, face])
}

/** Her tube. Square or round; the cap group carries the applicator so it lifts out in one piece. */
export function makeTube({ round = false, cap = '#ff7589', gloss = '#e0044f', clear = false, shimmer = false, logo = false } = {}) {
  const root = new THREE.Group(), capGroup = new THREE.Group()
  const glossMat = new THREE.MeshPhysicalMaterial({ color: gloss, roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.04, envMapIntensity: 0.65 })
  const capMat = new THREE.MeshPhysicalMaterial({ color: cap, roughness: 0.34, clearcoat: 0.35, clearcoatRoughness: 0.3, envMapIntensity: 0.7 })

  root.add(mesh(round
    ? lathe([[0, -1.05], [0.3, -1.05], [0.42, -0.98], [0.48, -0.84], [0.48, 1.02], [0.45, 1.05], [0, 1.05]])
    : new RoundedBoxGeometry(1, 2.1, 1, 5, 0.05), glass, -0.8))
  if (!clear) root.add(mesh(round
    ? lathe([[0, -0.86], [0.26, -0.86], [0.34, -0.76], [0.34, 0.86], [0, 0.86]])
    : new RoundedBoxGeometry(0.7, 1.76, 0.7, 5, 0.07), glossMat, -0.78))
  else ['lemon', 'berry', 'lime', 'berry', 'lemon', 'lime'].forEach((k, i) => {
    const s = slice(k, 0.085), a = i * 2.3
    s.position.set(Math.cos(a) * 0.27, -1.4 + i * 0.24, Math.sin(a) * 0.27); s.rotation.set(1.2 + i, a, i); root.add(s)
  })

  // Threaded neck, hidden until the cap comes off
  const neck = new THREE.Group()
  neck.add(mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.42, 48, 1, true), capMat, 0.44))
  for (let i = 0; i < 3; i++) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.275, 0.026, 10, 48), capMat); t.rotation.x = Math.PI / 2 + 0.05; t.position.y = 0.36 + i * 0.11; neck.add(t) }
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.235, 0.036, 12, 48), capMat); rim.rotation.x = Math.PI / 2; rim.position.y = 0.65; neck.add(rim)
  const well = new THREE.Mesh(new THREE.CircleGeometry(0.22, 40), glossMat); well.rotation.x = -Math.PI / 2; well.position.y = 0.6; neck.add(well)
  root.add(neck)

  capGroup.add(mesh(round ? lathe([[0, -0.8], [0.47, -0.8], [0.48, -0.78], [0.48, 0.74], [0.44, 0.8], [0, 0.8]]) : new RoundedBoxGeometry(1, 1.6, 1, 5, 0.045), capMat, 1.07))
  capGroup.add(mesh(new THREE.CylinderGeometry(0.07, 0.07, 1.15, 24), white, -0.25))
  const tip = new THREE.Mesh(new THREE.CapsuleGeometry(0.115, 0.3, 12, 32), clear ? white : glossMat)
  tip.scale.set(1, 1, 0.72); tip.position.y = -0.98; tip.rotation.z = 0.1; capGroup.add(tip)
  root.add(capGroup)

  // Thread of gloss stretched between applicator and bottle
  const strand = new THREE.Mesh(lathe(Array.from({ length: 25 }, (_, i) => { const y = i / 24; return [0.016 + 0.1 * Math.pow(Math.abs(y - 0.45) / 0.55, 3), y] }), 24), glossMat)
  strand.visible = false; root.add(strand)

  const flecks = new THREE.InstancedMesh(new THREE.CircleGeometry(0.0085, 6), new THREE.MeshStandardMaterial({ color: '#ffd3df', metalness: 1, roughness: 0.15, envMapIntensity: 2.4, side: THREE.DoubleSide }), 260)
  const o = new THREE.Object3D()
  for (let i = 0; i < 260; i++) {
    const f = Math.floor(Math.random() * 4) * Math.PI / 2, u = (Math.random() - 0.5) * 0.6
    o.position.set(Math.sin(f) * 0.353 + Math.cos(f) * u, -0.78 + (Math.random() - 0.5) * 1.62, Math.cos(f) * 0.353 - Math.sin(f) * u)
    o.rotation.set((Math.random() - 0.5) * 0.9, f + (Math.random() - 0.5) * 0.9, 0); o.updateMatrix(); flecks.setMatrixAt(i, o.matrix)
  }
  flecks.visible = shimmer && !round; root.add(flecks)

  if (logo) { const c = crest(); c.scale.setScalar(1.12); c.position.set(0, -0.6, 0.505); root.add(c) }

  return {
    root, glossMat, capMat, flecks,
    /** 0 = closed, 1 = applicator fully out */
    open(v) {
      const y = v * 2.25
      capGroup.position.y = y; capGroup.rotation.y = -Math.min(v * 3, 1) * Math.PI / 2
      const tipY = -1.2 + y, len = tipY - 0.6
      strand.visible = len > 0.02 && !clear
      if (strand.visible) { const thin = Math.max(0.35, 1 - len * 0.7); strand.position.y = 0.6; strand.scale.set(thin, len + 0.06, thin) }
    },
  }
}

// Lathe with soft vertical flutes, like her ball-top bottles
function fluted(pts, depth) {
  const g = lathe(pts, 120), a = g.attributes.position
  for (let i = 0; i < a.count; i++) {
    const x = a.getX(i), z = a.getZ(i), k = 1 + depth * (Math.abs(Math.cos(Math.atan2(z, x) * 5)) - 0.6)
    a.setX(i, x * k); a.setZ(i, z * k)
  }
  g.computeVertexNormals(); return g
}

/** The ball-top bottle: fluted pink cap, tapered clear body. */
export function makeBallTop() {
  const root = new THREE.Group()
  const cap = new THREE.MeshPhysicalMaterial({ color: '#ff9db2', roughness: 0.3, clearcoat: 0.6, clearcoatRoughness: 0.2, envMapIntensity: 0.8 })
  const gloss = new THREE.MeshPhysicalMaterial({ color: '#ff2f6e', roughness: 0.16, clearcoat: 1, envMapIntensity: 0.65 })
  root.add(mesh(fluted([[0, -1.7], [0.52, -1.7], [0.58, -1.62], [0.57, -1.4], [0.42, 0.02], [0, 0.02]], 0.09), glass))
  root.add(mesh(fluted([[0, -1.45], [0.38, -1.45], [0.4, -1.38], [0.29, -0.1], [0, -0.1]], 0.05), gloss))
  root.add(mesh(fluted([[0, 0.04], [0.55, 0.04], [0.6, 0.12], [0.58, 0.24], [0.36, 1.12], [0.26, 1.2], [0, 1.22]], 0.13), cap))
  root.add(mesh(new THREE.SphereGeometry(0.25, 40, 28), cap, 1.4))
  return { root }
}

/** Lip scrub: a heap of individual sugar crystals that can burst out of the jar. */
export function makeJar(count) {
  const root = new THREE.Group()
  const R = 1.18
  root.add(new THREE.Mesh(lathe([[0, -0.72], [1.28, -0.72], [1.36, -0.66], [1.36, -0.12], [1.3, -0.06], [1.25, -0.04], [1.25, 0.42], [1.21, 0.45], [1.19, 0.42], [1.19, -0.6], [0, -0.6]], 96), glass))
  const rings = new THREE.Mesh(new THREE.TorusGeometry(1.27, 0.022, 8, 96), glass); rings.rotation.x = Math.PI / 2; rings.position.y = 0.16; root.add(rings)

  const top = r => 0.36 + 0.42 * (1 - (r / R) ** 2)
  const core = new THREE.Mesh(lathe([[0, -0.56], [1.06, -0.56], [1.08, 0.24], [0.8, 0.5], [0.4, 0.66], [0, 0.7]]), new THREE.MeshPhysicalMaterial({ color: '#d30a68', roughness: 0.7 }))
  root.add(core)

  // Sugar crystals: skewed, uneven little blocks
  const geo = new THREE.BoxGeometry(0.056, 0.048, 0.066)
  for (let i = 0, q = geo.attributes.position; i < q.count; i++) { const x = q.getX(i), y = q.getY(i), z = q.getZ(i); q.setXYZ(i, x + y * 0.35, y + z * 0.2, z * (y > 0 ? 0.72 : 1)) }
  const sugar = new THREE.InstancedMesh(geo, new THREE.MeshPhysicalMaterial({ roughness: 0.16, clearcoat: 1, envMapIntensity: 1.25, flatShading: true }), count)
  sugar.frustumCulled = false
  const grains = [], col = new THREE.Color()
  const tones = ['#ff1f88', '#ee0f74', '#ff4a9f', '#dc0866', '#ff86bf']
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2, onTop = Math.random() < 0.66
    const r = onTop ? Math.sqrt(Math.random()) * R * 0.98 : 1.09 + Math.random() * 0.06
    const p = new THREE.Vector3(Math.cos(a) * r, onTop ? top(r) - Math.random() * 0.1 : -0.55 + Math.random() * 0.95, Math.sin(a) * r)
    // Just over half the sugar flies; the rest stays heaped in the jar
    const d = i % 9 < 4 || !onTop ? new THREE.Vector3() : new THREE.Vector3(p.x * Math.random() * 1.5, 0.25 + Math.random() ** 1.5 * 3.2, p.z * Math.random() * 2)
    grains.push({ p, d, s: 0.65 + Math.random() * 0.85, r: new THREE.Euler(Math.random() * 6, Math.random() * 6, 0), w: 2 + Math.random() * 7 })
    sugar.setColorAt(i, col.set(tones[i % 5]))
  }
  root.add(sugar)

  const fruit = [['lemon', 0.35, 0.65], ['lime', 0.75, 2.4], ['berry', 0.55, 4.0], ['lemon', 0.8, 5.4], ['berry', 0.8, 1.35], ['lime', 0.25, 3.4]].map(([k, r, a], i) => {
    const m = slice(k, 0.15); root.add(m)
    const p = new THREE.Vector3(Math.cos(a) * r, top(r) + 0.045, Math.sin(a) * r)
    return { m, p, d: new THREE.Vector3(p.x * 1.9, 1.1 + (i % 3) * 0.55, p.z * 1.6), rx: Math.sin(a) * r * 0.7, rz: -Math.cos(a) * r * 0.7 }
  })

  const o = new THREE.Object3D(); let last = -1
  return {
    root,
    burst(v) {
      if (Math.abs(v - last) < 0.0004) return
      last = v
      grains.forEach((g, i) => {
        o.position.copy(g.p).addScaledVector(g.d, v); o.rotation.set(g.r.x + v * g.w, g.r.y + v * g.w, 0); o.scale.setScalar(g.s); o.updateMatrix(); sugar.setMatrixAt(i, o.matrix)
      })
      sugar.instanceMatrix.needsUpdate = true
      for (const f of fruit) { f.m.position.copy(f.p).addScaledVector(f.d, v); f.m.rotation.set(f.rx + v * 4, 0, f.rz + v * 3); f.m.scale.setScalar(1 + v * 0.7) }
    },
  }
}
