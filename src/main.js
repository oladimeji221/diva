import { createApp, createSSRApp } from 'vue'
import '@fontsource-variable/bodoni-moda'
import '@fontsource-variable/bodoni-moda/wght-italic.css'
import '@fontsource-variable/instrument-sans'
import './style.css'
import App from './App.vue'
// The built page already contains its content, so Vue takes it over instead of redrawing it
const built = document.querySelector('#app').hasChildNodes()
;(built ? createSSRApp : createApp)(App).mount('#app')
