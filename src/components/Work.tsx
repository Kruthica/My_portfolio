import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent } from 'react'
import { PROJECTS, type Project } from '../data'
import { Dots, Label, Reveal } from './ui'

function Card({ p, onOpen, tilt }: { p: Project; onOpen: (el: HTMLButtonElement) => void; tilt: boolean }) {
  const ref = useRef<HTMLElement>(null)
  const move = (e: MouseEvent) => {
    const el = ref.current
    if (!el || !tilt) return
    const r = el.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width
    const y = (e.clientY - r.top) / r.height
    el.style.transform = `perspective(900px) rotateX(${(0.5 - y) * 6}deg) rotateY(${(x - 0.5) * 6}deg)`
    el.style.setProperty('--mx', `${x * 100}%`)
    el.style.setProperty('--my', `${y * 100}%`)
  }
  const leave = () => {
    if (ref.current) ref.current.style.transform = ''
  }
  return (
    <article
      ref={ref}
      onMouseMove={move}
      onMouseLeave={leave}
      data-glow
      className="glass group relative block w-full overflow-hidden rounded-2xl text-left [transition:transform_0.5s_var(--ease),border-color_0.6s_var(--ease)] hover:border-[var(--line-hi)]"
    >
      <span aria-hidden className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-700 group-hover:opacity-100" style={{ background: 'radial-gradient(400px circle at var(--mx,50%) var(--my,50%), color-mix(in srgb, var(--sakura) 12%, transparent), transparent 60%)' }} />
      <span className="flex items-center justify-between border-b border-line px-4 py-2.5">
        <Dots />
        <span className="font-mono text-sm text-mist">{p.file}</span>
        <span className="w-10" />
      </span>
      <span className="block p-6">
        {p.screenshot && <img src={p.screenshot} alt={`${p.title} application interface`} loading="lazy" decoding="async" width="960" height="540" className="aspect-video w-full rounded-xl border border-line object-cover" /> }
        <span className="mt-6 block font-display text-xl font-medium">{p.title}</span>
        <span className="mt-1 block text-sm text-mist">{p.meta}</span>
        <p className="mt-4 leading-relaxed text-mist">{p.summary}</p>
        <span className="mt-5 flex flex-wrap gap-2">
          {p.chips.map((c) => (
            <span key={c} className="rounded-full border border-line px-3 py-1 font-mono text-sm text-mist">{c}</span>
          ))}
        </span>
        <span className="mt-6 flex flex-wrap gap-3">
          {p.live && <a className="btn btn-primary" href={p.live} target="_blank" rel="noreferrer" aria-label={`Live: ${p.title}`}>Live</a>}
          <a className="btn glass" href={p.repo} target="_blank" rel="noreferrer" aria-label={`Repository: ${p.title}`}>Repo</a>
          <button className="btn glass text-sakura" onClick={(e) => onOpen(e.currentTarget)} aria-haspopup="dialog">View details <span aria-hidden>→</span></button>
        </span>
      </span>
    </article>
  )
}

function Detail({ p, from, onClose, reduced }: { p: Project; from: DOMRect; onClose: () => void; reduced: boolean }) {
  const panel = useRef<HTMLDivElement>(null)
  const closeBtn = useRef<HTMLButtonElement>(null)
  const [shown, setShown] = useState(false)

  const invert = () => {
    const el = panel.current!
    const to = el.getBoundingClientRect()
    el.style.transform = `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width}, ${from.height / to.height})`
  }

  useLayoutEffect(() => {
    const el = panel.current!
    el.style.transition = 'none'
    if (!reduced) invert()
    requestAnimationFrame(() => {
      el.style.transition = reduced ? 'none' : 'transform 0.7s var(--ease), opacity 0.4s var(--ease)'
      el.style.transform = ''
      setShown(true)
      closeBtn.current?.focus({ preventScroll: true })
    })
  }, [])

  const close = () => {
    setShown(false)
    if (!reduced) invert()
    setTimeout(onClose, reduced ? 0 : 520)
  }

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
      if (e.key === 'Tab' && panel.current) {
        const f = panel.current.querySelectorAll<HTMLElement>('button, a')
        const first = f[0]
        const last = f[f.length - 1]
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  })

  let d = 0
  const step = () => ({ animationDelay: `${0.35 + d++ * 0.09}s` })

  return (
    <div className="fixed inset-0 z-50 grid place-items-center p-4" onMouseDown={(e) => e.target === e.currentTarget && close()}>
      <div aria-hidden className={`absolute inset-0 -z-10 bg-ink/60 backdrop-blur-md transition-opacity duration-500 ${shown ? 'opacity-100' : 'opacity-0'}`} onMouseDown={close} />
      <div ref={panel} role="dialog" aria-modal="true" aria-labelledby="detail-title" className="glass max-h-[88vh] w-[min(760px,100%)] origin-top-left overflow-y-auto rounded-2xl !bg-night/90">
        <div className="flex items-center justify-between border-b border-line px-5 py-3">
          <Dots />
          <span className="font-mono text-sm text-mist">{p.file}</span>
          <button ref={closeBtn} onClick={close} className="rounded-full border border-line px-4 py-3 text-base text-mist transition hover:text-fg">
            Close <span aria-hidden>✕</span>
          </button>
        </div>
        {(
          <div className="p-7 md:p-10">
            <p className="label detail-item" style={step()}>{p.role}</p>
            <h3 id="detail-title" className="detail-item mt-3 font-display text-3xl font-medium" style={step()}>{p.title}</h3>
            <ul className="mt-6 space-y-4">
              {p.points.map((pt) => (
                <li key={pt} className="detail-item flex gap-3 leading-relaxed text-fg/85" style={step()}>
                  <svg viewBox="-10 -10 20 20" className="mt-1.5 h-2.5 w-2.5 shrink-0 text-sakura" aria-hidden><circle r="5" fill="currentColor" /></svg>
                  {pt}
                </li>
              ))}
            </ul>
            <div className="detail-item mt-8" style={step()}>
              <p className="label mb-3">Stack</p>
              <div className="flex flex-wrap gap-2">
                {p.stack.map((s) => (
                  <span key={s} className="rounded-full border border-line px-3 py-1 font-mono text-sm text-mist">{s}</span>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default function Work({ reduced }: { reduced: boolean }) {
  const [open, setOpen] = useState<{ p: Project; el: HTMLButtonElement; rect: DOMRect } | null>(null)

  useEffect(() => {
    document.documentElement.style.overflow = open ? 'hidden' : ''
    return () => { document.documentElement.style.overflow = '' }
  }, [open])

  return (
    <section id="work" aria-labelledby="work-title" className="relative flex flex-col justify-center section-shell">
      <div className="mx-auto w-full max-w-[1120px]">
        <Reveal>
          <Label>Work</Label>
          <h2 id="work-title" className="font-display text-[clamp(2rem,4.4vw,3.4rem)] font-medium tracking-tight">Selected projects.</h2>
        </Reveal>
        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {PROJECTS.map((p, i) => (
            <Reveal key={p.id} delay={i * 120}>
              <div className={open?.p.id === p.id ? 'invisible' : ''}>
                <Card p={p} tilt={!reduced} onOpen={(el) => setOpen({ p, el, rect: el.getBoundingClientRect() })} />
              </div>
            </Reveal>
          ))}
        </div>
      </div>
      {open && (
        <Detail
          reduced={reduced}
          p={open.p}
          from={open.rect}
          onClose={() => {
            const el = open.el
            setOpen(null)
            requestAnimationFrame(() => el.focus({ preventScroll: true }))
          }}
        />
      )}
    </section>
  )
}
