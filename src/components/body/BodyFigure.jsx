import { useId, useState } from 'react'
import { VIEWBOX, VIEWS, DETAILS } from './regions.js'
import { painLevel } from '../../lib/format.js'

/**
 * Corpo humano em SVG. Cada região é clicável e acessível pelo teclado.
 * `selected` = { [regionId]: { intensity } }, `activeId` = região em edição.
 */
export default function BodyFigure({ view, selected = {}, activeId, onSelect, interactive = true, className = '' }) {
  const uid = useId().replace(/:/g, '')
  const [hover, setHover] = useState(null)
  const regions = VIEWS[view]

  const fillFor = (r) => {
    const sel = selected[r.id]
    if (sel) return painLevel(sel.intensity ?? 5).color
    if (interactive && hover?.id === r.id) return '#cddbc8'
    return `url(#skin-${uid})`
  }

  return (
    <div className={`relative ${className}`}>
      <svg viewBox={VIEWBOX} className="h-full w-full overflow-visible" role="group" aria-label={view === 'front' ? 'Corpo — vista frontal' : 'Corpo — vista posterior'}>
        <defs>
          <linearGradient id={`skin-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#f4ebdf" />
            <stop offset="55%" stopColor="#ecdcc8" />
            <stop offset="100%" stopColor="#e2cdb4" />
          </linearGradient>
          <radialGradient id={`shadow-${uid}`}>
            <stop offset="0%" stopColor="#3e543a" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#3e543a" stopOpacity="0" />
          </radialGradient>
          <filter id={`glow-${uid}`} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3" result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>

        <ellipse cx="120" cy="532" rx="70" ry="9" fill={`url(#shadow-${uid})`} />

        {regions.map((r) => {
          const isSel = !!selected[r.id]
          const isActive = activeId === r.id
          return (
            <g
              key={r.id}
              className="body-region"
              role={interactive ? 'button' : undefined}
              tabIndex={interactive ? 0 : -1}
              aria-label={r.label}
              aria-pressed={interactive ? isSel : undefined}
              onClick={interactive ? () => onSelect?.(r.id) : undefined}
              onKeyDown={interactive ? (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect?.(r.id) } } : undefined}
              onMouseEnter={interactive ? () => setHover(r) : undefined}
              onMouseLeave={interactive ? () => setHover(null) : undefined}
              filter={isActive ? `url(#glow-${uid})` : undefined}
            >
              {r.paths.map((d, i) => (
                <path
                  key={i}
                  d={d}
                  fill={fillFor(r)}
                  fillOpacity={isSel ? (isActive ? 0.95 : 0.78) : 1}
                  stroke={isActive ? '#3e543a' : isSel ? '#ffffff' : '#d6c2a6'}
                  strokeWidth={isActive ? 1.6 : 0.9}
                  strokeLinejoin="round"
                />
              ))}
            </g>
          )
        })}

        {/* Linhas anatômicas sutis */}
        <g pointerEvents="none" fill="none" stroke="#b9a184" strokeOpacity="0.55" strokeWidth="0.9" strokeLinecap="round">
          {DETAILS[view].map((d, i) => <path key={i} d={d} />)}
        </g>

        {/* Marcadores pulsantes nas regiões com dor */}
        <g pointerEvents="none">
          {regions.filter((r) => selected[r.id]).map((r) => {
            const c = painLevel(selected[r.id].intensity ?? 5).color
            return (
              <g key={r.id}>
                <circle cx={r.center.x} cy={r.center.y} r="4" fill={c} opacity="0.5">
                  <animate attributeName="r" values="4;11;4" dur="2.4s" repeatCount="indefinite" />
                  <animate attributeName="opacity" values="0.5;0;0.5" dur="2.4s" repeatCount="indefinite" />
                </circle>
                <circle cx={r.center.x} cy={r.center.y} r="3.2" fill="#fff" stroke={c} strokeWidth="1.6" />
              </g>
            )
          })}
        </g>
      </svg>

      {interactive && hover && (
        <div
          className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-full bg-sage-900 px-3 py-1.5 text-xs font-semibold text-white shadow-lift animate-fade-in"
          style={{ left: `${(hover.center.x / 240) * 100}%`, top: `calc(${(hover.center.y / 540) * 100}% - 10px)` }}
        >
          {hover.label}
          {selected[hover.id] && <span className="ml-1.5 text-sage-300">· selecionada</span>}
        </div>
      )}
    </div>
  )
}
