// Função do Netlify: roda a mesma API do servidor local (server/app.js) a cada requisição em /api/*.
// O netlify.toml manda /api/* para cá. O banco vem da variável DATABASE_URL (painel do Netlify).
import serverless from 'serverless-http'
import app from '../../server/app.js'

export const handler = serverless(app)
