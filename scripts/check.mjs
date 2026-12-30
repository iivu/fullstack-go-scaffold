import { API_DIR, run } from './utils.mjs'

const mode = process.argv[2]

if (mode === 'test') {
  run('go', ['test', '-v', './...'], { cwd: API_DIR })
} else {
  run('go', ['vet', './...'], { cwd: API_DIR })
  run('go', ['test', './...'], { cwd: API_DIR })
  run('pnpm', ['-r', 'typecheck'])
}
