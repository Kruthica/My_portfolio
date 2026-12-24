import { EXPERIENCE } from '../data'
import { Label, Reveal } from './ui'

export default function Experience() {
  return (
    <section id="experience" aria-labelledby="experience-title" className="section-shell">
      <div className="section-content">
        <Reveal>
          <Label>Experience</Label>
          <h2 id="experience-title" className="section-heading">Engineering in practice.</h2>
        </Reveal>
        <div className="mt-8 grid gap-5">
          {EXPERIENCE.map((entry) => (
            <Reveal key={entry.company} className="glass rounded-2xl p-6 md:p-8">
              <p className="font-mono text-sm text-blush">{entry.dates}</p>
              <h3 className="mt-3 font-display text-2xl font-medium">{entry.title}</h3>
              <p className="mt-2 text-fg">{entry.company}</p>
              <p className="mt-4 max-w-3xl leading-relaxed text-mist">{entry.text}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
