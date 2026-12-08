import { useEffect } from 'react'
import { X, Phone, MessageCircle, Clock, CalendarDays, Check, CircleX, CircleCheckBig, StickyNote } from 'lucide-react'
import BodyFigure from './body/BodyFigure.jsx'
import { REGION_BY_ID } from './body/regions.js'
import { Button, Portal } from './ui.jsx'
import { services, fromIso } from '../data/mock.js'
import { longDate, money, painLevel } from '../lib/format.js'

export const STATUS = {
  pendente: { label: 'Aguardando confirmação', short: 'Pendente', cls: 'bg-sand-200 text-sand-500' },
  confirmado: { label: 'Confirmado', short: 'Confirmado', cls: 'bg-sage-100 text-sage-700' },
  concluido: { label: 'Atendimento concluído', short: 'Concluído', cls: 'bg-sky-100 text-sky-700' },
  cancelado: { label: 'Cancelado', short: 'Cancelado', cls: 'bg-coral-300/25 text-coral-600' },
}

export function StatusBadge({ status }) {
  const s = STATUS[status]
  return <span className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-1 text-[11px] font-semibold ${s.cls}`}>{s.short}</span>
}

const waLink = (phone) => `https://wa.me/55${phone.replace(/\D/g, '')}`

/** Ficha do agendamento: gaveta de baixo no celular, painel lateral no computador. */
export default function AppointmentDetail({ appt, onClose, onStatus, professional = true }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = '' }
  }, [onClose])

  const service = services.find((s) => s.id === appt.service)
  const selected = Object.fromEntries(appt.regions.map((r) => [r.id, r]))

  return (
    <Portal><div className="fixed inset-0 z-[70] flex items-end justify-center bg-sage-900/40 backdrop-blur-sm animate-fade-in sm:items-stretch sm:justify-end" onClick={onClose} role="dialog" aria-modal="true">
      <div onClick={(e) => e.stopPropagation()}
        className="max-h-[92dvh] w-full overflow-y-auto rounded-t-[32px] bg-sand-50 shadow-lift [animation:fade-up_.45s_cubic-bezier(.22,1,.36,1)_both] sm:max-h-none sm:w-[460px] sm:rounded-none sm:rounded-l-[32px]">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-sand-200 bg-sand-50/95 px-5 py-4 backdrop-blur">
          <div className="mx-auto h-1.5 w-12 rounded-full bg-sand-300 sm:hidden" style={{ position: 'absolute', left: 0, right: 0, top: 8 }} />
          <div className="pt-2 sm:pt-0">
            <p className="text-xs font-semibold tracking-wider text-muted">{appt.protocol}</p>
            <p className="font-serif text-2xl text-sage-900">{appt.client}</p>
          </div>
          <button type="button" onClick={onClose} className="grid h-10 w-10 place-items-center rounded-full hover:bg-sand-200" aria-label="Fechar"><X size={20} /></button>
        </div>

        <div className="space-y-4 p-5">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={appt.status} />
            <span className="text-xs text-muted">Recebido em {new Date(appt.createdAt).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}</span>
          </div>

          <div className="card divide-y divide-sand-200 text-[15px]">
            <div className="flex items-center gap-3 p-4">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-sage-100 text-sage-700"><CalendarDays size={18} /></span>
              <div><p className="font-semibold first-letter:uppercase text-sage-900">{longDate(fromIso(appt.date))}</p><p className="text-sm text-muted">{appt.time} · {service.duration} min</p></div>
            </div>
            <div className="flex items-center gap-3 p-4">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-sage-100 text-sage-700"><Clock size={18} /></span>
              <div><p className="font-semibold text-sage-900">{service.title}</p><p className="text-sm text-muted">{money(service.price)}</p></div>
            </div>
            {professional && (
              <div className="flex items-center gap-3 p-4">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-sage-100 text-sage-700"><Phone size={18} /></span>
                <p className="flex-1 font-semibold text-sage-900">{appt.phone}</p>
                <a href={waLink(appt.phone)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-full bg-[#25a35a] px-3.5 py-2 text-sm font-semibold text-white">
                  <MessageCircle size={15} /> Conversar
                </a>
              </div>
            )}
          </div>

          <div className="card p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">Onde incomoda</p>
            {appt.regions.length === 0 ? (
              <p className="mt-2 text-sm text-sage-900">Sem dores indicadas — sessão para relaxar.</p>
            ) : (
              <div className="mt-3 grid grid-cols-[120px_1fr] gap-4">
                <div className="grid grid-cols-2 gap-1">
                  <BodyFigure view="front" selected={selected} interactive={false} className="aspect-[240/540]" />
                  <BodyFigure view="back" selected={selected} interactive={false} className="aspect-[240/540]" />
                </div>
                <ul className="space-y-2.5">
                  {appt.regions.map((r) => {
                    const lv = painLevel(r.intensity)
                    return (
                      <li key={r.id} className="flex gap-2.5">
                        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg font-serif text-base font-semibold text-white" style={{ background: lv.color }}>{r.intensity}</span>
                        <span className="text-sm leading-tight">
                          <span className="block font-semibold text-sage-900">{REGION_BY_ID[r.id]?.label ?? r.id}</span>
                          <span className="text-muted">{r.sensations?.length ? r.sensations.join(', ') : lv.label}</span>
                        </span>
                      </li>
                    )
                  })}
                </ul>
              </div>
            )}
          </div>

          {appt.notes && (
            <div className="card flex gap-3 p-4 text-sm">
              <StickyNote size={18} className="mt-0.5 shrink-0 text-sand-400" />
              <p className="text-sage-900">“{appt.notes}”</p>
            </div>
          )}

          {professional && appt.status !== 'cancelado' && appt.status !== 'concluido' && (
            <div className="grid grid-cols-2 gap-2 pt-1">
              {appt.status === 'pendente'
                ? <Button onClick={() => onStatus('confirmado')} className="col-span-2"><Check size={18} /> Confirmar horário</Button>
                : <Button onClick={() => onStatus('concluido')} variant="sand" className="col-span-2"><CircleCheckBig size={18} /> Marcar como concluído</Button>}
              <Button variant="ghost" onClick={() => onStatus('cancelado')} className="col-span-2 text-coral-600! hover:bg-coral-300/15!"><CircleX size={18} /> Cancelar agendamento</Button>
            </div>
          )}

          {/* A cliente pode cancelar o próprio horário */}
          {!professional && onStatus && (appt.status === 'pendente' || appt.status === 'confirmado') && (
            <Button variant="ghost" className="w-full text-coral-600! hover:bg-coral-300/15!"
              onClick={() => { if (window.confirm('Cancelar este agendamento?')) onStatus('cancelado') }}>
              <CircleX size={18} /> Cancelar meu agendamento
            </Button>
          )}
        </div>
      </div>
    </div></Portal>
  )
}
