// Banco local (SQLite embutido no Node: node:sqlite). Arquivo em data/toquevital.db (raiz do projeto, fora da pasta vigiada pelo --watch)
import { DatabaseSync } from 'node:sqlite'
import { mkdirSync } from 'node:fs'
import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import { seedData } from '../src/data/mock.js'

const DIR = join(dirname(fileURLToPath(import.meta.url)), '..', 'data')
mkdirSync(DIR, { recursive: true })
export const DB_FILE = join(DIR, 'toquevital.db')

export const db = new DatabaseSync(DB_FILE)
db.exec('PRAGMA foreign_keys = ON; PRAGMA journal_mode = WAL;')

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    role          TEXT NOT NULL CHECK (role IN ('client', 'professional')),
    name          TEXT NOT NULL,
    email         TEXT NOT NULL UNIQUE COLLATE NOCASE,
    phone         TEXT NOT NULL,
    cpf           TEXT,
    birth         TEXT,
    sex           TEXT,
    notes         TEXT,
    profile_json  TEXT,
    password_hash TEXT NOT NULL,
    created_at    TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS sessions (
    token      TEXT PRIMARY KEY,
    user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS appointments (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    protocol     TEXT NOT NULL UNIQUE,
    user_id      INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    service      TEXT NOT NULL,
    date         TEXT NOT NULL,
    time         TEXT NOT NULL,
    regions_json TEXT NOT NULL DEFAULT '[]',
    notes        TEXT NOT NULL DEFAULT '',
    status       TEXT NOT NULL DEFAULT 'pendente' CHECK (status IN ('pendente', 'confirmado', 'concluido', 'cancelado')),
    created_at   TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS appointments_slot ON appointments (date, time);
  CREATE TABLE IF NOT EXISTS notifications (
    id             INTEGER PRIMARY KEY AUTOINCREMENT,
    appointment_id INTEGER NOT NULL REFERENCES appointments(id) ON DELETE CASCADE,
    read           INTEGER NOT NULL DEFAULT 0,
    created_at     TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS settings (
    key   TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );
`)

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
export function seed() {
  // A chave do WhatsApp (CallMeBot) sobrevive ao "restaurar dados"
  const keep = Object.fromEntries(db.prepare("SELECT key, value FROM settings WHERE key = 'whatsappApiKey'").all().map((r) => [r.key, JSON.parse(r.value)]))
  db.exec('DELETE FROM notifications; DELETE FROM appointments; DELETE FROM sessions; DELETE FROM users; DELETE FROM settings; DELETE FROM sqlite_sequence;')
  const data = seedData()
  const insUser = db.prepare(`INSERT INTO users (role, name, email, phone, cpf, birth, sex, profile_json, password_hash) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`)
  const pw = hashPassword('123456')
  const ids = {}
  for (const u of data.users) {
    const r = insUser.run(u.role, u.name, u.email, u.phone, u.cpf || null, u.birth || null, u.sex || null, u.profile ? JSON.stringify(u.profile) : null, pw)
    ids[u.id] = Number(r.lastInsertRowid)
  }
  // Agendamentos de exemplo: cada cliente ganha uma conta (senha 123456)
  const insAppt = db.prepare(`INSERT INTO appointments (protocol, user_id, service, date, time, regions_json, notes, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`)
  const insNotif = db.prepare('INSERT INTO notifications (appointment_id, read, created_at) VALUES (?, ?, ?)')
  for (const a of data.appointments) {
    let uid = a.userId && ids[a.userId]
    if (!uid) {
      const email = `${a.client.split(' ')[0].toLowerCase()}@email.com`
      uid = Number(insUser.run('client', a.client, email, a.phone, null, null, null, null, pw).lastInsertRowid)
    }
    const r = insAppt.run(a.protocol, uid, a.service, a.date, a.time, JSON.stringify(a.regions), a.notes, a.status, a.createdAt)
    insNotif.run(Number(r.lastInsertRowid), a.status === 'confirmado' ? 1 : 0, a.createdAt)
  }
  const insSet = db.prepare('INSERT INTO settings (key, value) VALUES (?, ?)')
  for (const [k, v] of Object.entries({ ...data.settings, ...keep })) insSet.run(k, JSON.stringify(v))
}

if (db.prepare('SELECT COUNT(*) AS n FROM users').get().n === 0) seed()
