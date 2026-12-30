<script setup>
import { whatsapp } from '../brand.js'
const props = defineProps({ p: Object })
const link = whatsapp(`Hi Diva's Lux! I'd like to order the ${props.p.name}${props.p.price ? ` (${props.p.price})` : ''}. Is it available?`)
const still = !import.meta.env.SSR && matchMedia('(prefers-reduced-motion: reduce)').matches
// Tilt the photo toward the pointer
function tilt(e) {
  if (still || e.pointerType !== 'mouse') return
  const el = e.currentTarget, r = el.getBoundingClientRect()
  el.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - 0.5) * 9}deg`)
  el.style.setProperty('--rx', `${((e.clientY - r.top) / r.height - 0.5) * -9}deg`)
}
function untilt(e) { for (const v of ['--rx', '--ry']) e.currentTarget.style.setProperty(v, '0deg') }
</script>
<template>
  <article>
    <div class="photo" @pointermove="tilt" @pointerleave="untilt"><img :src="`./media/${p.img}`" :style="{ objectPosition: p.pos }" loading="lazy" :alt="`${p.name}: ${p.note}`"></div>
    <div class="info"><div><h3>{{ p.name }}</h3><p>{{ p.note }}</p><p v-if="p.price" class="price">{{ p.price }}</p></div>
      <a class="btn small" :href="link" target="_blank" rel="noopener" :aria-label="`Order ${p.name} on WhatsApp`">Order</a></div>
  </article>
</template>
