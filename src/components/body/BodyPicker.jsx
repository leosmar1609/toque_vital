import { useState } from 'react'
import { Check, X, ChevronDown, RotateCw } from 'lucide-react'
import BodyFigure from './BodyFigure.jsx'
import { REGION_BY_ID } from './regions.js'
import { painSensations } from '../../data/mock.js'
import { painLevel } from '../../lib/format.js'

/**
 * Seleção de regiões do corpo dentro do agendamento (versão compacta, pensada para celular).
 * value = [{ id, intensity, sensations }]
 */
export default function BodyPicker({ value, onChange }) {
  const [view, setView] = useState('front')
  const [openId, setOpenId] = useState(value[value.length - 1]?.id ?? null)

  const selected = Object.fromEntries(value.map((r) => [r.id, r]))

  const toggle = (id) => {
    if (selected[id]) {
      setOpenId(openId === id ? null : id)
      return
    }
    onChange([...value, { id, intensity: 5, sensations: [] }])
    setOpenId(id)
  }

  const patch = (id, p) => onChange(value.map((r) => (r.id === id ? { ...r, ...p } : r)))
  const remove = (id) => {
    onChange(value.filter((r) => r.id !== id))
    if (openId === id) setOpenId(null)
  }

  return (
    <div className="grid gap-5 md:grid-cols-[minmax(0,300px)_1fr] md:gap-8">
      <div className="rounded-3xl bg-gradient-to-b from-sand-50 to-sand-100/70 p-4">
        <div className="mx-auto flex w-fit rounded-full bg-white p-1 shadow-soft">
          {[['front', 'Frente'], ['back', 'Costas']].map(([v, l]) => (
            <button key={v} type="button" onClick={() => setView(v)}
              className={`rounded-full px-5 py-2 text-sm font-semibold transition ${view === v ? 'bg-sage-700 text-white' : 'text-muted'}`}>
              {l}
            </button>
          ))}
        </div>
        <div key={view} className="animate-fade-in">
          <BodyFigure view={view} selected={selected} activeId={openId} onSelect={toggle} className="mx-auto mt-4 aspect-[240/540] w-full max-w-[220px]" />
        </div>
        <button type="button" onClick={() => setView(view === 'front' ? 'back' : 'front')} className="mx-auto mt-3 flex items-center gap-1.5 text-xs font-semibold text-sage-700">
          <RotateCw size={13} /> Ver {view === 'front' ? 'costas' : 'frente'}
        </button>
      </div>

      <div>
        {value.length === 0 ? (
          <div className="grid h-full min-h-40 place-items-center rounded-3xl border border-dashed border-sand-300 p-6 text-center text-sm text-muted">
            <span>Toque no corpo para marcar onde você sente dor, tensão ou desconforto.<br /><span className="text-xs">Pode marcar mais de uma região.</span></span>
          </div>
        ) : (
          <ul className="space-y-2.5">
            {value.map((r) => {
              const open = openId === r.id
              const lv = painLevel(r.intensity)
              return (
                <li key={r.id} className={`overflow-hidden rounded-2xl border transition ${open ? 'border-sage-300 bg-white shadow-soft' : 'border-sand-200 bg-white'} animate-pop`}>
                  <div className="flex items-center gap-3 p-3.5">
                    <button type="button" onClick={() => setOpenId(open ? null : r.id)} className="flex flex-1 items-center gap-3 text-left">
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl font-serif text-lg font-semibold text-white" style={{ background: lv.color }}>{r.intensity}</span>
                      <span className="flex-1">
                        <span className="block text-[15px] font-semibold text-sage-900">{REGION_BY_ID[r.id].label}</span>
                        <span className="block text-xs text-muted">{r.sensations.length ? r.sensations.join(', ') : lv.label}</span>
                      </span>
                      <ChevronDown size={18} className={`text-muted transition-transform ${open ? 'rotate-180' : ''}`} />
                    </button>
                    <button type="button" onClick={() => remove(r.id)} className="grid h-8 w-8 place-items-center rounded-full text-muted hover:bg-sand-100" aria-label={`Remover ${REGION_BY_ID[r.id].label}`}>
                      <X size={16} />
                    </button>
                  </div>

                  {open && (
                    <div className="space-y-4 border-t border-sand-100 px-3.5 pt-3 pb-4 animate-fade-in">
                      <div>
                        <div className="mb-2 flex items-center justify-between text-xs font-semibold">
                          <span className="text-sage-900">Intensidade</span>
                          <span style={{ color: lv.color }}>{r.intensity} · {lv.label}</span>
                        </div>
                        <input type="range" min="0" max="10" value={r.intensity} onChange={(e) => patch(r.id, { intensity: Number(e.target.value) })} className="pain-range w-full" aria-label="Intensidade de 0 a 10" />
                        <div className="mt-1 flex justify-between text-[10px] text-muted"><span>0 · leve</span><span>10 · muito forte</span></div>
                      </div>
                      <div>
                        <p className="mb-2 text-xs font-semibold text-sage-900">Como é a sensação?</p>
                        <div className="flex flex-wrap gap-1.5">
                          {painSensations.map((s) => {
                            const on = r.sensations.includes(s)
                            return (
                              <button key={s} type="button"
                                onClick={() => patch(r.id, { sensations: on ? r.sensations.filter((x) => x !== s) : [...r.sensations, s] })}
                                className={`chip px-3 py-1 text-[13px] ${on ? 'border-sage-600 bg-sage-600 text-white' : 'border-sand-200 bg-white text-sage-900'}`}>
                                {on && <Check size={12} />} {s}
                              </button>
                            )
                          })}
                        </div>
                      </div>
                    </div>
                  )}
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </div>
  )
}
