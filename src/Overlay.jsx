import { useRef, useEffect } from 'react'
import { useScroll } from '@react-three/drei'
import { SECTION_H, scrollToSection } from './layout'
import { profile, about, aiSkills, chainSkills, projects } from './content'

/* ---------- helpers ---------- */

function Letters({ text, delay = 0, className = '' }) {
  return (
    <span className={className} aria-label={text} role="text">
      {text.split('').map((ch, i) => (
        <span key={i} className="ltr" style={{ animationDelay: `${delay + i * 0.045}s` }}>
          {ch === ' ' ? ' ' : ch}
        </span>
      ))}
    </span>
  )
}

function Reveal({ children, delay = 0, className = '' }) {
  const ref = useRef()
  const scroll = useScroll()
  useEffect(() => {
    const el = ref.current
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          el.classList.add('vis')
          io.disconnect()
        }
      },
      { root: scroll.el, threshold: 0.15 }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [scroll])
  return (
    <div ref={ref} className={`rv ${className}`} style={{ transitionDelay: `${delay}s` }}>
      {children}
    </div>
  )
}

function TiltCard({ children, className = '' }) {
  const ref = useRef()
  const onMove = (e) => {
    const el = ref.current
    const r = el.getBoundingClientRect()
    const px = (e.clientX - r.left) / r.width - 0.5
    const py = (e.clientY - r.top) / r.height - 0.5
    el.style.transform = `perspective(900px) rotateX(${-py * 8}deg) rotateY(${px * 8}deg) translateY(-4px)`
    el.style.setProperty('--gx', `${(px + 0.5) * 100}%`)
    el.style.setProperty('--gy', `${(py + 0.5) * 100}%`)
  }
  const onLeave = () => {
    ref.current.style.transform = ''
  }
  return (
    <div ref={ref} onMouseMove={onMove} onMouseLeave={onLeave} className={`tilt-card ${className}`}>
      {children}
      <div className="glare" />
    </div>
  )
}

const GH = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
    <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.55v-2.17c-3.2.7-3.87-1.35-3.87-1.35-.52-1.33-1.28-1.68-1.28-1.68-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.19 1.76 1.19 1.03 1.75 2.69 1.25 3.35.95.1-.74.4-1.25.72-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.41-2.7 5.38-5.26 5.67.41.35.77 1.05.77 2.12v3.14c0 .3.21.67.8.55A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z" />
  </svg>
)
const Ext = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14L21 3" />
  </svg>
)

const S = (i) => ({ height: `${SECTION_H[i]}vh` })

/* ---------- sections ---------- */

