import { useEffect, useState } from 'react'
import { GraduationCap, BriefcaseBusiness, Award, CalendarDays, Quote, X, ChevronLeft, ChevronRight, Expand, Check } from 'lucide-react'
import { Button, Photo, Portal, Reveal, SectionHeading } from '../components/ui.jsx'
import { ServicesGrid, CtaBand } from '../components/sections.jsx'
import { methodology, gallery } from '../data/mock.js'
import { useStore } from '../lib/store.jsx'

export default function About() {
  const { site } = useStore()
  const [lightbox, setLightbox] = useState(null)
  const courses = [...(site.courses ?? [])].sort((a, b) => String(b.year).localeCompare(String(a.year)))

  return (
    <>
      {/* ── Perfil ─────────────────────────────────────────────── */}
      <section className="relative overflow-hidden pt-20 pb-14 sm:pt-36 sm:pb-20">
        <div className="pointer-events-none absolute -top-40 -left-40 -z-10 h-[520px] w-[520px] rounded-full bg-sage-200/50 blur-3xl" />
        <div className="container-tv grid items-center gap-10 lg:grid-cols-[1fr_1.15fr] lg:gap-20">
          <div className="relative mx-auto w-full max-w-sm sm:max-w-md">
            <div className="absolute -inset-4 -rotate-3 rounded-[44px] bg-sand-200/70" />
            <Photo src={site.photo} alt={site.name} className="relative aspect-[4/5] rounded-[36px] shadow-lift animate-fade-in" imgClassName="object-top" />
            <div className="absolute -bottom-5 left-1/2 flex w-max -translate-x-1/2 items-center gap-2 rounded-full bg-white px-4 py-2.5 text-sm font-semibold text-sage-800 shadow-lift">
              <Award size={18} className="text-sage-600" /> {courses.length} cursos e especializações
            </div>
          </div>

          <div className="animate-fade-up pt-4 lg:pt-0">
            <span className="eyebrow"><span className="h-px w-6 bg-sage-400" /> Sobre a profissional</span>
            <h1 className="mt-4 text-5xl leading-[1.02] font-medium text-sage-900 sm:text-7xl">{site.name}</h1>
            <p className="mt-3 text-lg font-semibold text-sage-600">{site.title} · {site.specialty}</p>
            {(site.about ?? []).map((p, i) => <p key={i} className="mt-4 text-[17px] leading-relaxed text-muted">{p}</p>)}

            {site.quote && (
              <figure className="relative mt-7 rounded-3xl bg-sage-50 p-5 pl-14">
                <Quote size={24} className="absolute top-5 left-5 text-sage-400" />
                <blockquote className="font-serif text-xl leading-snug text-sage-900 italic sm:text-2xl">{site.quote}</blockquote>
              </figure>
            )}

            <div className="mt-7 flex flex-wrap gap-2">
              {(site.specialties ?? []).map((t) => (
                <span key={t} className="flex items-center gap-1.5 rounded-full border border-sage-200 bg-white px-3 py-1.5 text-sm text-sage-900"><Check size={14} className="text-sage-600" />{t}</span>
              ))}
            </div>
            <Button as="a" href="#/agendar" size="lg" className="mt-8 w-full sm:w-auto"><CalendarDays size={18} /> Agendar com a {site.name.split(' ')[0]}</Button>
          </div>
        </div>
      </section>

      {/* ── Cursos e especializações ───────────────────────────── */}
      <section className="band bg-sand-100/70 py-16 sm:py-28">
        <div className="container-tv">
          <SectionHeading align="left" eyebrow="Formação" title={<>Cursos e <span className="italic text-sage-600">especializações</span></>} text="Aprender sempre é parte do cuidado: cada técnica nova é mais uma forma de aliviar o seu corpo." />
          <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {courses.map((c, i) => (
              <Reveal key={`${c.title}-${i}`} delay={(i % 3) * 70} className="flex gap-4 rounded-3xl bg-white p-5 shadow-soft">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-sage-100 text-sage-700"><GraduationCap size={22} /></span>
                <div className="min-w-0">
                  <p className="text-xs font-bold tracking-[0.14em] text-sage-600">{c.year}</p>
                  <p className="font-semibold leading-snug text-sage-900">{c.title}</p>
                  {c.place && <p className="mt-0.5 text-sm text-muted">{c.place}</p>}
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── Experiência ────────────────────────────────────────── */}
      {site.experience?.length > 0 && (
        <section className="py-16 sm:py-28">
          <div className="container-tv grid gap-10 lg:grid-cols-[1fr_1.4fr] lg:gap-20">
            <Reveal>
              <span className="grid h-14 w-14 place-items-center rounded-2xl bg-sage-700 text-white"><BriefcaseBusiness size={24} /></span>
              <p className="eyebrow mt-6">Experiência</p>
              <h2 className="mt-3 text-4xl font-medium text-sage-900 sm:text-5xl">Mais de uma década cuidando de pessoas</h2>
            </Reveal>
            <ol className="space-y-2 border-l border-sage-200 pl-7">
              {site.experience.map((it, i) => (
                <Reveal as="li" key={it.title} delay={i * 90} className="relative rounded-3xl p-4 transition hover:bg-white">
                  <span className="absolute top-6 -left-[34px] h-3 w-3 rounded-full border-2 border-sage-500 bg-sand-50" />
                  <span className="text-xs font-bold tracking-[0.14em] text-sage-600">{it.period}</span>
                  <p className="mt-1 text-lg font-semibold text-sage-900">{it.title}</p>
                  <p className="mt-1 text-[15px] text-muted">{it.text}</p>
                </Reveal>
              ))}
            </ol>
          </div>
        </section>
      )}

      {/* ── Como funciona a sessão ─────────────────────────────── */}
      <section className="band bg-sage-50 py-16 sm:py-28">
        <div className="container-tv">
          <SectionHeading eyebrow="Como funciona" title={<>Uma sessão <span className="italic text-sage-600">centrada em você</span></>} />
          <div className="relative mt-12 grid grid-cols-2 gap-6 lg:grid-cols-4">
            <div className="pointer-events-none absolute top-9 right-[12%] left-[12%] hidden h-px bg-gradient-to-r from-sage-200 via-sage-400 to-sage-200 lg:block" />
            {methodology.map((m, i) => (
              <Reveal key={m.step} delay={i * 110} className="relative text-center">
                <span className="relative mx-auto grid h-16 w-16 place-items-center rounded-full border border-sage-200 bg-sand-50 font-serif text-2xl font-semibold text-sage-700 sm:h-20 sm:w-20 sm:text-3xl">{m.step}</span>
                <h3 className="mt-4 text-2xl font-medium text-sage-900 sm:text-3xl">{m.title}</h3>
                <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-muted sm:text-[15px]">{m.text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── Ambiente ───────────────────────────────────────────── */}
      <section className="py-16 sm:py-28">
        <div className="container-tv">
          <SectionHeading eyebrow="O espaço" title={<>Um ambiente para <span className="italic text-sage-600">desacelerar</span></>} text="Luz suave, aromas e silêncio: o cuidado começa no momento em que você chega." />
          <div className="mt-10 grid auto-rows-[150px] grid-cols-2 gap-3 sm:auto-rows-[220px] sm:gap-4 md:grid-cols-4">
            {gallery.map((g, i) => (
              <Reveal key={g.src} delay={i * 70} onClick={() => setLightbox(i)}
                className={`group relative cursor-zoom-in overflow-hidden rounded-[24px] ${i === 0 ? 'col-span-2 row-span-2' : ''} ${i === 3 ? 'md:col-span-2' : ''}`}>
                <Photo src={g.src} alt={g.alt} className="h-full" imgClassName="transition-transform duration-[1.2s] group-hover:scale-105" />
                <div className="absolute inset-0 flex items-end bg-gradient-to-t from-sage-900/50 to-transparent p-4 opacity-0 transition-opacity duration-500 group-hover:opacity-100">
                  <span className="flex items-center gap-2 text-sm font-medium text-white"><Expand size={16} /> {g.alt}</span>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── Serviços ───────────────────────────────────────────── */}
      <section className="band bg-sand-100/70 py-16 sm:py-28">
        <div className="container-tv">
          <SectionHeading align="left" eyebrow="Massagens" title={<>Como posso <span className="italic text-sage-600">te ajudar</span></>} />
          <div className="mt-10"><ServicesGrid /></div>
        </div>
      </section>

      <div className="pt-16"><CtaBand /></div>

      {lightbox !== null && <Lightbox index={lightbox} onChange={setLightbox} onClose={() => setLightbox(null)} />}
    </>
  )
}

function Lightbox({ index, onChange, onClose }) {
  const go = (d) => onChange((index + d + gallery.length) % gallery.length)

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') go(1)
      if (e.key === 'ArrowLeft') go(-1)
    }
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = '' }
  })

  return (
    <Portal><div className="fixed inset-0 z-[60] grid place-items-center bg-sage-900/90 p-4 backdrop-blur animate-fade-in" onClick={onClose} role="dialog" aria-modal="true">
      <button type="button" className="absolute top-5 right-5 grid h-12 w-12 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20" aria-label="Fechar"><X size={22} /></button>
      <button type="button" onClick={(e) => { e.stopPropagation(); go(-1) }} className="absolute left-3 grid h-12 w-12 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20 sm:left-8" aria-label="Anterior"><ChevronLeft size={24} /></button>
      <figure key={index} className="max-w-5xl animate-pop" onClick={(e) => e.stopPropagation()}>
        <img src={gallery[index].src} alt={gallery[index].alt} className="max-h-[78vh] rounded-3xl object-contain" />
        <figcaption className="mt-4 text-center text-sm text-sage-100">{gallery[index].alt} · {index + 1}/{gallery.length}</figcaption>
      </figure>
      <button type="button" onClick={(e) => { e.stopPropagation(); go(1) }} className="absolute right-3 grid h-12 w-12 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20 sm:right-8" aria-label="Próxima"><ChevronRight size={24} /></button>
    </div></Portal>
  )
}
