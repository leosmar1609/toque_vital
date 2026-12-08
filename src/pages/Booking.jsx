import { useEffect, useMemo, useState } from 'react'
import {
  Check, Clock, CalendarDays, MapPin, ArrowLeft, ArrowRight, Sun, Sunset, Download, BellRing, MessageCircle,
  Loader2, CircleCheckBig, Wallet, Sparkles, UserRound,
} from 'lucide-react'
import Calendar from '../components/Calendar.jsx'
import BodyPicker from '../components/body/BodyPicker.jsx'
import BodyFigure from '../components/body/BodyFigure.jsx'
import { REGION_BY_ID } from '../components/body/regions.js'
import Icon from '../lib/icons.jsx'
import { Button, Field, Toggle } from '../components/ui.jsx'
import { services, slotsForDate, contact, toIso, fromIso } from '../data/mock.js'
import { longDate, money, maskPhone, isValidPhone, isValidEmail, shortDate, painLevel, WEEKDAYS } from '../lib/format.js'
import { useStore } from '../lib/store.jsx'

const STEPS = ['Serviço', 'Onde incomoda', 'Dia e horário', 'Sua conta']

function initialService() {
  const m = window.location.hash.match(/servico=([\w-]+)/)
  return m && services.some((s) => s.id === m[1]) ? m[1] : null
}

