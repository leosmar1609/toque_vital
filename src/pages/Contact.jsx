import { useState } from 'react'
import { MessageCircle, Phone, Mail, MapPin, Clock, AtSign, Send, Loader2, CircleCheckBig, Car, TrainFront } from 'lucide-react'
import { Button, Field, PageHero, Reveal } from '../components/ui.jsx'
import { contact } from '../data/mock.js'
import { isValidEmail } from '../lib/format.js'

const CHANNELS = [
  { icon: MessageCircle, label: 'WhatsApp', value: contact.whatsapp, note: 'Resposta em até 1h no horário comercial', accent: 'bg-[#e6f6ec] text-[#25a35a]' },
  { icon: Phone, label: 'Telefone', value: contact.phone, note: 'Seg. a sex., 8h às 19h', accent: 'bg-sage-100 text-sage-700' },
  { icon: Mail, label: 'E-mail', value: contact.email, note: 'Para dúvidas e documentos', accent: 'bg-sand-100 text-sand-500' },
  { icon: AtSign, label: 'Instagram', value: contact.instagram, note: 'Dicas de postura e bem-estar', accent: 'bg-coral-300/25 text-coral-500' },
]

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', message: '' })
  const [submitted, setSubmitted] = useState(false)
  const [status, setStatus] = useState('idle')

  const errors = {
    name: !form.name.trim() && 'Informe seu nome.',
    email: !isValidEmail(form.email) && 'Informe um e-mail válido.',
    message: form.message.trim().length < 10 && 'Escreva sua mensagem (mín. 10 caracteres).',
  }
  const hasErr = Object.values(errors).some(Boolean)

  const send = (e) => {
    e.preventDefault()
    setSubmitted(true)
    if (hasErr) return
    setStatus('sending')
    setTimeout(() => setStatus('sent'), 1000)
  }

  return (
    <>
      <PageHero
        eyebrow="Contato"
        title={<>Fale com a gente. <span className="italic text-sage-600">Será um prazer te ouvir.</span></>}
        text="Tire dúvidas sobre as massagens, valores e pacotes. Escolha o canal que for mais confortável para você."
      />

      <section className="container-tv pb-10">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {CHANNELS.map((c, i) => (
            <Reveal key={c.label} delay={i * 80} className="card p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-lift">
              <span className={`grid h-12 w-12 place-items-center rounded-2xl ${c.accent}`}><c.icon size={22} /></span>
              <p className="mt-5 text-xs font-semibold uppercase tracking-[0.16em] text-muted">{c.label}</p>
              <p className="mt-1 text-lg font-semibold text-sage-900">{c.value}</p>
              <p className="mt-1 text-sm text-muted">{c.note}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="container-tv pb-24">
        <div className="grid items-stretch gap-8 lg:grid-cols-2">
          {/* Mapa ilustrativo */}
          <Reveal className="card relative flex min-h-[460px] flex-col overflow-hidden">
            <svg viewBox="0 0 600 400" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
              <rect width="600" height="400" fill="#eef2ea" />
              <path d="M0 260 Q150 230 300 250 T600 220 L600 400 L0 400 Z" fill="#e3ebdd" />
              <circle cx="470" cy="90" r="70" fill="#dbe6d3" />
              <circle cx="110" cy="330" r="60" fill="#d4e2cb" />
              <g stroke="#fff" strokeLinecap="round" fill="none">
                <path d="M-10 160 L610 120" strokeWidth="18" />
                <path d="M220 -10 L280 410" strokeWidth="14" />
                <path d="M-10 300 Q200 280 330 320 T610 330" strokeWidth="10" />
                <path d="M420 -10 Q400 200 460 410" strokeWidth="10" />
                <path d="M0 60 L600 30" strokeWidth="6" />
              </g>
              <g fill="#f8f4ec" stroke="#e3d8c4">
                <rect x="40" y="185" width="80" height="50" rx="6" />
                <rect x="300" y="170" width="90" height="60" rx="6" />
                <rect x="320" y="40" width="70" height="55" rx="6" />
                <rect x="490" y="180" width="80" height="60" rx="6" />
                <rect x="80" y="70" width="100" height="60" rx="6" />
              </g>
              <text x="340" y="148" fill="#8a9a84" fontSize="11" fontFamily="sans-serif" transform="rotate(-3 340 148)">Rua das Acácias</text>
              <text x="236" y="70" fill="#8a9a84" fontSize="11" fontFamily="sans-serif" transform="rotate(82 236 70)">Av. Primavera</text>
            </svg>
            <div className="absolute top-[37%] left-[42%] -translate-x-1/2 -translate-y-full">
              <span className="absolute top-full left-1/2 h-3 w-10 -translate-x-1/2 rounded-full bg-sage-900/20 blur-sm" />
              <span className="relative block animate-float">
                <span className="grid h-14 w-14 rotate-45 place-items-center rounded-full rounded-br-none bg-sage-700 text-white shadow-lift">
                  <MapPin size={24} className="-rotate-45" />
                </span>
              </span>
            </div>
            <div className="relative mt-auto m-4 rounded-3xl bg-white/95 p-6 shadow-lift backdrop-blur">
              <p className="font-serif text-2xl text-sage-900">Toque Vital</p>
              <p className="mt-1 text-[15px] text-sage-900">{contact.address}</p>
              <p className="text-sm text-muted">{contact.district}</p>
              <div className="mt-4 grid gap-2 text-sm text-muted sm:grid-cols-2">
                <span className="flex items-center gap-2"><Car size={16} className="text-sage-500" /> Estacionamento no local</span>
                <span className="flex items-center gap-2"><TrainFront size={16} className="text-sage-500" /> 5 min do metrô</span>
                {contact.hours.map((h) => (
                  <span key={h.days} className="flex items-center gap-2"><Clock size={16} className="text-sage-500" /> {h.days}: {h.time}</span>
                ))}
              </div>
            </div>
          </Reveal>

          {/* Formulário */}
          <Reveal delay={100} className="card p-6 sm:p-10">
            {status === 'sent' ? (
              <div className="flex h-full flex-col items-center justify-center py-10 text-center animate-fade-in">
                <span className="grid h-16 w-16 place-items-center rounded-full bg-sage-100 text-sage-700 animate-pop"><CircleCheckBig size={32} /></span>
                <p className="mt-5 font-serif text-3xl text-sage-900">Mensagem enviada!</p>
                <p className="mt-2 max-w-sm text-muted">Obrigada pelo contato, {form.name.split(' ')[0]}. Responderemos em breve no e-mail informado. (simulação)</p>
                <Button variant="outline" className="mt-6" onClick={() => { setForm({ name: '', email: '', message: '' }); setSubmitted(false); setStatus('idle') }}>Enviar outra mensagem</Button>
              </div>
            ) : (
              <form onSubmit={send} noValidate>
                <h2 className="text-3xl font-medium text-sage-900">Envie uma mensagem</h2>
                <p className="mt-1 text-muted">Respondemos em até um dia útil.</p>
                <div className="mt-8 space-y-5">
                  <Field label="Nome" error={submitted && errors.name}>
                    <input className={`input ${submitted && errors.name ? 'input-error' : ''}`} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Seu nome" />
                  </Field>
                  <Field label="E-mail" error={submitted && errors.email}>
                    <input type="email" className={`input ${submitted && errors.email ? 'input-error' : ''}`} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="voce@email.com" />
                  </Field>
                  <Field label="Mensagem" error={submitted && errors.message}>
                    <textarea rows={5} className={`input resize-none ${submitted && errors.message ? 'input-error' : ''}`} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="Como podemos ajudar?" />
                  </Field>
                </div>
                <Button type="submit" size="lg" className="mt-8 w-full" disabled={status === 'sending'}>
                  {status === 'sending' ? <><Loader2 size={18} className="animate-spin" /> Enviando…</> : <><Send size={18} /> Enviar mensagem</>}
                </Button>
              </form>
            )}
          </Reveal>
        </div>
      </section>
    </>
  )
}
