import { useMemo, useState } from 'react'
import {
  MousePointerClick, PenLine, ClipboardCheck, X, Check, ChevronDown, RotateCcw, Printer, CalendarDays,
  Trash2, ArrowRight, Info, Pencil,
} from 'lucide-react'
import BodyFigure from '../components/body/BodyFigure.jsx'
import { ALL_REGIONS, GROUP_ORDER, REGION_BY_ID, viewsOf } from '../components/body/regions.js'
import { Button, Field, PageHero } from '../components/ui.jsx'
import { painSensations, painDurations } from '../data/mock.js'
import { painLevel, isoToBr, longDate } from '../lib/format.js'

const emptyEntry = () => ({ sensations: [], description: '', intensity: 5, startDate: '', duration: '', notes: '' })
const isComplete = (e) => (e.sensations.length > 0 || e.description.trim().length > 0) && !!e.duration
const todayIso = () => new Date().toISOString().slice(0, 10)

// Atalho para apresentações: #/avaliacao?exemplo já abre com regiões preenchidas
const EXAMPLE = {
  lombar: { sensations: ['Peso', 'Rigidez'], description: 'Piora quando fico muito tempo sentada.', intensity: 7, startDate: '', duration: '3 a 6 meses', notes: '' },
  'ombro-dir': { sensations: ['Pontada'], description: '', intensity: 5, startDate: '', duration: '', notes: '' },
}
const withExample = () => window.location.hash.includes('exemplo')

