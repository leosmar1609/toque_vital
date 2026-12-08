import { House, Flower2, CalendarPlus, MessageCircle, UserRound, LayoutDashboard } from 'lucide-react'
import { useStore } from '../lib/store.jsx'

/** Barra inferior estilo aplicativo (só no celular). Some no agendamento, que tem a própria barra. */
export default function MobileNav({ page }) {
  const { user, notifications } = useStore()
  if (page === 'agendamento') return null

  const pro = user?.role === 'professional'
  const unread = pro ? notifications.filter((n) => !n.read).length : 0
  const account = pro
    ? { page: 'painel', label: 'Painel', icon: LayoutDashboard, badge: unread }
    : { page: user ? 'minha-conta' : 'entrar', label: user ? 'Conta' : 'Entrar', icon: UserRound }

  const items = [
    { page: 'inicio', href: '#/', label: 'Início', icon: House },
    { page: 'sobre', href: '#/sobre', label: 'Sobre', icon: Flower2 },
    { page: 'agendamento', href: '#/agendar', label: 'Agendar', icon: CalendarPlus, main: true },
    { page: 'contato', href: '#/contato', label: 'Contato', icon: MessageCircle },
    { ...account, href: `#/${account.page}` },
  ]

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 px-2.5 pb-[calc(env(safe-area-inset-bottom)+0.5rem)] lg:hidden" aria-label="Navegação principal">
      <ul className="mx-auto grid max-w-lg grid-cols-5 rounded-[28px] border border-sand-200/80 bg-white/95 shadow-lift backdrop-blur-xl">
        {items.map((it) => {
          const active = page === it.page || (it.page === 'entrar' && page === 'cadastro')
          return (
            <li key={it.label}>
              <a href={it.href} className={`relative flex flex-col items-center gap-0.5 pt-2 pb-2 text-[11px] font-semibold transition ${active ? 'text-sage-800' : 'text-muted'}`}>
                {it.main ? (
                  <span className="-mt-6 grid h-14 w-14 place-items-center rounded-full bg-sage-700 text-white shadow-lift ring-4 ring-white">
                    <it.icon size={24} />
                  </span>
                ) : (
                  <span className={`grid h-8 w-12 place-items-center rounded-full transition ${active ? 'bg-sage-100' : ''}`}><it.icon size={20} /></span>
                )}
                {it.label}
                {it.badge > 0 && <span className="absolute top-1 right-[22%] grid h-4 min-w-4 place-items-center rounded-full bg-[#25a35a] px-1 text-[9px] font-bold text-white">{it.badge}</span>}
              </a>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
