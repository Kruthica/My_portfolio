import { HERO_SUBTITLE } from '../data'

const LINE_A = 'Where technology meets'
const LINE_B = 'curiosity.'

function Letters({ text, start, className = '' }: { text: string; start: number; className?: string }) {
  return (
    <span className={className} aria-hidden>
      {text.split(' ').map((word, wordIndex, words) => (
        <span key={wordIndex}>
          {wordIndex > 0 && ' '}
          <span className="inline-block whitespace-nowrap">
            {word.split('').map((ch, i) => (
              <span key={i} className="intro-letter" style={{ animationDelay: `${start + (words.slice(0, wordIndex).join(' ').length + (wordIndex > 0 ? 1 : 0) + i) * 0.028}s` }}>
                {ch}
              </span>
            ))}
          </span>
        </span>
      ))}
    </span>
  )
}

export default function Hero() {
  return (
    <section id="hero" aria-label="Introduction" className="relative flex min-h-[100svh] items-center px-4 py-24 md:px-8">
      <div className="intro-window relative mx-auto flex w-full max-w-[1120px] flex-col items-center justify-center">
        <div className="scrim w-full px-6 text-center">
          <p className="label intro-sub mb-5 !text-sm">Electronics × Code × Design</p>
          <h1 className="mx-auto max-w-4xl font-display text-[clamp(2.2rem,min(5.4vw,7.4vh),4.6rem)] font-semibold leading-[1.02] tracking-tight">
            <span className="sr-only">Where technology meets curiosity.</span>
            <Letters text={LINE_A} start={0.9} />
            <br />
            <Letters text={LINE_B} start={0.9 + LINE_A.length * 0.028} className="text-sakura" />
          </h1>
          <p className="intro-sub mx-auto mt-5 max-w-xl text-xl leading-relaxed text-fg">
            {HERO_SUBTITLE}
          </p>
        </div>
      </div>
    </section>
  )
}
