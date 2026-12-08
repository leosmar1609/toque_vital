import { useState } from 'react'
import { Check, UserRound, Flower2, Loader2, Lock, Plus, Trash2, GraduationCap, Eye, EyeOff } from 'lucide-react'
import { Button, Field } from '../components/ui.jsx'
import { maskCpf, maskPhone, isValidCpf, isValidPhone, isValidEmail } from '../lib/format.js'
import { COURSE_SUGGESTIONS, professional as defaultProfile } from '../data/mock.js'
import { useStore } from '../lib/store.jsx'

const EMPTY = {
  name: '', cpf: '', birth: '', phone: '', email: '', password: '', sex: '', notes: '', consent: false,
  specialties: [], courses: [{ title: '', place: '', year: '' }], bio: '',
}

function validate(f, role) {
  const e = {}
  if (f.name.trim().split(/\s+/).filter(Boolean).length < 2) e.name = 'Informe o nome completo.'
  if (!f.cpf) e.cpf = 'Informe o CPF.'
  else if (!isValidCpf(f.cpf)) e.cpf = 'CPF inválido. Confira os números.'
  if (role === 'client') {
    if (!f.birth) e.birth = 'Informe a data de nascimento.'
    else if (new Date(f.birth) > new Date() || new Date(f.birth).getFullYear() < 1900) e.birth = 'Data inválida.'
  }
  if (!isValidPhone(f.phone)) e.phone = f.phone ? 'Telefone inválido. Use DDD + número.' : 'Informe o WhatsApp.'
  if (!isValidEmail(f.email)) e.email = f.email ? 'E-mail inválido.' : 'Informe o e-mail.'
  if (f.password.length < 6) e.password = 'A senha precisa ter pelo menos 6 caracteres.'
  if (role === 'professional') {
    if (!f.specialties.length) e.specialties = 'Escolha pelo menos uma especialidade.'
    if (!f.courses.some((c) => c.title.trim())) e.courses = 'Informe pelo menos um curso.'
  }
  if (!f.consent) e.consent = 'É preciso aceitar para continuar.'
  return e
}

