# Diva's Lux

Landing page for Diva's Lux lip care. Vue 3, Vite and Three.js.

```sh
npm install
npm run dev      # work on the site
npm run build    # make the live site in dist/
npm run icons    # remake the icons and share picture after changing the logo (needs Google Chrome)
npm run frames   # re-render the 3D images after changing shades, the logo or 3D models (needs Google Chrome)
```

Contacts, products, prices and shades are in `src/brand.js`.
Set `siteUrl` there once there is a domain: it switches on the sitemap, canonical link and share picture.
Netlify and Vercel supply the address by themselves. Search tags live in `tools/seo.mjs`.
