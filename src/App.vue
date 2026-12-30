<script setup>
import { ref, computed, nextTick, onMounted, onBeforeUnmount } from 'vue'
import Crest from './components/Crest.vue'
import Lockup from './components/Lockup.vue'
import Icon from './components/Icon.vue'
import Product from './components/Product.vue'
import { shades, products, colour, care, contact, tagline, whatsapp } from './brand.js'

const media = f => `./media/${f}`
const canvas = ref(), openEl = ref(), shadesEl = ref(), scrubEl = ref(), pour = ref(), madeEl = ref()
const ready = ref(false), noGl = ref(false), mode = ref('live'), shade = ref(0), playing = ref(false), solid = ref(false)
let stage, io, gone = false
const still = !import.meta.env.SSR && matchMedia('(prefers-reduced-motion: reduce)').matches

// Solid header once the 3D stage ends; captions fade out as they scroll away
function onScroll() {
  solid.value = madeEl.value.getBoundingClientRect().top < 76
  if (solid.value) return
  for (const c of document.querySelectorAll('.copy')) {
    const left = c.parentElement.getBoundingClientRect().bottom / innerHeight
    c.style.opacity = noGl.value ? 1 : Math.min(1, Math.max(0, (left - 0.62) / 0.33))
  }
}

onMounted(async () => {
  addEventListener('scroll', onScroll, { passive: true }); onScroll()
  io = new IntersectionObserver(([e]) => {
    if (still) return
    e.isIntersecting ? pour.value.play().catch(() => {}) : pour.value.pause()
  }, { threshold: 0.25 })
  io.observe(pour.value)
  const els = { open: openEl.value, shades: shadesEl.value, scrub: scrubEl.value }
  // Live 3D first, then the same scenes pre-rendered, then plain photos.
  async function playFrames() {
    stage?.destroy(); stage = null; mode.value = 'frames'; await nextTick()
    try {
      const { createFlipbook } = await import('./three/flipbook.js')
      const book = await createFlipbook(canvas.value, els, { still, base: './frames/' })
      if (gone) return book.destroy()
      stage = book; if (shade.value) stage.setShade(shade.value)
      ready.value = true
    } catch (e) { console.warn('Showing photos instead', e); ready.value = false; noGl.value = true }
  }
  try {
    const probe = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true })
    if (!probe) return playFrames()
    probe.getExtension('WEBGL_lose_context')?.loseContext()
    const [{ createStage }] = await Promise.all([import('./three/stage.js'), document.fonts.load('500 40px "Bodoni Moda Variable"').catch(() => {})])
    if (gone) return
    stage = createStage(canvas.value, els, { still, onLost: playFrames })
    if (shade.value) stage.setShade(shade.value)
    ready.value = true
  } catch { playFrames() }
})
onBeforeUnmount(() => { gone = true; removeEventListener('scroll', onScroll); stage?.destroy(); io?.disconnect() })

function pick(i) { if (i !== shade.value) { shade.value = i; stage?.setShade(i) } }
function togglePour() { pour.value.paused ? pour.value.play() : pour.value.pause() }

const HI = "Hi Diva's Lux! "
const picked = ref([])
const message = computed(() => HI + (picked.value.length
  ? `I'd like to order: ${products.filter(p => picked.value.includes(p.id)).map(p => p.name).join(', ')}.`
  : "I'd like to place an order."))
const ask = whatsapp(HI + "I'd like to place an order.")
const wholesale = whatsapp(HI + "I'd like to ask about wholesale packs.")
const gift = whatsapp(HI + "I'd like to order a lip care box.")
const scrub = whatsapp(HI + "I'd like to order the Sugar lip scrub. Is it available?")
const shadeLink = computed(() => whatsapp(HI + `I'd like to order a gloss in ${shades[shade.value].name}. Is it available?`))
</script>

