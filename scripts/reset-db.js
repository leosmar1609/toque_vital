// Apaga tudo e recria os dados de exemplo:  npm run db:reset
import { seed, DB_FILE } from '../server/db.js'
seed()
console.log('Banco recriado com os dados de exemplo:', DB_FILE)
