import { useEffect, useState } from "react"

/**
 * Offline copy of the deck (see sw.template.js): the first visit saves every slide,
 * asset and the API data, so the talk runs even when the venue wifi doesn't.
 * Off in the claude.ai preview copy and on the dev server.
 */
const enabled =
  typeof window !== "undefined" &&
  import.meta.env.PROD &&
  import.meta.env.VITE_CANVAS_LOCAL !== "1" &&
  typeof window.claude?.use !== "function" &&
  "serviceWorker" in navigator &&
  (location.protocol === "https:" || location.hostname === "localhost")

export function registerOffline() {
  if (!enabled) return
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch(() => {
      // Not available here (private mode, blocked): the deck still works online.
    })
  })
}

/** "ready" once the offline copy is saved, "offline" when the connection is gone. */
export function useOfflineStatus(): "ready" | "offline" | null {
  const [saved, setSaved] = useState(false)
  const [online, setOnline] = useState(() => (typeof navigator === "undefined" ? true : navigator.onLine))
  useEffect(() => {
    if (!enabled) return
    let alive = true
    void navigator.serviceWorker.ready.then(() => alive && setSaved(true))
    const up = () => setOnline(true)
    const down = () => setOnline(false)
    window.addEventListener("online", up)
    window.addEventListener("offline", down)
    return () => {
      alive = false
      window.removeEventListener("online", up)
      window.removeEventListener("offline", down)
    }
  }, [])
  if (!enabled) return null
  if (!online) return "offline"
  return saved ? "ready" : null
}
