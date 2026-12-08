// Todos os dados abaixo são FICTÍCIOS — servem só para a demonstração do protótipo.

export const professional = {
  name: 'Helena Duarte',
  title: 'Massoterapeuta',
  specialty: 'Massagem terapêutica e relaxante',
  photo: './img/profissional.jpg',
  whatsapp: '(11) 90000-0000',
  intro:
    'Massagens pensadas para o seu corpo: alívio de tensões, dores do dia a dia e muito relaxamento. Você me conta onde incomoda e eu preparo cada sessão para você.',
  about: [
    'Sou massoterapeuta há mais de 10 anos. Comecei pela massagem relaxante e, curso após curso, fui me especializando em técnicas para aliviar tensões musculares, dores nas costas, no pescoço e nas pernas.',
    'Cada sessão começa com uma conversa rápida: onde você sente desconforto, como foi a sua semana, o que você espera da massagem. A partir daí eu escolho as técnicas, a pressão e os óleos certos para você sair mais leve.',
  ],
  quote: 'Uma boa massagem devolve ao corpo a leveza que a rotina leva embora.',
  stats: [
    { value: '10+', label: 'anos de experiência' },
    { value: '12', label: 'cursos e especializações' },
    { value: '4,9', label: 'avaliação das clientes' },
  ],
  specialties: ['Massagem relaxante', 'Massagem terapêutica', 'Liberação miofascial', 'Drenagem linfática', 'Pedras quentes', 'Reflexologia podal'],
  courses: [
    { year: '2014', title: 'Técnico em Massoterapia', place: 'Escola de Terapias Manuais Vale Verde' },
    { year: '2015', title: 'Massagem Relaxante e Aromaterapia', place: 'Instituto Bem Viver' },
    { year: '2016', title: 'Drenagem Linfática Manual', place: 'Centro de Estética Integrada Aurora' },
    { year: '2017', title: 'Massagem Terapêutica e Desportiva', place: 'Escola de Terapias Manuais Vale Verde' },
    { year: '2018', title: 'Massagem com Pedras Quentes', place: 'Instituto Bem Viver' },
    { year: '2019', title: 'Liberação Miofascial', place: 'Academia de Terapias Corporais Serra Azul' },
    { year: '2020', title: 'Reflexologia Podal', place: 'Centro de Terapias Orientais Lótus' },
    { year: '2021', title: 'Ventosaterapia', place: 'Centro de Terapias Orientais Lótus' },
    { year: '2022', title: 'Shiatsu', place: 'Centro de Terapias Orientais Lótus' },
    { year: '2023', title: 'Massagem para Gestantes', place: 'Instituto Bem Viver' },
    { year: '2024', title: 'Bambuterapia', place: 'Academia de Terapias Corporais Serra Azul' },
    { year: '2025', title: 'Pós-graduação em Terapias Integrativas', place: 'Faculdade Campos Verdes' },
  ],
  experience: [
    { period: '2020 — hoje', title: 'Fundadora · Toque Vital', text: 'Espaço próprio com atendimento individual, com hora marcada e sessões personalizadas.' },
    { period: '2016 — 2020', title: 'Massoterapeuta · Spa Jardim das Águas', text: 'Massagens relaxantes, drenagem e terapias com pedras quentes.' },
    { period: '2014 — 2016', title: 'Massoterapeuta · Studio Corpo Leve', text: 'Atendimentos de quick massage em empresas e massagem terapêutica.' },
  ],
}

export const contact = {
  whatsapp: '(11) 90000-0000',
  phone: '(11) 3000-0000',
  email: 'contato@toquevital.com.br',
  instagram: '@toquevital',
  address: 'Rua das Acácias, 245 · Sala 12',
  district: 'Jardim Primavera · São Paulo, SP',
  hours: [
    { days: 'Segunda a sexta', time: '08h às 19h' },
    { days: 'Sábado', time: '08h às 12h' },
  ],
}

// Serviços = tipos de atendimento do agendamento
export const services = [
  { id: 'relaxante', icon: 'Flower2', title: 'Massagem relaxante', duration: 60, price: 160, short: 'Movimentos suaves e óleos aromáticos para desacelerar corpo e mente.', image: './img/oleos.jpg' },
  { id: 'terapeutica', icon: 'Hand', title: 'Massagem terapêutica', duration: 60, price: 180, short: 'Pressão firme e focada nas regiões de dor e tensão muscular.', image: './img/terapia-manual.jpg' },
  { id: 'miofascial', icon: 'Waves', title: 'Liberação miofascial', duration: 50, price: 180, short: 'Alívio de nós, pontos de tensão e rigidez acumulada.', image: './img/massagem-ombro.jpg' },
  { id: 'drenagem', icon: 'Droplets', title: 'Drenagem linfática', duration: 60, price: 170, short: 'Reduz o inchaço e a sensação de pernas pesadas.', image: './img/drenagem.jpg' },
  { id: 'pedras', icon: 'Gem', title: 'Pedras quentes', duration: 75, price: 210, short: 'O calor das pedras relaxa a musculatura profunda.', image: './img/pedras.jpg' },
  { id: 'reflexologia', icon: 'Footprints', title: 'Reflexologia podal', duration: 40, price: 120, short: 'Estímulo de pontos nos pés para equilíbrio e bem-estar.', image: './img/reflexologia.jpg' },
]
export const appointmentTypes = services

