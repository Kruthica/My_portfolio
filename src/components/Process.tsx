import { useEffect, useRef, useState } from 'react'
import { PROCESS } from '../data'
import { Label, Reveal } from './ui'

export default function Process() {
  const list = useRef<HTMLOListElement>(null)
  const [fill, setFill] = useState(0)

  useEffect(() => {
    let raf = 0
    const update = () => {
      raf = 0
      const el = list.current
      if (!el) return
      const r = el.getBoundingClientRect()
      const p = (window.innerHeight * 0.6 - r.top) / r.height
      setFill(Math.max(0, Math.min(1, p)))
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <section id="process" aria-labelledby="process-title" className="relative flex min-h-[100svh] items-center px-6 py-24">
      <div className="mx-auto grid w-full max-w-[1120px] md:grid-cols-2">
        <div className="md:col-start-2">
          <Reveal className="scrim">
            <Label>Process</Label>
            <h2 id="process-title" className="font-display text-[clamp(2rem,4.4vw,3.4rem)] font-medium tracking-tight">From idea to finished.</h2>
          </Reveal>
          <ol ref={list} className="relative mt-12 ml-2">
            <span aria-hidden className="absolute left-0 top-1 bottom-1 w-px bg-line" />
            <span aria-hidden className="absolute left-0 top-1 w-px origin-top bg-gradient-to-b from-sakura to-lilac" style={{ height: 'calc(100% - 0.5rem)', transform: `scaleY(${fill})` }} />
            {PROCESS.map(([t, d], i) => {
              const lit = fill >= (i + 0.2) / PROCESS.length
              return (
                <li key={t} className="relative pb-10 pl-10 last:pb-0">
                  <span
                    aria-hidden
                    className={`absolute -left-[5px] top-1.5 h-[11px] w-[11px] rounded-full border transition-all duration-700 ${lit ? 'border-sakura bg-sakura shadow-[0_0_14px_var(--sakura)]' : 'border-line bg-ink'}`}
                  />
                  <p className={`font-mono text-[11px] transition-colors duration-700 ${lit ? 'text-sakura' : 'text-mist'}`}>0{i + 1}</p>
                  <h3 className="mt-1 font-display text-xl">{t}</h3>
                  <p className="mt-1 text-mist">{d}</p>
                </li>
              )
            })}
          </ol>
        </div>
      </div>
    </section>
  )
}
