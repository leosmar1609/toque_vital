import { CalendarDays, Star, ArrowRight, MousePointerClick, Gauge, CalendarCheck, Leaf, Check, GraduationCap } from 'lucide-react'
import { Button, Photo, Reveal, SectionHeading } from '../components/ui.jsx'
import { ServicesGrid, Testimonials, CtaBand } from '../components/sections.jsx'
import BodyFigure from '../components/body/BodyFigure.jsx'
import Icon from '../lib/icons.jsx'
import { benefits, slotsForDate } from '../data/mock.js'
import { useStore } from '../lib/store.jsx'

// Exemplo para a vitrine "mostre onde incomoda"
const DEMO = { 'ombro-dir': { intensity: 6 }, lombar: { intensity: 8 }, 'panturrilha-esq': { intensity: 4 }, pescoco: { intensity: 5 } }

function nextFreeSlot(booked) {
  const d = new Date()
  for (let i = 0; i < 14; i++) {
    const day = new Date(d.getFullYear(), d.getMonth(), d.getDate() + i)
    const slot = slotsForDate(day, booked).find((s) => s.available)
    if (slot) return { day: i === 0 ? 'Hoje' : i === 1 ? 'Amanhã' : day.toLocaleDateString('pt-BR', { weekday: 'long' }), time: slot.time }
  }
  return null
}

