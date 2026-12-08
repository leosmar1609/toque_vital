// Função do Netlify: roda a mesma API do servidor local (server/app.js) a cada requisição em /api/*.
// O netlify.toml manda /api/* para cá. O banco vem da variável DATABASE_URL (painel do Netlify).
// Fica em CommonJS (.cjs) porque é assim que o Netlify carrega as funções.
const serverless = require('serverless-http')
const app = require('../../server/app.js').default

exports.handler = serverless(app)
