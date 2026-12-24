import { useEffect, useRef, useState } from 'react'
import { SKILLS, SKILL_GROUPS } from '../data'
import { skillBus } from '../scene/bus'
import { Label, Reveal } from './ui'

export default function Skills({ fallback }: { fallback: boolean }) {
  const section = useRef<HTMLElement>(null)
  const tags = useRef<(HTMLButtonElement | null)[]>([])
  const [hover, setHover] = useState<number | null>(null)

  useEffect(() => {
    skillBus.hover = hover ?? -1
  }, [hover])

  // labels follow the projected 3D stars
  useEffect(() => {
    if (fallback) return
    let raf = 0
    const frame = () => {
      if (document.hidden) return
      raf = requestAnimationFrame(frame)
      const top = section.current?.getBoundingClientRect().top ?? 0
      tags.current.forEach((el, i) => {
        const p = skillBus.pts[i]
        if (!el || !p) return
        el.style.transform = `translate(-50%, 0) translate(${p.x}px, ${p.y - top + 16}px)`
        el.style.opacity = String(p.o)
        el.style.visibility = p.o < 0.05 ? 'hidden' : 'visible'
      })
    }
    const visibility = () => {
      cancelAnimationFrame(raf)
      if (!document.hidden) frame()
    }
    visibility()
    document.addEventListener('visibilitychange', visibility)
    return () => {
      cancelAnimationFrame(raf)
      document.removeEventListener('visibilitychange', visibility)
    }
  }, [fallback])

  return (
    <section ref={section} id="skills" aria-labelledby="skills-title" className="section-shell relative overflow-hidden">
      <div className="section-content">
      <Reveal className="scrim relative z-10">
        <Label>Skills</Label>
        <h2 id="skills-title" className="font-display text-[clamp(2rem,4.4vw,3.4rem)] font-medium tracking-tight">The tools I think with.</h2>
        <p className="mt-3 text-mist">Hover or tap a star</p>
      </Reveal>

      <ul aria-label="Skills" className={fallback ? 'mt-12 flex max-w-xl flex-wrap justify-center gap-3' : 'sr-only'}>
        {SKILLS.map((s) => (
          <li key={s} className={fallback ? 'glass rounded-full px-4 py-2 text-sm' : ''}>{s}</li>
        ))}
      </ul>

      {!fallback && (
        <div>
          {        SKILLS.map((s, i) => (
          <button
            key={s}
            type="button"
            ref={(el) => {
              tags.current[i] = el
            }}
            onMouseEnter={() => setHover(i)}
            onMouseLeave={() => setHover(null)}
            onFocus={() => setHover(i)}
            onBlur={() => setHover(null)}
            onClick={() => setHover(hover === i ? null : i)}
            className={`glass absolute left-0 top-0 z-10 whitespace-nowrap rounded-full px-3 py-3 font-mono text-sm tracking-wide transition-[color,border-color,scale] duration-500 ${hover === i ? 'scale-110 !border-sakura text-sakura' : 'text-fg'}`}
          >
            {s}
          </button>
          ))}
        </div>
      )}
      <div className={`${fallback ? 'mt-8' : 'mt-[55vh]'} relative z-10 grid gap-6 md:grid-cols-3`}>
        {Object.entries(SKILL_GROUPS).map(([group, skills]) => (
          <div key={group} className="glass rounded-2xl p-5">
            <h3 className="font-display text-xl text-blush">{group}</h3>
            <p className="mt-3 leading-relaxed text-fg">{skills.join(', ')}</p>
          </div>
        ))}
      </div>
      </div>
    </section>
  )
}