export default function Booking({ assessment }) {
  const { user, booked, addAppointment, site, login, register, logout, refreshPublic } = useStore()
  const [step, setStep] = useState(() => (initialService() ? 1 : 0))
  const [serviceId, setServiceId] = useState(initialService)
  const [regions, setRegions] = useState(() => assessment?.items.map((i) => ({ id: i.id, intensity: i.intensity, sensations: i.sensations })) ?? [])
  const [noPain, setNoPain] = useState(false)
  const [month, setMonth] = useState(() => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1) })
  const [date, setDate] = useState(null)
  const [time, setTime] = useState(null)
  // Última etapa: a cliente precisa de conta (cria ali mesmo ou entra) para sempre ver os agendamentos dela
  const [mode, setMode] = useState('signup')
  const [acc, setAcc] = useState({ name: '', phone: '', email: '', password: '' })
  const [notes, setNotes] = useState('')
  const [touched, setTouched] = useState(false)
  const [formError, setFormError] = useState(null)
  const [slotError, setSlotError] = useState(null)
  const [sending, setSending] = useState(false)
  const [confirmed, setConfirmed] = useState(null)

  const service = services.find((s) => s.id === serviceId)
  const slots = useMemo(() => (date ? slotsForDate(date, booked) : []), [date, booked])
  const errors = user ? {} : {
    ...(mode === 'signup' && acc.name.trim().split(/\s+/).length < 2 ? { name: 'Informe nome e sobrenome.' } : {}),
    ...(mode === 'signup' && !isValidPhone(acc.phone) ? { phone: 'Informe o WhatsApp com DDD.' } : {}),
    ...(!isValidEmail(acc.email) ? { email: 'Informe um e-mail válido.' } : {}),
    ...(mode === 'signup' ? (acc.password.length < 6 ? { password: 'Mínimo 6 caracteres.' } : {}) : !acc.password ? { password: 'Informe a senha.' } : {}),
  }
  const canNext = [!!service, regions.length > 0 || noPain, !!date && !!time, user?.role !== 'professional'][step]

  useEffect(() => { if (regions.length) setNoPain(false) }, [regions.length])
  useEffect(() => { if (step === 2) refreshPublic() }, [step, refreshPublic]) // horários sempre atualizados

  const scrollTop = () => window.scrollTo({ top: 0, behavior: 'smooth' })

  const next = async () => {
    if (step < 3) { setStep(step + 1); scrollTop(); return }
    setTouched(true)
    setFormError(null)
    if (Object.keys(errors).length) return
    setSending(true)
    try {
      let who = user
      if (!who) {
        who = mode === 'signup'
          ? await register({ role: 'client', name: acc.name.trim(), phone: acc.phone, email: acc.email.trim(), password: acc.password })
          : await login(acc.email, acc.password)
        if (who.role !== 'client') throw new Error('Essa conta é de profissional. Para agendar, use uma conta de cliente.')
      }
      const appt = await addAppointment({ service: service.id, date: toIso(date), time, regions: noPain ? [] : regions, notes: notes.trim() })
      setConfirmed(appt)
      scrollTop()
    } catch (err) {
      if (err.status === 409 && /horário/.test(err.message)) {
        // alguém ocupou o horário no meio do caminho: volta para escolher outro
        setSlotError(err.message); setTime(null); setStep(2); scrollTop()
      } else setFormError(err.message)
    } finally {
      setSending(false)
    }
  }

  if (confirmed) {
    return <Success appt={confirmed} onNew={() => { setConfirmed(null); setStep(0); setServiceId(null); setRegions([]); setDate(null); setTime(null); setTouched(false); setNotes('') }} />
  }

  return (
    <section className="relative pt-24 pb-36 sm:pt-32 lg:pb-24">
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-80 bg-gradient-to-b from-sage-100/70 to-transparent" />
      <div className="container-tv">
        {/* Cabeçalho compacto */}
        <div className="flex items-center gap-3">
          <img src={site.photo} alt="" className="h-12 w-12 rounded-full object-cover object-top ring-4 ring-white" />
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-sage-600">Agendar com {site.name.split(' ')[0]}</p>
            <h1 className="font-serif text-3xl leading-tight font-medium text-sage-900 sm:text-4xl">{['Qual massagem você quer?', 'Onde você sente desconforto?', 'Escolha o dia e o horário', user ? 'Confirme o agendamento' : 'Quase lá! Sua conta'][step]}</h1>
          </div>
        </div>

        {/* Progresso */}
        <div className="mt-6 flex gap-1.5" aria-label={`Etapa ${step + 1} de ${STEPS.length}`}>
          {STEPS.map((s, i) => (
            <button key={s} type="button" disabled={i > step} onClick={() => setStep(i)} className="group flex-1 text-left">
              <span className={`block h-1.5 rounded-full transition-colors duration-500 ${i <= step ? 'bg-sage-600' : 'bg-sand-200'}`} />
              <span className={`mt-2 hidden text-xs font-semibold sm:block ${i === step ? 'text-sage-900' : 'text-muted'}`}>{i + 1}. {s}</span>
            </button>
          ))}
        </div>
        <p className="mt-2 text-xs font-semibold text-muted sm:hidden">Etapa {step + 1} de {STEPS.length} · {STEPS[step]}</p>

        <div className="mt-6 grid items-start gap-8 lg:grid-cols-[1fr_340px]">
          <div key={step} className="animate-fade-up">
            {step === 0 && (
              <div className="grid gap-3 sm:grid-cols-2">
                {services.map((s) => {
                  const on = s.id === serviceId
                  return (
                    <button key={s.id} type="button" onClick={() => { setServiceId(s.id) }}
                      className={`flex items-center gap-3 rounded-3xl border p-3 text-left transition-all duration-300 ${on ? 'border-sage-600 bg-sage-50 shadow-soft' : 'border-sand-200 bg-white hover:border-sage-300'}`}>
                      <img src={s.image} alt="" className="h-20 w-20 shrink-0 rounded-2xl object-cover" />
                      <span className="flex-1">
                        <span className="block font-semibold text-sage-900">{s.title}</span>
                        <span className="mt-0.5 block text-[13px] leading-snug text-muted">{s.short}</span>
                        <span className="mt-1.5 flex gap-3 text-xs font-semibold text-sage-700">
                          <span className="flex items-center gap-1"><Clock size={12} /> {s.duration} min</span>
                          <span>{money(s.price)}</span>
                        </span>
                      </span>
                      <span className={`grid h-6 w-6 shrink-0 place-items-center self-start rounded-full border transition ${on ? 'border-sage-600 bg-sage-600 text-white' : 'border-sand-300'}`}>{on && <Check size={14} />}</span>
                    </button>
                  )
                })}
              </div>
            )}

            {step === 1 && (
              <div className="card p-4 sm:p-6">
                <p className="mb-4 text-sm text-muted">Assim a {site.name.split(' ')[0]} já prepara a sessão para você. Toque nas regiões e ajuste a intensidade.</p>
                <BodyPicker value={regions} onChange={setRegions} />
                <label className={`mt-5 flex cursor-pointer items-center gap-3 rounded-2xl border p-4 transition ${noPain ? 'border-sage-500 bg-sage-50' : 'border-sand-200'}`}>
                  <input type="checkbox" className="peer sr-only" checked={noPain} onChange={(e) => { setNoPain(e.target.checked); if (e.target.checked) setRegions([]) }} />
                  <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-md border ${noPain ? 'border-sage-600 bg-sage-600 text-white' : 'border-sand-300'}`}>{noPain && <Check size={13} />}</span>
                  <span className="text-sm text-sage-900"><b>Não sinto dor</b> — quero só relaxar <Sparkles size={14} className="inline text-sand-400" /></span>
                </label>
              </div>
            )}

            {step === 2 && (
              <div className="card grid gap-8 p-5 sm:p-8 md:grid-cols-2">
                <Calendar month={month} onMonthChange={setMonth} value={date} onChange={(d) => { setDate(d); setTime(null); setSlotError(null); setTimeout(() => document.getElementById('horarios')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80) }} booked={booked} />
                <div id="horarios" className="scroll-mt-24">
                  <p className="font-serif text-2xl font-semibold text-sage-900">Horários</p>
                  {slotError && <p className="mt-3 rounded-2xl bg-coral-300/20 p-3 text-sm font-medium text-coral-600">{slotError}</p>}
                  {!date ? (
                    <div className="mt-4 grid h-48 place-items-center rounded-3xl border border-dashed border-sand-300 bg-sand-50 p-6 text-center text-sm text-muted">
                      <span><CalendarDays className="mx-auto mb-3 text-sand-400" size={28} />Escolha um dia para ver os horários livres.</span>
                    </div>
                  ) : (
                    <div key={toIso(date)} className="animate-fade-in">
                      <p className="mt-1 text-sm first-letter:uppercase text-muted">{longDate(date)}</p>
                      {[['Manhã', Sun, (t) => t < '12:00'], ['Tarde', Sunset, (t) => t >= '12:00']].map(([label, Ic, f]) => {
                        const list = slots.filter((s) => f(s.time))
                        if (!list.length) return null
                        return (
                          <div key={label} className="mt-5">
                            <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-muted"><Ic size={14} /> {label}</p>
                            <div className="grid grid-cols-3 gap-2">
                              {list.map((s) => (
                                <button key={s.time} type="button" disabled={!s.available} onClick={() => setTime(s.time)}
                                  className={`rounded-2xl border py-3 text-sm font-semibold transition-all duration-200 ${
                                    time === s.time ? 'border-sage-700 bg-sage-700 text-white shadow-soft'
                                      : s.available ? 'border-sand-200 bg-white text-sage-900 hover:border-sage-400'
                                        : 'cursor-not-allowed border-transparent bg-sand-100 text-sand-300 line-through'}`}>
                                  {s.time}
                                </button>
                              ))}
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="card p-5 sm:p-8">
                {user?.role === 'client' ? (
                  <div className="flex items-center gap-3 rounded-2xl bg-sage-50 p-4">
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-sage-700 font-semibold text-white">{user.name[0]}</span>
                    <div className="min-w-0 flex-1 text-sm">
                      <p className="font-semibold text-sage-900">Agendando como {user.name}</p>
                      <p className="truncate text-muted">{user.phone} · {user.email}</p>
                    </div>
                    <button type="button" onClick={logout} className="shrink-0 text-xs font-semibold text-sage-700 underline underline-offset-2">Não é você?</button>
                  </div>
                ) : user?.role === 'professional' ? (
                  <div className="rounded-2xl bg-sand-100 p-4 text-sm text-sage-900">
                    Você está conectada como <b>profissional</b>. Para agendar, entre com uma conta de cliente.
                    <button type="button" onClick={logout} className="mt-2 block font-semibold text-sage-700 underline underline-offset-2">Sair da conta profissional</button>
                  </div>
                ) : (
                  <>
                    <p className="text-sm text-muted">Com a conta você acompanha e gerencia seus agendamentos quando quiser.</p>
                    <div className="mt-4 grid grid-cols-2 gap-1 rounded-full bg-sand-100 p-1">
                      {[['signup', 'Criar conta'], ['login', 'Já tenho conta']].map(([m, l]) => (
                        <button key={m} type="button" onClick={() => { setMode(m); setFormError(null); setTouched(false) }}
                          className={`rounded-full py-2.5 text-sm font-semibold transition ${mode === m ? 'bg-white text-sage-900 shadow-soft' : 'text-muted'}`}>{l}</button>
                      ))}
                    </div>
                    <div key={mode} className="mt-5 grid gap-4 sm:grid-cols-2 animate-fade-in">
                      {mode === 'signup' && (
                        <>
                          <Field label="Nome completo" error={touched && errors.name}>
                            <input className={`input ${touched && errors.name ? 'input-error' : ''}`} value={acc.name} onChange={(e) => setAcc({ ...acc, name: e.target.value })} placeholder="Seu nome" autoComplete="name" />
                          </Field>
                          <Field label="WhatsApp" error={touched && errors.phone} hint="Confirmação e lembretes chegam aqui.">
                            <input className={`input ${touched && errors.phone ? 'input-error' : ''}`} value={acc.phone} onChange={(e) => setAcc({ ...acc, phone: maskPhone(e.target.value) })} placeholder="(11) 90000-0000" inputMode="tel" autoComplete="tel" />
                          </Field>
                        </>
                      )}
                      <Field label="E-mail" error={touched && errors.email}>
                        <input type="email" className={`input ${touched && errors.email ? 'input-error' : ''}`} value={acc.email} onChange={(e) => setAcc({ ...acc, email: e.target.value })} placeholder="voce@email.com" autoComplete="email" />
                      </Field>
                      <Field label="Senha" error={touched && errors.password} hint={mode === 'signup' ? 'Mínimo 6 caracteres.' : undefined}>
                        <input type="password" className={`input ${touched && errors.password ? 'input-error' : ''}`} value={acc.password} onChange={(e) => setAcc({ ...acc, password: e.target.value })} placeholder={mode === 'signup' ? 'Crie uma senha' : 'Sua senha'} autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} />
                      </Field>
                    </div>
                  </>
                )}

                <Field label="Quer contar mais alguma coisa?" optional className="mt-5">
                  <textarea rows={3} className="input resize-none" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Ex.: estou grávida, tenho alergia a algum óleo, prefiro pressão leve…" />
                </Field>

                {formError && <p className="mt-4 rounded-2xl bg-coral-300/20 p-3 text-sm font-medium text-coral-600 animate-fade-in">{formError}</p>}
                <div className="mt-6 lg:hidden"><SummaryCard service={service} date={date} time={time} regions={regions} noPain={noPain} /></div>
              </div>
            )}

            {/* Botões (computador) */}
            <div className="mt-6 hidden items-center justify-between lg:flex">
              <Button variant="ghost" onClick={() => setStep(step - 1)} className={step === 0 ? 'invisible' : ''}><ArrowLeft size={16} /> Voltar</Button>
              <NextButton step={step} canNext={canNext} sending={sending} onClick={next} label={!user && (mode === "signup" ? "Criar conta e agendar" : "Entrar e agendar")} />
            </div>
          </div>

          <aside className="hidden lg:sticky lg:top-24 lg:block">
            <SummaryCard service={service} date={date} time={time} regions={regions} noPain={noPain} />
          </aside>
        </div>
      </div>

      {/* Barra fixa (celular) */}
      <div className="fixed inset-x-0 bottom-0 z-40 px-2.5 pb-[calc(env(safe-area-inset-bottom)+0.5rem)] lg:hidden">
        <div className={`mx-auto flex max-w-xl items-center gap-3 rounded-[30px] border border-sand-200/80 bg-white/95 py-2 pr-2 shadow-lift backdrop-blur-xl ${step > 0 ? "pl-2" : "pl-5"}`}>
          {step > 0 && (
            <button type="button" onClick={() => setStep(step - 1)} className="grid h-12 w-12 shrink-0 place-items-center rounded-full border border-sand-200 text-sage-800" aria-label="Voltar"><ArrowLeft size={18} /></button>
          )}
          <div className="min-w-0 flex-1 text-xs leading-tight">
            {/* na última etapa o resumo completo já aparece na tela; aqui fica só o dia e a hora, que cabem ao lado do botão */}
            <p className="truncate font-semibold text-sage-900">{step === 3 && date ? `${WEEKDAYS[date.getDay()][0].toUpperCase()}${WEEKDAYS[date.getDay()].slice(1, 3)}, ${shortDate(date).slice(0, 5)}` : service ? service.title : 'Escolha a massagem'}</p>
            <p className="truncate text-muted">
              {date && time ? (step === 3 ? `às ${time}` : `${shortDate(date).slice(0, 5)} às ${time}`) : service ? `${service.duration} min · ${money(service.price)}` : `${STEPS.length} passos rápidos`}
            </p>
          </div>
          <NextButton step={step} canNext={canNext} sending={sending} onClick={next} compact label={!user && (mode === "signup" ? "Criar e agendar" : "Entrar e agendar")} />
        </div>
      </div>
    </section>
  )
}

function NextButton({ step, canNext, sending, onClick, compact, label }) {
  return (
    <Button onClick={onClick} disabled={!canNext || sending} size={compact ? 'md' : 'lg'} className="shrink-0">
      {step === 3
        ? sending ? <><Loader2 size={18} className="animate-spin" /> Enviando…</> : <><Check size={18} /> {label || "Confirmar"}</>
        : <>Continuar <ArrowRight size={16} /></>}
    </Button>
  )
}

function SummaryCard({ service, date, time, regions, noPain }) {
  return (
    <div className="card overflow-hidden">
      <div className="bg-sage-800 p-5 text-white">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-sage-300">Resumo do agendamento</p>
        <p className="mt-1 font-serif text-2xl">{service ? service.title : 'Escolha a massagem'}</p>
      </div>
      <ul className="divide-y divide-sand-200 px-5 text-[15px]">
        <Row icon={CalendarDays} label="Data" value={date ? longDate(date) : '—'} />
        <Row icon={Clock} label="Horário" value={time ? `${time}${service ? ` · ${service.duration} min` : ''}` : '—'} />
        <li className="flex gap-3 py-3.5">
          <Sparkles size={18} className="mt-0.5 shrink-0 text-sage-500" />
          <span className="min-w-0">
            <span className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">Onde incomoda</span>
            {noPain ? <span className="mt-0.5 block font-medium text-sage-900">Só relaxar</span>
              : regions.length ? (
                <span className="mt-1 flex flex-wrap gap-1">
                  {regions.map((r) => (
                    <span key={r.id} className="inline-flex items-center gap-1 rounded-full bg-sand-100 px-2 py-0.5 text-xs font-medium text-sage-900">
                      <span className="h-2 w-2 rounded-full" style={{ background: painLevel(r.intensity).color }} />{REGION_BY_ID[r.id].label}
                    </span>
                  ))}
                </span>
              ) : <span className="mt-0.5 block font-medium text-sage-900">—</span>}
          </span>
        </li>
        <Row icon={MapPin} label="Local" value={contact.address} />
        <Row icon={Wallet} label="Valor" value={service ? money(service.price) : '—'} />
      </ul>
    </div>
  )
}

function Row({ icon: Ic, label, value }) {
  return (
    <li className="flex gap-3 py-3.5">
      <Ic size={18} className="mt-0.5 shrink-0 text-sage-500" />
      <span>
        <span className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">{label}</span>
        <span className="mt-0.5 block font-medium first-letter:uppercase text-sage-900">{value}</span>
      </span>
    </li>
  )
}

/* ── Confirmação ────────────────────────────────────────────────── */
function Success({ appt, onNew }) {
  const { user, site } = useStore()
  const service = services.find((s) => s.id === appt.service)
  const date = fromIso(appt.date)
  const firstName = appt.client.split(/\s+/)[0]
  const selected = Object.fromEntries(appt.regions.map((r) => [r.id, r]))

  const [enabled, setEnabled] = useState(true)
  const [phone, setPhone] = useState(appt.phone)
  const [when, setWhen] = useState(['24h'])
  const [status, setStatus] = useState('idle')
  const [error, setError] = useState(null)

  const activate = () => {
    if (!isValidPhone(phone)) return setError('Informe um número válido com DDD.')
    if (!when.length) return setError('Escolha pelo menos um lembrete.')
    setError(null); setStatus('saving')
    setTimeout(() => setStatus('active'), 1100)
  }

  const downloadIcs = () => {
    const [h, m] = appt.time.split(':').map(Number)
    const start = new Date(date); start.setHours(h, m, 0, 0)
    const end = new Date(start.getTime() + service.duration * 60000)
    const fmt = (d) => `${toIso(d).replace(/-/g, '')}T${String(d.getHours()).padStart(2, '0')}${String(d.getMinutes()).padStart(2, '0')}00`
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Toque Vital//PT-BR', 'BEGIN:VEVENT', `UID:${appt.protocol}@toquevital`, `DTSTART:${fmt(start)}`, `DTEND:${fmt(end)}`, `SUMMARY:${service.title} · Toque Vital`, `LOCATION:${contact.address}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n')
    const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }))
    Object.assign(document.createElement('a'), { href: url, download: 'massagem-toque-vital.ics' }).click()
    URL.revokeObjectURL(url)
  }

  return (
    <section className="relative overflow-hidden pt-24 pb-24 sm:pt-36">
      <div className="pointer-events-none absolute -top-24 left-1/2 -z-10 h-[420px] w-[420px] -translate-x-1/2 rounded-full bg-sage-200/60 blur-3xl" />
      <div className="container-tv max-w-5xl">
        <div className="text-center">
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-sage-700 text-white shadow-lift animate-pop sm:h-20 sm:w-20"><Check size={36} strokeWidth={2.5} /></span>
          <h1 className="mt-5 text-4xl font-medium text-sage-900 animate-fade-up sm:text-6xl">Pedido enviado, {firstName}!</h1>
          <p className="mx-auto mt-3 max-w-xl text-[17px] text-muted animate-fade-up">
            A {site.name.split(' ')[0]} recebeu o seu agendamento no WhatsApp e vai confirmar em breve.
          </p>
        </div>

        <div className="mt-10 grid gap-5 lg:grid-cols-[1fr_1.05fr]">
          <div className="card overflow-hidden animate-fade-up">
            <div className="flex items-center justify-between gap-3 bg-sage-800 px-5 py-4 text-white">
              <p className="font-serif text-2xl">{service.title}</p>
              <span className="shrink-0 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold tracking-wider">{appt.protocol}</span>
            </div>
            <ul className="divide-y divide-sand-200 px-5 text-[15px]">
              <Row icon={CalendarDays} label="Data" value={longDate(date)} />
              <Row icon={Clock} label="Horário" value={`${appt.time} · ${service.duration} minutos`} />
              <Row icon={MapPin} label="Local" value={`${contact.address} · ${contact.district}`} />
              <Row icon={Wallet} label="Valor" value={money(service.price)} />
            </ul>
            {appt.regions.length > 0 && (
              <div className="flex items-center gap-4 border-t border-sand-200 px-5 py-4">
                <div className="grid w-24 shrink-0 grid-cols-2 gap-1">
                  <BodyFigure view="front" selected={selected} interactive={false} className="aspect-[240/540]" />
                  <BodyFigure view="back" selected={selected} interactive={false} className="aspect-[240/540]" />
                </div>
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">Onde incomoda</p>
                  <ul className="mt-1 space-y-0.5 text-sm text-sage-900">
                    {appt.regions.map((r) => <li key={r.id}><b style={{ color: painLevel(r.intensity).color }}>{r.intensity}</b> · {REGION_BY_ID[r.id].label}</li>)}
                  </ul>
                </div>
              </div>
            )}
            <div className="flex flex-wrap gap-2 border-t border-sand-200 bg-sand-50 p-4">
              <Button variant="outline" size="sm" onClick={downloadIcs}><Download size={15} /> Salvar na agenda</Button>
              <Button as="a" href="#/minha-conta" variant="ghost" size="sm">Meus agendamentos</Button>
              <Button variant="ghost" size="sm" onClick={onNew}>Novo agendamento</Button>
            </div>
          </div>

          <div className="card overflow-hidden animate-fade-up" style={{ animationDelay: '120ms' }}>
            <div className="flex items-start justify-between gap-4 p-5">
              <div className="flex gap-3">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-[#e6f6ec] text-[#25a35a]"><MessageCircle size={22} /></span>
                <div>
                  <p className="font-serif text-2xl leading-tight text-sage-900">Lembretes no WhatsApp</p>
                  <p className="mt-1 text-sm text-muted">Um aviso antes da sessão, com data, horário e endereço.</p>
                </div>
              </div>
              <Toggle checked={enabled} onChange={(v) => { setEnabled(v); setStatus('idle') }} label="Receber lembretes pelo WhatsApp" />
            </div>

            {!enabled ? (
              <p className="border-t border-sand-200 p-5 text-sm text-muted animate-fade-in">Tudo bem! Você não receberá lembretes. Se mudar de ideia, é só ativar acima.</p>
            ) : status === 'active' ? (
              <div className="border-t border-sand-200 p-5 animate-fade-in">
                <div className="flex items-center gap-3 rounded-2xl bg-[#e6f6ec] p-4 text-sm font-medium text-[#1d7a45]">
                  <CircleCheckBig size={20} className="shrink-0" /> Lembretes ativados para {phone} ({when.map((w) => (w === '24h' ? '1 dia antes' : '2 horas antes')).join(' e ')}).
                </div>
                <div className="mt-4 rounded-3xl bg-[#ece5dd] p-4">
                  <p className="mb-2 text-center text-[11px] font-semibold uppercase tracking-wider text-[#7a7064]">Prévia da mensagem</p>
                  <div className="ml-auto max-w-[92%] rounded-2xl rounded-tr-sm bg-[#dcf8c6] p-3.5 text-[13.5px] leading-relaxed text-[#1f2c1f] shadow-sm animate-pop">
                    Olá, {firstName}! 🌿 Lembrete da sua <b>{service.title.toLowerCase()}</b> na Toque Vital em <b>{shortDate(date)}</b> às <b>{appt.time}</b>. Responda <b>1</b> para confirmar ou <b>2</b> para remarcar.
                  </div>
                </div>
                <button type="button" onClick={() => setStatus('idle')} className="mt-3 text-sm font-semibold text-sage-700 hover:underline">Alterar número ou lembretes</button>
              </div>
            ) : (
              <div className="space-y-4 border-t border-sand-200 p-5 animate-fade-in">
                <Field label="Número com DDD" error={error}>
                  <input className={`input ${error ? 'input-error' : ''}`} value={phone} onChange={(e) => setPhone(maskPhone(e.target.value))} inputMode="tel" />
                </Field>
                <div className="flex flex-wrap gap-2">
                  {[['24h', '1 dia antes'], ['2h', '2 horas antes']].map(([k, l]) => {
                    const on = when.includes(k)
                    return (
                      <button key={k} type="button" onClick={() => setWhen(on ? when.filter((x) => x !== k) : [...when, k])} className={`chip ${on ? 'border-[#25a35a] bg-[#e6f6ec] text-[#1d7a45]' : 'border-sand-200 bg-white text-sage-900'}`}>
                        {on && <Check size={14} />} {l}
                      </button>
                    )
                  })}
                </div>
                <Button onClick={activate} disabled={status === 'saving'} className="w-full bg-[#25a35a]! shadow-none! hover:bg-[#1e8a4b]!">
                  {status === 'saving' ? <><Loader2 size={18} className="animate-spin" /> Ativando…</> : <><BellRing size={18} /> Ativar lembretes</>}
                </Button>
                <p className="text-center text-xs text-muted">Simulação: nenhuma mensagem real é enviada.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