<template>
  <a class="skip" href="#collection">Skip to the collection</a>
  <header :class="{ solid }">
    <a class="brand" href="#top" aria-label="Diva's Lux, back to top"><Crest /><span>Diva’s Lux</span></a>
    <nav aria-label="Main">
      <a href="#shades">Shades</a><a href="#scrub">Lip scrub</a><a href="#collection">Collection</a><a href="#sets">Sets</a><a class="btn small" :href="ask" target="_blank" rel="noopener"><Icon name="whatsapp" />Order</a>
    </nav>
  </header>

  <main id="top" :class="{ ready, 'no-gl': noGl }">
    <div class="show">
      <div class="pin"><canvas :key="mode" ref="canvas" aria-hidden="true"></canvas></div>
      <div class="acts">
        <section class="hero">
          <h1>Diva’s Lux</h1>
          <div class="hero-foot">
            <p><strong>{{ tagline }}</strong> Lip gloss, lipstick and sugar scrub, mixed and poured by hand.</p>
            <a class="btn" href="#collection">See the collection</a>
          </div>
        </section>

        <section ref="openEl" class="act long" aria-label="The tube">
          <div class="beat"><div class="copy"><h2>Heavy, clear, square.</h2><p>Thick acrylic walls hold the colour like a jewel, with the gold crest set on the front.</p></div></div>
          <div class="beat"><div class="copy"><h2>Loaded in one pull.</h2><p>The soft tip comes up coated, trailing gloss behind it.</p></div></div>
        </section>

        <section id="shades" ref="shadesEl" class="act" aria-label="Shades">
          <div class="copy">
            <h2>{{ shades[shade].name }}</h2>
            <p>Tap a colour to pour it into the tube.</p>
            <div class="swatches" role="group" aria-label="Choose a shade">
              <button v-for="(s, i) in shades" :key="s.name" :aria-pressed="i === shade" :aria-label="s.name" :title="s.name" @click="pick(i)"><i :style="{ background: s.gloss }"></i></button>
            </div>
            <a class="btn" :href="shadeLink" target="_blank" rel="noopener"><Icon name="whatsapp" />Order this shade</a>
          </div>
        </section>

        <section id="scrub" ref="scrubEl" class="act long" aria-label="Lip scrub">
          <div class="beat"><div class="copy"><h2>Then there’s the sugar.</h2><p>Her lip scrub is packed by the jar: coarse pink crystals, heaped over the rim.</p></div></div>
          <div class="beat"><div class="copy"><h2>Scrub first, gloss after.</h2><p>Buff it over your lips, wipe clean, then go in with colour.</p><a class="btn" :href="scrub" target="_blank" rel="noopener"><Icon name="whatsapp" />Order the scrub</a></div></div>
        </section>
      </div>
    </div>

    <section ref="madeEl" class="made">
      <div class="made-head"><h2>Every tube starts in her mixing bowl.</h2><p>No factory line. Diva blends the colour, fills each bottle and caps it herself.</p></div>
      <figure class="pour">
        <video ref="pour" :src="media('pour.mp4')" muted loop playsinline preload="metadata" :poster="media('pour.webp')" @play="playing = true" @pause="playing = false"></video>
        <button @click="togglePour">{{ playing ? 'Pause' : 'Play' }}</button>
        <figcaption>Blending a batch of red</figcaption>
      </figure>
      <figure><img :src="media('fill.webp')" width="828" height="1480" loading="lazy" alt="Red gloss being filled by syringe into three small crested bottles"><figcaption>Filled one bottle at a time</figcaption></figure>
      <figure><img :src="media('wand.webp')" width="828" height="1480" loading="lazy" alt="A pink cap and applicator lifted from a crested bottle"><figcaption>Capped, checked, ready</figcaption></figure>
    </section>

    <section class="crest">
      <Lockup />
      <img :src="media('lineup.webp')" width="2000" height="1125" loading="lazy" alt="A long row of Diva’s Lux glosses in pink, red, brown, purple and clear, each printed with the gold crest">
    </section>

    <section id="collection" class="collection">
      <h2>The collection</h2>
      <div class="grid lead"><Product v-for="p in colour" :key="p.id" :p="p" /></div>
      <h2 id="care" class="second">Care and tools</h2>
      <div class="grid"><Product v-for="p in care" :key="p.id" :p="p" /></div>
    </section>

    <section class="worn">
      <img :src="media('lips.webp')" width="821" height="679" loading="lazy" alt="Close-up of glossy lips beside two pink Diva’s Lux tubes">
      <img :src="media('face.webp')" width="720" height="940" loading="lazy" alt="Someone in a towel wrap holding up a pink gloss, wearing it on their lips">
      <h2>That’s the shine.</h2>
    </section>

    <section id="sets" class="sets">
      <div class="set-copy"><h2>Boxed up to give, or keep.</h2><p>Gloss, scrub and a lip brush, tucked into a pink box.</p><a class="btn dark" :href="gift" target="_blank" rel="noopener"><Icon name="whatsapp" />Order a box</a></div>
      <img :src="media('giftbox.webp')" width="995" height="1280" loading="lazy" alt="Pink gift box holding three glosses, two jars and a lip brush">
      <img :src="media('pack.webp')" width="1000" height="1256" loading="lazy" alt="Clear case packed with ten mini glosses in brown, pink and clear">
      <img :src="media('wholesale.webp')" width="1000" height="1099" loading="lazy" alt="Carton filled with three rows of glosses for a wholesale order">
      <div class="set-copy"><h2>Distance isn’t a barrier.</h2><p>Buying to resell? Ask Diva about wholesale packs, wherever you are.</p><a class="btn dark" :href="wholesale" target="_blank" rel="noopener"><Icon name="whatsapp" />Ask about wholesale</a></div>
    </section>

    <section id="order" class="order">
      <img :src="media('portrait.webp')" width="952" height="1280" loading="lazy" alt="Someone in sunlight applying a bright gloss from a pink-capped Diva’s Lux tube">
      <div class="order-form">
        <h2>Tell Diva what you want.</h2>
        <p>Pick your favourites. WhatsApp opens with your order already typed.</p>
        <div class="chips"><label v-for="p in products" :key="p.id"><input v-model="picked" type="checkbox" :value="p.id"><span>{{ p.name }}</span></label></div>
        <blockquote>{{ message }}</blockquote>
        <a class="btn big" :href="whatsapp(message)" target="_blank" rel="noopener"><Icon name="whatsapp" />Send on WhatsApp</a>
        <ul class="contact">
          <li><a :href="`tel:${contact.phone}`"><Icon name="phone" />Call {{ contact.phoneShown }}</a></li>
          <li><a :href="contact.instagram" target="_blank" rel="noopener"><Icon name="instagram" />Instagram</a></li>
          <li><a :href="contact.tiktok" target="_blank" rel="noopener"><Icon name="tiktok" />TikTok</a></li>
        </ul>
      </div>
    </section>
  </main>

  <a class="chat" :class="{ on: solid }" :href="ask" target="_blank" rel="noopener" aria-label="Order on WhatsApp"><Icon name="whatsapp" /></a>

  <footer>
    <Lockup />
    <nav aria-label="Contact">
      <a :href="ask" target="_blank" rel="noopener"><Icon name="whatsapp" />WhatsApp</a>
      <a :href="`tel:${contact.phone}`"><Icon name="phone" />{{ contact.phoneShown }}</a>
      <a :href="contact.instagram" target="_blank" rel="noopener"><Icon name="instagram" />Instagram</a>
      <a :href="contact.tiktok" target="_blank" rel="noopener"><Icon name="tiktok" />TikTok</a>
      <a href="#top">Back to top</a>
    </nav>
  </footer>
</template>
