// Vite plugin: search and sharing tags, structured data, sitemap, robots and the web app manifest.
import { contact, products, siteUrl, tagline } from '../src/brand.js'

const name = "Diva's Lux"
const title = "Diva's Lux | Handmade lip gloss, lipstick and lip scrub"
const description = 'Handmade lip gloss, liquid lipstick, sugar lip scrub, lip care sets and wholesale packs from Diva\'s Lux in Ago-Iwoye, Ogun State. Order on WhatsApp.'
const shareAlt = "Diva's Lux in large letters behind a pink-capped tube of hot pink gloss with a gold crest"

// The address comes from brand.js, or from the host (Netlify and Vercel announce it during the build).
function address(env = process.env) {
  const raw = siteUrl || env.SITE_URL || (env.NETLIFY && env.URL) || env.VERCEL_PROJECT_PRODUCTION_URL || ''
  return raw && new URL(/^https?:/.test(raw) ? raw : `https://${raw}`).href.replace(/\/?$/, '/')
}
const xml = s => s.replace(/[<>&"']/g, c => `&#${c.charCodeAt(0)};`)

export default function seo() {
  const site = address(), abs = p => site + p
  const business = {
    '@type': 'HealthAndBeautyBusiness', name, slogan: tagline, description, telephone: contact.phone,
    address: { '@type': 'PostalAddress', addressLocality: 'Ago-Iwoye', addressRegion: 'Ogun State', addressCountry: 'NG' },
    sameAs: [contact.instagram, contact.tiktok],
    contactPoint: { '@type': 'ContactPoint', contactType: 'sales', telephone: contact.phone, url: `https://wa.me/${contact.whatsapp}` },
    hasOfferCatalog: {
      '@type': 'OfferCatalog', name: 'Lip gloss, lipstick and lip care',
      itemListElement: products.map(p => ({ '@type': 'Offer', itemOffered: { '@type': 'Product', name: p.name, description: p.note, brand: { '@type': 'Brand', name }, ...(site && { image: abs(`media/${p.img}`) }) } })),
    },
    ...(site && { '@id': abs('#business'), url: site, logo: abs('icons/icon-512.png'), image: abs('share.jpg') }),
  }
  const graph = { '@context': 'https://schema.org', '@graph': [business, ...(site ? [{ '@type': 'WebSite', '@id': abs('#website'), url: site, name, inLanguage: 'en-NG', publisher: { '@id': abs('#business') } }] : [])] }
  const meta = (key, k, content) => ({ tag: 'meta', attrs: { [key]: k, content }, injectTo: 'head' })
  const link = attrs => ({ tag: 'link', attrs, injectTo: 'head' })

  return {
    name: 'divas-lux-seo',
    configResolved(c) {
      if (c.command === 'build' && !c.build.ssr && !site) c.logger.warn('SEO: no site address yet, so sitemap.xml, the canonical link and share-image tags are left out. Set siteUrl in src/brand.js.')
    },
    transformIndexHtml: () => [
      { tag: 'title', children: title, injectTo: 'head' },
      meta('name', 'description', description),
      meta('name', 'robots', 'index, follow, max-image-preview:large'),
      meta('name', 'application-name', name), meta('name', 'apple-mobile-web-app-title', name),
      ...(site ? [link({ rel: 'canonical', href: site })] : []),
      link({ rel: 'icon', href: './favicon.ico', sizes: '32x32' }),
      link({ rel: 'icon', href: './favicon.svg', type: 'image/svg+xml' }),
      link({ rel: 'apple-touch-icon', href: './icons/apple-touch-icon.png' }),
      link({ rel: 'manifest', href: './site.webmanifest' }),
      meta('property', 'og:type', 'website'), meta('property', 'og:site_name', name), meta('property', 'og:locale', 'en_GB'),
      meta('property', 'og:title', title), meta('property', 'og:description', description),
      meta('name', 'twitter:card', 'summary_large_image'),
      ...(site ? [
        meta('property', 'og:url', site), meta('property', 'og:image', abs('share.jpg')), meta('property', 'og:image:type', 'image/jpeg'),
        meta('property', 'og:image:width', '1200'), meta('property', 'og:image:height', '630'), meta('property', 'og:image:alt', shareAlt),
      ] : []),
      { tag: 'script', attrs: { type: 'application/ld+json' }, children: JSON.stringify(graph).replace(/</g, '\\u003c'), injectTo: 'head' },
    ],
    generateBundle() {
      if (this.environment?.config.build.ssr) return
      const file = (fileName, source) => this.emitFile({ type: 'asset', fileName, source })
      file('robots.txt', `User-agent: *\nAllow: /\n${site ? `\nSitemap: ${abs('sitemap.xml')}\n` : ''}`)
      if (site) file('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
  <url>
    <loc>${xml(site)}</loc>
    <lastmod>${new Date().toISOString().slice(0, 10)}</lastmod>
${['share.jpg', 'media/lineup.webp', 'media/giftbox.webp', 'media/wholesale.webp', ...products.map(p => `media/${p.img}`)].map(f => `    <image:image><image:loc>${xml(abs(f))}</image:loc></image:image>`).join('\n')}
  </url>
</urlset>
`)
      file('site.webmanifest', JSON.stringify({
        name, short_name: name, description, lang: 'en-NG', start_url: './', scope: './', display: 'standalone', background_color: '#2c030c', theme_color: '#4a0716',
        icons: [
          { src: './icons/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: './icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: './icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      }, null, 2))
    },
  }
}
