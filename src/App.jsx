import { useEffect, useState } from 'react'
import Navbar from './components/Navbar.jsx'
import MobileNav from './components/MobileNav.jsx'
import Footer from './components/Footer.jsx'
import Home from './pages/Home.jsx'
import About from './pages/About.jsx'
import Assessment from './pages/Assessment.jsx'
import Booking from './pages/Booking.jsx'
import Register from './pages/Register.jsx'
import Contact from './pages/Contact.jsx'
import Login from './pages/Login.jsx'
import Panel from './pages/Panel.jsx'
import MyAccount from './pages/MyAccount.jsx'
import { StoreProvider, useStore } from './lib/store.jsx'

// Aviso quando a API não responde (no computador: o "npm run dev" não está rodando)
const LOCAL = /^(localhost|127\.|192\.168\.|10\.)/.test(window.location.hostname)
function OfflineBanner() {
  const { offline } = useStore()
  if (!offline) return null
  return (
    <div className="fixed inset-x-0 top-0 z-[90] bg-coral-600 px-4 py-2 text-center text-sm font-medium text-white">
      {LOCAL
        ? <>Servidor local desligado. Rode <code className="rounded bg-white/20 px-1">npm run dev</code> (ou o arquivo .bat) para agendar e entrar.</>
        : 'Sem conexão com o servidor no momento. Tente de novo em instantes.'}
    </div>
  )
}

const PAGES = {
  inicio: Home, sobre: About, avaliacao: Assessment, agendamento: Booking, cadastro: Register, contato: Contact,
  entrar: Login, painel: Panel, 'minha-conta': MyAccount,
}
// "#/agendar" é o link enviado pela resposta automática do WhatsApp
const ALIASES = { agendar: 'agendamento' }

const TITLES = {
  inicio: 'Massoterapia e bem-estar', sobre: 'Sobre a profissional', avaliacao: 'Avaliação corporal', agendamento: 'Agendar massagem',
  cadastro: 'Cadastro', contato: 'Contato', entrar: 'Entrar', painel: 'Painel da profissional', 'minha-conta': 'Minha conta',
}

// Navegação por hash (#/sobre, #/agendar…): funciona sem servidor, até abrindo o build direto.
function readPage() {
  const slug = window.location.hash.replace(/^#\/?/, '').split('?')[0]
  const page = ALIASES[slug] ?? slug
  return PAGES[page] ? page : 'inicio'
}

export default function App() {
  const [page, setPage] = useState(readPage)
  const [visit, setVisit] = useState(0) // remonta a página ao navegar (inclusive para o mesmo endereço)
  const [assessment, setAssessment] = useState(null)

  useEffect(() => {
    const onHash = () => {
      setPage(readPage())
      setVisit((v) => v + 1)
      window.scrollTo({ top: 0, behavior: 'instant' })
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  useEffect(() => { document.title = `Toque Vital · ${TITLES[page]}` }, [page])

  const Page = PAGES[page]
  // telas "de aplicativo": sem rodapé do site
  const app = ['painel', 'minha-conta', 'entrar', 'agendamento'].includes(page)

  return (
    <StoreProvider>
      <OfflineBanner />
      <Navbar page={page} />
      {/* espaço para a barra inferior do celular */}
      <div className={page === 'agendamento' ? '' : 'pb-[calc(5.5rem+env(safe-area-inset-bottom))] lg:pb-0'}>
        <main key={`${page}-${visit}`} className="animate-fade-in">
          <Page assessment={assessment} onAssessmentDone={setAssessment} />
        </main>
        {!app && <Footer />}
      </div>
      <MobileNav page={page} />
    </StoreProvider>
  )
}
