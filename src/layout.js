// Shared scroll layout math: section heights (vh), scroll offsets, camera waypoints.

export const isMobile =
  typeof window !== 'undefined' &&
  (window.innerWidth < 768 || /Mobi|Android/i.test(navigator.userAgent || ''))

// heights of the 5 sections in vh: hero, about, skills, projects, contact
export const SECTION_H = [100, 100, 100, isMobile ? 300 : 140, 100]
export const TOTAL = SECTION_H.reduce((a, b) => a + b, 0)
export const PAGES = TOTAL / 100

const cum = [0]
SECTION_H.forEach((h) => cum.push(cum[cum.length - 1] + h))

// scroll offset (0..1) at which each section starts
export const OFFS = cum.slice(0, 5).map((c) => c / (TOTAL - 100))

// camera waypoints + look targets per section (zone i sits at y = -i*12)
export const WAY = [
  [0, 0, 9],
  [4.5, -12, 7.5],
  [0, -24, 10],
  [-3.5, -36, 9],
  [0, -48, 9],
]
export const LOOK = [
  [1.0, 0, 0],
  [1.2, -12, 0],
  [0, -24, 0],
  [-0.5, -36, -1],
  [0, -48, -0.5],
]

export const scrollBus = { el: null }

export function scrollToSection(i) {
  const el = scrollBus.el
  if (!el) return
  el.scrollTo({ top: OFFS[i] * (el.scrollHeight - el.clientHeight), behavior: 'smooth' })
}
