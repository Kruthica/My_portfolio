import { useState } from 'react'
import { SECTIONS } from '../data'
import { SparkShape } from './ui'

type Props = { active: string }

export default function Nav({ active }: Props) {
  const [open, setOpen] = useState(false)
  const links = SECTIONS.slice(1)

  return (
    <header className="intro-nav fixed inset-x-0 top-4 z-40 flex justify-center px-4">
      <nav aria-label="Primary" className="glass relative flex items-center gap-2 rounded-full py-2 pr-2 pl-5">
        <a href="#hero" className="mr-1 font-display text-xs sm:text-sm font-semibold tracking-wider">
          KRUTHICA<span className="text-sakura">.</span>D
        </a>

        <ul className="hidden items-center gap-6 px-3 text-sm text-mist lg:flex">
          {links.map((s) => (
            <li key={s.id} className="relative">
              {active === s.id && (
                <svg viewBox="-10 -10 20 20" className="absolute -top-2.5 left-1/2 h-2 w-2 -translate-x-1/2 text-sakura" aria-hidden>
                  <SparkShape />
                </svg>
              )}
              <a href={`#${s.id}`} aria-current={active === s.id} className={`ulink transition-colors duration-500 hover:text-fg ${active === s.id ? 'text-fg' : ''}`}>
                {s.label}
              </a>
            </li>
          ))}
        </ul>

        <span className="flex items-center gap-2 rounded-full border border-line px-2 py-1.5 font-mono text-[10px] text-fg sm:px-3">
          <span className="relative flex h-1.5 w-1.5">
            <span className="absolute inset-0 animate-ping rounded-full bg-sakura opacity-50 motion-reduce:hidden" />
            <span className="h-1.5 w-1.5 rounded-full bg-sakura" />
          </span>
          Open to work
        </span>

        <button onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls="mobile-menu" className="rounded-full border border-line min-h-11 px-3 py-2 font-display text-sm lg:hidden">
          Menu
        </button>

        {open && (
          <ul id="mobile-menu" className="glass absolute inset-x-0 top-[calc(100%+0.5rem)] rounded-3xl p-3 lg:hidden">
            {links.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`} onClick={() => setOpen(false)} className={`block rounded-2xl px-4 py-3 text-sm ${active === s.id ? 'text-sakura' : 'text-fg'}`}>
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        )}
      </nav>
    </header>
  )
}
