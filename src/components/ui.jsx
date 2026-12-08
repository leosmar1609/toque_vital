import { useEffect, useRef, useState } from 'react'
import { CircleAlert } from 'lucide-react'
import { createPortal } from 'react-dom'

/* ── Botão ─────────────────────────────────────────────────────── */
const VARIANTS = {
  primary: 'bg-sage-700 text-white shadow-[0_10px_30px_-10px_rgb(62_84_58/0.7)] hover:bg-sage-800 hover:-translate-y-0.5',
  light: 'bg-white text-sage-800 shadow-soft hover:-translate-y-0.5 hover:shadow-lift',
  outline: 'border border-sage-300 text-sage-800 hover:border-sage-500 hover:bg-sage-50',
  ghost: 'text-sage-700 hover:bg-sage-100/70',
  sand: 'bg-sand-200 text-sage-900 hover:bg-sand-300',
}
const SIZES = {
  sm: 'px-4 py-2 text-sm',
  md: 'px-6 py-3 text-[15px]',
  lg: 'px-7 py-4 text-base',
}

export function Button({ as: Tag = 'button', variant = 'primary', size = 'md', className = '', children, ...props }) {
  return (
    <Tag
      className={`inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-all duration-300 disabled:pointer-events-none disabled:opacity-45 ${VARIANTS[variant]} ${SIZES[size]} ${className}`}
      {...(Tag === 'button' && !props.type ? { type: 'button' } : {})}
      {...props}
    >
      {children}
    </Tag>
  )
}

/* ── Aparece suavemente ao entrar na tela ──────────────────────── */
export function Reveal({ as: Tag = 'div', delay = 0, className = '', children, ...props }) {
  const ref = useRef(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true)
          io.disconnect()
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <Tag ref={ref} className={`reveal ${visible ? 'is-visible' : ''} ${className}`} style={{ transitionDelay: `${delay}ms` }} {...props}>
      {children}
    </Tag>
  )
}

/* ── Título de seção ───────────────────────────────────────────── */
export function SectionHeading({ eyebrow, title, text, align = 'center', className = '' }) {
  const center = align === 'center'
  return (
    <Reveal className={`${center ? 'mx-auto text-center' : ''} max-w-2xl ${className}`}>
      {eyebrow && (
        <span className="eyebrow">
          <span className="h-px w-6 bg-sage-400" />
          {eyebrow}
        </span>
      )}
      <h2 className="mt-4 text-4xl leading-[1.08] font-medium text-sage-900 sm:text-5xl">{title}</h2>
      {text && <p className="mt-5 text-[17px] leading-relaxed text-muted">{text}</p>}
    </Reveal>
  )
}

/* ── Cabeçalho das páginas internas ────────────────────────────── */
export function PageHero({ eyebrow, title, text, children }) {
  return (
    <section className="relative overflow-hidden pt-32 pb-14 sm:pt-40 sm:pb-20">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -top-32 -right-24 h-[420px] w-[420px] rounded-full bg-sage-200/50 blur-3xl" />
        <div className="absolute top-20 -left-32 h-[360px] w-[360px] rounded-full bg-sand-200/70 blur-3xl" />
      </div>
      <div className="container-tv">
        <div className="max-w-3xl animate-fade-up">
          <span className="eyebrow">
            <span className="h-px w-6 bg-sage-400" />
            {eyebrow}
          </span>
          <h1 className="mt-5 text-5xl leading-[1.02] font-medium text-sage-900 sm:text-6xl lg:text-7xl">{title}</h1>
          {text && <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted">{text}</p>}
          {children}
        </div>
      </div>
    </section>
  )
}

/* ── Campo de formulário com validação visual ──────────────────── */
export function Field({ label, optional, error, hint, children, className = '' }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-2 flex items-baseline justify-between gap-2 text-sm font-semibold text-sage-900">
        <span>
          {label}
          {!optional && <span className="ml-0.5 text-coral-500">*</span>}
        </span>
        {optional && <span className="text-xs font-medium text-muted">opcional</span>}
      </span>
      {children}
      {error ? (
        <span className="mt-1.5 flex items-center gap-1.5 text-[13px] font-medium text-coral-600 animate-fade-in">
          <CircleAlert size={14} /> {error}
        </span>
      ) : (
        hint && <span className="mt-1.5 block text-[13px] text-muted">{hint}</span>
      )}
    </label>
  )
}

/* ── Imagem com moldura arredondada e fallback elegante ────────── */
export function Photo({ src, alt, className = '', imgClassName = '' }) {
  const [failed, setFailed] = useState(false)
  return (
    <div className={`relative overflow-hidden bg-gradient-to-br from-sage-200 to-sand-200 ${className}`}>
      {!failed && (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          onError={() => setFailed(true)}
          className={`h-full w-full object-cover ${imgClassName}`}
        />
      )}
    </div>
  )
}

/* ── Interruptor (liga/desliga) ────────────────────────────────── */
export function Toggle({ checked, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-8 w-14 shrink-0 items-center rounded-full transition-colors duration-300 ${checked ? 'bg-[#25a35a]' : 'bg-sand-300'}`}
    >
      <span className={`inline-block h-6 w-6 rounded-full bg-white shadow transition-transform duration-300 ${checked ? 'translate-x-7' : 'translate-x-1'}`} />
    </button>
  )
}

/* ── Renderiza fora da página (modais acima das barras fixas) ──── */
export function Portal({ children }) {
  return createPortal(children, document.body)
}
