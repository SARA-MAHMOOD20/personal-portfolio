// Shared scroll layout math: section heights (vh), scroll offsets, camera waypoints.

export const isMobile =
  typeof window !== 'undefined' &&
  (window.innerWidth < 768 || /Mobi|Android/i.test(navigator.userAgent || ''))

// heights of the 5 sections in vh: jupiter/hero, black hole/about, galaxy/skills, network/projects, finale/contact
export const SECTION_H = [100, 100, 100, isMobile ? 300 : 140, 100]
export const TOTAL = SECTION_H.reduce((a, b) => a + b, 0)
export const PAGES = TOTAL / 100

const cum = [0]
SECTION_H.forEach((h) => cum.push(cum[cum.length - 1] + h))

// scroll offset (0..1) at which each section starts
export const OFFS = cum.slice(0, 5).map((c) => c / (TOTAL - 100))

// ---- the journey: camera flies forward along -z ----
// zone anchors: jupiter (3.2,0,-3) · black hole (0,-1,-42) · galaxy (-6,0,-100) · chain (4,-1,-136)
export const WAY = [
  [0, 0, 9],        // hero: facing Jupiter
  [0, -0.5, -28],   // about: approaching the black hole
  [-6, 3, -80],     // skills: wide on Andromeda
  [4, -1, -122],    // projects: inside the network
  [8, 6, -85],      // finale: pull back to the galaxy-network hybrid
]
export const LOOK = [
  [2.4, 0, -3],
  [0, -1, -42],
  [-6, 0, -100],
  [4, -1, -136],
  [-2, -1, -125],
]

// post-processing bus: World writes, Scene's effects read
export const fxBus = { aberr: 0 }

export const scrollBus = { el: null }

export function scrollToSection(i) {
  const el = scrollBus.el
  if (!el) return
  el.scrollTo({ top: OFFS[i] * (el.scrollHeight - el.clientHeight), behavior: 'smooth' })
}