export default function Home() {
  const { site, booked } = useStore()
  const free = nextFreeSlot(booked)
  const first = site.name.split(' ')[0]

  return (
    <>
      {/* ── Hero ───────────────────────────────────────────────── */}
      <section className="relative overflow-hidden pt-20 sm:pt-28">
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute -top-40 right-[-10%] h-[520px] w-[520px] rounded-full bg-sage-200/50 blur-3xl" />
          <div className="absolute bottom-0 left-[-15%] h-[420px] w-[420px] rounded-full bg-sand-200/80 blur-3xl" />
        </div>

        <div className="container-tv grid items-center gap-8 pb-16 lg:grid-cols-[1.1fr_1fr] lg:gap-10 lg:pb-28">
          {/* Foto (no celular aparece primeiro, mais baixa) */}
          <div className="relative order-1 mx-auto w-full max-w-md lg:order-2 lg:max-w-none">
            <div className="absolute -inset-4 hidden rounded-t-full rounded-b-[48px] border border-sage-200 lg:-inset-6 lg:block" />
            <Photo src={site.photo} alt={`${site.name}, ${site.title}`} className="aspect-[5/4] rounded-[32px] shadow-lift animate-fade-in sm:aspect-[4/5] lg:rounded-t-full lg:rounded-b-[40px]" imgClassName="object-[50%_20%]" />
            <div className="absolute -bottom-5 left-3 flex items-center gap-3 rounded-2xl bg-white/95 p-3 shadow-lift backdrop-blur animate-float sm:p-4 lg:bottom-16 lg:-left-10">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-sage-100 text-sage-700"><CalendarDays size={18} /></span>
              <div>
                <p className="text-[11px] text-muted">Próximo horário livre</p>
                <p className="text-sm font-semibold capitalize text-sage-900">{free ? `${free.day}, ${free.time}` : 'Consulte a agenda'}</p>
              </div>
            </div>
            <div className="absolute top-4 right-3 rounded-2xl bg-sage-800 p-3 text-white shadow-lift animate-float sm:p-4 lg:top-14 lg:-right-8" style={{ animationDelay: '-3.5s' }}>
              <Leaf size={16} className="text-sage-300" />
              <p className="mt-1.5 font-serif text-2xl leading-none sm:text-3xl">{site.courses?.length ?? 12}</p>
              <p className="mt-1 text-[11px] text-sage-200">cursos e<br />especializações</p>
            </div>
          </div>

          <div className="order-2 pt-4 lg:order-1 lg:pt-0">
            <span className="eyebrow animate-fade-up"><span className="h-px w-6 bg-sage-400" /> Massoterapia · Bem-estar</span>
            <h1 className="mt-4 text-[2.7rem] leading-[1] font-medium text-sage-900 animate-fade-up sm:text-7xl lg:text-[5.2rem]" style={{ animationDelay: '80ms' }}>
              Seu corpo pede <span className="italic text-sage-600">um respiro.</span>
            </h1>
            <p className="mt-5 max-w-xl text-[17px] leading-relaxed text-muted animate-fade-up sm:text-lg" style={{ animationDelay: '160ms' }}>{site.intro}</p>

            <div className="mt-6 flex items-center gap-3 animate-fade-up" style={{ animationDelay: '220ms' }}>
              <img src={site.photo} alt="" className="h-12 w-12 rounded-full object-cover object-top ring-4 ring-white" />
              <div>
                <p className="font-serif text-xl font-semibold text-sage-900">{site.name}</p>
                <p className="text-sm text-muted">{site.title} · {site.specialty}</p>
              </div>
            </div>

            <div className="mt-7 flex flex-col gap-3 animate-fade-up sm:flex-row" style={{ animationDelay: '300ms' }}>
              <Button as="a" href="#/agendar" size="lg" className="w-full sm:w-auto"><CalendarDays size={18} /> Agendar massagem</Button>
              <Button as="a" href="#/sobre" variant="outline" size="lg" className="w-full sm:w-auto">Conhecer a {first}</Button>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2 animate-fade-up" style={{ animationDelay: '380ms' }}>
              <div className="flex items-center gap-2">
                <div className="flex text-sand-400">{Array.from({ length: 5 }, (_, k) => <Star key={k} size={15} fill="currentColor" strokeWidth={0} />)}</div>
                <span className="text-sm font-semibold text-sage-900">4,9</span>
                <span className="text-sm text-muted">· 320 avaliações</span>
              </div>
              <span className="text-sm text-muted"><b className="text-sage-900">+10 anos</b> de experiência</span>
            </div>
          </div>
        </div>
      </section>

      {/* ── Como agendar (mostre onde incomoda) ────────────────── */}
      <section className="relative overflow-hidden bg-sage-900 py-16 text-white sm:py-28">
        <div className="pointer-events-none absolute -right-40 -top-40 h-[560px] w-[560px] rounded-full bg-sage-700/40 blur-3xl" />
        <div className="container-tv relative grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div>
            <Reveal>
              <span className="eyebrow text-sage-300"><span className="h-px w-6 bg-sage-400" /> Agendamento inteligente</span>
              <h2 className="mt-4 text-4xl leading-[1.05] font-medium sm:text-6xl">Mostre onde <span className="italic text-sand-300">incomoda</span> antes de chegar.</h2>
              <p className="mt-5 max-w-lg text-[17px] leading-relaxed text-sage-100/80">
                No agendamento você toca no corpo, marca as regiões de dor ou tensão e a intensidade. A {first} recebe tudo no WhatsApp e prepara a sessão para você.
              </p>
            </Reveal>
            <ul className="mt-8 space-y-4">
              {[
                { icon: MousePointerClick, title: 'Toque onde dói', text: 'Frente e costas, lado direito e esquerdo.' },
                { icon: Gauge, title: 'Diga a intensidade', text: 'De 0 a 10, e como é a sensação.' },
                { icon: CalendarCheck, title: 'Escolha o horário', text: 'Confirmação e lembrete pelo WhatsApp.' },
              ].map((f, i) => (
                <Reveal as="li" key={f.title} delay={i * 100} className="flex gap-4">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-white/10 text-sage-200"><f.icon size={20} /></span>
                  <div><p className="font-semibold">{f.title}</p><p className="text-[15px] text-sage-100/70">{f.text}</p></div>
                </Reveal>
              ))}
            </ul>
            <Reveal delay={300}>
              <Button as="a" href="#/agendar" variant="light" size="lg" className="mt-8 w-full sm:w-auto">Agendar agora <ArrowRight size={18} /></Button>
            </Reveal>
          </div>

          <Reveal className="relative mx-auto w-full max-w-sm">
            <div className="rounded-[36px] border border-white/10 bg-white/[0.04] p-6 backdrop-blur">
              <div className="grid grid-cols-2 gap-3">
                <BodyFigure view="front" selected={DEMO} interactive={false} className="aspect-[240/540]" />
                <BodyFigure view="back" selected={DEMO} interactive={false} className="aspect-[240/540]" />
              </div>
            </div>
            <div className="absolute top-20 -right-2 rounded-2xl bg-white p-3 text-sage-900 shadow-lift animate-float sm:-right-8">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-muted">Região lombar</p>
              <p className="flex items-baseline gap-1.5"><span className="font-serif text-2xl font-semibold text-coral-600">8</span><span className="text-xs font-semibold text-coral-600">Intensa</span></p>
            </div>
            <div className="absolute bottom-16 -left-2 rounded-2xl bg-white p-3 text-sage-900 shadow-lift animate-float sm:-left-8" style={{ animationDelay: '-3s' }}>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-muted">Ombro direito</p>
              <p className="text-sm font-semibold">Tensão · pontada</p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ── Serviços ───────────────────────────────────────────── */}
      <section className="py-16 sm:py-28">
        <div className="container-tv">
          <SectionHeading align="left" eyebrow="Massagens" title={<>Escolha a sua <span className="italic text-sage-600">pausa</span></>} text="Toque no serviço para agendar direto." />
          <div className="mt-10"><ServicesGrid /></div>
        </div>
      </section>

      {/* ── Sobre ──────────────────────────────────────────────── */}
      <section className="bg-sand-100/70 py-16 sm:py-28">
        <div className="container-tv grid items-center gap-10 lg:grid-cols-2 lg:gap-20">
          <Reveal className="relative">
            <div className="grid grid-cols-[1.25fr_1fr] gap-3 sm:gap-4">
              <Photo src={site.photo} alt={site.name} className="row-span-2 aspect-[3/4] rounded-[28px] shadow-soft" imgClassName="object-top" />
              <Photo src="./img/terapia-manual.jpg" alt="Sessão de massagem" className="aspect-square rounded-[24px] shadow-soft" />
              <Photo src="./img/ambiente-velas.jpg" alt="Óleos e velas do espaço" className="aspect-square rounded-[24px] shadow-soft" />
            </div>
          </Reveal>
          <div>
            <SectionHeading align="left" eyebrow="Sobre mim" title={<>Olá, eu sou a <span className="italic text-sage-600">{first}.</span></>} />
            <Reveal delay={100}>
              <p className="mt-5 text-[17px] leading-relaxed text-muted">{site.about?.[0]}</p>
              <ul className="mt-6 flex flex-wrap gap-2">
                {(site.specialties ?? []).map((t) => (
                  <li key={t} className="flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-sm text-sage-900 shadow-soft"><Check size={14} className="text-sage-600" />{t}</li>
                ))}
              </ul>
              <div className="mt-8 grid grid-cols-3 gap-3 border-t border-sand-300/60 pt-6">
                {[
                  { value: '10+', label: 'anos de experiência' },
                  { value: site.courses?.length ?? 0, label: 'cursos e especializações' },
                  { value: '4,9', label: 'avaliação das clientes' },
                ].map((s) => (
                  <div key={s.label}>
                    <p className="font-serif text-4xl font-semibold text-sage-800 sm:text-5xl">{s.value}</p>
                    <p className="mt-1 text-xs text-muted sm:text-sm">{s.label}</p>
                  </div>
                ))}
              </div>
              <Button as="a" href="#/sobre" variant="outline" className="mt-8"><GraduationCap size={16} /> Ver cursos e trajetória <ArrowRight size={16} /></Button>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ── Benefícios ─────────────────────────────────────────── */}
      <section className="py-16 sm:py-28">
        <div className="container-tv">
          <SectionHeading eyebrow="Por que a Toque Vital" title={<>Uma massagem <span className="italic text-sage-600">feita para você</span></>} />
          <div className="mt-10 grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3">
            {benefits.map((b, i) => (
              <Reveal key={b.title} delay={(i % 3) * 90} className="group rounded-[24px] border border-sage-100 bg-white/70 p-5 transition-all duration-500 hover:-translate-y-1 hover:bg-white hover:shadow-lift sm:p-8">
                <span className="grid h-11 w-11 place-items-center rounded-2xl bg-sage-100 text-sage-700 transition-colors duration-500 group-hover:bg-sage-700 group-hover:text-white sm:h-14 sm:w-14">
                  <Icon name={b.icon} size={22} />
                </span>
                <h3 className="mt-4 text-xl leading-tight font-medium text-sage-900 sm:mt-6 sm:text-2xl">{b.title}</h3>
                <p className="mt-2 text-[13.5px] leading-relaxed text-muted sm:text-[15px]">{b.text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <Testimonials />
      <CtaBand />
    </>
  )
}
