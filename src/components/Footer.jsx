import { Phone, Mail, MapPin, Clock, MessageCircle, AtSign, ArrowUpRight } from 'lucide-react'
import Logo from './Logo.jsx'
import { NAV } from './Navbar.jsx'
import { contact } from '../data/mock.js'
import { useStore } from '../lib/store.jsx'

export default function Footer() {
  const { site } = useStore()
  return (
    <footer className="band relative mt-10 mb-3 bg-sage-900 text-sage-100">
      <div className="pointer-events-none absolute -top-40 right-0 h-96 w-96 rounded-full bg-sage-700/40 blur-3xl" />
      <div className="container-tv relative grid gap-9 py-12 sm:gap-12 sm:py-20 md:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1.2fr]">
        <div>
          <Logo light />
          <p className="mt-5 max-w-xs text-[15px] leading-relaxed text-sage-200/80">
            Massagens personalizadas para aliviar tensões e devolver a leveza ao seu dia.
          </p>
          <p className="mt-4 text-sm text-sage-300">
            {site.name} · {site.title}
            <br />
            {site.specialty}
          </p>
        </div>

        {/* no celular a navegação já está no menu e na barra inferior */}
        <div className="hidden md:block">
          <h4 className="text-xs font-semibold uppercase tracking-[0.2em] text-sage-300">Navegação</h4>
          <ul className="mt-5 space-y-3 text-[15px]">
            {NAV.map((n) => (
              <li key={n.page}>
                <a href={`#/${n.page === 'inicio' ? '' : n.page}`} className="text-sage-100/85 transition hover:text-white">
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-semibold uppercase tracking-[0.2em] text-sage-300">Horários</h4>
          <ul className="mt-4 grid grid-cols-2 gap-4 text-[15px] md:mt-5 md:grid-cols-1">
            {contact.hours.map((h) => (
              <li key={h.days} className="flex gap-3">
                <Clock size={18} className="mt-0.5 shrink-0 text-sage-400" />
                <span>
                  {h.days}
                  <span className="block text-sage-300">{h.time}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-semibold uppercase tracking-[0.2em] text-sage-300">Contato</h4>
          <ul className="mt-4 space-y-3.5 text-[15px] md:mt-5 md:space-y-4">
            <li className="flex gap-3"><MessageCircle size={18} className="mt-0.5 shrink-0 text-sage-400" /> {contact.whatsapp}</li>
            <li className="flex gap-3"><Phone size={18} className="mt-0.5 shrink-0 text-sage-400" /> {contact.phone}</li>
            <li className="flex gap-3"><Mail size={18} className="mt-0.5 shrink-0 text-sage-400" /> {contact.email}</li>
            <li className="flex gap-3"><AtSign size={18} className="mt-0.5 shrink-0 text-sage-400" /> {contact.instagram}</li>
            <li className="flex gap-3">
              <MapPin size={18} className="mt-0.5 shrink-0 text-sage-400" />
              <span>{contact.address}<span className="block text-sage-300">{contact.district}</span></span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-sage-800">
        <div className="container-tv flex flex-col items-center justify-between gap-3 py-6 text-[13px] text-sage-300 sm:flex-row">
          <span className="text-center">© {new Date().getFullYear()} Toque Vital · Massoterapia e bem-estar</span>
          <a href="#/agendar" className="inline-flex items-center gap-1 text-sage-100 transition hover:text-white">
            Agendar massagem <ArrowUpRight size={14} />
          </a>
        </div>
      </div>
    </footer>
  )
}
