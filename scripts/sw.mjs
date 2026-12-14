import { createHash } from 'node:crypto'
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'

const walk = (dir) => readdirSync(dir).flatMap((n) => {
  const path = `${dir}/${n}`
  return statSync(path).isDirectory() ? walk(path) : [path]
})
const paths = walk('dist').filter((p) => p !== 'dist/sw.js').sort()
const hash = createHash('sha256')
paths.forEach((p) => hash.update(p).update(readFileSync(p)))
const files = paths.map((p) => (p === 'dist/index.html' ? '/' : p.slice(4)))

writeFileSync('dist/sw.js', `const CACHE = 'xo-${hash.digest('hex').slice(0, 12)}'
const FILES = ${JSON.stringify(files)}

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))))
})
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k.startsWith('xo-') && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()))
})
self.addEventListener('message', (e) => { if (e.data === 'skip') self.skipWaiting() })
self.addEventListener('fetch', (e) => {
  const req = e.request
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).catch(() => caches.match('/')))
    return
  }
  e.respondWith(caches.match(req, { ignoreVary: true }).then((hit) => hit || fetch(req)))
})
`)
console.log('made sw.js with', files.length, 'files')
