import { useEffect, useMemo, useRef, useState } from 'react'
import {
  CalendarDays, MessageCircle, UserRound, LogOut, Bell, Copy, Check, ChevronRight, Plus, Trash2, Link2,
  RotateCcw, Inbox, GraduationCap, Save, Sparkles,
} from 'lucide-react'
import AppointmentDetail, { StatusBadge } from '../components/AppointmentDetail.jsx'
import { REGION_BY_ID } from '../components/body/regions.js'
import { Button, Field, Portal, Toggle } from '../components/ui.jsx'
import { services, toIso, fromIso, COURSE_SUGGESTIONS } from '../data/mock.js'
import { painLevel, maskPhone, shortDate, WEEKDAYS, MONTHS } from '../lib/format.js'
import { useStore, bookingLink } from '../lib/store.jsx'
import { api } from '../lib/api.js'

const serviceTitle = (id) => services.find((s) => s.id === id)?.title ?? id

function dayLabel(iso) {
  const today = toIso(new Date())
  const tomorrow = toIso(new Date(Date.now() + 864e5))
  const d = fromIso(iso)
  const base = `${d.getDate()} de ${MONTHS[d.getMonth()]}`
  if (iso === today) return `Hoje · ${base}`
  if (iso === tomorrow) return `Amanhã · ${base}`
  return `${WEEKDAYS[d.getDay()].replace('-feira', '')} · ${base}`
}

