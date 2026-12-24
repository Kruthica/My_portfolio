import { useEffect, useRef, type ReactNode, type ElementType } from 'react'

export function Reveal({ as: Tag = 'div', className = '', delay = 0, children }: { as?: ElementType; className?: string; delay?: number; children: ReactNode }) {
  const ref = useRef<HTMLElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          el.classList.add('in')
          io.disconnect()
        }
      },
      { threshold: 0.2 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return (
    <Tag ref={ref} className={`reveal ${className}`} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </Tag>
  )
}

export function Label({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <p className={`label mb-6 flex items-center gap-3 ${className}`}>
      <svg viewBox="-10 -10 20 20" className="h-3 w-3 text-sakura" aria-hidden>
        <SparkShape />
      </svg>
      {children}
    </p>
  )
}

export function SparkShape() {
  return <path fill="currentColor" d="M0 -10 Q1.2 -1.2 10 0 Q1.2 1.2 0 10 Q-1.2 1.2 -10 0 Q-1.2 -1.2 0 -10Z" />
}

export function Dots() {
  return (
    <span className="flex gap-1.5" aria-hidden>
      {[0, 1, 2].map((i) => (
        <span key={i} className="h-2 w-2 rounded-full border border-line bg-fg/10" />
      ))}
    </span>
  )
}
