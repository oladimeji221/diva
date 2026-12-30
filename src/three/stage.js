import * as THREE from 'three'
import { makeTube, makeBallTop, makeJar } from './models.js'
import { shades } from '../brand.js'
import { anchors } from './timeline.js'

const FOV = 30, CAM = 12
const viewH = z => 2 * (CAM - z) * Math.tan(FOV / 2 * Math.PI / 180)
const ease = t => t * t * (3 - 2 * t)

// Photo-studio lighting: tall softboxes are what make acrylic and gold look real.
function studio(renderer) {
  const s = new THREE.Scene()
  s.add(new THREE.Mesh(new THREE.SphereGeometry(20, 32, 16), new THREE.MeshBasicMaterial({ color: '#4d1420', side: THREE.BackSide })))
  const box = (w, h, x, y, z, i, c = '#ffffff') => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide }))
    m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m)
  }
  box(3, 14, -9, 2, 5, 9); box(1.2, 13, 9, 1, 6, 12); box(10, 5, 0, 11, 2, 6)
  box(5, 9, 10, 0, -7, 4, '#ff8fa6'); box(7, 3, 1, -10, 5, 1.6, '#ff6f8c'); box(1.2, 8, -4, 3, 13, 3)
  const p = new THREE.PMREMGenerator(renderer), t = p.fromScene(s, 0.02).texture
  p.dispose(); return t
}

function word(text, color) {
  const c = document.createElement('canvas'), x = c.getContext('2d')
  const font = '500 400px "Bodoni Moda Variable", Didot, serif'
  x.font = font; c.width = Math.ceil(x.measureText(text).width) + 40; c.height = 380
  x.font = font; x.fillStyle = color; x.fillText(text, 20, 330)
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8
  // Opaque cut-out rather than blended, so the glass can refract the letters.
  const m = new THREE.Mesh(new THREE.PlaneGeometry(c.width / c.height, 1), new THREE.MeshBasicMaterial({ map: t, alphaTest: 0.4, alphaToCoverage: true, toneMapped: false }))
  m.userData.ratio = c.width / c.height
  return m
}

const SATIN = {
  vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `varying vec2 vUv;uniform float t,aspect;uniform vec3 dark,mid;
  void main(){
    vec2 p=(vUv-.5)*vec2(aspect,1.)*2.9+vec2(.6,.2);
    for(int i=0;i<4;i++){float k=float(i)+1.;p+=.42/k*sin(p.yx*vec2(1.5,1.15)*k+vec2(t*.11*k,-t*.08*k)+k*1.7);}
    float f=.5+.5*sin(p.x*2.3+p.y*2.);
    float g=.5+.5*sin(p.x*5.1-p.y*3.4+f*2.);
    float sheen=pow(f,9.)*(.45+.55*g), soft=pow(f,1.6)*(.62+.38*g);
    vec3 c=mix(dark*.5,mid,soft*.85)+mid*vec3(1.25,.9,1.)*sheen*.75;
    float d=length((vUv-.5)*vec2(1.05,1.15));
    c*=mix(1.08,.32,smoothstep(.18,.8,d));
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
  }`,
}

