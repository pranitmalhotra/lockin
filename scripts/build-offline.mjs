import { createHash } from 'node:crypto'
import { readdir, readFile, writeFile } from 'node:fs/promises'

const output = new URL('../dist/', import.meta.url)
const assets = [
  '/index.html',
  '/manifest.webmanifest',
  '/icon-192.png',
  '/icon-512.png',
  '/geist.woff2',
  '/vercel-brand.css',
  ...(await readdir(new URL('assets/', output)))
    .sort()
    .map((file) => `/assets/${file}`),
]
const hash = createHash('sha256')
for (const asset of assets)
  hash.update(await readFile(new URL(asset.slice(1), output)))
const cache = `lockin-${hash.digest('hex').slice(0, 12)}`

await writeFile(
  new URL('sw.js', output),
  `
const cacheName = ${JSON.stringify(cache)}
const precache = ${JSON.stringify(assets)}

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(precache)))
})

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) {
      if (name.startsWith('lockin-') && name !== cacheName) await caches.delete(name)
    }
    await self.clients.claim()
  })())
})

self.addEventListener('fetch', event => {
  const { request } = event
  const url = new URL(request.url)
  if (request.method !== 'GET' || url.origin !== self.location.origin) return
  if (request.mode === 'navigate' || precache.includes(url.pathname)) {
    event.respondWith((async () => {
      const cache = await caches.open(cacheName)
      const path = request.mode === 'navigate' ? '/index.html' : url.pathname
      return (await cache.match(path)) ?? fetch(request)
    })())
  }
})
`,
)
