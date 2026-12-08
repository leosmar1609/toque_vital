// Rotas da API do Toque Vital (Express). Usado por server/index.js (no seu computador)
// e por netlify/functions/api.cjs (no Netlify). Banco: veja server/db.js.
import express from 'express'
import { randomBytes } from 'node:crypto'
import { db, openDb, seed, hashPassword, checkPassword } from './db.js'
import { services, professional as defaultProfile, slotsForDate, fromIso, toIso } from '../src/data/mock.js'
import { isValidEmail, isValidPhone, isValidCpf } from '../src/lib/format.js'
import { sendWhatsApp, newAppointmentText } from './whatsapp.js'

// No Netlify (função serverless) a função congela assim que responde: tarefas em segundo plano não terminam
export const SERVERLESS = !!process.env.AWS_LAMBDA_FUNCTION_NAME

const app = express()
app.use(express.json({ limit: '200kb' }))
// No Netlify a requisição pode chegar como /.netlify/functions/api/...; padroniza para /api/...
app.use((req, _res, next) => { req.url = req.url.replace(/^\/\.netlify\/functions\/api(?=\/|\?|$)/, '/api'); next() })

/* ── Helpers ─────────────────────────────────────────────────── */
const fail = (res, status, error) => res.status(status).json({ error })
// Express 4 não captura erro de função async: isto manda o erro para o tratador do final
const h = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next)

function publicUser(u) {
  if (!u) return null
  return {
    id: u.id, role: u.role, name: u.name, email: u.email, phone: u.phone,
    cpf: u.cpf, birth: u.birth, sex: u.sex,
    ...(u.role === 'professional' ? { profile: { ...defaultProfile, ...JSON.parse(u.profile_json || '{}') } } : {}),
  }
}

const APPT_SQL = 'SELECT a.*, u.name AS client, u.phone AS phone FROM appointments a JOIN users u ON u.id = a.user_id'
function toAppt(r) {
  return {
    id: r.id, protocol: r.protocol, userId: r.user_id, client: r.client, phone: r.phone, service: r.service,
    date: r.date, time: r.time, regions: JSON.parse(r.regions_json), notes: r.notes, status: r.status, createdAt: r.created_at,
  }
}
const getAppt = async (id) => toAppt(await db.get(`${APPT_SQL} WHERE a.id = ?`, [id]))

async function getSettings() {
  return Object.fromEntries((await db.all('SELECT `key`, value FROM settings')).map((r) => [r.key, JSON.parse(r.value)]))
}
const saveSetting = (k, v) => db.upsert('settings', ['key'], { key: k, value: JSON.stringify(v) })

// Aviso real no WhatsApp da profissional (CallMeBot). Chave: painel ou variável CALLMEBOT_APIKEY.
async function notifyProfessional(text) {
  const st = await getSettings()
  if (!st.notifyWhatsapp) return { ok: false, detail: 'Avisos no WhatsApp desligados no painel.' }
  const result = await sendWhatsApp({ phone: st.notifyPhone, apikey: st.whatsappApiKey || process.env.CALLMEBOT_APIKEY, text })
  await saveSetting('lastWhatsapp', { ...result, at: new Date().toISOString() })
  console.log(`  WhatsApp → ${st.notifyPhone}: ${result.ok ? 'enviado' : 'FALHOU'} · ${result.detail}`)
  return result
}

// Sessão por token (Authorization: Bearer …)
app.use(h(async (req, _res, next) => {
  const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '')
  req.user = token ? await db.get('SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token = ?', [token]) : null
  req.token = token
  next()
}))
const auth = (role) => (req, res, next) => {
  if (!req.user) return fail(res, 401, 'Entre na sua conta para continuar.')
  if (role && req.user.role !== role) return fail(res, 403, 'Acesso não permitido.')
  next()
}
async function newSession(userId) {
  const token = randomBytes(32).toString('hex')
  await db.run('INSERT INTO sessions (token, user_id) VALUES (?, ?)', [token, userId])
  return token
}

/* ── Público ─────────────────────────────────────────────────── */
app.get('/api/health', h(async (_req, res) => res.json({ ok: true, db: (await openDb()).dialect })))

app.get('/api/site', h(async (_req, res) => {
  const owner = await db.get("SELECT * FROM users WHERE role = 'professional' ORDER BY id LIMIT 1")
  res.json({ profile: owner ? publicUser(owner).profile : defaultProfile })
}))

// Horários ocupados (sem dados das clientes)
app.get('/api/booked', h(async (_req, res) => {
  const rows = await db.all("SELECT date, time FROM appointments WHERE status != 'cancelado' AND date >= ?", [toIso(new Date())])
  res.json(rows.map((r) => `${r.date} ${r.time}`))
}))

