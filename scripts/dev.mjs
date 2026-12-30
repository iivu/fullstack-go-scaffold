import { spawn } from 'node:child_process'
import {
  API_BIN,
  API_CONFIG,
  IS_WIN,
  ROOT_DIR,
  ensureApiBuilt,
  killTree,
  run,
} from './utils.mjs'

const target = process.argv[2] || 'all'
const HEALTH_URL = 'http://127.0.0.1:8888/api/v1/health'

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

async function waitForApiReady(apiChild) {
  for (let i = 0; i < 30; i++) {
    if (apiChild.exitCode !== null) {
      throw new Error(`API exited unexpectedly with code ${apiChild.exitCode}`)
    }
    try {
      const res = await fetch(HEALTH_URL)
      if (res.ok) return
    } catch {
      // not ready yet
    }
    await sleep(500)
  }
  console.warn(`Warning: ${HEALTH_URL} did not respond within 15s, starting web anyway.`)
}

if (target === 'web') {
  run('pnpm', ['--filter', 'web', 'dev'])
  process.exit(0)
}

if (target === 'api') {
  ensureApiBuilt()
  const api = spawn(API_BIN, ['-f', API_CONFIG], {
    cwd: ROOT_DIR,
    stdio: 'inherit',
  })
  const stop = () => killTree(api)
  process.on('SIGINT', stop)
  process.on('SIGTERM', stop)
  api.on('exit', (code) => process.exit(code ?? 0))
} else if (target === 'all') {
  ensureApiBuilt()
  console.log('Starting go-zero API (:8888) and TanStack Start (:3000)...')

  const api = spawn(API_BIN, ['-f', API_CONFIG], {
    cwd: ROOT_DIR,
    stdio: 'inherit',
  })
  let web = null
  let shuttingDown = false

  const shutdown = (exitCode = 0) => {
    if (shuttingDown) return
    shuttingDown = true
    killTree(web)
    killTree(api)
    setTimeout(() => process.exit(exitCode), 150)
  }

  process.on('SIGINT', () => shutdown(0))
  process.on('SIGTERM', () => shutdown(0))

  api.on('exit', (code) => {
    if (!shuttingDown) {
      console.error(`API exited unexpectedly (code ${code ?? 'null'}).`)
      shutdown(code ?? 1)
    }
  })

  try {
    await waitForApiReady(api)
  } catch (err) {
    console.error(err.message)
    shutdown(1)
  }

  if (!shuttingDown) {
    web = spawn('pnpm', ['--filter', 'web', 'dev'], {
      cwd: ROOT_DIR,
      stdio: 'inherit',
      shell: IS_WIN,
    })
    web.on('exit', (code) => {
      if (!shuttingDown) {
        shutdown(code ?? 0)
      }
    })
  }
} else {
  console.error(`Unknown dev target: ${target} (expected: all | api | web)`)
  process.exit(1)
}
