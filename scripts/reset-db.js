// Apaga tudo e recria os dados de exemplo:  npm run db:reset
import { db, seed } from '../server/db.js'
await seed()
console.log('Banco recriado com os dados de exemplo:', db.label)
await db.close()
