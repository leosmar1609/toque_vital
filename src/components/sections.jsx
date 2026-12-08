import { useEffect, useState } from 'react'
import { ArrowUpRight, ChevronLeft, ChevronRight, Quote, Star, CalendarDays, ClipboardList } from 'lucide-react'
import Icon from '../lib/icons.jsx'
import { Button, Photo, Reveal, SectionHeading } from './ui.jsx'
import { services, testimonials } from '../data/mock.js'

/* ── Serviços ──────────────────────────────────────────────────── */
export function ServicesGrid() {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {services.map((s, i) => (
        <Reveal key={s.id} delay={(i % 3) * 90}>
          <a href={`#/agendar?servico=${s.id}`} className="group block h-full overflow-hidden rounded-[28px] bg-white shadow-soft transition-all duration-500 hover:-translate-y-1.5 hover:shadow-lift">
            <div className="relative h-56 overflow-hidden">
              <Photo src={s.image} alt={s.title} className="h-full" imgClassName="transition-transform duration-[1.2s] ease-out group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-sage-900/45 via-transparent to-transparent" />
              <span className="absolute bottom-4 left-4 grid h-12 w-12 place-items-center rounded-2xl bg-white/90 text-sage-700 backdrop-blur">
                <Icon name={s.icon} size={22} />
              </span>
            </div>
            <div className="p-6">
              <h3 className="flex items-start justify-between gap-3 text-2xl font-medium text-sage-900">
                {s.title}
                <ArrowUpRight size={20} className="mt-1 shrink-0 text-sage-400 transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-sage-700" />
              </h3>
              <p className="mt-2 text-[15px] leading-relaxed text-muted">{s.short}</p>
            </div>
          </a>
        </Reveal>
      ))}
    </div>
  )
}

/* ── Depoimentos ───────────────────────────────────────────────── */
export function Testimonials() {
  const [i, setI] = useState(0)
  const [paused, setPaused] = useState(false)
  const t = testimonials[i]
  const go = (d) => setI((x) => (x + d + testimonials.length) % testimonials.length)

  useEffect(() => {
    if (paused) return
    const id = setInterval(() => go(1), 6500)
    return () => clearInterval(id)
  }, [paused])

  return (
    <section className="py-16 sm:py-28">
      <div className="container-tv">
        <SectionHeading eyebrow="Depoimentos" title={<>Quem já passou <span className="italic text-sage-600">por aqui</span></>} />

        <Reveal className="mx-auto mt-14 max-w-4xl" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
          <div className="relative overflow-hidden rounded-[36px] bg-white p-8 shadow-soft sm:p-14">
            <Quote size={80} className="absolute -top-2 right-6 text-sage-100" strokeWidth={1} />
            <div key={i} className="relative animate-fade-up">
              <div className="flex gap-1 text-sand-400">
                {Array.from({ length: 5 }, (_, k) => <Star key={k} size={18} fill="currentColor" strokeWidth={0} />)}
              </div>
              <blockquote className="mt-6 font-serif text-2xl leading-snug text-sage-900 sm:text-[32px] sm:leading-[1.3]">“{t.text}”</blockquote>
              <div className="mt-8 flex items-center gap-4">
                <img src={t.photo} alt="" className="h-14 w-14 rounded-full object-cover ring-4 ring-sage-50" />
                <div>
                  <p className="font-semibold text-sage-900">{t.name}</p>
                  <p className="text-sm text-muted">{t.info}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-8 flex items-center justify-between">
            <div className="flex -space-x-3">
              {testimonials.map((p, k) => (
                <button
                  key={p.name}
                  type="button"
                  onClick={() => setI(k)}
                  className={`rounded-full ring-4 transition-all duration-300 ${k === i ? 'z-10 scale-110 ring-sage-500' : 'ring-sand-50 opacity-70 hover:opacity-100'}`}
                  aria-label={`Depoimento de ${p.name}`}
                >
                  <img src={p.photo} alt="" className="h-11 w-11 rounded-full object-cover" />
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => go(-1)} className="grid h-12 w-12 place-items-center rounded-full border border-sand-300 text-sage-800 transition hover:bg-white" aria-label="Anterior"><ChevronLeft size={20} /></button>
              <button type="button" onClick={() => go(1)} className="grid h-12 w-12 place-items-center rounded-full bg-sage-700 text-white transition hover:bg-sage-800" aria-label="Próximo"><ChevronRight size={20} /></button>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

/* ── Chamada final ─────────────────────────────────────────────── */
export function CtaBand() {
  return (
    <section className="container-tv pb-24">
      <Reveal className="relative overflow-hidden rounded-[40px] bg-sage-800 px-6 py-16 text-center sm:px-16 sm:py-20">
        <img src="./img/meditacao.jpg" alt="" className="absolute inset-0 h-full w-full object-cover opacity-20 mix-blend-luminosity" />
        <div className="absolute inset-0 bg-gradient-to-br from-sage-800/80 via-sage-800/70 to-sage-900/90" />
        <div className="relative mx-auto max-w-2xl">
          <p className="eyebrow justify-center text-sage-300"><span className="h-px w-6 bg-sage-400" /> Primeiro passo</p>
          <h2 className="mt-5 text-4xl leading-tight font-medium text-white sm:text-6xl">
            Você merece <span className="italic text-sand-300">esse cuidado.</span>
          </h2>
          <p className="mt-6 text-lg text-sage-100/80">Mostre onde incomoda, escolha o horário e deixe o resto com a gente.</p>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <Button as="a" href="#/agendar" variant="light" size="lg"><CalendarDays size={18} /> Agendar massagem</Button>
            <Button as="a" href="#/sobre" size="lg" className="border border-white/25 bg-white/10! shadow-none! backdrop-blur hover:bg-white/20!">
              <ClipboardList size={18} /> Conhecer a profissional
            </Button>
          </div>
        </div>
      </Reveal>
    </section>
  )
}