export const benefits = [
  { icon: 'Ear', title: 'Sessão sob medida', text: 'Você mostra onde incomoda e a massagem é preparada para o seu corpo naquele dia.' },
  { icon: 'Sparkles', title: 'Alívio das tensões', text: 'Menos rigidez no pescoço, nas costas e nas pernas, mais leveza para a rotina.' },
  { icon: 'Moon', title: 'Sono e relaxamento', text: 'A massagem ajuda a desacelerar e melhora a qualidade do descanso.' },
  { icon: 'Award', title: 'Técnicas certificadas', text: 'Mais de 12 cursos e especializações em terapias manuais.' },
  { icon: 'ShieldCheck', title: 'Cuidado e respeito', text: 'Pressão ajustada ao seu limite e total privacidade durante a sessão.' },
  { icon: 'House', title: 'Ambiente acolhedor', text: 'Um espaço tranquilo, com aromas suaves, pensado para você relaxar.' },
]

export const methodology = [
  { step: '01', title: 'Conversa', text: 'Pelo agendamento você já mostra onde sente desconforto. Na chegada, conversamos rapidinho.' },
  { step: '02', title: 'Escolha', text: 'Defino a técnica, a pressão e os óleos ideais para o que você precisa hoje.' },
  { step: '03', title: 'Sessão', text: 'Um tempo só seu, no seu ritmo, com atenção às regiões que mais incomodam.' },
  { step: '04', title: 'Cuidado em casa', text: 'Saio com você com dicas simples de alongamento e postura para o dia a dia.' },
]

export const testimonials = [
  { name: 'Mariana S.', info: 'Cliente há 1 ano · tensão nas costas', photo: './img/paciente-1.jpg', text: 'Trabalho o dia todo no computador e chegava com as costas travadas. A Helena sabe exatamente onde apertar. Saio outra pessoa de cada sessão.' },
  { name: 'Rafael M.', info: 'Cliente · massagem desportiva', photo: './img/paciente-4.jpg', text: 'Corro maratonas e a liberação miofascial virou parte do meu treino. Atendimento muito profissional e atencioso.' },
  { name: 'Camila R.', info: 'Cliente · pescoço e ombros', photo: './img/paciente-2.jpg', text: 'Adorei poder mostrar no agendamento onde doía. Quando cheguei ela já sabia por onde começar. As dores no pescoço melhoraram muito.' },
  { name: 'Eduardo L.', info: 'Cliente · pedras quentes', photo: './img/paciente-5.jpg', text: 'O espaço é muito tranquilo e a massagem com pedras quentes é sensacional. Virou meu momento da semana.' },
  { name: 'Juliana P.', info: 'Cliente · drenagem linfática', photo: './img/paciente-3.jpg', text: 'Fiz drenagem durante a gestação e foi um alívio enorme para as pernas. Super cuidadosa e carinhosa.' },
]

export const gallery = [
  { src: './img/ambiente-spa.jpg', alt: 'Detalhes do espaço de atendimento' },
  { src: './img/ambiente-velas.jpg', alt: 'Óleos e velas aromáticas' },
  { src: './img/ambiente-toalhas.jpg', alt: 'Toalhas e difusor de aromas' },
  { src: './img/massagem-spa.jpg', alt: 'Sessão de massagem' },
  { src: './img/aromas.jpg', alt: 'Óleos essenciais' },
]

/* ── Agenda ─────────────────────────────────────────────────────── */
const MORNING = ['08:00', '09:00', '10:00', '11:00']
const AFTERNOON = ['13:30', '14:30', '15:30', '16:30', '17:30', '18:30']
const SATURDAY = ['08:00', '09:00', '10:00', '11:00']

function seeded(n) {
  const x = Math.sin(n) * 10000
  return x - Math.floor(x)
}

export const toIso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
export const fromIso = (iso) => { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d) }

// Horários fictícios; `booked` = horários já reservados no protótipo (ex.: ['2026-12-10 14:30'])
export function slotsForDate(date, booked = []) {
  const day = date.getDay()
  if (day === 0) return []
  const base = day === 6 ? SATURDAY : [...MORNING, ...AFTERNOON]
  const key = date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate()
  const fullyBooked = seeded(key * 3.7) < 0.1
  const iso = toIso(date)
  const now = new Date()
  const isToday = iso === toIso(now)
  return base.map((time, i) => {
    const [h, m] = time.split(':').map(Number)
    const past = isToday && (h < now.getHours() || (h === now.getHours() && m <= now.getMinutes()))
    return { time, available: !fullyBooked && !past && seeded(key + i * 13.1) > 0.35 && !booked.includes(`${iso} ${time}`) }
  })
}