/* ── Contas ──────────────────────────────────────────────────── */
app.post('/api/auth/register', h(async (req, res) => {
  const b = req.body || {}
  const role = b.role === 'professional' ? 'professional' : 'client'
  const name = String(b.name || '').trim()
  const email = String(b.email || '').trim()
  const errors = {}
  if (name.split(/\s+/).length < 2) errors.name = 'Informe o nome completo.'
  if (!isValidEmail(email)) errors.email = 'E-mail inválido.'
  if (!isValidPhone(String(b.phone || ''))) errors.phone = 'WhatsApp inválido.'
  if (String(b.password || '').length < 6) errors.password = 'A senha precisa ter pelo menos 6 caracteres.'
  if (b.cpf && !isValidCpf(b.cpf)) errors.cpf = 'CPF inválido.'
  if (role === 'professional' && !b.cpf) errors.cpf = 'Informe o CPF.'
  if (Object.keys(errors).length) return res.status(422).json({ error: Object.values(errors)[0], errors })
  if (await db.get('SELECT 1 AS x FROM users WHERE email = ?', [email])) return res.status(409).json({ error: 'Já existe uma conta com este e-mail. Use "Já tenho conta".', errors: { email: 'E-mail já cadastrado.' } })

  const profile = role === 'professional' ? JSON.stringify({ ...(b.profile || {}), name }) : null
  const r = await db.run('INSERT INTO users (role, name, email, phone, cpf, birth, sex, notes, profile_json, password_hash) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [role, name, email, b.phone, b.cpf || null, b.birth || null, b.sex || null, b.notes || null, profile, hashPassword(b.password)])
  const user = await db.get('SELECT * FROM users WHERE id = ?', [r.insertId])
  res.status(201).json({ token: await newSession(user.id), user: publicUser(user) })
}))

app.post('/api/auth/login', h(async (req, res) => {
  const { email = '', password = '' } = req.body || {}
  const user = await db.get('SELECT * FROM users WHERE email = ?', [String(email).trim()])
  if (!user || !checkPassword(String(password), user.password_hash)) return fail(res, 401, 'E-mail ou senha incorretos.')
  res.json({ token: await newSession(user.id), user: publicUser(user) })
}))

app.post('/api/auth/logout', h(async (req, res) => {
  if (req.token) await db.run('DELETE FROM sessions WHERE token = ?', [req.token])
  res.json({ ok: true })
}))

app.get('/api/me', auth(), (req, res) => res.json({ user: publicUser(req.user) }))

/* ── Agendamentos ────────────────────────────────────────────── */
app.get('/api/appointments', auth(), h(async (req, res) => {
  const rows = req.user.role === 'professional'
    ? await db.all(`${APPT_SQL} ORDER BY a.date, a.time`)
    : await db.all(`${APPT_SQL} WHERE a.user_id = ? ORDER BY a.date, a.time`, [req.user.id])
  res.json(rows.map(toAppt))
}))

app.post('/api/appointments', auth('client'), h(async (req, res) => {
  const { service, date, time, regions = [], notes = '' } = req.body || {}
  if (!services.some((s) => s.id === service)) return fail(res, 422, 'Escolha um serviço válido.')
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date || '') || !/^\d{2}:\d{2}$/.test(time || '')) return fail(res, 422, 'Data ou horário inválido.')
  if (!Array.isArray(regions) || regions.length > 40) return fail(res, 422, 'Regiões inválidas.')

  const clean = regions.map((r) => ({
    id: String(r.id).slice(0, 40),
    intensity: Math.max(0, Math.min(10, Number(r.intensity) || 0)),
    sensations: Array.isArray(r.sensations) ? r.sensations.slice(0, 10).map((s) => String(s).slice(0, 30)) : [],
  }))
  const now = new Date().toISOString()
  const protocol = `TV-${Date.now().toString(36).toUpperCase().slice(-5)}`

  // Conferir o horário e gravar na mesma transação (evita duas pessoas no mesmo horário)
  const id = await db.transaction(async (tx) => {
    const booked = (await tx.all("SELECT date, time FROM appointments WHERE status != 'cancelado' AND date = ?", [date])).map((r) => `${r.date} ${r.time}`)
    const slot = slotsForDate(fromIso(date), booked).find((s) => s.time === time)
    if (!slot || !slot.available) return null
    const r = await tx.run('INSERT INTO appointments (protocol, user_id, service, date, time, regions_json, notes, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [protocol, req.user.id, service, date, time, JSON.stringify(clean), String(notes).slice(0, 1000), now])
    await tx.run('INSERT INTO notifications (appointment_id, created_at) VALUES (?, ?)', [r.insertId, now])
    return r.insertId
  })
  if (!id) return fail(res, 409, 'Esse horário acabou de ser ocupado. Escolha outro, por favor.')

  const appt = await getAppt(id)
  // Avisa a profissional no WhatsApp. No computador, sem segurar a resposta da cliente;
  // no Netlify precisa esperar, senão a função congela antes de enviar.
  const sending = notifyProfessional(newAppointmentText(appt)).catch((e) => console.error(e))
  if (SERVERLESS) await sending
  res.status(201).json(appt)
}))