export default function Assessment({ onAssessmentDone }) {
  const [entries, setEntries] = useState(() => (withExample() ? EXAMPLE : {})) // { regionId: entry }
  const [order, setOrder] = useState(() => (withExample() ? Object.keys(EXAMPLE) : []))
  const [activeId, setActiveId] = useState(() => (withExample() ? 'ombro-dir' : null))
  const [view, setView] = useState('front') // usado no celular
  const [showErrors, setShowErrors] = useState(false)
  const [finished, setFinished] = useState(null)
  const [listOpen, setListOpen] = useState(false)

  const select = (id) => {
    if (!entries[id]) {
      setEntries((s) => ({ ...s, [id]: emptyEntry() }))
      setOrder((o) => [...o, id])
    }
    setActiveId(id)
    setShowErrors(false)
    if (window.innerWidth < 1024) {
      setTimeout(() => document.getElementById('form-regiao')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60)
    }
  }

  const remove = (id) => {
    setEntries(({ [id]: _, ...rest }) => rest)
    const next = order.filter((x) => x !== id)
    setOrder(next)
    if (activeId === id) setActiveId(next[next.length - 1] ?? null)
  }

  const toggleFromList = (id) => (entries[id] ? remove(id) : select(id))

  const update = (patch) => setEntries((s) => ({ ...s, [activeId]: { ...s[activeId], ...patch } }))

  const completeCount = order.filter((id) => isComplete(entries[id])).length

  const finish = () => {
    const firstIncomplete = order.find((id) => !isComplete(entries[id]))
    if (firstIncomplete) {
      setShowErrors(true)
      setActiveId(firstIncomplete)
      document.getElementById('form-regiao')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      return
    }
    const result = { createdAt: new Date(), items: order.map((id) => ({ id, label: REGION_BY_ID[id].label, ...entries[id] })) }
    setFinished(result)
    onAssessmentDone?.(result)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const restart = () => {
    setEntries({}); setOrder([]); setActiveId(null); setFinished(null); setShowErrors(false)
    onAssessmentDone?.(null)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  if (finished) {
    return <Summary result={finished} entries={entries} onEdit={() => setFinished(null)} onRestart={restart} />
  }

  const active = activeId ? entries[activeId] : null
  const activeRegion = activeId ? REGION_BY_ID[activeId] : null

  return (
    <>
      <PageHero
        eyebrow="Avaliação corporal"
        title={<>Mostre onde dói. <span className="italic text-sage-600">A gente começa por aí.</span></>}
        text="Toque nas regiões do corpo em que você sente dor ou desconforto, conte como é essa sensação e leve as informações para a sua sessão. Pode marcar quantas regiões quiser."
      />

      <section className="container-tv pb-24">
        <div className="grid items-start gap-8 lg:grid-cols-[1.05fr_1fr]">
          {/* ── Modelo anatômico ─────────────────────────── */}
          <div className="card relative overflow-hidden bg-gradient-to-b from-white to-sand-100/60 p-5 sm:p-8 lg:sticky lg:top-24">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="flex items-center gap-2 text-sm font-semibold text-sage-800">
                <MousePointerClick size={18} className="text-sage-500" /> Toque na região do desconforto
              </p>
              <div className="flex rounded-full bg-sand-100 p-1 lg:hidden">
                {[['front', 'Frente'], ['back', 'Costas']].map(([v, l]) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setView(v)}
                    className={`rounded-full px-4 py-1.5 text-sm font-semibold transition ${view === v ? 'bg-white text-sage-800 shadow-soft' : 'text-muted'}`}
                  >
                    {l}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-2 lg:grid-cols-2">
              {['front', 'back'].map((v) => (
                <figure key={v} className={`${view === v ? 'block' : 'hidden'} lg:block`}>
                  <BodyFigure view={v} selected={entries} activeId={activeId} onSelect={select} className="mx-auto aspect-[240/540] w-full max-w-[260px]" />
                  <figcaption className="mt-3 text-center text-xs font-semibold uppercase tracking-[0.2em] text-muted">
                    {v === 'front' ? 'Vista frontal' : 'Vista posterior'}
                  </figcaption>
                </figure>
              ))}
            </div>

            {/* Legenda de intensidade */}
            <div className="mt-6 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs text-muted">
              {[1, 5, 7, 9].map((n) => (
                <span key={n} className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: painLevel(n).color }} />
                  {painLevel(n).label}
                </span>
              ))}
            </div>

            {/* Lista alternativa */}
            <div className="mt-6 border-t border-sand-200 pt-4">
              <button type="button" onClick={() => setListOpen((o) => !o)} className="flex w-full items-center justify-between text-sm font-semibold text-sage-800">
                Prefere escolher pela lista?
                <ChevronDown size={18} className={`transition-transform duration-300 ${listOpen ? 'rotate-180' : ''}`} />
              </button>
              <div className={`grid transition-all duration-500 ${listOpen ? 'mt-4 grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
                <div className="overflow-hidden">
                  <div className="max-h-80 space-y-3 overflow-y-auto pr-1">
                    {GROUP_ORDER.map((g) => (
                      <div key={g}>
                        <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">{g}</p>
                        <div className="flex flex-wrap gap-1.5">
                          {ALL_REGIONS.filter((r) => r.group === g).map((r) => (
                            <button
                              key={r.id}
                              type="button"
                              onClick={() => toggleFromList(r.id)}
                              className={`chip text-[13px] ${entries[r.id] ? 'border-sage-600 bg-sage-700 text-white' : 'border-sand-200 bg-white text-sage-900 hover:border-sage-300'}`}
                            >
                              {entries[r.id] && <Check size={13} />}
                              {r.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ── Formulário ───────────────────────────────── */}
          <div id="form-regiao" className="scroll-mt-28">
            {order.length === 0 ? (
              <EmptyState />
            ) : (
              <div className="space-y-5">
                {/* Regiões selecionadas */}
                <div className="card p-5">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold text-sage-900">Regiões selecionadas <span className="text-muted">({order.length})</span></p>
                    <p className="text-xs text-muted">{completeCount} de {order.length} preenchida{order.length > 1 ? 's' : ''}</p>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {order.map((id) => {
                      const e = entries[id]
                      const done = isComplete(e)
                      const isActive = id === activeId
                      return (
                        <span
                          key={id}
                          className={`chip pr-1.5 ${isActive ? 'border-sage-700 bg-sage-700 text-white' : 'border-sand-200 bg-sand-50 text-sage-900 hover:border-sage-300'} animate-pop`}
                          onClick={() => { setActiveId(id); setShowErrors(false) }}
                        >
                          <span className="h-2.5 w-2.5 rounded-full ring-2 ring-white/70" style={{ background: painLevel(e.intensity).color }} />
                          {REGION_BY_ID[id].label}
                          {done && <Check size={14} className={isActive ? 'text-sage-200' : 'text-sage-600'} />}
                          <button
                            type="button"
                            onClick={(ev) => { ev.stopPropagation(); remove(id) }}
                            className={`ml-0.5 grid h-5 w-5 place-items-center rounded-full transition ${isActive ? 'hover:bg-white/20' : 'hover:bg-sand-200'}`}
                            aria-label={`Remover ${REGION_BY_ID[id].label}`}
                          >
                            <X size={12} />
                          </button>
                        </span>
                      )
                    })}
                  </div>
                </div>

                {active && (
                  <RegionForm
                    key={activeId}
                    region={activeRegion}
                    entry={active}
                    onChange={update}
                    onRemove={() => remove(activeId)}
                    showErrors={showErrors}
                  />
                )}

                <div className="card flex flex-col items-center justify-between gap-4 bg-sage-50 p-5 sm:flex-row">
                  <p className="text-sm text-sage-800">
                    {completeCount === order.length
                      ? 'Tudo pronto! Você pode marcar mais regiões ou finalizar.'
                      : 'Preencha a sensação e há quanto tempo sente em cada região.'}
                  </p>
                  <Button onClick={finish} className="w-full shrink-0 sm:w-auto">
                    <ClipboardCheck size={18} /> Finalizar avaliação
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  )
}

/* ── Estado inicial ────────────────────────────────────────────── */
function EmptyState() {
  const steps = [
    { icon: MousePointerClick, title: 'Toque no corpo', text: 'Selecione na vista frontal ou posterior onde sente dor. Dá para marcar várias regiões.' },
    { icon: PenLine, title: 'Descreva a sensação', text: 'Conte como é a dor, a intensidade de 0 a 10 e há quanto tempo ela está com você.' },
    { icon: ClipboardCheck, title: 'Finalize', text: 'Veja o resumo e leve a avaliação para a sua sessão.' },
  ]
  return (
    <div className="card p-8 sm:p-10">
      <h2 className="text-3xl font-medium text-sage-900">Como funciona</h2>
      <p className="mt-2 text-muted">Leva cerca de 3 minutos e ajuda a preparar a sua massagem.</p>
      <ol className="mt-8 space-y-6">
        {steps.map((s, i) => (
          <li key={s.title} className="flex gap-4 animate-fade-up" style={{ animationDelay: `${i * 120}ms` }}>
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-sage-100 text-sage-700">
              <s.icon size={22} />
            </span>
            <div>
              <p className="font-semibold text-sage-900">{i + 1}. {s.title}</p>
              <p className="mt-1 text-[15px] leading-relaxed text-muted">{s.text}</p>
            </div>
          </li>
        ))}
      </ol>
      <div className="mt-8 flex gap-3 rounded-2xl bg-sand-100 p-4 text-sm text-sage-900">
        <Info size={18} className="mt-0.5 shrink-0 text-sand-500" />
        Esta avaliação ajuda a profissional a preparar a sua sessão. Ela não substitui uma avaliação médica.
      </div>
    </div>
  )
}

/* ── Formulário de uma região ──────────────────────────────────── */
function RegionForm({ region, entry, onChange, onRemove, showErrors }) {
  const level = painLevel(entry.intensity)
  const errSensation = showErrors && !(entry.sensations.length || entry.description.trim())
  const errDuration = showErrors && !entry.duration

  const toggleSensation = (s) =>
    onChange({ sensations: entry.sensations.includes(s) ? entry.sensations.filter((x) => x !== s) : [...entry.sensations, s] })

  return (
    <div className="card overflow-hidden animate-fade-up">
      <div className="flex items-start justify-between gap-4 border-b border-sand-200 bg-gradient-to-r from-sage-50 to-white p-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-sage-600">Local da dor selecionado</p>
          <h3 className="mt-1 text-3xl font-medium text-sage-900">{region.label}</h3>
          <p className="mt-1 text-xs text-muted">
            {viewsOf(region.id).map((v) => (v === 'front' ? 'vista frontal' : 'vista posterior')).join(' e ')}
          </p>
        </div>
        <button type="button" onClick={onRemove} className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-medium text-muted transition hover:bg-coral-300/20 hover:text-coral-600">
          <Trash2 size={16} /> <span className="hidden sm:inline">Remover</span>
        </button>
      </div>

      <div className="space-y-7 p-6">
        <Field label="O que você está sentindo?" error={errSensation && 'Escolha uma sensação ou descreva com suas palavras.'}>
          <div className="flex flex-wrap gap-2">
            {painSensations.map((s) => {
              const on = entry.sensations.includes(s)
              return (
                <button
                  key={s}
                  type="button"
                  onClick={() => toggleSensation(s)}
                  className={`chip ${on ? 'border-sage-600 bg-sage-600 text-white' : 'border-sand-200 bg-white text-sage-900 hover:border-sage-300'}`}
                >
                  {on && <Check size={14} />} {s}
                </button>
              )
            })}
          </div>
          <textarea
            rows={3}
            value={entry.description}
            onChange={(e) => onChange({ description: e.target.value })}
            placeholder="Descreva com suas palavras. Ex.: dói ao levantar o braço, piora no fim do dia…"
            className={`input mt-3 resize-none ${errSensation ? 'input-error' : ''}`}
          />
        </Field>

        <div>
          <div className="mb-3 flex items-end justify-between">
            <span className="text-sm font-semibold text-sage-900">Intensidade da dor</span>
            <span className="flex items-baseline gap-2">
              <span className="font-serif text-5xl leading-none font-semibold transition-colors" style={{ color: level.color }}>{entry.intensity}</span>
              <span className="text-sm font-semibold" style={{ color: level.color }}>{level.label}</span>
            </span>
          </div>
          <input
            type="range"
            min="0"
            max="10"
            step="1"
            value={entry.intensity}
            onChange={(e) => onChange({ intensity: Number(e.target.value) })}
            className="pain-range w-full"
            aria-label="Intensidade da dor de 0 a 10"
          />
          <div className="mt-2 flex justify-between px-1 text-[11px] font-medium text-muted">
            {Array.from({ length: 11 }, (_, i) => (
              <button key={i} type="button" onClick={() => onChange({ intensity: i })} className={`w-5 text-center transition hover:text-sage-800 ${i === entry.intensity ? 'font-bold text-sage-900' : ''}`}>
                {i}
              </button>
            ))}
          </div>
          <div className="mt-1 flex justify-between text-[11px] text-muted"><span>sem dor</span><span>pior dor imaginável</span></div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Quando começou?" optional hint="Se não lembrar o dia exato, uma data aproximada já ajuda.">
            <input type="date" max={todayIso()} value={entry.startDate} onChange={(e) => onChange({ startDate: e.target.value })} className="input" />
          </Field>
          <Field label="Há quanto tempo sente?" error={errDuration && 'Escolha uma opção.'}>
            <select value={entry.duration} onChange={(e) => onChange({ duration: e.target.value })} className={`input appearance-none ${errDuration ? 'input-error' : ''}`}>
              <option value="">Selecione…</option>
              {painDurations.map((d) => <option key={d}>{d}</option>)}
            </select>
          </Field>
        </div>

        <Field label="Observações adicionais" optional>
          <textarea
            rows={3}
            value={entry.notes}
            onChange={(e) => onChange({ notes: e.target.value })}
            placeholder="O que piora ou alivia a dor? Já fez massagem antes? Usa alguma medicação?"
            className="input resize-none"
          />
        </Field>

        <p className="flex items-center gap-2 text-[13px] text-muted">
          <MousePointerClick size={15} className="text-sage-500" /> Sente dor em outro lugar também? Toque em outra região do corpo.
        </p>
      </div>
    </div>
  )
}

/* ── Resumo final ──────────────────────────────────────────────── */
function Summary({ result, entries, onEdit, onRestart }) {
  const items = result.items
  const stats = useMemo(() => {
    const max = items.reduce((a, b) => (b.intensity > a.intensity ? b : a), items[0])
    const avg = items.reduce((s, i) => s + i.intensity, 0) / items.length
    return { max, avg }
  }, [items])

  return (
    <>
      <PageHero
        eyebrow="Avaliação concluída"
        title={<>Obrigada por compartilhar. <span className="italic text-sage-600">Aqui está o seu resumo.</span></>}
        text={`Avaliação registrada em ${longDate(result.createdAt)}. Ela vai junto com o seu agendamento para a profissional se preparar para o atendimento.`}
      >
        <div className="no-print mt-8 flex flex-wrap gap-3">
          <Button as="a" href="#/agendamento" size="lg"><CalendarDays size={18} /> Agendar massagem</Button>
          <Button variant="outline" size="lg" onClick={() => window.print()}><Printer size={18} /> Imprimir / salvar PDF</Button>
        </div>
      </PageHero>

      <section className="container-tv pb-24">
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            { label: 'Regiões com desconforto', value: items.length },
            { label: 'Intensidade média', value: stats.avg.toFixed(1).replace('.', ','), color: painLevel(Math.round(stats.avg)).color },
            { label: 'Maior intensidade', value: `${stats.max.intensity}/10`, sub: stats.max.label, color: painLevel(stats.max.intensity).color },
          ].map((s, i) => (
            <div key={s.label} className="card p-6 animate-fade-up" style={{ animationDelay: `${i * 100}ms` }}>
              <p className="text-sm text-muted">{s.label}</p>
              <p className="mt-2 font-serif text-5xl font-semibold" style={{ color: s.color ?? '#334431' }}>{s.value}</p>
              {s.sub && <p className="mt-1 text-sm font-medium text-sage-800">{s.sub}</p>}
            </div>
          ))}
        </div>

        <div className="mt-8 grid items-start gap-8 lg:grid-cols-[340px_1fr]">
          <div className="card grid grid-cols-2 gap-2 bg-gradient-to-b from-white to-sand-100/60 p-6 lg:sticky lg:top-24">
            {['front', 'back'].map((v) => (
              <figure key={v}>
                <BodyFigure view={v} selected={entries} interactive={false} className="mx-auto aspect-[240/540] w-full" />
                <figcaption className="mt-2 text-center text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">{v === 'front' ? 'Frente' : 'Costas'}</figcaption>
              </figure>
            ))}
          </div>

          <div className="space-y-4">
            {items.map((it, i) => {
              const lv = painLevel(it.intensity)
              return (
                <article key={it.id} className="card p-6 animate-fade-up" style={{ animationDelay: `${i * 90}ms` }}>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="grid h-11 w-11 place-items-center rounded-2xl font-serif text-xl font-semibold text-white" style={{ background: lv.color }}>{it.intensity}</span>
                      <div>
                        <h3 className="text-2xl font-medium text-sage-900">{it.label}</h3>
                        <p className="text-sm font-medium" style={{ color: lv.color }}>Dor {lv.label.toLowerCase()}</p>
                      </div>
                    </div>
                    <span className="rounded-full bg-sand-100 px-3 py-1 text-xs font-semibold text-sage-800">{it.duration}</span>
                  </div>
                  <div className="mt-4 h-2 overflow-hidden rounded-full bg-sand-100">
                    <div className="h-full rounded-full transition-all duration-700" style={{ width: `${it.intensity * 10}%`, background: lv.color }} />
                  </div>
                  <dl className="mt-5 grid gap-4 text-[15px] sm:grid-cols-2">
                    <div>
                      <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">Sensação</dt>
                      <dd className="mt-1 text-sage-900">
                        {it.sensations.length > 0 && <span className="font-medium">{it.sensations.join(', ')}</span>}
                        {it.description && <span className="mt-1 block text-muted">“{it.description}”</span>}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">Início</dt>
                      <dd className="mt-1 text-sage-900">{it.startDate ? isoToBr(it.startDate) : 'Não informado'}</dd>
                    </div>
                    {it.notes && (
                      <div className="sm:col-span-2">
                        <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">Observações</dt>
                        <dd className="mt-1 text-sage-900">{it.notes}</dd>
                      </div>
                    )}
                  </dl>
                </article>
              )
            })}

            <div className="no-print flex flex-wrap gap-3 pt-2">
              <Button variant="ghost" onClick={onEdit}><Pencil size={16} /> Editar respostas</Button>
              <Button variant="ghost" onClick={onRestart}><RotateCcw size={16} /> Nova avaliação</Button>
              <Button as="a" href="#/agendamento" variant="sand" className="ml-auto">
                Continuar para o agendamento <ArrowRight size={16} />
              </Button>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
