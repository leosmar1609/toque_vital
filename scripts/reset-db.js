// Apaga tudo e recria os dados de exemplo:  npm run db:reset
import { db, openDb, seed } from '../server/db.js'
const conn = await openDb()
await seed()
console.log('Banco recriado com os dados de exemplo:', conn.label)
await db.close()