export const painSensations = ['Tensão', 'Pontada', 'Peso', 'Queimação', 'Formigamento', 'Rigidez', 'Cansaço', 'Inchaço']
export const painDurations = ['Menos de 1 semana', '1 a 4 semanas', '1 a 3 meses', '3 a 6 meses', '6 meses a 1 ano', 'Mais de 1 ano']

export const COURSE_SUGGESTIONS = ['Massagem relaxante', 'Massagem terapêutica', 'Liberação miofascial', 'Drenagem linfática', 'Pedras quentes', 'Reflexologia podal', 'Ventosaterapia', 'Shiatsu', 'Bambuterapia', 'Aromaterapia', 'Massagem para gestantes', 'Quick massage']

/* ── Dados iniciais do protótipo (painel da profissional) ──────── */
export function seedData() {
  const day = (n) => { const d = new Date(); d.setDate(d.getDate() + n); if (d.getDay() === 0) d.setDate(d.getDate() + 1); return toIso(d) }
  const ago = (min) => new Date(Date.now() - min * 60000).toISOString()

  const users = [
    { id: 'u-helena', role: 'professional', name: 'Helena Duarte', email: 'helena@toquevital.com.br', password: '123456', phone: '(11) 90000-0000', cpf: '', profile: { ...professional } },
    { id: 'u-mariana', role: 'client', name: 'Mariana Souza', email: 'mariana@email.com', password: '123456', phone: '(11) 98888-1111', cpf: '123.456.789-09', birth: '1990-05-14', sex: 'Feminino' },
  ]

  const appts = [
    { client: 'Mariana Souza', phone: '(11) 98888-1111', userId: 'u-mariana', service: 'terapeutica', date: day(0), time: '14:30', status: 'confirmado', createdAt: ago(60 * 26),
      regions: [{ id: 'lombar', intensity: 7, sensations: ['Peso', 'Rigidez'] }, { id: 'pescoco', intensity: 5, sensations: ['Tensão'] }],
      notes: 'Trabalho sentada o dia todo, piora no fim da tarde.' },
    { client: 'Rafael Martins', phone: '(11) 97777-2222', service: 'miofascial', date: day(0), time: '17:30', status: 'confirmado', createdAt: ago(60 * 30),
      regions: [{ id: 'panturrilha-esq', intensity: 6, sensations: ['Rigidez'] }, { id: 'coxa-esq', intensity: 4, sensations: ['Cansaço'] }],
      notes: 'Treino para meia maratona.' },
    { client: 'Camila Rocha', phone: '(11) 96666-3333', service: 'relaxante', date: day(1), time: '09:00', status: 'pendente', createdAt: ago(35),
      regions: [{ id: 'ombro-dir', intensity: 6, sensations: ['Tensão', 'Pontada'] }, { id: 'ombro-esq', intensity: 5, sensations: ['Tensão'] }, { id: 'cabeca', intensity: 3, sensations: ['Peso'] }],
      notes: '' },
    { client: 'Juliana Prado', phone: '(11) 95555-4444', service: 'drenagem', date: day(2), time: '15:30', status: 'pendente', createdAt: ago(8),
      regions: [{ id: 'canela-dir', intensity: 4, sensations: ['Inchaço', 'Peso'] }, { id: 'canela-esq', intensity: 4, sensations: ['Inchaço', 'Peso'] }, { id: 'tornozelo-dir', intensity: 3, sensations: ['Inchaço'] }],
      notes: 'Gestante de 6 meses.' },
    { client: 'Eduardo Lima', phone: '(11) 94444-5555', service: 'pedras', date: day(4), time: '10:00', status: 'confirmado', createdAt: ago(60 * 50),
      regions: [], notes: 'Só quero relaxar mesmo :)' },
  ].map((a, i) => ({ id: `ag-${1000 + i}`, protocol: `TV-${1000 + i}`, ...a }))

  const notifications = appts.map((a) => ({ id: `n-${a.id}`, appointmentId: a.id, at: a.createdAt, read: a.status === 'confirmado' }))

  return {
    users,
    appointments: appts,
    notifications,
    settings: {
      autoReply: true,
      autoReplyText: 'Olá! 🌿 Que bom ter você aqui. Sou a Helena, da Toque Vital.\n\nPara agendar sua massagem é rapidinho: escolha o serviço, mostre onde sente desconforto e o melhor horário pelo link abaixo 👇',
      notifyWhatsapp: true,
      notifyPhone: '(11) 99460-8491', // número de teste; depois troque pelo da profissional no painel
      whatsappApiKey: '', // chave do CallMeBot (ou variável CALLMEBOT_APIKEY)
    },
  }
}
