// Driver SQLite (padrão): usa o SQLite que já vem no Node (node:sqlite). Arquivo em data/toquevital.db.
// Expõe a mesma interface assíncrona do driver MySQL, então as rotas não sabem qual banco está por trás.
import { DatabaseSync } from 'node:sqlite'
import { mkdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

// import.meta.url não existe quando o Netlify empacota em CommonJS; aí usa a pasta do projeto
const HERE = import.meta.url ? dirname(fileURLToPath(import.meta.url)) : join(process.cwd(), 'server', 'db')
// raiz do projeto, fora da pasta "server" vigiada pelo --watch
// (SQLITE_FILE troca o arquivo, útil para testes)
const FILE = process.env.SQLITE_FILE || join(HERE, '..', '..', 'data', 'toquevital.db')
const DIR = dirname(FILE)

const clean = (params) => params.map((v) => (v === undefined ? null : v))

export async function connect() {
  mkdirSync(DIR, { recursive: true })
  const raw = new DatabaseSync(FILE)
  raw.exec('PRAGMA foreign_keys = ON; PRAGMA journal_mode = WAL;')
  raw.exec(readFileSync(join(HERE, 'schema.sqlite.sql'), 'utf8'))

  const cache = new Map()
  const stmt = (sql) => {
    if (!cache.has(sql)) cache.set(sql, raw.prepare(sql))
    return cache.get(sql)
  }

  const db = {
    dialect: 'sqlite',
    label: `SQLite · ${FILE}`,
    async get(sql, params = []) { return stmt(sql).get(...clean(params)) ?? null },
    async all(sql, params = []) { return stmt(sql).all(...clean(params)) },
    async run(sql, params = []) {
      const r = stmt(sql).run(...clean(params))
      return { insertId: Number(r.lastInsertRowid), changes: Number(r.changes) }
    },
    // INSERT ou UPDATE pela chave (ex.: settings)
    async upsert(table, keyCols, row) {
      const cols = Object.keys(row)
      const set = cols.filter((c) => !keyCols.includes(c)).map((c) => `\`${c}\` = excluded.\`${c}\``).join(', ')
      return db.run(
        `INSERT INTO ${table} (${cols.map((c) => `\`${c}\``).join(', ')}) VALUES (${cols.map(() => '?').join(', ')}) ON CONFLICT(${keyCols.map((c) => `\`${c}\``).join(', ')}) DO UPDATE SET ${set}`,
        Object.values(row),
      )
    },
    // As operações do node:sqlite são síncronas, então nada de outra requisição entra no meio da transação
    async transaction(fn) {
      raw.exec('BEGIN')
      try {
        const result = await fn(db)
        raw.exec('COMMIT')
        return result
      } catch (e) {
        raw.exec('ROLLBACK')
        throw e
      }
    },
    // Apaga tudo e recomeça os ids do 1 (usado pelo "restaurar dados de demonstração")
    async wipe(tables) {
      for (const t of tables) raw.exec(`DELETE FROM ${t}`)
      raw.exec('DELETE FROM sqlite_sequence')
    },
    async close() { raw.close() },
  }
  return db
}
