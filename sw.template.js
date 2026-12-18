/* Offline copy of the deck, like Google Slides offline.
   Generated at build time by the `offlineServiceWorker` plugin in vite.config.ts,
   which fills in the build version and the list of files to save. */

const VERSION = "__VERSION__"
const SHELL = `vpe-deck-${VERSION}`
const DATA = "vpe-data-v1"
const PRECACHE = __PRECACHE__
const API = "https://vibe-product-engineering-api.thingsbyryoo.workers.dev"
/** What the deck reads from the API on load: added slides, text/notes fixes, canvas edits. */
const API_WARM = ["/slides", "/overrides", "/canvas"]

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(SHELL)
      await cache.addAll(PRECACHE.map((url) => new Request(url, { cache: "reload" })))
      await self.skipWaiting()
    })(),
  )
})

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys()) {
        if (key.startsWith("vpe-deck-") && key !== SHELL) await caches.delete(key)
      }
      await self.clients.claim()
      await warmData()
    })(),
  )
})

/** Save the deck's API data now, so a first visit is enough to present offline. */
async function warmData() {
  const cache = await caches.open(DATA)
  await Promise.all(
    API_WARM.map(async (path) => {
      try {
        const response = await fetch(API + path, { mode: "cors", cache: "no-store" })
        if (response.ok) await cache.put(API + path, response)
      } catch {
        // Offline already: keep what was saved before.
      }
    }),
  )
}

self.addEventListener("message", (event) => {
  if (event.data === "warm") event.waitUntil(warmData())
})

self.addEventListener("fetch", (event) => {
  const request = event.request
  if (request.method !== "GET") return
  const url = new URL(request.url)

  if (url.origin === self.location.origin) {
    if (request.mode === "navigate") return event.respondWith(networkFirst(request, SHELL, "/", 4000))
    if (url.pathname.startsWith("/assets/")) return event.respondWith(cacheFirst(request, SHELL))
    // The "deck was updated" check fetches /?build=…: answer offline with the saved page.
    if (url.pathname === "/") return event.respondWith(networkFirst(request, SHELL, "/", 4000))
    return
  }

  if (url.origin === API) {
    // Health check and live signals must reflect the real connection.
    if (url.pathname === "/" || url.pathname === "/changes" || url.pathname.startsWith("/live")) return
    return event.respondWith(networkFirst(request, DATA, null, 6000))
  }

  if (url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com") {
    return event.respondWith(cacheFirst(request, DATA))
  }
})

async function networkFirst(request, cacheName, key, timeout) {
  const cache = await caches.open(cacheName)
  try {
    const response = await withTimeout(fetch(request), timeout)
    if (response.ok) await cache.put(key ?? request, response.clone())
    return response
  } catch {
    const saved = await cache.match(key ?? request, { ignoreVary: true })
    if (saved) return saved
    return Response.error()
  }
}

async function cacheFirst(request, cacheName) {
  const cache = await caches.open(cacheName)
  const saved = await cache.match(request, { ignoreVary: true })
  if (saved) return saved
  const response = await fetch(request)
  if (response.ok || response.type === "opaque") await cache.put(request, response.clone())
  return response
}

function withTimeout(promise, ms) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("timeout")), ms)
    promise.then(
      (value) => {
        clearTimeout(timer)
        resolve(value)
      },
      (error) => {
        clearTimeout(timer)
        reject(error)
      },
    )
  })
}
