// Geometria do modelo anatômico (viewBox 0 0 240 540, eixo central em x = 120).
// As formas do lado esquerdo da tela são desenhadas uma vez e espelhadas para o outro lado.
// Na vista FRONTAL, o lado esquerdo da tela é o lado DIREITO do paciente; na POSTERIOR, o esquerdo.

export const VIEWBOX = '0 0 240 540'

const mirror = (d) => d.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (_, x, y) => `${+(240 - x).toFixed(2)} ${y}`)

/* ── Formas ──────────────────────────────────────────────────── */
const HEAD = 'M120 14 C137 14 148 28 148 46 C148 62 142 74 133 80 Q126 85 120 85 Q114 85 107 80 C98 74 92 62 92 46 C92 28 103 14 120 14 Z'
const EAR = 'M93 40 Q86 40 86 48 Q86 58 94 60 Z'
const NECK = 'M108 76 Q120 86 132 76 L134 98 Q120 103 106 98 Z'
const SHOULDER = 'M106 98 Q92 102 78 106 Q60 112 58 134 Q57 144 60 152 L81 150 Q82 132 90 118 Q98 108 106 106 Z'
const CHEST = 'M106 98 Q120 103 134 98 L134 106 Q142 108 150 118 Q158 132 159 150 L160 182 Q140 188 120 188 Q100 188 80 182 L81 150 Q82 132 90 118 Q98 108 106 106 Z'
const BELLY = 'M80 182 Q100 188 120 188 Q140 188 160 182 Q158 210 154 236 Q152 246 152 254 L88 254 Q88 246 86 236 Q82 210 80 182 Z'
const PELVIS = 'M88 254 L152 254 Q160 272 162 292 Q146 304 132 318 Q126 326 120 328 Q114 326 108 318 Q94 304 78 292 Q80 272 88 254 Z'
const GLUTE = 'M88 254 L120 254 L120 328 Q114 326 108 318 Q94 304 78 292 Q80 272 88 254 Z'
const UPPER_ARM = 'M60 152 L81 150 Q80 172 78 196 Q77 204 76 208 L57 208 Q54 190 55 172 Q56 160 60 152 Z'
const ELBOW = 'M57 208 L76 208 Q76 218 74 226 L54 226 Q54 216 57 208 Z'
const FOREARM = 'M54 226 L74 226 Q72 250 67 276 Q66 282 65 286 L50 286 Q48 266 49 248 Q50 236 54 226 Z'
const HAND = 'M50 286 L65 286 Q68 292 68 300 Q70 312 66 322 Q62 332 56 332 Q48 331 46 320 Q44 306 46 296 Q47 290 50 286 Z'
const THIGH = 'M78 292 Q94 304 108 318 Q114 326 118 330 L117 352 Q115 382 113 404 L87 404 Q80 376 77 340 Q76 312 78 292 Z'
const KNEE = 'M87 404 L113 404 Q115 418 113 432 L89 432 Q86 418 87 404 Z'
const LOWER_LEG = 'M89 432 L113 432 Q114 452 111 478 Q110 492 109 500 L95 500 Q92 486 90 470 Q86 450 89 432 Z'
const ANKLE = 'M95 500 L109 500 Q110 507 109 514 L96 514 Q95 507 95 500 Z'
const FOOT = 'M96 514 L109 514 Q112 522 112 530 Q104 534 92 533 Q84 532 85 528 Q88 522 96 514 Z'

/* ── Nomes ───────────────────────────────────────────────────── */
// g = gênero da palavra, para "direito/direita"
const PARTS = {
  cabeca: { name: 'Cabeça', group: 'Cabeça' },
  pescoco: { name: 'Pescoço', group: 'Pescoço' },
  ombro: { name: 'Ombro', g: 'm', group: 'Ombros' },
  braco: { name: 'Braço', g: 'm', group: 'Braços' },
  cotovelo: { name: 'Cotovelo', g: 'm', group: 'Cotovelos' },
  antebraco: { name: 'Antebraço', g: 'm', group: 'Antebraços' },
  mao: { name: 'Punho e mão', g: 'f', group: 'Punhos e mãos' },
  torax: { name: 'Tórax', group: 'Tórax' },
  abdomen: { name: 'Abdômen', group: 'Abdômen' },
  costas: { name: 'Costas (região dorsal)', group: 'Costas' },
  lombar: { name: 'Região lombar', group: 'Região lombar' },
  quadril: { name: 'Quadril', group: 'Quadril' },
  gluteo: { name: 'Glúteo', g: 'm', group: 'Glúteos' },
  coxa: { name: 'Coxa', g: 'f', group: 'Coxas' },
  joelho: { name: 'Joelho', g: 'm', group: 'Joelhos' },
  canela: { name: 'Perna (canela)', g: 'f', group: 'Pernas e panturrilhas' },
  panturrilha: { name: 'Panturrilha', g: 'f', group: 'Pernas e panturrilhas' },
  tornozelo: { name: 'Tornozelo', g: 'm', group: 'Tornozelos' },
  pe: { name: 'Pé', g: 'm', group: 'Pés' },
}