export function createStage(canvas, sections, { still, capture = false, onLost }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: !capture })
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 0.96
  renderer.transmissionResolutionScale = 0.7
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(FOV, 1, 1, 60)
  camera.position.z = CAM
  scene.environment = studio(renderer)
  const key = new THREE.DirectionalLight('#fff1ea', 1.6); key.position.set(-4, 6, 7); scene.add(key)

  const first = shades[0]
  const satin = new THREE.ShaderMaterial({ ...SATIN, uniforms: { t: { value: 3 }, aspect: { value: 1 }, dark: { value: new THREE.Color(first.dark) }, mid: { value: new THREE.Color(first.mid) } } })
  const cloth = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), satin); cloth.position.z = -7; scene.add(cloth)

  const left = word('DIVA’S', '#ffa3b1'), right = word('LUX', '#ffa3b1')
  scene.add(left, right)

  const hero = makeTube({ logo: true, shimmer: true, cap: first.cap, gloss: first.gloss }); scene.add(hero.root)
  const friends = [
    [makeTube({ round: true, clear: true, cap: '#ffe000' }), -3.7, -1.2, -0.6, 0.55, 0.62, -0.76, -0.62],
    [makeBallTop(), 3.45, 1.75, -1.0, -0.75, 0.56, 0.8, 0.0],
    [makeTube({ cap: '#f7b3c6', gloss: '#e23a08' }), 3.4, -1.25, 0.4, 0.95, 0.52, 0.78, -0.9],
    [makeTube({ round: true, cap: '#f6c3bd', gloss: '#a06a55' }), -2.5, 2.0, -1.4, -0.95, 0.55, -0.74, 0.12],
  ].map(([t, x, y, z, rz, s, mx, my]) => { t.root.scale.setScalar(s); scene.add(t.root); return { r: t.root, x, y, z, rz, s, mx, my } })
  const small = Math.min(innerWidth, innerHeight) < 600
  const jar = makeJar(small ? 2200 : 4200); scene.add(jar.root)

  let W = 1, H = 1, stops = [], wide = true, end = 0, quality = 1, slow = 0, seen = 0, dirty = true
  const resize = () => { renderer.setPixelRatio(Math.min(devicePixelRatio, wide ? 1.75 : 1.6) * quality); renderer.setSize(W, H, false); dirty = true }
  function layout() {
    W = canvas.clientWidth; H = canvas.clientHeight; wide = W / H > 0.95
    resize()
    camera.aspect = W / H; camera.updateProjectionMatrix()
    const ch = viewH(-7) * 1.05; cloth.scale.set(ch * W / H, ch, 1); satin.uniforms.aspect.value = W / H

    const A = anchors(sections, H)
    end = A[9] + H
    const side = wide ? Math.min(1.75, viewH(0) * W / H * 0.22) : 0, up = wide ? 0 : 0.95, k = wide ? 1 : 0.74
    // scroll position -> pose. Everything between is eased.
    const vw = viewH(-2.2) * W / H
    let heroX = 0
    if (wide) {
      const gap = 0.62, L = left.userData.ratio, R = right.userData.ratio, sum = L + gap + R
      const h = Math.min(vw * 0.93 / sum, viewH(-2.2) * 0.62), x0 = -sum * h / 2
      left.scale.setScalar(h); right.scale.setScalar(h)
      left.userData.home = [x0 + L * h / 2, 0.2]; right.userData.home = [x0 + (L + gap + R / 2) * h, 0.2]
      heroX = (x0 + (L + gap / 2) * h) * CAM / (CAM + 2.2) // the tube stands in the gap between the words
    } else {
      const a = vw * 0.94 / left.userData.ratio
      left.scale.setScalar(a); right.scale.setScalar(a * 1.3)
      left.userData.home = [0, 2.75]; right.userData.home = [0, 2.75 - a * 1.12]
    }
    const base = { x: 0, y: 0, rx: 0.08, ry: -0.42, rz: -0.1, s: 1, open: 0, spread: 0, jy: -6, jx: side, js: 1, burst: 0, jr: 0 }
    const add = (y, p) => stops.push({ y, ...(stops.length ? stops[stops.length - 1] : base), ...p, y0: y })
    stops = []
    add(0, { x: heroX, s: wide ? 1.12 : 0.8, y: wide ? 0 : -0.5 })
    add(A[1], { x: side, y: up, s: 1.05 * k, ry: 0.5, rz: 0.06, spread: 1 })
    add(A[2], { y: up - 1.05 * k, open: 0.62, ry: 0.72, rz: 0.12, s: 0.98 * k })
    add(A[3], { y: up - 1.75 * k, open: 1, ry: 0.95, rz: 0.16, s: 1.08 * k })
    add(A[4], { y: up, open: 0, ry: Math.PI * 2 - 0.38, rz: -0.08, s: 1.12 * k })
    add(A[5], { ry: Math.PI * 2 - 0.1 })
    add(A[6], { y: 6.2, ry: Math.PI * 2 + 0.9, jy: wide ? -0.25 : 0.55, js: wide ? 1.12 : 0.76 })
    add(A[7], { jr: 0.5 })
    add(A[8], { burst: 1, jr: 1.7 })
    add(A[9], { burst: 0, jr: 2.6 })
  }

  const target = { dark: new THREE.Color(first.dark), mid: new THREE.Color(first.mid), gloss: new THREE.Color(first.gloss), cap: new THREE.Color(first.cap) }
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 }
  const onMove = e => { if (e.pointerType === 'mouse') { mouse.tx = e.clientX / innerWidth * 2 - 1; mouse.ty = e.clientY / innerHeight * 2 - 1 } }

  let scroll = scrollY, raf = 0, prev = 0, clock = 0, intro = still ? 1 : 0, spin = 0, dead = false
  function pose() {
    let i = 0
    while (i < stops.length - 2 && scroll > stops[i + 1].y0) i++
    const a = stops[i], b = stops[i + 1], t = ease(THREE.MathUtils.clamp((scroll - a.y0) / Math.max(1, b.y0 - a.y0), 0, 1)), r = {}
    for (const k in a) r[k] = a[k] + (b[k] - a[k]) * t
    return r
  }

  function frame(now) {
    raf = requestAnimationFrame(frame)
    const dt = Math.min(0.05, (now - prev) / 1000 || 0.016); prev = now
    if (scrollY > end + 60 && scroll > end) { scroll = scrollY; return } // stage is covered: spend nothing
    if (still) {
      // Reduced motion: draw only when something changed
      if (!dirty && scroll === scrollY && mouse.x === mouse.tx && mouse.y === mouse.ty) return
      dirty = false; mouse.x = mouse.tx; mouse.y = mouse.ty
    } else if (++seen > 20) {
      // Sustained slow frames: drop resolution a step rather than stutter
      slow += dt > 0.026 ? 1 : -1; slow = Math.max(0, slow)
      if (slow > 24 && quality > 0.5) { quality *= 0.8; slow = 0; seen = 0; resize() }
    }
    const f = r => 1 - Math.exp(-dt * r)
    scroll += (scrollY - scroll) * (still ? 1 : f(9))
    if (!still) { clock += dt; intro = Math.min(1, intro + dt / 1.7) }
    mouse.x += (mouse.tx - mouse.x) * f(4); mouse.y += (mouse.ty - mouse.y) * f(4)
    spin *= Math.exp(-dt * 3.2)
    draw(f)
  }

  function draw(f) {
    const p = pose(), I = 1 - Math.pow(1 - intro, 4), bob = Math.sin(clock * 0.9)
    satin.uniforms.t.value = 3 + clock

    hero.root.position.set(p.x, p.y + bob * 0.05 - (1 - I) * 5, 0)
    hero.root.rotation.set(p.rx + mouse.y * 0.12, p.ry + mouse.x * 0.35 + (1 - I) * -5 + spin, p.rz + bob * 0.015)
    hero.root.scale.setScalar(p.s); hero.root.visible = p.y < 6
    hero.open(p.open)

    friends.forEach((o, i) => {
      const e = (1 - I) * 1.6 + p.spread * 1.7, x = wide ? o.x * Math.min(1.15, W / H / 1.75) : o.mx * 1.6, y = wide ? o.y : o.my * 1.75
      o.r.visible = p.spread < 0.98
      o.r.position.set(x * (1 + e) + mouse.x * -0.14 * (i % 2 ? 1 : 1.7), y * (1 + e * 0.7) + Math.sin(clock * 0.7 + i * 1.8) * 0.09, wide ? o.z : -1.5)
      o.r.rotation.set(0.25 + Math.sin(clock * 0.4 + i) * 0.12, 0.5 + i + clock * 0.13 + p.spread * 2, o.rz)
      o.r.scale.setScalar(wide ? o.s : o.s * 0.62)
    })

    const out = p.spread * 9 + (1 - I) * 5
    left.position.set(left.userData.home[0] - out, left.userData.home[1], -2.2); right.position.set(right.userData.home[0] + out, right.userData.home[1], -2.2)
    left.visible = right.visible = p.spread < 0.98

    jar.root.visible = p.jy > -5.6
    if (jar.root.visible) {
      jar.root.position.set(p.jx, p.jy + bob * 0.04, 0); jar.root.scale.setScalar(p.js)
      jar.root.rotation.set(0.52 + mouse.y * 0.1, p.jr + mouse.x * 0.3 + clock * 0.08, -0.1); jar.burst(p.burst)
    }

    const c = still ? 1 : f(5)
    satin.uniforms.dark.value.lerp(target.dark, c); satin.uniforms.mid.value.lerp(target.mid, c)
    hero.glossMat.color.lerp(target.gloss, c); hero.capMat.color.lerp(target.cap, c)
    renderer.render(scene, camera)
  }

  const ro = new ResizeObserver(layout)
  // Letters are drawn to canvas, so the stage waits for the font before it is created (see Stage.vue).
  layout(); ro.observe(canvas); ro.observe(document.body)
  canvas.addEventListener('webglcontextlost', () => { if (!dead) onLost?.() })
  addEventListener('pointermove', onMove, { passive: true })
  if (!capture) raf = requestAnimationFrame(frame)

  return {
    // Used by tools/capture.mjs to render a single exact frame
    shoot(y, time = 0) { scroll = y; clock = time; mouse.x = Math.sin(time * 1.2) * 0.9; draw(() => 1); return canvas.toDataURL('image/webp', 0.8) },
    setShade(i) {
      const s = shades[i]
      dirty = true
      for (const k in target) target[k].set(s[k])
      hero.flecks.visible = s.shimmer
      if (!still) spin -= Math.PI * 2 * 0.55
    },
    destroy() {
      if (dead) return
      dead = true; cancelAnimationFrame(raf); ro.disconnect(); removeEventListener('pointermove', onMove)
      scene.traverse(o => { o.geometry?.dispose(); for (const m of [o.material].flat()) { m?.map?.dispose(); m?.dispose?.() } })
      renderer.dispose()
    },
  }
}