export default function Overlay() {
  return (
    <div className="w-full text-slate-200" style={{ fontFamily: 'Inter, sans-serif' }}>
      {/* ============ ZONE 01 · JUPITER — HERO ============ */}
      <section style={S(0)} className="relative flex items-center">
        <div className="max-w-6xl mx-auto w-full px-6 md:px-10">
          <div className="max-w-xl">
            <div className="zone-caption ltr-badge">Zone 01 — Jupiter orbit · 778M km from Sol</div>
            <div className="ltr-badge inline-flex items-center gap-2 font-mono text-xs text-slate-400 border border-slate-400/15 rounded-full px-4 py-1.5 mb-7 bg-[#0c0f22]/60 backdrop-blur">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_10px_#34d399] animate-pulse" />
              Available for freelance &amp; consulting
            </div>
            <h1 className="font-display font-bold leading-[1.04] tracking-tight text-5xl md:text-7xl mb-3">
              <Letters text={profile.name} delay={0.25} />
            </h1>
            <h2 className="font-display font-bold leading-tight tracking-tight text-2xl md:text-4xl gradient-text mb-5">
              <Letters text={profile.tagline} delay={0.7} />
            </h2>
            <p className="text-slate-400 text-base md:text-lg mb-9 hero-sub">{profile.sub}</p>
            <div className="flex flex-wrap gap-4 hero-sub" style={{ animationDelay: '1.5s' }}>
              <button
                onClick={() => scrollToSection(3)}
                className="btn-primary cursor-pointer"
              >
                View Projects →
              </button>
              <button
                onClick={() => scrollToSection(1)}
                className="btn-ghost cursor-pointer"
              >
                Begin the Journey
              </button>
            </div>
            <div className="flex gap-10 mt-11 hero-sub" style={{ animationDelay: '1.7s' }}>
              {profile.stats.map((s) => (
                <div key={s.label}>
                  <div className="font-display font-bold text-2xl text-cyan-300">{s.num}</div>
                  <div className="text-xs text-slate-500">{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="absolute bottom-7 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 font-mono text-[10px] tracking-[.3em] uppercase text-slate-500 animate-pulse">
          scroll to begin
          <span className="scroll-line" />
        </div>
      </section>

      {/* ============ ZONE 02 · EVENT HORIZON — ABOUT ============ */}
      <section style={S(1)} className="relative flex items-center">
        <div className="max-w-6xl mx-auto w-full px-6 md:px-10 grid md:grid-cols-[1.15fr_.85fr] gap-10 items-center">
          <div>
            <Reveal>
              <div className="zone-caption">Zone 02 — Event horizon</div>
              <div className="font-mono text-xs text-orange-300 tracking-[.18em] uppercase mb-3">// about</div>
              <h2 className="font-display font-semibold text-3xl md:text-4xl tracking-tight mb-5">{about.title}</h2>
            </Reveal>
            <Reveal delay={0.12}>
              <div className="glass rounded-2xl p-6 md:p-7 space-y-4 text-slate-400 text-[15px] leading-relaxed">
                {about.paragraphs.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
                <p className="text-slate-500 text-sm">{about.aside}</p>
              </div>
            </Reveal>
          </div>
          <Reveal delay={0.25} className="md:justify-self-end md:self-end">
            <div className="glass rounded-2xl p-6 max-w-xs">
              <div className="font-mono text-xs text-cyan-400 tracking-[.12em] uppercase mb-4">Quick facts</div>
              <ul className="space-y-3 text-sm text-slate-400">
                {about.facts.map((f, i) => (
                  <li key={i} className="flex gap-2.5">
                    <span className="text-cyan-400 mt-0.5">◆</span>
                    {f}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ============ ZONE 03 · ANDROMEDA — SKILLS ============ */}
      <section style={S(2)} className="relative flex flex-col items-center justify-start pt-24 md:pt-28">
        <Reveal className="text-center px-6">
          <div className="zone-caption justify-center flex">Zone 03 — Andromeda galaxy · M31</div>
          <div className="font-mono text-xs text-cyan-400 tracking-[.18em] uppercase mb-3">// skills</div>
          <h2 className="font-display font-semibold text-3xl md:text-4xl tracking-tight mb-3">Two constellations, one engineer</h2>
          <p className="text-slate-500 text-sm hidden md:block">Drift through the clusters — each glowing node is a tool I ship with.</p>
        </Reveal>
        {/* mobile fallback: chip lists (3D labels hidden on small screens) */}
        <div className="md:hidden mt-8 px-6 w-full max-w-md space-y-5">
          {[['AI', aiSkills, 'text-violet-300 border-violet-300/25'], ['Blockchain', chainSkills, 'text-cyan-300 border-cyan-300/25']].map(([t, list, cls]) => (
            <Reveal key={t}>
              <div className="glass rounded-2xl p-5">
                <div className={`font-mono text-xs tracking-[.14em] uppercase mb-3 ${String(cls).split(' ')[0]}`}>{t}</div>
                <div className="flex flex-wrap gap-2">
                  {list.map((s) => (
                    <span key={s} className={`font-mono text-xs border rounded-md px-2.5 py-1 ${cls}`}>{s}</span>
                  ))}
                </div>
              </div>
            </Reveal>
          ))}
        </div>
        <div className="hidden md:flex absolute bottom-16 inset-x-0 justify-center gap-64 font-mono text-xs tracking-[.2em] uppercase pointer-events-none">
          <span className="text-violet-300/80">artificial intelligence</span>
          <span className="text-cyan-300/80">blockchain</span>
        </div>
      </section>

      {/* ============ ZONE 04 · THE NETWORK — PROJECTS ============ */}
      <section style={S(3)} className="relative flex items-start md:items-center py-20">
        <div className="max-w-6xl mx-auto w-full px-6 md:px-10">
          <Reveal>
            <div className="zone-caption">Zone 04 — The network</div>
            <div className="font-mono text-xs text-cyan-400 tracking-[.18em] uppercase mb-3">// projects</div>
            <h2 className="font-display font-semibold text-3xl md:text-4xl tracking-tight mb-2">Selected work</h2>
            <p className="text-slate-500 text-sm mb-10 max-w-lg">Built, tested, shipped — pulsing live in the network behind these panels. Every repo has docs that respect your time.</p>
          </Reveal>
          <div className="grid md:grid-cols-2 gap-6">
            {projects.map((p, i) => (
              <Reveal key={p.name} delay={(i % 2) * 0.12} className={p.featured ? 'md:col-span-2' : ''}>
                <TiltCard className="glass rounded-2xl p-6 md:p-7 h-full flex flex-col">
                  <div className="flex items-center justify-between mb-4">
                    <span
                      className={`font-mono text-[10px] tracking-[.14em] uppercase px-2.5 py-1 rounded-md border ${
                        p.type === 'ai'
                          ? 'text-violet-300 border-violet-300/30 bg-violet-300/5'
                          : 'text-cyan-300 border-cyan-300/30 bg-cyan-300/5'
                      }`}
                    >
                      {p.type === 'ai' ? 'AI' : 'Blockchain'}
                    </span>
                    <span className="holo-dot" />
                  </div>
                  <h3 className="font-display font-semibold text-lg md:text-xl mb-2">{p.name}</h3>
                  <p className="text-slate-400 text-sm leading-relaxed mb-5 flex-1">{p.desc}</p>
                  <div className="flex items-end justify-between gap-4 flex-wrap">
                    <div className="flex flex-wrap gap-2">
                      {p.tags.map((t) => (
                        <span key={t} className="font-mono text-[11px] text-slate-400 border border-slate-400/15 rounded-md px-2 py-0.5">
                          {t}
                        </span>
                      ))}
                    </div>
                    <div className="flex gap-4 text-sm">
                      <a href={p.code} target="_blank" rel="noopener" className="flex items-center gap-1.5 text-slate-400 hover:text-cyan-300 transition">
                        <GH /> Code
                      </a>
                      {p.live && (
                        <a href={p.live} target="_blank" rel="noopener" className="flex items-center gap-1.5 text-slate-400 hover:text-cyan-300 transition">
                          <Ext /> Live
                        </a>
                      )}
                    </div>
                  </div>
                </TiltCard>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ============ ZONE 05 · HOME — CONTACT ============ */}
      <section style={S(4)} className="relative flex items-center justify-center">
        <div className="max-w-2xl mx-auto w-full px-6 text-center">
          <Reveal>
            <div className="zone-caption justify-center flex">Zone 05 — Home</div>
            <div className="font-mono text-xs text-cyan-400 tracking-[.18em] uppercase mb-3">// contact</div>
            <h2 className="font-display font-bold text-4xl md:text-5xl tracking-tight mb-4">Let&apos;s build something.</h2>
            <p className="text-slate-400 mb-8">
              Smart contract audits, LLM integrations, full dApps — tell me what you&apos;re making.
              I typically reply within 24 hours.
            </p>
            <a href={`mailto:${profile.email}`} className="btn-primary inline-block mb-9">
              {profile.email}
            </a>
            <div className="flex justify-center gap-3 flex-wrap">
              {[
                ['GitHub', profile.github],
                ['LinkedIn', profile.linkedin],
                ['X / Twitter', profile.x],
              ].map(([label, url]) => (
                <a
                  key={label}
                  href={url}
                  target="_blank"
                  rel="noopener"
                  className="border border-slate-400/15 rounded-lg px-5 py-2.5 text-sm text-slate-400 hover:text-cyan-300 hover:border-cyan-300/40 hover:-translate-y-0.5 transition bg-[#04050e]/40"
                >
                  {label}
                </a>
              ))}
            </div>
            <div className="font-mono text-xs text-slate-600 mt-14">
              © 2026 {profile.name} · designed &amp; built among the stars ✦
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  )
}
