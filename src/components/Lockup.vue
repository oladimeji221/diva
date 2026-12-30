<script setup>
import { D_PATH, BARS, FLOURISH, laurel } from '../logo.js'
const leaves = laurel()
</script>
<template>
  <svg viewBox="-62 -42 224 252" role="img" aria-label="Diva's Lux. Shine Like You Mean It">
    <defs><linearGradient id="foil" gradientUnits="userSpaceOnUse" x1="-40" y1="-40" x2="140" y2="200">
      <stop offset="0" stop-color="#fff0c4" /><stop offset=".28" stop-color="#d79a3c" /><stop offset=".5" stop-color="#ffe6a6" /><stop offset=".72" stop-color="#c98a2e" /><stop offset="1" stop-color="#f8d78e" />
    </linearGradient></defs>
    <g fill="url(#foil)" fill-rule="evenodd"><path :d="D_PATH" /><path :d="BARS" /><path :d="leaves" />
      <text x="50" y="160" text-anchor="middle" class="nm">DIVA’S LUX</text><text x="50" y="202" text-anchor="middle" class="tg">Shine Like You Mean It</text></g>
    <path :d="FLOURISH" transform="translate(-10 176) scale(1.2 .85)" fill="none" stroke="url(#foil)" stroke-width="1.5" />
  </svg>
</template>
<style scoped>
.nm{font:700 31px "Bodoni Moda Variable",Didot,serif}
.tg{font:italic 700 18px "Bodoni Moda Variable",Didot,serif}
</style>