export const GROUP_ORDER = [
  'Cabeça', 'Pescoço', 'Ombros', 'Braços', 'Cotovelos', 'Antebraços', 'Punhos e mãos', 'Tórax', 'Abdômen',
  'Costas', 'Região lombar', 'Quadril', 'Glúteos', 'Coxas', 'Joelhos', 'Pernas e panturrilhas', 'Tornozelos', 'Pés',
]

function label(part, side) {
  const p = PARTS[part]
  if (!side) return p.name
  const adj = side === 'dir' ? (p.g === 'f' ? 'direita' : 'direito') : p.g === 'f' ? 'esquerda' : 'esquerdo'
  return `${p.name} ${adj}`
}

/* ── Montagem das vistas ─────────────────────────────────────── */
function center(paths) {
  const nums = paths.join(' ').match(/-?\d+(?:\.\d+)?/g).map(Number)
  let sx = 0, sy = 0, n = 0
  for (let i = 0; i + 1 < nums.length; i += 2) { sx += nums[i]; sy += nums[i + 1]; n++ }
  return { x: sx / n, y: sy / n }
}

// Peça simétrica: gera os dois lados. `screenLeftSide` = lado do paciente que fica à esquerda na tela.
function pair(part, shape, screenLeftSide) {
  const other = screenLeftSide === 'dir' ? 'esq' : 'dir'
  return [
    { id: `${part}-${screenLeftSide}`, part, paths: [shape] },
    { id: `${part}-${other}`, part, paths: [mirror(shape)] },
  ].map((r) => ({ ...r, side: r.id.endsWith('-dir') ? 'dir' : 'esq' }))
}

function single(part, paths) {
  return { id: part, part, paths, side: null }
}

function build(view) {
  const L = view === 'front' ? 'dir' : 'esq' // lado do paciente à esquerda da tela
  const list = [
    single('cabeca', [HEAD, EAR, mirror(EAR)]),
    single('pescoco', [NECK]),
    ...pair('ombro', SHOULDER, L),
    ...(view === 'front' ? [single('torax', [CHEST]), single('abdomen', [BELLY]), single('quadril', [PELVIS])]
                         : [single('costas', [CHEST]), single('lombar', [BELLY]), ...pair('gluteo', GLUTE, L)]),
    ...pair('braco', UPPER_ARM, L),
    ...pair('cotovelo', ELBOW, L),
    ...pair('antebraco', FOREARM, L),
    ...pair('mao', HAND, L),
    ...pair('coxa', THIGH, L),
    ...pair('joelho', KNEE, L),
    ...pair(view === 'front' ? 'canela' : 'panturrilha', LOWER_LEG, L),
    ...pair('tornozelo', ANKLE, L),
    ...pair('pe', FOOT, L),
  ]
  return list.map((r) => ({ ...r, label: label(r.part, r.side), group: PARTS[r.part].group, center: center(r.paths.slice(0, 1)) }))
}

export const VIEWS = { front: build('front'), back: build('back') }

// Todas as regiões, sem repetir (cabeça, ombros… aparecem nas duas vistas com o mesmo id)
export const ALL_REGIONS = (() => {
  const map = new Map()
  for (const r of [...VIEWS.front, ...VIEWS.back]) if (!map.has(r.id)) map.set(r.id, r)
  return [...map.values()]
})()

export const REGION_BY_ID = Object.fromEntries(ALL_REGIONS.map((r) => [r.id, r]))

export function viewsOf(id) {
  return ['front', 'back'].filter((v) => VIEWS[v].some((r) => r.id === id))
}

/* ── Detalhes anatômicos (só desenho, não clicáveis) ─────────── */
const both = (arr) => [...arr, ...arr.map(mirror)]

export const DETAILS = {
  front: [
    ...both([
      'M95 113 Q106 117 116 111',               // clavícula
      'M88 158 Q103 172 117 163',               // peitoral
      'M80 132 Q74 142 70 152',                 // deltoide
      'M66 164 Q68 182 70 196',                 // bíceps
      'M93 266 Q104 292 116 312',               // linha inguinal
      'M96 360 Q100 384 103 400',               // quadríceps
      'M95 412 Q100 407 105 412 Q107 420 100 426 Q93 420 95 412',  // patela
      'M96 445 Q100 468 102 492',               // tíbia
      'M105 202 Q112 204 117 202',              // abdominais
      'M104 222 Q111 224 117 222',
    ]),
    'M120 118 L120 176',                       // esterno
    'M120 196 L120 246',                       // linha alba
    'M118.5 233 Q120 236 121.5 233',           // umbigo
  ],
  back: [
    ...both([
      'M108 101 Q96 106 84 112',                // trapézio
      'M98 124 Q90 140 96 160 Q106 152 110 132', // escápula
      'M86 196 Q96 210 108 222',                // dorsal
      'M100 268 Q110 286 108 306',              // glúteo
      'M90 316 Q104 326 118 321',               // prega glútea
      'M92 418 Q100 422 110 418',               // fossa poplítea
      'M94 446 Q100 440 107 446',               // gastrocnêmio
      'M100 470 L102 498',                      // tendão de Aquiles
    ]),
    'M120 100 L120 252',                        // coluna
    'M110 249 Q111 251 112 249',                // covinhas lombares
    'M128 249 Q129 251 130 249',
  ],
}
