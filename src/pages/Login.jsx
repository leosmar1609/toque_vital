import { useState } from 'react'
import { LogIn, Eye, EyeOff, Sparkles, UserRound, Flower2 } from 'lucide-react'
import { Button, Field } from '../components/ui.jsx'
import { useStore } from '../lib/store.jsx'

export default function Login() {
  const { login, site } = useStore()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)

  const go = (u) => { window.location.hash = u.role === 'professional' ? '#/painel' : '#/minha-conta' }

  const enter = async (mail, pw) => {
    setBusy(true)
    try { go(await login(mail, pw)) } catch (err) { setError(err.message) } finally { setBusy(false) }
  }

  const submit = (e) => { e.preventDefault(); enter(email, password) }
  const demo = (mail) => enter(mail, '123456')

  return (
    <section className="relative min-h-[100dvh] overflow-hidden pt-24 pb-28 sm:pt-36">
      <div className="pointer-events-none absolute -top-32 left-1/2 -z-10 h-[460px] w-[460px] -translate-x-1/2 rounded-full bg-sage-200/60 blur-3xl" />
      <div className="container-tv max-w-md">
        <div className="text-center animate-fade-up">
          <img src={site.photo} alt="" className="mx-auto h-16 w-16 rounded-full object-cover object-top ring-4 ring-white" />
          <h1 className="mt-4 text-4xl font-medium text-sage-900">Bem-vinda de volta</h1>
          <p className="mt-2 text-muted">Entre para ver seus agendamentos.</p>
        </div>

        <form onSubmit={submit} noValidate className="card mt-8 space-y-5 p-6 animate-fade-up">
          <Field label="E-mail">
            <input type="email" className="input" value={email} onChange={(e) => { setEmail(e.target.value); setError(null) }} placeholder="voce@email.com" autoComplete="email" />
          </Field>
          <Field label="Senha" error={error}>
            <div className="relative">
              <input type={show ? 'text' : 'password'} className={`input pr-12 ${error ? 'input-error' : ''}`} value={password} onChange={(e) => { setPassword(e.target.value); setError(null) }} placeholder="Sua senha" autoComplete="current-password" />
              <button type="button" onClick={() => setShow(!show)} className="absolute top-1/2 right-3 -translate-y-1/2 p-1 text-muted" aria-label={show ? 'Esconder senha' : 'Mostrar senha'}>
                {show ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </Field>
          <Button type="submit" size="lg" className="w-full" disabled={busy}><LogIn size={18} /> {busy ? "Entrando…" : "Entrar"}</Button>
          <p className="text-center text-sm text-muted">Ainda não tem conta? <a href="#/cadastro" className="font-semibold text-sage-700 underline underline-offset-2">Cadastre-se</a></p>
        </form>

        <div className="mt-6 rounded-3xl border border-dashed border-sand-300 p-5 animate-fade-up">
          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-muted"><Sparkles size={14} /> Acesso de demonstração</p>
          <div className="mt-3 grid gap-2">
            <button type="button" onClick={() => demo('helena@toquevital.com.br')} className="flex items-center gap-3 rounded-2xl bg-white p-3 text-left shadow-soft transition hover:-translate-y-0.5">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-sage-700 text-white"><Flower2 size={18} /></span>
              <span><span className="block text-sm font-semibold text-sage-900">Entrar como profissional</span><span className="text-xs text-muted">helena@toquevital.com.br · 123456</span></span>
            </button>
            <button type="button" onClick={() => demo('mariana@email.com')} className="flex items-center gap-3 rounded-2xl bg-white p-3 text-left shadow-soft transition hover:-translate-y-0.5">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-sand-200 text-sage-800"><UserRound size={18} /></span>
              <span><span className="block text-sm font-semibold text-sage-900">Entrar como cliente</span><span className="text-xs text-muted">mariana@email.com · 123456</span></span>
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