export default function Panel() {
  const store = useStore()
  const { user, ready, appointments, notifications, setStatus, logout, markRead } = store
  const [tab, setTab] = useState('agenda')
  const [openId, setOpenId] = useState(null)
  const [toast, setToast] = useState(null)

  // Agendamento novo chegando (de qualquer aparelho) → aviso na tela.
  // Compara pelo maior id já visto; a primeira carga só registra, não avisa.
  const unread = notifications.filter((n) => !n.read)
  const lastSeen = useRef(null)
  useEffect(() => {
    if (!notifications.length) return
    const newest = notifications[0]
    if (lastSeen.current !== null && newest.id > lastSeen.current) {
      const appt = appointments.find((a) => a.id === newest.appointmentId)
      if (appt) {
        setToast(appt)
        const t = setTimeout(() => setToast(null), 6000)
        lastSeen.current = newest.id
        return () => clearTimeout(t)
      }
      return // espera a lista de agendamentos chegar
    }
    lastSeen.current = newest.id
  }, [notifications, appointments])

  if (!ready) return <section className="grid min-h-[70vh] place-items-center pt-24 text-muted">Carregando…</section>

  if (!user || user.role !== 'professional') {
    return (
      <section className="container-tv grid min-h-[70vh] place-items-center pt-24 text-center">
        <div>
          <p className="font-serif text-3xl text-sage-900">Área da profissional</p>
          <p className="mt-2 text-muted">Entre com a conta da profissional para ver os agendamentos.</p>
          <Button as="a" href="#/entrar" className="mt-6">Entrar</Button>
        </div>
      </section>
    )
  }

  const today = toIso(new Date())
  const weekEnd = toIso(new Date(Date.now() + 7 * 864e5))
  const active = appointments.filter((a) => a.status !== 'cancelado')
  const stats = [
    { label: 'Hoje', value: active.filter((a) => a.date === today).length },
    { label: 'Pendentes', value: active.filter((a) => a.status === 'pendente').length, alert: true },
    { label: 'Próx. 7 dias', value: active.filter((a) => a.date >= today && a.date <= weekEnd).length },
  ]
  const open = appointments.find((a) => a.id === openId)

  const openAppt = (id) => {
    setOpenId(id)
    markRead(notifications.filter((n) => n.appointmentId === id).map((n) => n.id))
  }

  return (
    <section className="relative pt-24 pb-28 sm:pt-32 lg:pb-20">
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-72 bg-gradient-to-b from-sage-100/80 to-transparent" />
      <div className="container-tv max-w-5xl">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <img src={user.profile?.photo} alt="" className="h-12 w-12 rounded-full object-cover object-top ring-4 ring-white" />
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-sage-600">Painel da profissional</p>
              <h1 className="font-serif text-3xl leading-tight font-medium text-sage-900">Olá, {user.name.split(' ')[0]}</h1>
            </div>
          </div>
          <button type="button" onClick={() => { logout(); window.location.hash = '#/' }} className="flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-semibold text-muted hover:bg-sand-100">
            <LogOut size={16} /> <span className="hidden sm:inline">Sair</span>
          </button>
        </div>

        <div className="mt-6 grid grid-cols-3 gap-2.5 sm:gap-4">
          {stats.map((s) => (
            <div key={s.label} className="card p-4 sm:p-5">
              <p className={`font-serif text-4xl font-semibold ${s.alert && s.value ? 'text-sand-500' : 'text-sage-800'}`}>{s.value}</p>
              <p className="mt-0.5 text-xs text-muted sm:text-sm">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Abas */}
        <div className="sticky top-[4.4rem] z-30 -mx-5 mt-6 bg-sand-50/90 px-5 py-2 backdrop-blur sm:top-[5.4rem] sm:mx-0 sm:px-0">
          <div className="grid grid-cols-3 gap-1 rounded-full bg-sand-100 p-1">
            {[['agenda', 'Agenda', CalendarDays], ['whatsapp', 'WhatsApp', MessageCircle], ['perfil', 'Meu perfil', UserRound]].map(([k, l, Ic]) => (
              <button key={k} type="button" onClick={() => setTab(k)}
                className={`relative flex items-center justify-center gap-1.5 rounded-full py-2.5 text-sm font-semibold transition ${tab === k ? 'bg-white text-sage-900 shadow-soft' : 'text-muted'}`}>
                <Ic size={16} /> {l}
                {k === 'whatsapp' && unread.length > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-[#25a35a] px-1 text-[10px] font-bold text-white">{unread.length}</span>}
              </button>
            ))}
          </div>
        </div>

        <div key={tab} className="mt-4 animate-fade-in">
          {tab === 'agenda' && <Agenda appointments={appointments} onOpen={openAppt} />}
          {tab === 'whatsapp' && <WhatsAppTab onOpen={(id) => openAppt(id)} />}
          {tab === 'perfil' && <ProfileTab />}
        </div>
      </div>

      {open && <AppointmentDetail appt={open} onClose={() => setOpenId(null)} onStatus={(s) => setStatus(open.id, s)} />}

      {toast && (
        <Portal><button type="button" onClick={() => { openAppt(toast.id); setToast(null) }}
          className="fixed top-24 left-1/2 z-[80] flex w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 items-center gap-3 rounded-2xl bg-white p-3.5 text-left shadow-lift animate-fade-up">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#25a35a] text-white"><MessageCircle size={20} /></span>
          <span className="min-w-0 text-sm">
            <span className="block font-semibold text-sage-900">Novo agendamento no WhatsApp</span>
            <span className="block truncate text-muted">{toast.client} · {serviceTitle(toast.service)} · {shortDate(fromIso(toast.date))} {toast.time}</span>
          </span>
        </button></Portal>
      )}
    </section>
  )
}

/* ── Agenda ─────────────────────────────────────────────────────── */
function Agenda({ appointments, onOpen }) {
  const [filter, setFilter] = useState('proximos')
  const today = toIso(new Date())

  const list = useMemo(() => {
    const f = {
      proximos: (a) => a.date >= today && a.status !== 'cancelado' && a.status !== 'concluido',
      pendentes: (a) => a.status === 'pendente',
      todos: () => true,
    }[filter]
    return appointments.filter(f).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time) * (filter === 'todos' ? -1 : 1))
  }, [appointments, filter, today])

  const groups = list.reduce((acc, a) => { (acc[a.date] ||= []).push(a); return acc }, {})

  return (
    <div>
      <div className="flex gap-2 overflow-x-auto pb-1">
        {[['proximos', 'Próximos'], ['pendentes', 'Pendentes'], ['todos', 'Todos']].map(([k, l]) => (
          <button key={k} type="button" onClick={() => setFilter(k)} className={`chip shrink-0 ${filter === k ? 'border-sage-700 bg-sage-700 text-white' : 'border-sand-200 bg-white text-sage-900'}`}>{l}</button>
        ))}
      </div>

      {list.length === 0 ? (
        <div className="card mt-4 grid place-items-center p-10 text-center text-muted"><Inbox size={28} className="mb-2 text-sand-400" /> Nenhum agendamento aqui.</div>
      ) : (
        Object.entries(groups).map(([date, items]) => (
          <div key={date} className="mt-5">
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-muted first-letter:uppercase">{dayLabel(date)}</p>
            <ul className="space-y-2.5">
              {items.map((a) => (
                <li key={a.id}>
                  <button type="button" onClick={() => onOpen(a.id)} className={`card flex w-full items-center gap-3 p-3.5 text-left transition hover:-translate-y-0.5 hover:shadow-lift sm:gap-4 sm:p-4 ${a.status === 'cancelado' ? 'opacity-55' : ''}`}>
                    <span className="w-14 shrink-0 text-center">
                      <span className="block font-serif text-2xl font-semibold leading-none text-sage-800">{a.time}</span>
                    </span>
                    <span className="h-10 w-px bg-sand-200" />
                    <span className="min-w-0 flex-1">
                      {/* no celular o status vai em cima do nome, para o nome e o serviço não serem cortados */}
                      <span className="mb-1 block sm:hidden"><StatusBadge status={a.status} /></span>
                      <span className="block font-semibold leading-snug text-sage-900">{a.client}</span>
                      <span className="block text-sm leading-snug text-muted">{serviceTitle(a.service)}</span>
                      {a.regions.length > 0 && (
                        <span className="mt-1.5 flex flex-wrap gap-1">
                          {a.regions.slice(0, 3).map((r) => (
                            <span key={r.id} className="inline-flex items-center gap-1 rounded-full bg-sand-100 px-2 py-0.5 text-[11px] font-medium text-sage-900">
                              <span className="h-1.5 w-1.5 rounded-full" style={{ background: painLevel(r.intensity).color }} />{REGION_BY_ID[r.id]?.label}
                            </span>
                          ))}
                          {a.regions.length > 3 && <span className="text-[11px] text-muted">+{a.regions.length - 3}</span>}
                        </span>
                      )}
                    </span>
                    <span className="flex shrink-0 flex-col items-end gap-2">
                      <span className="hidden sm:block"><StatusBadge status={a.status} /></span>
                      <ChevronRight size={18} className="text-sand-400" />
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))
      )}
    </div>
  )
}

/* ── WhatsApp: envio real dos avisos pelo CallMeBot ────────────── */
function WhatsAppSetup({ settings, updateSettings }) {
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState(settings.lastWhatsapp || null)
  const [help, setHelp] = useState(!settings.whatsappApiKey)

  const test = async () => {
    setBusy(true)
    try {
      setResult(await api('/whatsapp/test', { method: 'POST', body: { notifyPhone: settings.notifyPhone, whatsappApiKey: settings.whatsappApiKey || '' } }))
    } catch (e) {
      setResult({ ok: false, detail: e.message, at: new Date().toISOString() })
    } finally { setBusy(false) }
  }

  return (
    <div className="space-y-3 px-5 pb-4">
      <label className="block">
        <span className="mb-1 block text-xs font-semibold text-muted">Número que recebe os avisos</span>
        <input className="input py-2.5" value={settings.notifyPhone} onChange={(e) => updateSettings({ notifyPhone: maskPhone(e.target.value) })} inputMode="tel" />
      </label>
      <label className="block">
        <span className="mb-1 flex items-center justify-between text-xs font-semibold text-muted">
          Chave do CallMeBot (APIKEY)
          <button type="button" onClick={() => setHelp((h) => !h)} className="font-semibold text-sage-700">{help ? 'Ocultar passo a passo' : 'Como conseguir?'}</button>
        </span>
        <input className="input py-2.5 font-mono" value={settings.whatsappApiKey || ''} onChange={(e) => updateSettings({ whatsappApiKey: e.target.value.trim() })} inputMode="numeric" autoComplete="off" placeholder="ex.: 1234567" />
      </label>
      {help && (
        <ol className="list-decimal space-y-1 rounded-2xl bg-sand-100 p-4 pl-8 text-sm text-sage-900">
          <li>No celular que vai receber os avisos, salve o contato <b>+34 663 59 48 46</b>.</li>
          <li>Mande para ele no WhatsApp: <code className="rounded bg-white px-1">I allow callmebot to send me messages</code></li>
          <li>Em até 2 minutos ele responde com a sua <b>APIKEY</b>. Cole aqui em cima.</li>
        </ol>
      )}
      <Button size="sm" variant="outline" onClick={test} disabled={busy || !settings.whatsappApiKey} className="w-full">
        <MessageCircle size={16} /> {busy ? 'Enviando…' : 'Enviar mensagem de teste'}
      </Button>
      {result && (
        <p className={`rounded-xl px-3 py-2 text-xs ${result.ok ? 'bg-sage-100 text-sage-700' : 'bg-coral-300/20 text-coral-600'}`}>
          {result.ok ? '✓ Último aviso entregue ao CallMeBot (chega em até alguns minutos)' : '✗ Último envio falhou'}
          {result.at && ` em ${new Date(result.at).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}`}
          {!result.ok && <span className="mt-0.5 block opacity-80">{result.detail}</span>}
        </p>
      )}
    </div>
  )
}

/* ── WhatsApp: notificações + resposta automática ──────────────── */
function WhatsAppTab({ onOpen }) {
  const { notifications, appointments, settings, updateSettings, markRead } = useStore()
  const [copied, setCopied] = useState(false)
  const link = bookingLink()

  const copy = async () => {
    try { await navigator.clipboard.writeText(link) } catch { /* sem permissão: ignora */ }
    setCopied(true); setTimeout(() => setCopied(false), 1800)
  }

  if (!settings) return <div className="card p-8 text-center text-muted">Carregando…</div>

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      {/* Notificações recebidas */}
      <div className="card overflow-hidden">
        <div className="flex items-start justify-between gap-3 p-5">
          <div className="flex gap-3">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-[#e6f6ec] text-[#25a35a]"><Bell size={20} /></span>
            <div>
              <p className="font-semibold text-sage-900">Avisos no meu WhatsApp</p>
              <p className="text-sm text-muted">Cada novo agendamento chega no seu celular.</p>
            </div>
          </div>
          <Toggle checked={settings.notifyWhatsapp} onChange={(v) => updateSettings({ notifyWhatsapp: v })} label="Receber avisos no WhatsApp" />
        </div>
        {settings.notifyWhatsapp && <WhatsAppSetup settings={settings} updateSettings={updateSettings} />}

        <div className="border-t border-sand-200 bg-[#ece5dd] p-4">
          <div className="mb-3 flex items-center justify-between">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#7a7064]">Mensagens recebidas (simulação)</p>
            <button type="button" onClick={() => markRead()} className="text-xs font-semibold text-[#1d7a45]">Marcar como lidas</button>
          </div>
          <div className="max-h-[480px] space-y-2.5 overflow-y-auto pr-1">
            {notifications.map((n) => {
              const a = appointments.find((x) => x.id === n.appointmentId)
              if (!a) return null
              return (
                <button key={n.id} type="button" onClick={() => onOpen(a.id)}
                  className={`block w-[94%] rounded-2xl rounded-tl-sm bg-white p-3 text-left text-[13px] leading-relaxed text-[#1f2c1f] shadow-sm transition hover:bg-[#f7fff3] ${!n.read ? 'ring-2 ring-[#25a35a]/50' : ''}`}>
                  <span className="mb-1 flex items-center justify-between text-[11px] font-semibold text-[#25a35a]">
                    Toque Vital · Agendamentos {!n.read && <span className="rounded-full bg-[#25a35a] px-1.5 text-[10px] text-white">nova</span>}
                  </span>
                  🌿 <b>Novo agendamento!</b><br />
                  👤 {a.client} · {a.phone}<br />
                  💆 {serviceTitle(a.service)}<br />
                  📅 {shortDate(fromIso(a.date))} às {a.time}<br />
                  📍 {a.regions.length ? a.regions.map((r) => `${REGION_BY_ID[r.id]?.label} (${r.intensity})`).join(', ') : 'Sem dores — só relaxar'}
                  {a.notes && <><br />📝 “{a.notes}”</>}
                  <span className="mt-1 flex items-center justify-between text-[10px] text-[#7a8a7a]">
                    <span className="font-semibold text-sage-700 underline">Ver ficha</span>
                    {new Date(n.at).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* Resposta automática */}
      <div className="card overflow-hidden">
        <div className="flex items-start justify-between gap-3 p-5">
          <div className="flex gap-3">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-sage-100 text-sage-700"><Sparkles size={20} /></span>
            <div>
              <p className="font-semibold text-sage-900">Resposta automática</p>
              <p className="text-sm text-muted">Quando uma cliente manda mensagem, ela recebe o link de agendamento.</p>
            </div>
          </div>
          <Toggle checked={settings.autoReply} onChange={(v) => updateSettings({ autoReply: v })} label="Ativar resposta automática" />
        </div>

        <div className={`space-y-4 px-5 pb-5 transition-opacity ${settings.autoReply ? '' : 'pointer-events-none opacity-45'}`}>
          <Field label="Mensagem" optional>
            <textarea rows={4} className="input resize-none text-sm" value={settings.autoReplyText} onChange={(e) => updateSettings({ autoReplyText: e.target.value })} />
          </Field>
          <div>
            <p className="mb-2 text-sm font-semibold text-sage-900">Link de agendamento</p>
            <div className="flex gap-2">
              <span className="flex min-w-0 flex-1 items-center gap-2 rounded-2xl border border-sand-200 bg-sand-50 px-3 text-sm text-sage-800"><Link2 size={15} className="shrink-0 text-muted" /><span className="truncate">{link}</span></span>
              <Button variant="outline" size="sm" onClick={copy} className="shrink-0">{copied ? <><Check size={15} /> Copiado</> : <><Copy size={15} /> Copiar</>}</Button>
            </div>
          </div>

          {/* Prévia da conversa */}
          <div className="rounded-3xl bg-[#ece5dd] p-4">
            <p className="mb-3 text-center text-[11px] font-semibold uppercase tracking-wider text-[#7a7064]">Como a cliente vê</p>
            <div className="space-y-2">
              <div className="w-fit max-w-[85%] rounded-2xl rounded-tl-sm bg-white px-3.5 py-2 text-[13px] text-[#1f2c1f] shadow-sm">Oi! Queria marcar uma massagem 😊</div>
              {settings.autoReply && (
                <div className="ml-auto max-w-[88%] rounded-2xl rounded-tr-sm bg-[#dcf8c6] p-3 text-[13px] leading-relaxed whitespace-pre-line text-[#1f2c1f] shadow-sm animate-pop">
                  {settings.autoReplyText}
                  <a href="#/agendar" className="mt-2 block overflow-hidden rounded-xl bg-white/70">
                    <img src="./img/oleos.jpg" alt="" className="h-24 w-full object-cover" />
                    <span className="block px-3 py-2">
                      <span className="block text-[12px] font-semibold text-[#1f2c1f]">Toque Vital · Agende sua massagem</span>
                      <span className="block truncate text-[11px] text-[#5f6f5f]">{link.replace(/^https?:\/\//, '')}</span>
                    </span>
                  </a>
                </div>
              )}
            </div>
          </div>
          <p className="text-center text-xs text-muted">Simulação da resposta automática. Para responder as clientes de verdade, o próximo passo é a API oficial do WhatsApp.</p>
        </div>
      </div>
    </div>
  )
}

/* ── Perfil: cursos e especializações (aparecem no site) ───────── */
function ProfileTab() {
  const { user, updateProfile, resetDemo } = useStore()
  const p = user.profile
  const [specialties, setSpecialties] = useState(p.specialties ?? [])
  const [courses, setCourses] = useState(p.courses ?? [])
  const [bio, setBio] = useState((p.about ?? []).join('\n\n'))
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState(null)

  const save = async () => {
    setError(null)
    try {
      await updateProfile({
        specialties,
        specialty: specialties.slice(0, 2).join(' e ') || p.specialty,
        courses: courses.filter((c) => c.title.trim()),
        about: bio.split(/\n{2,}/).map((t) => t.trim()).filter(Boolean),
      })
      setSaved(true); setTimeout(() => setSaved(false), 2000)
    } catch (err) { setError(err.message) }
  }

  return (
    <div className="space-y-5">
      <div className="card p-5 sm:p-6">
        <p className="font-semibold text-sage-900">Especialidades</p>
        <p className="text-sm text-muted">Aparecem na sua apresentação no site.</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {COURSE_SUGGESTIONS.map((s) => {
            const on = specialties.includes(s)
            return (
              <button key={s} type="button" onClick={() => setSpecialties(on ? specialties.filter((x) => x !== s) : [...specialties, s])} className={`chip ${on ? 'border-sage-600 bg-sage-600 text-white' : 'border-sand-200 bg-white text-sage-900'}`}>
                {on && <Check size={14} />} {s}
              </button>
            )
          })}
        </div>
      </div>

      <div className="card p-5 sm:p-6">
        <p className="flex items-center gap-2 font-semibold text-sage-900"><GraduationCap size={18} className="text-sage-600" /> Cursos e certificações <span className="text-sm font-normal text-muted">({courses.length})</span></p>
        <div className="mt-4 space-y-2">
          {courses.map((c, i) => (
            <div key={i} className="grid grid-cols-[1fr_76px_auto] gap-2 rounded-2xl bg-sand-50 p-2.5 sm:grid-cols-[1.4fr_1fr_80px_auto]">
              <input className="input col-span-3 py-2 sm:col-span-1" value={c.title} onChange={(e) => setCourses(courses.map((x, j) => (j === i ? { ...x, title: e.target.value } : x)))} placeholder="Curso" />
              <input className="input py-2" value={c.place} onChange={(e) => setCourses(courses.map((x, j) => (j === i ? { ...x, place: e.target.value } : x)))} placeholder="Instituição" />
              <input className="input py-2" value={c.year} onChange={(e) => setCourses(courses.map((x, j) => (j === i ? { ...x, year: e.target.value.replace(/\D/g, '').slice(0, 4) } : x)))} placeholder="Ano" inputMode="numeric" />
              <button type="button" onClick={() => setCourses(courses.filter((_, j) => j !== i))} className="grid h-10 w-10 place-items-center self-center rounded-full text-muted hover:bg-sand-200" aria-label="Remover curso"><Trash2 size={16} /></button>
            </div>
          ))}
        </div>
        <button type="button" onClick={() => setCourses([...courses, { title: '', place: '', year: String(new Date().getFullYear()) }])} className="mt-3 inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-semibold text-sage-700 hover:bg-sage-50"><Plus size={16} /> Adicionar curso</button>
      </div>

      <div className="card p-5 sm:p-6">
        <Field label="Sobre mim" optional hint="Separe os parágrafos com uma linha em branco.">
          <textarea rows={6} className="input resize-none" value={bio} onChange={(e) => setBio(e.target.value)} />
        </Field>
      </div>

      {error && <p className="rounded-2xl bg-coral-300/20 p-3 text-sm font-medium text-coral-600">{error}</p>}
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
        <button type="button" onClick={() => { if (window.confirm('Apagar tudo do banco e voltar aos dados de exemplo?')) resetDemo().then(() => { window.location.hash = '#/' }) }} className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted hover:text-coral-600">
          <RotateCcw size={15} /> Restaurar dados de demonstração
        </button>
        <div className="flex gap-2">
          <Button as="a" href="#/sobre" variant="outline">Ver no site</Button>
          <Button onClick={save}>{saved ? <><Check size={18} /> Salvo!</> : <><Save size={18} /> Salvar perfil</>}</Button>
        </div>
      </div>
    </div>
  )
}