app.patch('/api/appointments/:id', auth(), h(async (req, res) => {
  const appt = await db.get('SELECT * FROM appointments WHERE id = ?', [Number(req.params.id)])
  if (!appt) return fail(res, 404, 'Agendamento não encontrado.')
  const { status } = req.body || {}
  const pro = req.user.role === 'professional'
  const allowed = pro ? ['pendente', 'confirmado', 'concluido', 'cancelado'] : ['cancelado']
  if (!pro && appt.user_id !== req.user.id) return fail(res, 404, 'Agendamento não encontrado.')
  if (!allowed.includes(status)) return fail(res, 422, 'Status inválido.')
  await db.run('UPDATE appointments SET status = ? WHERE id = ?', [status, appt.id])
  res.json(await getAppt(appt.id))
}))

/* ── Área da profissional ────────────────────────────────────── */
app.get('/api/notifications', auth('professional'), h(async (_req, res) => {
  const rows = await db.all('SELECT id, appointment_id AS appointmentId, `read`, created_at AS at FROM notifications ORDER BY id DESC')
  res.json(rows.map((n) => ({ ...n, read: !!n.read })))
}))

app.post('/api/notifications/read', auth('professional'), h(async (req, res) => {
  const ids = req.body?.ids
  if (Array.isArray(ids)) {
    for (const id of ids) await db.run('UPDATE notifications SET `read` = 1 WHERE id = ?', [Number(id)])
  } else await db.run('UPDATE notifications SET `read` = 1')
  res.json({ ok: true })
}))

app.get('/api/settings', auth('professional'), h(async (_req, res) => res.json(await getSettings())))

app.put('/api/settings', auth('professional'), h(async (req, res) => {
  const allowed = ['autoReply', 'autoReplyText', 'notifyWhatsapp', 'notifyPhone', 'whatsappApiKey']
  for (const k of allowed) if (k in (req.body || {})) await saveSetting(k, typeof req.body[k] === 'string' ? req.body[k].trim().slice(0, 2000) : req.body[k])
  res.json(await getSettings())
}))

// Botão "Enviar mensagem de teste" do painel
app.post('/api/whatsapp/test', auth('professional'), h(async (req, res) => {
  // grava o número e a chave da tela antes (o salvamento automático do painel espera 0,5 s)
  for (const k of ['notifyPhone', 'whatsappApiKey']) if (typeof req.body?.[k] === 'string') await saveSetting(k, req.body[k].trim().slice(0, 200))
  await saveSetting('notifyWhatsapp', true)
  const result = await notifyProfessional('🌿 *Toque Vital*\n\nTeste de aviso: quando uma cliente agendar, a mensagem chega aqui. ✅')
  res.json({ ...result, at: new Date().toISOString() })
}))

app.put('/api/profile', auth('professional'), h(async (req, res) => {
  const current = JSON.parse(req.user.profile_json || '{}')
  const b = req.body || {}
  const patch = {}
  if (Array.isArray(b.specialties)) patch.specialties = b.specialties.map(String).slice(0, 30)
  if (typeof b.specialty === 'string') patch.specialty = b.specialty.slice(0, 120)
  if (Array.isArray(b.courses)) patch.courses = b.courses.slice(0, 60).map((c) => ({ title: String(c.title || '').slice(0, 120), place: String(c.place || '').slice(0, 120), year: String(c.year || '').slice(0, 4) }))
  if (Array.isArray(b.about)) patch.about = b.about.map(String).slice(0, 10)
  await db.run('UPDATE users SET profile_json = ? WHERE id = ?', [JSON.stringify({ ...current, ...patch }), req.user.id])
  res.json({ user: publicUser(await db.get('SELECT * FROM users WHERE id = ?', [req.user.id])) })
}))

app.post('/api/demo/reset', auth('professional'), h(async (_req, res) => { await seed(); res.json({ ok: true }) }))

app.use('/api', (_req, res) => fail(res, 404, 'Rota não encontrada.'))

app.use((err, _req, res, _next) => {
  console.error(err)
  fail(res, 500, 'Erro interno. Tente de novo.')
})

export default app
