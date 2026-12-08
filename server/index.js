// Servidor local do Toque Vital: liga a API (server/app.js) e, depois do "npm run build", também o site.
// Rode com: npm run dev  (ou npm start). No Netlify quem faz esse papel é netlify/functions/api.cjs.
import express from 'express'
import { existsSync } from 'node:fs'
import { networkInterfaces } from 'node:os'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import api from './app.js'
import { openDb } from './db.js'

const PORT = Number(process.env.PORT || 3333)
const conn = await openDb() // conecta antes de ligar (aqui no computador o await no topo funciona)
const server = express()
server.use(api)

/* ── Site (após "npm run build") ─────────────────────────────── */
const DIST = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist')
if (existsSync(DIST)) server.use(express.static(DIST))

server.listen(PORT, '0.0.0.0', () => {
  const lan = Object.values(networkInterfaces()).flat().find((i) => i && i.family === 'IPv4' && !i.internal)?.address
  console.log(`\n  API Toque Vital rodando em http://localhost:${PORT}`)
  console.log(`  Banco: ${conn.label}`)
  if (existsSync(DIST) && process.env.SERVE_SITE !== '0') {
    console.log(`  Site:  http://localhost:${PORT}${lan ? `   ·   no celular (mesma rede Wi-Fi): http://${lan}:${PORT}` : ''}`)
  }
  console.log('')
}).on('error', (e) => {
  console.error(e.code === 'EADDRINUSE' ? `\n  A porta ${PORT} já está em uso. Feche o outro servidor (ou rode com PORT=3334).\n` : e)
  process.exit(1)
})
