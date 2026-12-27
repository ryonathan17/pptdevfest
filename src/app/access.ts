/**
 * View-only addresses: the deck is shown to the audience with every editing tool hidden
 * (comments, Edit canvas, added slides, note edits, screenshot uploads). Present, the
 * presenter view (notes read-only), timing and the overview still work. Editing stays on
 * the workers.dev address and localhost. `?view` turns view-only on anywhere, for checking.
 */
const VIEW_HOSTS = ["pptdevfest.ryoodesign.com"]

export const VIEW_ONLY =
  typeof window !== "undefined" &&
  (VIEW_HOSTS.includes(window.location.hostname) || new URLSearchParams(window.location.search).has("view"))
