// Banco de dados do Toque Vital. Escolhe o driver pela variável DATABASE_URL (arquivo .env):
//
//   (vazia)                                → SQLite local em data/toquevital.db   (padrão, não instala nada)
//   mysql://usuario:senha@host:3306/banco  → MySQL / MariaDB (Hostinger, TiDB…)  (rode antes: npm install mysql2)
//
// As rotas (server/app.js) usam só db.get / db.all / db.run / db.upsert / db.transaction,
// então trocar de banco não muda nenhuma rota. Escreva o SQL de forma que funcione nos dois:
// parâmetros com "?", e as colunas `key` e `read` sempre entre crases (são palavras reservadas no MySQL).
import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto'
import { seedData } from '../src/data/mock.js'

// Conecta na primeira vez que alguém usa o banco. Não pode ter "await" solto no topo do arquivo:
// o Netlify carrega a função no formato antigo do Node (CommonJS), que não aceita isso.
let ready = null
export function openDb() {
  ready ??= (async () => {
    const url = process.env.DATABASE_URL || ''
    if (!url && process.env.AWS_LAMBDA_FUNCTION_NAME) {
      throw new Error('No Netlify o SQLite não funciona: configure a variável DATABASE_URL (MySQL/TiDB) no painel do Netlify.')
    }
    const driver = /^mysql:\/\//i.test(url) ? await import('./db/mysql.js') : await import('./db/sqlite.js')
    const conn = await driver.connect(url)
    // Primeira execução (banco vazio): cria os dados de exemplo
    if (!(await conn.get('SELECT COUNT(*) AS n FROM users')).n) await seed(conn)
    return conn
  })().catch((e) => { ready = null; throw e }) // se falhar, tenta conectar de novo na próxima requisição
  return ready
}

// Usado como antes (db.get, db.run…): cada chamada espera a conexão ficar pronta
export const db = {
  get: async (...a) => (await openDb()).get(...a),
  all: async (...a) => (await openDb()).all(...a),
  run: async (...a) => (await openDb()).run(...a),
  upsert: async (...a) => (await openDb()).upsert(...a),
  transaction: async (...a) => (await openDb()).transaction(...a),
  wipe: async (...a) => (await openDb()).wipe(...a),
  close: async () => { if (ready) await (await ready).close(); ready = null },
}

/* ── Senhas (scrypt com sal) ─────────────────────────────────── */
export function hashPassword(pw) {
  const salt = randomBytes(16).toString('hex')
  return `${salt}:${scryptSync(pw, salt, 64).toString('hex')}`
}
export function checkPassword(pw, stored) {
  const [salt, hash] = stored.split(':')
  const a = Buffer.from(hash, 'hex')
  const b = scryptSync(pw, salt, 64)
  return a.length === b.length && timingSafeEqual(a, b)
}

/* ── Dados de exemplo ────────────────────────────────────────── */
export async function seed(db = dbFacade) {
  // A chave do WhatsApp (CallMeBot) sobrevive ao "restaurar dados"
  const keep = Object.fromEntries((await db.all("SELECT `key`, value FROM settings WHERE `key` = 'whatsappApiKey'")).map((r) => [r.key, JSON.parse(r.value)]))
  await db.wipe(['notifications', 'appointments', 'sessions', 'users', 'settings'])

  const data = seedData()
  const pw = hashPassword('123456')
  await db.transaction(async (tx) => {
    const insUser = (u) => tx.run('INSERT INTO users (role, name, email, phone, cpf, birth, sex, profile_json, password_hash) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [u.role, u.name, u.email, u.phone, u.cpf || null, u.birth || null, u.sex || null, u.profile ? JSON.stringify(u.profile) : null, pw])
    const ids = {}
    for (const u of data.users) ids[u.id] = (await insUser(u)).insertId

    // Agendamentos de exemplo: cada cliente ganha uma conta (senha 123456)
    for (const a of data.appointments) {
      let uid = a.userId && ids[a.userId]
      if (!uid) {
        const email = `${a.client.split(' ')[0].toLowerCase()}@email.com`
        uid = (await insUser({ role: 'client', name: a.client, email, phone: a.phone })).insertId
      }
      const r = await tx.run('INSERT INTO appointments (protocol, user_id, service, date, time, regions_json, notes, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [a.protocol, uid, a.service, a.date, a.time, JSON.stringify(a.regions), a.notes, a.status, a.createdAt])
      await tx.run('INSERT INTO notifications (appointment_id, `read`, created_at) VALUES (?, ?, ?)', [r.insertId, a.status === 'confirmado' ? 1 : 0, a.createdAt])
    }
    for (const [k, v] of Object.entries({ ...data.settings, ...keep })) await tx.run('INSERT INTO settings (`key`, value) VALUES (?, ?)', [k, JSON.stringify(v)])
  })
}
const dbFacade = db
