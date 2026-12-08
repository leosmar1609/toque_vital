// Driver MySQL / MariaDB (Hostinger, TiDB e outros compatíveis). Ativado quando DATABASE_URL começa com mysql://
// Precisa do pacote mysql2:  npm install mysql2
import { existsSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

// import.meta.url não existe quando o Netlify empacota em CommonJS; aí usa a pasta do projeto
const HERE = import.meta.url ? dirname(fileURLToPath(import.meta.url)) : join(process.cwd(), 'server', 'db')
const clean = (params) => params.map((v) => (v === undefined ? null : v))
const q = (c) => `\`${c}\``

export async function connect(url) {
  let mysql
  try {
    mysql = await import('mysql2/promise')
  } catch {
    throw new Error('DATABASE_URL aponta para MySQL, mas o driver não está instalado. Rode: npm install mysql2')
  }

  // TiDB Cloud e bancos gerenciados exigem conexão segura (TLS). Na Hostinger normalmente não precisa.
  // DATABASE_SSL=1 liga, DATABASE_SSL=0 desliga; vazio = liga sozinho para endereços do TiDB Cloud.
  const sslEnv = process.env.DATABASE_SSL
  const useSsl = sslEnv === '1' || (sslEnv !== '0' && /\.tidbcloud\.com$/i.test(new URL(url).hostname))

  const pool = mysql.createPool({
    uri: url,
    connectionLimit: Number(process.env.DATABASE_POOL || 5),
    waitForConnections: true,
    enableKeepAlive: true, // mantém as conexões abertas: evita o atraso de reconectar a cada clique
    dateStrings: true,
    charset: 'utf8mb4',
    multipleStatements: true, // só para criar as tabelas; as consultas usam sempre parâmetros "?"
    ...(useSsl ? { ssl: { minVersion: 'TLSv1.2', rejectUnauthorized: true } } : {}),
  })

  // Mesmo conjunto de funções para o pool e para uma conexão dentro de transação
  const api = (conn) => {
    const db = {
      dialect: 'mysql',
      label: `MySQL · ${new URL(url).host}${new URL(url).pathname}`,
      async get(sql, params = []) { const [rows] = await conn.query(sql, clean(params)); return rows[0] ?? null },
      async all(sql, params = []) { const [rows] = await conn.query(sql, clean(params)); return rows },
      async run(sql, params = []) {
        const [r] = await conn.query(sql, clean(params))
        return { insertId: Number(r.insertId), changes: Number(r.affectedRows) }
      },
      async upsert(table, keyCols, row) {
        const cols = Object.keys(row)
        const set = cols.filter((c) => !keyCols.includes(c)).map((c) => `${q(c)} = VALUES(${q(c)})`).join(', ')
        return db.run(`INSERT INTO ${table} (${cols.map(q).join(', ')}) VALUES (${cols.map(() => '?').join(', ')}) ON DUPLICATE KEY UPDATE ${set}`, Object.values(row))
      },
      async transaction(fn) {
        if (conn !== pool) return fn(db) // já está numa transação
        const c = await pool.getConnection()
        try {
          await c.beginTransaction()
          const result = await fn(api(c))
          await c.commit()
          return result
        } catch (e) {
          await c.rollback()
          throw e
        } finally {
          c.release()
        }
      },
      // ALTER TABLE encerra transações no MySQL, por isso o "apagar tudo" fica fora delas
      async wipe(tables) {
        for (const t of tables) await conn.query(`DELETE FROM ${t}`)
        for (const t of tables) await conn.query(`ALTER TABLE ${t} AUTO_INCREMENT = 1`)
      },
      async close() { await pool.end() },
    }
    return db
  }

  // Ao lado deste arquivo ou, no Netlify (código empacotado), na pasta do projeto
  const schemaFile = [join(HERE, 'schema.mysql.sql'), join(process.cwd(), 'server', 'db', 'schema.mysql.sql')].find(existsSync)
  const schema = readFileSync(schemaFile, 'utf8')
  try {
    await pool.query(schema)
  } catch (e) {
    // Banco da URL ainda não existe (ex.: cluster novo no TiDB Cloud): cria e tenta de novo.
    // Na Hostinger o banco é criado pelo painel, então isso não acontece.
    if (e.code !== 'ER_BAD_DB_ERROR') throw e
    const name = decodeURIComponent(new URL(url).pathname.slice(1))
    const admin = await mysql.createConnection({ uri: url.replace(/\/[^/?]*(\?|$)/, '/$1'), ...(useSsl ? { ssl: { minVersion: 'TLSv1.2', rejectUnauthorized: true } } : {}) })
    await admin.query(`CREATE DATABASE IF NOT EXISTS ${q(name.replace(/`/g, ''))} CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`)
    await admin.end()
    console.log(`  Banco "${name}" criado.`)
    await pool.query(schema)
  }
  return api(pool)
}
