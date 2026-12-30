<script setup>
import { D_PATH, BARS, laurel } from '../logo.js'
const leaves = laurel()
</script>
<template>
  <svg viewBox="-46 -42 192 172" aria-hidden="true">
    <defs><linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#fbe3a6" /><stop offset=".5" stop-color="#d59f45" /><stop offset="1" stop-color="#f4d08a" />
    </linearGradient></defs>
    <g fill="url(#gold)" fill-rule="evenodd"><path :d="D_PATH" /><path :d="BARS" /><path :d="leaves" /></g>
  </svg>
</template>
