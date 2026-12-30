import { ensureApiBuilt, run } from './utils.mjs'

ensureApiBuilt({ force: true })
run('pnpm', ['--filter', 'web', 'build'])
