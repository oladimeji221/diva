// Everything Diva will want to change lives in this file.

// The live address, e.g. 'https://divaslux.com'. Netlify and Vercel fill this in by themselves when it's empty.
export const siteUrl = ''

export const contact = {
  whatsapp: '2349061703431', // international format, digits only
  phone: '+2349061703431',
  phoneShown: '0906 170 3431',
  instagram: 'https://www.instagram.com/lipcarevendorinagoiwoye_',
  tiktok: 'https://www.tiktok.com/@lipcarevendorinagoiwoye',
}
export const tagline = 'Shine like you mean it.'

/** Opens WhatsApp with the message already typed. */
export const whatsapp = text => `https://wa.me/${contact.whatsapp}?text=${encodeURIComponent(text)}`

// Shades seen in her photos. Names are working names until her list arrives.
// gloss = colour in the tube, cap = cap colour, dark/mid = satin behind it
export const shades = [
  { name: 'Hot pink shimmer', gloss: '#e0044f', cap: '#ff7589', dark: '#3d0412', mid: '#a30a34', shimmer: true },
  { name: 'Cherry red', gloss: '#c00012', cap: '#f59ab8', dark: '#360206', mid: '#94101a', shimmer: false },
  { name: 'Burnt orange', gloss: '#e23a08', cap: '#ff7589', dark: '#3c0d04', mid: '#a8330f', shimmer: false },
  { name: 'Soft pink', gloss: '#e886a4', cap: '#f7b3c6', dark: '#4a1228', mid: '#8f3355', shimmer: true },
  { name: 'Nude taupe', gloss: '#a06a55', cap: '#ff7589', dark: '#2f140f', mid: '#7d4538', shimmer: false },
  { name: 'Cocoa', gloss: '#4a150c', cap: '#ff7589', dark: '#220806', mid: '#64231a', shimmer: false },
]

// Names are working names until her list arrives.
// price: add a string such as '₦5,000' and it appears on the page and in the WhatsApp message.
export const colour = [
  { id: 'shimmer', name: 'Shimmer lip gloss', note: 'Hot pink with fine glitter, in the square tube', img: 'gloss.webp', price: '', pos: '50% 62%' },
  { id: 'balltop', name: 'Ball-top gloss', note: 'Fluted bottle, sweet pink cap', img: 'lolly.webp', price: '', pos: '55% 50%' },
  { id: 'tint', name: 'Sheer pink gloss', note: 'A see-through wash of pink', img: 'tint.webp', price: '', pos: '40% 60%' },
  { id: 'cherry', name: 'Cherry red gloss', note: 'Deep red in a clear round tube', img: 'cherry.webp', price: '', pos: '50% 35%' },
  { id: 'nudes', name: 'Nude and brown gloss', note: 'Cream, rose, mauve and cocoa', img: 'nude.webp', price: '', pos: '50% 50%' },
  { id: 'lipstick', name: 'Liquid lipstick', note: 'Nude taupe and deep cocoa', img: 'nudes.webp', price: '', pos: '50% 55%' },
  { id: 'clear', name: 'Clear gloss', note: 'See-through, with flecks inside', img: 'clear.webp', price: '', pos: '45% 70%' },
  { id: 'glitter', name: 'Glitter gloss', note: 'Red, amber and magenta in domed tubes', img: 'dome.webp', price: '', pos: '40% 60%' },
  { id: 'squeeze', name: 'Squeeze-tube gloss', note: 'Soft pink, easy to carry', img: 'squeeze.webp', price: '', pos: '50% 50%' },
]
export const care = [
  { id: 'scrub', name: 'Sugar lip scrub', note: 'Pink or red, in a screw-top jar', img: 'scrubs.webp', price: '', pos: '50% 60%' },
  { id: 'brush', name: 'Silicone lip brush', note: 'Soft bristles for working in the scrub', img: 'brush.webp', price: '', pos: '45% 40%' },
  { id: 'liner', name: 'Lip liner', note: 'To shape before you gloss', img: 'liners.webp', price: '', pos: '50% 40%' },
  { id: 'set', name: 'Lip care set', note: 'Gloss, liner, lip mask and brush together', img: 'set.webp', price: '', pos: '50% 50%' },
]
export const products = [...colour, ...care]
