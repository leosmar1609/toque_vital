// Sobe a API (porta 3333) e o site em modo desenvolvimento (Vite) juntos. Ctrl+C encerra os dois.
import { spawn } from 'node:child_process'

const procs = [
  spawn(process.execPath, ['--use-system-ca', '--env-file-if-exists=.env', '--watch-path=server', 'server/index.js'], { stdio: 'inherit', env: { ...process.env, SERVE_SITE: '0' } }),
  spawn(['npx vite', ...process.argv.slice(2)].join(' '), { stdio: 'inherit', shell: true }),
]
const stop = () => { procs.forEach((p) => p.kill()); process.exit() }
process.on('SIGINT', stop)
process.on('SIGTERM', stop)
procs.forEach((p) => p.on('exit', (code) => { if (code) stop() }))
