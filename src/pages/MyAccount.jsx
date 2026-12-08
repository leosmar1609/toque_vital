import { useState } from 'react'
import { CalendarDays, LogOut, Plus, ChevronRight, Inbox } from 'lucide-react'
import AppointmentDetail, { StatusBadge } from '../components/AppointmentDetail.jsx'
import { REGION_BY_ID } from '../components/body/regions.js'
import { Button } from '../components/ui.jsx'
import { services, fromIso, toIso } from '../data/mock.js'
import { friendlyDate, painLevel } from '../lib/format.js'
import { useStore } from '../lib/store.jsx'

export default function MyAccount() {
  const { user, ready, appointments, logout, setStatus } = useStore()
  const [openId, setOpenId] = useState(null)

  if (!ready) return <section className="grid min-h-[70vh] place-items-center pt-24 text-muted">Carregando…</section>
  if (!user) {
    return (
      <section className="container-tv grid min-h-[70vh] place-items-center pt-24 text-center">
        <div>
          <p className="font-serif text-3xl text-sage-900">Minha conta</p>
          <p className="mt-2 text-muted">Entre para ver seus agendamentos.</p>
          <div className="mt-6 flex justify-center gap-2"><Button as="a" href="#/entrar">Entrar</Button><Button as="a" href="#/cadastro" variant="outline">Criar conta</Button></div>
        </div>
      </section>
    )
  }
  if (user.role === 'professional') { window.location.hash = '#/painel'; return null }

  // A API já devolve só os agendamentos desta cliente
  const mine = appointments
    .slice()
    .sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time))
  const today = toIso(new Date())
  const upcoming = mine.filter((a) => a.date >= today && a.status !== 'cancelado' && a.status !== 'concluido').reverse()
  const past = mine.filter((a) => !upcoming.includes(a))
  const open = mine.find((a) => a.id === openId)

  const Item = ({ a }) => {
    const s = services.find((x) => x.id === a.service)
    return (
      <li>
        <button type="button" onClick={() => setOpenId(a.id)} className="card flex w-full items-center gap-3.5 p-3.5 text-left transition hover:-translate-y-0.5 hover:shadow-lift sm:gap-4 sm:p-4">
          <img src={s.image} alt="" className="h-16 w-16 shrink-0 self-start rounded-2xl object-cover" />
          <span className="min-w-0 flex-1">
            <span className="mb-1 block sm:hidden"><StatusBadge status={a.status} /></span>
            <span className="block font-semibold leading-snug text-sage-900">{s.title}</span>
            <span className="block text-sm first-letter:uppercase text-muted">{friendlyDate(fromIso(a.date))} · {a.time}</span>
            {a.regions.length > 0 && (
              <span className="mt-1 flex flex-wrap gap-1">
                {a.regions.slice(0, 3).map((r) => (
                  <span key={r.id} className="inline-flex items-center gap-1 rounded-full bg-sand-100 px-2 py-0.5 text-[11px] text-sage-900">
                    <span className="h-1.5 w-1.5 rounded-full" style={{ background: painLevel(r.intensity).color }} />{REGION_BY_ID[r.id]?.label}
                  </span>
                ))}
              </span>
            )}
          </span>
          <span className="flex shrink-0 flex-col items-end gap-2"><span className="hidden sm:block"><StatusBadge status={a.status} /></span><ChevronRight size={18} className="text-sand-400" /></span>
        </button>
      </li>
    )
  }

  return (
    <section className="relative pt-24 pb-28 sm:pt-32">
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-72 bg-gradient-to-b from-sage-100/80 to-transparent" />
      <div className="container-tv max-w-3xl">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-sage-600">Minha conta</p>
            <h1 className="font-serif text-4xl leading-tight font-medium text-sage-900">Olá, {user.name.split(' ')[0]}</h1>
          </div>
          <button type="button" onClick={() => { logout(); window.location.hash = '#/' }} className="flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-semibold text-muted hover:bg-sand-100"><LogOut size={16} /> Sair</button>
        </div>

        <Button as="a" href="#/agendar" size="lg" className="mt-6 w-full sm:w-auto"><Plus size={18} /> Novo agendamento</Button>

        <h2 className="mt-10 flex items-center gap-2 text-2xl font-medium text-sage-900"><CalendarDays size={20} className="text-sage-600" /> Próximos</h2>
        {upcoming.length ? <ul className="mt-3 space-y-2.5">{upcoming.map((a) => <Item key={a.id} a={a} />)}</ul>
          : <div className="card mt-3 grid place-items-center p-8 text-center text-sm text-muted"><Inbox size={24} className="mb-2 text-sand-400" />Nenhum horário marcado.</div>}

        {past.length > 0 && (
          <>
            <h2 className="mt-10 text-2xl font-medium text-sage-900">Histórico</h2>
            <ul className="mt-3 space-y-2.5 opacity-80">{past.map((a) => <Item key={a.id} a={a} />)}</ul>
          </>
        )}
      </div>

      {open && <AppointmentDetail appt={open} onClose={() => setOpenId(null)} professional={false} onStatus={(s) => setStatus(open.id, s)} />}
    </section>
  )
}
