import { lazy, Suspense, useEffect, useState } from 'react'
import { useProgress } from '@react-three/drei'
import { profile } from './content'
import { scrollToSection } from './layout'

const Scene = lazy(() => import('./Scene'))

function Loader() {
  const { active } = useProgress()
  const [minDone, setMinDone] = useState(false)
  const [gone, setGone] = useState(false)
  const done = minDone && !active

  useEffect(() => {
    const t = setTimeout(() => setMinDone(true), 2000)
    return () => clearTimeout(t)
  }, [])

  useEffect(() => {
    if (done) {
      const t = setTimeout(() => setGone(true), 700)
      return () => clearTimeout(t)
    }
  }, [done])

  if (gone) return null
  return (
    <div className={`loader ${done ? 'fade' : ''}`}>
      <div className="cube">
        <i /><i /><i /><i /><i /><i />
      </div>
      <div className="font-mono text-sm text-slate-400">
        &lt;<span className="text-cyan-400">{profile.logo}</span>/&gt;
      </div>
      <div className="lbar"><span /></div>
      <div className="font-mono text-[11px] tracking-[.25em] uppercase text-slate-600">
        plotting course · jupiter → andromeda
      </div>
    </div>
  )
}

export default function App() {
  return (
    <>
      <Loader />

      <nav className="fixed top-0 inset-x-0 z-50 pointer-events-none flex items-center justify-between px-6 md:px-10 h-16 bg-gradient-to-b from-[#04050e]/85 to-transparent">
        <button
          onClick={() => scrollToSection(0)}
          className="pointer-events-auto font-mono text-[15px] text-slate-200 cursor-pointer"
        >
          &lt;<span className="text-cyan-400">{profile.logo}</span>/&gt;
        </button>
        <div className="pointer-events-auto flex items-center gap-4 md:gap-7 text-sm text-slate-400">
          <button onClick={() => scrollToSection(1)} className="hidden sm:block hover:text-white transition cursor-pointer">About</button>
          <button onClick={() => scrollToSection(2)} className="hidden sm:block hover:text-white transition cursor-pointer">Skills</button>
          <button onClick={() => scrollToSection(3)} className="hover:text-white transition cursor-pointer">Projects</button>
          <button
            onClick={() => scrollToSection(4)}
            className="border border-cyan-400/40 text-cyan-300 px-4 py-1.5 rounded-lg hover:bg-cyan-400/10 hover:shadow-[0_0_18px_rgba(34,211,238,.25)] transition cursor-pointer"
          >
            Hire Me
          </button>
        </div>
      </nav>

      <div className="fixed inset-0">
        <Suspense fallback={null}>
          <Scene />
        </Suspense>
      </div>
    </>
  )
}
