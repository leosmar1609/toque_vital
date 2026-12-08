import { ChevronLeft, ChevronRight } from 'lucide-react'
import { MONTHS } from '../lib/format.js'
import { slotsForDate } from '../data/mock.js'

const WEEK = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S']
const sameDay = (a, b) => a && b && a.toDateString() === b.toDateString()

export default function Calendar({ month, onMonthChange, value, onChange, booked = [] }) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const first = new Date(month.getFullYear(), month.getMonth(), 1)
  const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()
  const minMonth = new Date(today.getFullYear(), today.getMonth(), 1)
  const maxMonth = new Date(today.getFullYear(), today.getMonth() + 3, 1)

  const cells = [...Array(first.getDay()).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => new Date(month.getFullYear(), month.getMonth(), i + 1))]

  const go = (delta) => onMonthChange(new Date(month.getFullYear(), month.getMonth() + delta, 1))

  return (
    <div>
      <div className="flex items-center justify-between">
        <p className="font-serif text-2xl font-semibold capitalize text-sage-900">
          {MONTHS[month.getMonth()]} <span className="font-medium text-muted">{month.getFullYear()}</span>
        </p>
        <div className="flex gap-1">
          <button type="button" onClick={() => go(-1)} disabled={first <= minMonth} className="grid h-10 w-10 place-items-center rounded-full text-sage-800 transition hover:bg-sage-100 disabled:opacity-30" aria-label="Mês anterior">
            <ChevronLeft size={20} />
          </button>
          <button type="button" onClick={() => go(1)} disabled={first >= maxMonth} className="grid h-10 w-10 place-items-center rounded-full text-sage-800 transition hover:bg-sage-100 disabled:opacity-30" aria-label="Próximo mês">
            <ChevronRight size={20} />
          </button>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-7 gap-1 text-center text-xs font-semibold text-muted">
        {WEEK.map((d, i) => <span key={i} className="py-2">{d}</span>)}
      </div>
      <div key={month.toISOString()} className="grid grid-cols-7 gap-1 animate-fade-in">
        {cells.map((d, i) => {
          if (!d) return <span key={i} />
          const past = d < today
          const free = past ? 0 : slotsForDate(d, booked).filter((s) => s.available).length
          const disabled = past || free === 0
          const selected = sameDay(d, value)
          const isToday = sameDay(d, today)
          return (
            <button
              key={i}
              type="button"
              disabled={disabled}
              onClick={() => onChange(d)}
              className={`group relative flex aspect-square flex-col items-center justify-center rounded-2xl text-[15px] font-semibold transition-all duration-200
                ${selected ? 'scale-105 bg-sage-700 text-white shadow-lift' : disabled ? 'cursor-not-allowed text-sand-300' : 'text-sage-900 hover:bg-sage-100'}
                ${isToday && !selected ? 'ring-1 ring-sage-400' : ''}`}
              aria-label={`${d.getDate()} de ${MONTHS[d.getMonth()]}${disabled ? ', indisponível' : `, ${free} horários livres`}`}
            >
              {d.getDate()}
              {!past && (
                <span className={`absolute bottom-1.5 h-1 w-1 rounded-full ${selected ? 'bg-white' : free === 0 ? 'bg-transparent' : free <= 2 ? 'bg-coral-400' : 'bg-sage-400'}`} />
              )}
            </button>
          )
        })}
      </div>

      <div className="mt-5 flex flex-wrap gap-4 text-xs text-muted">
        <span className="flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-sage-400" /> Vários horários</span>
        <span className="flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-coral-400" /> Últimas vagas</span>
        <span className="flex items-center gap-1.5"><span className="text-sand-300">00</span> Indisponível</span>
      </div>
    </div>
  )
}
