import { useEffect, useRef, useState } from 'react'
import World from './scene/World'
import { ABOUT, LINKS, SECTIONS } from './data'
import Nav from './components/Nav'
import Hero from './components/Hero'
import Skills from './components/Skills'
import Work from './components/Work'
import Experience from './components/Experience'
import SocialIcon from './components/SocialIcon'
import { Label, Reveal } from './components/ui'

const hasWebGL = () => {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}

export default function App() {
  const [reduced, setReduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [gl] = useState(hasWebGL)
  const [active, setActive] = useState('hero')
  const canvas = useRef<HTMLCanvasElement>(null)
  const world = useRef<World | null>(null)
  const speed = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const change = () => setReduced(media.matches)
    media.addEventListener('change', change)
    return () => media.removeEventListener('change', change)
  }, [])

  useEffect(() => {
    if (!gl || reduced || !canvas.current) return
    let w: World
    try {
      w = new World(canvas.current, { reduced })
    } catch {
      return
    }
    world.current = w

    const els = SECTIONS.map((s) => document.getElementById(s.id)!)
    let lastStop = 0
    let lastT = performance.now()
    let vel = 0
    let raf = 0

    const measure = () => {
      raf = 0
      const mid = window.scrollY + window.innerHeight / 2
      const centers = els.map((el) => el.offsetTop + el.offsetHeight / 2)
      let stop = 0
      if (mid >= centers[centers.length - 1]) stop = centers.length - 1
      else
        for (let i = 0; i < centers.length - 1; i++) {
          if (mid < centers[i + 1]) {
            stop = i + Math.max(0, (mid - centers[i]) / (centers[i + 1] - centers[i]))
            break
          }
        }
      const now = performance.now()
      const dt = Math.max(16, now - lastT) / 1000
      vel = vel * 0.6 + ((stop - lastStop) / dt) * 0.4
      lastStop = stop
      lastT = now
      w.setStop(stop)
      w.setVelocity(vel)
      setActive(SECTIONS[Math.round(stop)].id)
      if (speed.current && !reduced) speed.current.style.opacity = String(Math.min(1, Math.max(0, Math.abs(vel) - 0.8) * 0.6))
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(measure)
    }
    // decay velocity when scrolling stops
    const idle = setInterval(() => {
      if (performance.now() - lastT > 120) {
        vel *= 0.5
        w.setVelocity(vel)
        if (speed.current) speed.current.style.opacity = '0'
      }
    }, 100)
    const onOver = (e: PointerEvent) => {
      const el = (e.target as HTMLElement).closest?.('[data-glow]')
      if (!el) return w.setFocus(null)
      const r = el.getBoundingClientRect()
      w.setFocus({ x: ((r.left + r.width / 2) / window.innerWidth) * 2 - 1, y: 1 - ((r.top + r.height / 2) / window.innerHeight) * 2 })
    }
    window.addEventListener('pointerover', onOver, { passive: true })
    const onPointer = (e: PointerEvent) => w.setPointer((e.clientX / window.innerWidth) * 2 - 1, -((e.clientY / window.innerHeight) * 2 - 1))

    measure()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    window.addEventListener('pointermove', onPointer, { passive: true })
    return () => {
      cancelAnimationFrame(raf)
      clearInterval(idle)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      window.removeEventListener('pointermove', onPointer)
      window.removeEventListener('pointerover', onOver)
      w.dispose()
      world.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gl, reduced])

  // keep active nav state when WebGL is unavailable
  useEffect(() => {
    if (gl && !reduced) return
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setActive(e.target.id)), { threshold: 0.5 })
    SECTIONS.forEach((s) => io.observe(document.getElementById(s.id)!))
    return () => io.disconnect()
  }, [gl, reduced])

  return (
    <>
      {(!gl || reduced) && <div aria-hidden className="css-nebula pointer-events-none fixed inset-0 z-0" />}
      {gl && !reduced && <canvas ref={canvas} aria-hidden className="intro-world pointer-events-none fixed inset-0 z-0 h-full w-full" />}
      <div ref={speed} aria-hidden className="speed-lines pointer-events-none fixed inset-0 z-[1] opacity-0" />

      {/* decorative side texts */}
      <div aria-hidden className="intro-nav pointer-events-none fixed left-6 top-1/2 z-10 hidden -translate-y-1/2 flex-col items-center gap-4 xl:flex">
        <span className="h-10 w-px bg-line" />
      </div>
      <div aria-hidden className="intro-nav pointer-events-none fixed right-6 top-1/2 z-10 hidden -translate-y-1/2 flex-col items-center gap-3 xl:flex">
        <span className="font-mono text-[10px] tracking-[0.4em] text-mist [writing-mode:vertical-rl]">SCROLL</span>
        <span className="h-12 w-px bg-gradient-to-b from-sakura to-transparent" />
      </div>

      <Nav active={active} />

      <main className="relative z-10">
        <Hero />

        <section id="about" aria-labelledby="about-title" className="section-shell">
          <div className="section-content">
            <Reveal className="scrim">
              <Label>About</Label>
              <h2 id="about-title" className="font-display text-[clamp(2rem,4vw,3.2rem)] font-medium leading-[1.08] tracking-tight">
                Curious by nature. Technical by training. <span className="text-sakura">Creative by instinct.</span>
              </h2>
              <p className="mt-6 max-w-lg leading-relaxed text-mist">
                {ABOUT}
              </p>
              <ul className="mt-8 flex flex-wrap gap-2">
                {['VIT Chennai', 'CGPA 9.04', 'Open to frontend internships'].map((c) => (
                  <li key={c} className="glass rounded-full px-4 py-2 text-sm">{c}</li>
                ))}
              </ul>
              <p className="mt-6 text-mist">Outside code: electronics, design.</p>
            </Reveal>
          </div>
        </section>

        <Work reduced={reduced} />
        <Experience />
        <Skills fallback={!gl || reduced} />

        <section id="contact" aria-labelledby="contact-title" className="section-shell pb-0">
          <div className="section-content">
            <Reveal className="scrim">
              <Label>Contact</Label>
              <h2 id="contact-title" className="font-display text-[clamp(2rem,4.4vw,3.4rem)] font-medium leading-[1.05] tracking-tight">Let's build something interesting.</h2>
              <p className="mt-5 text-mist">Have an idea, project, or opportunity? Let's talk.</p>
              <a href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(LINKS.email)}`} target="_blank" rel="noopener noreferrer" className="btn btn-primary mt-9">
                Email me <span aria-hidden>→</span>
              </a>
              <div className="mt-5 flex flex-wrap gap-3">
                <a className="btn glass" href={LINKS.linkedin} target="_blank" rel="noreferrer"><SocialIcon kind="linkedin" />LinkedIn</a>
                <a className="btn glass" href={LINKS.github} target="_blank" rel="noreferrer"><SocialIcon kind="github" />GitHub</a>
                <a className="btn glass" href={LINKS.resume} download>Download resume</a>
              </div>
            </Reveal>
          </div>
          <footer className="mx-auto flex w-full max-w-[1120px] flex-wrap justify-between gap-4 mt-12 border-t border-line py-8 text-sm text-mist">
            <span>© 2026 Kruthica D</span>
            <a href="#hero" className="ulink">Back to top ↑</a>
          </footer>
        </section>
      </main>
    </>
  )
}
