import { useEffect, useState } from 'react'
import { Menu, X, CalendarDays, UserRound, LayoutDashboard, LogIn } from 'lucide-react'
import { Button } from './ui.jsx'
import Logo from './Logo.jsx'
import { useStore } from '../lib/store.jsx'

export const NAV = [
  { page: 'inicio', label: 'Início' },
  { page: 'sobre', label: 'Sobre a profissional' },
  { page: 'avaliacao', label: 'Avaliação corporal' },
  { page: 'agendamento', label: 'Agendamento', href: '#/agendar' },
  { page: 'cadastro', label: 'Cadastro' },
  { page: 'contato', label: 'Contato' },
]

const hrefOf = (n) => n.href ?? `#/${n.page === 'inicio' ? '' : n.page}`

export default function Navbar({ page }) {
  const { user, notifications } = useStore()
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => setOpen(false), [page])
  useEffect(() => { document.body.style.overflow = open ? 'hidden' : '' }, [open])

  const pro = user?.role === 'professional'
  const unread = pro ? notifications.filter((n) => !n.read).length : 0
  const account = pro
    ? { href: '#/painel', label: 'Painel', icon: LayoutDashboard, page: 'painel' }
    : user ? { href: '#/minha-conta', label: 'Minha conta', icon: UserRound, page: 'minha-conta' }
      : { href: '#/entrar', label: 'Entrar', icon: LogIn, page: 'entrar' }
  const links = NAV.filter((n) => !(user && n.page === 'cadastro'))

  const solid = scrolled || open

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-2.5 pt-2 sm:px-4 sm:pt-3">
      {/* Barra flutuante e arredondada: fica sólida ao rolar a página ou com o menu aberto */}
      <div className={`mx-auto max-w-7xl rounded-[28px] border transition-all duration-500 ${solid ? 'border-sand-200/80 bg-sand-50/90 shadow-soft backdrop-blur-xl' : 'border-transparent'}`}>
      <nav className="flex h-14 items-center justify-between gap-4 pr-1.5 pl-3.5 sm:h-16 sm:pr-3 sm:pl-6">
        <a href="#/" aria-label="Toque Vital — início"><Logo /></a>

        <ul className="hidden items-center gap-0.5 xl:flex">
          {links.filter((n) => n.page !== 'cadastro').map((item) => (
            <li key={item.page}>
              <a href={hrefOf(item)} className={`relative rounded-full px-3.5 py-2 text-[14.5px] font-medium transition-colors ${page === item.page ? 'text-sage-800' : 'text-muted hover:text-sage-800'}`}>
                {item.label}
                <span className={`absolute inset-x-3.5 -bottom-0.5 h-px origin-left bg-sage-600 transition-transform duration-300 ${page === item.page ? 'scale-x-100' : 'scale-x-0'}`} />
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-1.5">
          <a href={account.href} className={`relative hidden items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-semibold transition sm:flex ${page === account.page ? 'bg-sage-100 text-sage-800' : 'text-sage-800 hover:bg-sage-100/70'}`}>
            <account.icon size={16} /> {account.label}
            {unread > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-[#25a35a] px-1 text-[10px] font-bold text-white">{unread}</span>}
          </a>
          {!pro && (
            <span className="hidden sm:block">
              <Button as="a" href="#/agendar" size="sm"><CalendarDays size={16} /> Agendar</Button>
            </span>
          )}
          <button type="button" onClick={() => setOpen((o) => !o)} className="grid h-11 w-11 place-items-center rounded-full text-sage-800 transition hover:bg-sage-100 xl:hidden" aria-label={open ? 'Fechar menu' : 'Abrir menu'} aria-expanded={open}>
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </nav>

      {/* Menu mobile */}
      <div className={`overflow-hidden transition-[max-height,opacity] duration-500 xl:hidden ${open ? 'max-h-[100dvh] opacity-100' : 'max-h-0 opacity-0'}`}>
        <div className="h-[calc(100dvh-4.75rem)] overflow-y-auto px-4 pb-10 sm:h-[calc(100dvh-5.75rem)] sm:px-6">
          <ul className="flex flex-col pt-2">
            {[...links, { page: account.page, label: account.label, href: account.href }].map((item, i) => (
              <li key={item.page} style={{ transitionDelay: open ? `${60 + i * 45}ms` : '0ms' }} className={`transition-all duration-500 ${open ? 'translate-y-0 opacity-100' : '-translate-y-2 opacity-0'}`}>
                <a href={hrefOf(item)} className={`flex items-center justify-between border-b border-sand-200 py-4 font-serif text-[28px] ${page === item.page ? 'text-sage-600' : 'text-sage-900'}`}>
                  {item.label}
                  {page === item.page && <span className="h-2 w-2 rounded-full bg-sage-500" />}
                </a>
              </li>
            ))}
          </ul>
          <Button as="a" href="#/agendar" size="lg" className="mt-8 w-full"><CalendarDays size={18} /> Agendar massagem</Button>
        </div>
      </div>
      </div>
    </header>
  )
}