export default function Register() {
  const { register } = useStore()
  const [role, setRole] = useState(() => (window.location.hash.includes('profissional') ? 'professional' : 'client'))
  const [form, setForm] = useState(EMPTY)
  const [touched, setTouched] = useState({})
  const [submitted, setSubmitted] = useState(false)
  const [saving, setSaving] = useState(false)
  const [showPw, setShowPw] = useState(false)
  const [serverError, setServerError] = useState(null)

  const errors = validate(form, role)
  const show = (k) => (submitted || touched[k]) && errors[k]
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }))
  const blur = (k) => () => setTouched((t) => ({ ...t, [k]: true }))
  const input = (k) => `input ${show(k) ? 'input-error' : (submitted || touched[k]) && form[k] ? 'border-sage-400' : ''}`

  const setCourse = (i, patch) => set('courses', form.courses.map((c, j) => (j === i ? { ...c, ...patch } : c)))

  const submit = (ev) => {
    ev.preventDefault()
    setSubmitted(true)
    if (Object.keys(errors).length) {
      setTimeout(() => document.querySelector('[data-invalid="true"]')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 30)
      return
    }
    setSaving(true)
    setServerError(null)
    const base = { role, name: form.name.trim(), cpf: form.cpf, phone: form.phone, email: form.email, password: form.password }
    const fields = role === 'client'
      ? { ...base, birth: form.birth, sex: form.sex, notes: form.notes }
      : {
          ...base,
          profile: {
            title: defaultProfile.title,
            photo: defaultProfile.photo,
            intro: defaultProfile.intro,
            specialty: form.specialties.slice(0, 2).join(' e '),
            specialties: form.specialties,
            courses: form.courses.filter((c) => c.title.trim()),
            about: form.bio.trim() ? [form.bio.trim()] : [],
            experience: [],
            quote: '',
            whatsapp: form.phone,
          },
        }
    register(fields)
      .then((u) => { window.location.hash = u.role === 'professional' ? '#/painel' : '#/minha-conta' })
      .catch((err) => setServerError(err.message))
      .finally(() => setSaving(false))
  }

  return (
    <section className="relative overflow-x-clip pt-24 pb-24 sm:pt-36">
      <div className="pointer-events-none absolute -top-32 -right-20 -z-10 h-[420px] w-[420px] rounded-full bg-sage-200/50 blur-3xl" />
      <div className="container-tv max-w-3xl">
        <div className="animate-fade-up">
          <p className="eyebrow"><span className="h-px w-6 bg-sage-400" /> Cadastro</p>
          <h1 className="mt-3 text-4xl leading-tight font-medium text-sage-900 sm:text-6xl">Crie sua conta</h1>
          <p className="mt-2 text-muted">Já tem conta? <a href="#/entrar" className="font-semibold text-sage-700 underline underline-offset-2">Entrar</a></p>
        </div>

        {/* Tipo de conta */}
        <div className="mt-6 grid grid-cols-2 gap-2 rounded-3xl bg-sand-100 p-1.5 animate-fade-up">
          {[['client', 'Sou cliente', UserRound, 'Agendar e acompanhar'], ['professional', 'Sou profissional', Flower2, 'Receber agendamentos']].map(([r, label, Ic, sub]) => (
            <button key={r} type="button" onClick={() => { setRole(r); setSubmitted(false); setTouched({}) }}
              className={`flex min-w-0 items-center gap-2.5 rounded-[20px] p-2.5 text-left sm:gap-3 sm:p-3 transition-all duration-300 ${role === r ? 'bg-white shadow-soft' : 'hover:bg-white/50'}`}>
              <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full transition sm:h-10 sm:w-10 ${role === r ? 'bg-sage-700 text-white' : 'bg-white text-sage-700'}`}><Ic size={18} /></span>
              <span className="min-w-0">
                <span className="block text-sm font-semibold text-sage-900">{label}</span>
                <span className="block truncate text-xs text-muted">{sub}</span>
              </span>
            </button>
          ))}
        </div>

        <form key={role} onSubmit={submit} noValidate className="card mt-5 p-5 sm:p-8 animate-fade-in">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Nome completo" error={show('name')} className="sm:col-span-2">
              <input data-invalid={!!show('name')} className={input('name')} value={form.name} onChange={(e) => set('name', e.target.value)} onBlur={blur('name')} placeholder="Seu nome completo" autoComplete="name" />
            </Field>
            <Field label="CPF" error={show('cpf')} hint="Para testar: 123.456.789-09">
              <input data-invalid={!!show('cpf')} className={input('cpf')} value={form.cpf} onChange={(e) => set('cpf', maskCpf(e.target.value))} onBlur={blur('cpf')} placeholder="000.000.000-00" inputMode="numeric" />
            </Field>
            {role === 'client' && (
              <Field label="Data de nascimento" error={show('birth')}>
                <input data-invalid={!!show('birth')} type="date" className={input('birth')} value={form.birth} onChange={(e) => set('birth', e.target.value)} onBlur={blur('birth')} max={new Date().toISOString().slice(0, 10)} />
              </Field>
            )}
            <Field label="WhatsApp" error={show('phone')}>
              <input data-invalid={!!show('phone')} className={input('phone')} value={form.phone} onChange={(e) => set('phone', maskPhone(e.target.value))} onBlur={blur('phone')} placeholder="(11) 90000-0000" inputMode="tel" autoComplete="tel" />
            </Field>
            <Field label="E-mail" error={show('email')}>
              <input data-invalid={!!show('email')} type="email" className={input('email')} value={form.email} onChange={(e) => set('email', e.target.value)} onBlur={blur('email')} placeholder="voce@email.com" autoComplete="email" />
            </Field>
            <Field label="Senha" error={show('password')} className={role === 'professional' ? 'sm:col-span-2' : ''}>
              <div className="relative">
                <input data-invalid={!!show('password')} type={showPw ? 'text' : 'password'} className={`${input('password')} pr-12`} value={form.password} onChange={(e) => set('password', e.target.value)} onBlur={blur('password')} placeholder="Mínimo 6 caracteres" autoComplete="new-password" />
                <button type="button" onClick={() => setShowPw(!showPw)} className="absolute top-1/2 right-3 -translate-y-1/2 p-1 text-muted" aria-label="Mostrar senha">{showPw ? <EyeOff size={18} /> : <Eye size={18} />}</button>
              </div>
            </Field>

            {role === 'client' ? (
              <>
                <Field label="Sexo" optional className="sm:col-span-2">
                  <div className="flex flex-wrap gap-2">
                    {['Feminino', 'Masculino', 'Outro', 'Prefiro não informar'].map((s) => (
                      <button key={s} type="button" onClick={() => set('sex', form.sex === s ? '' : s)} className={`chip ${form.sex === s ? 'border-sage-600 bg-sage-600 text-white' : 'border-sand-200 bg-white text-sage-900'}`}>
                        {form.sex === s && <Check size={14} />} {s}
                      </button>
                    ))}
                  </div>
                </Field>
                <Field label="Observações" optional className="sm:col-span-2">
                  <textarea rows={3} className="input resize-none" value={form.notes} onChange={(e) => set('notes', e.target.value)} placeholder="Alergias, gestação, cirurgias recentes ou algo que a profissional deva saber." />
                </Field>
              </>
            ) : (
              <>
                <Field label="Especialidades" error={show('specialties')} className="sm:col-span-2">
                  <div data-invalid={!!show('specialties')} className="flex flex-wrap gap-2">
                    {COURSE_SUGGESTIONS.map((s) => {
                      const on = form.specialties.includes(s)
                      return (
                        <button key={s} type="button" onClick={() => { set('specialties', on ? form.specialties.filter((x) => x !== s) : [...form.specialties, s]); setTouched((t) => ({ ...t, specialties: true })) }}
                          className={`chip ${on ? 'border-sage-600 bg-sage-600 text-white' : 'border-sand-200 bg-white text-sage-900'}`}>
                          {on && <Check size={14} />} {s}
                        </button>
                      )
                    })}
                  </div>
                </Field>

                <div className="sm:col-span-2">
                  <p className="mb-2 flex items-center gap-2 text-sm font-semibold text-sage-900"><GraduationCap size={16} className="text-sage-600" /> Cursos e certificações <span className="text-coral-500">*</span></p>
                  <div className="space-y-2.5" data-invalid={!!(submitted && errors.courses)}>
                    {form.courses.map((c, i) => (
                      <div key={i} className="grid grid-cols-[1fr_76px_auto] gap-2 rounded-2xl bg-sand-50 p-3 sm:grid-cols-[1.4fr_1fr_90px_auto]">
                        <input className="input col-span-3 py-2.5 sm:col-span-1" value={c.title} onChange={(e) => setCourse(i, { title: e.target.value })} placeholder="Nome do curso" />
                        <input className="input py-2.5" value={c.place} onChange={(e) => setCourse(i, { place: e.target.value })} placeholder="Instituição" />
                        <input className="input py-2.5" value={c.year} onChange={(e) => setCourse(i, { year: e.target.value.replace(/\D/g, '').slice(0, 4) })} placeholder="Ano" inputMode="numeric" />
                        <button type="button" onClick={() => set('courses', form.courses.length > 1 ? form.courses.filter((_, j) => j !== i) : [{ title: '', place: '', year: '' }])} className="grid h-11 w-11 place-items-center self-center rounded-full text-muted hover:bg-sand-200" aria-label="Remover curso"><Trash2 size={16} /></button>
                      </div>
                    ))}
                  </div>
                  {submitted && errors.courses && <p className="mt-1.5 text-[13px] font-medium text-coral-600">{errors.courses}</p>}
                  <button type="button" onClick={() => set('courses', [...form.courses, { title: '', place: '', year: '' }])} className="mt-2.5 inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-semibold text-sage-700 hover:bg-sage-50">
                    <Plus size={16} /> Adicionar curso
                  </button>
                </div>

                <Field label="Sobre você" optional className="sm:col-span-2">
                  <textarea rows={3} className="input resize-none" value={form.bio} onChange={(e) => set('bio', e.target.value)} placeholder="Conte um pouco sobre a sua experiência e o seu jeito de atender." />
                </Field>
              </>
            )}

            <div className="sm:col-span-2">
              <label className="flex cursor-pointer items-start gap-3">
                <input data-invalid={!!show('consent')} type="checkbox" checked={form.consent} onChange={(e) => set('consent', e.target.checked)} className="peer sr-only" />
                <span className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-md border transition ${form.consent ? 'border-sage-600 bg-sage-600 text-white' : show('consent') ? 'border-coral-400' : 'border-sand-300 bg-white'}`}>{form.consent && <Check size={14} />}</span>
                <span className="text-sm leading-relaxed text-muted">Autorizo o uso dos meus dados para agendamentos e atendimento, conforme a LGPD.</span>
              </label>
              {show('consent') && <p className="mt-1.5 ml-8 text-[13px] font-medium text-coral-600">{errors.consent}</p>}
            </div>
          </div>

          {serverError && <p className="mt-5 rounded-2xl bg-coral-300/20 p-3 text-sm font-medium text-coral-600">{serverError}</p>}

          <div className="mt-8 flex flex-col-reverse items-center justify-between gap-4 border-t border-sand-200 pt-6 sm:flex-row">
            <p className="flex items-center gap-2 text-xs text-muted"><Lock size={14} /> Seus dados ficam protegidos e só a profissional vê.</p>
            <Button type="submit" size="lg" disabled={saving} className="w-full sm:w-auto">
              {saving ? <><Loader2 size={18} className="animate-spin" /> Criando conta…</> : <><Check size={18} /> Criar conta</>}
            </Button>
          </div>
        </form>
      </div>
    </section>
  )
}
