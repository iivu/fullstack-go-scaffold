import fs from 'node:fs'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

export const ROOT_DIR = path.resolve(fileURLToPath(new URL('..', import.meta.url)))
export const API_DIR = path.join(ROOT_DIR, 'apps', 'api')
export const IS_WIN = process.platform === 'win32'
export const API_BIN = path.join(ROOT_DIR, 'bin', IS_WIN ? 'api.exe' : 'api')
export const API_CONFIG = path.join(API_DIR, 'etc', 'app.yaml')

export function run(cmd, args, opts = {}) {
  const result = spawnSync(cmd, args, {
    cwd: ROOT_DIR,
    stdio: 'inherit',
    shell: IS_WIN,
    ...opts,
  })
  if (result.error) {
    console.error(`Failed to run ${cmd}:`, result.error.message)
    process.exit(1)
  }
  if (typeof result.status === 'number' && result.status !== 0) {
    process.exit(result.status)
  }
  if (result.signal) {
    process.exit(1)
  }
}

function getLatestGoSourceMtime(dir) {
  let latest = 0
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      const sub = getLatestGoSourceMtime(fullPath)
      if (sub > latest) latest = sub
    } else if (
      entry.name.endsWith('.go') ||
      entry.name === 'go.mod' ||
      entry.name === 'go.sum'
    ) {
      const mtime = fs.statSync(fullPath).mtimeMs
      if (mtime > latest) latest = mtime
    }
  }
  return latest
}

export function ensureApiBuilt({ force = false } = {}) {
  let needsBuild = force || !fs.existsSync(API_BIN)
  if (!needsBuild) {
    const binMtime = fs.statSync(API_BIN).mtimeMs
    const latestSrcMtime = getLatestGoSourceMtime(API_DIR)
    needsBuild = latestSrcMtime > binMtime
  }

  if (!needsBuild) {
    return
  }

  fs.mkdirSync(path.dirname(API_BIN), { recursive: true })
  console.log(`Building go-zero API -> ${path.relative(ROOT_DIR, API_BIN)}...`)
  run('go', ['build', '-o', API_BIN, '.'], { cwd: API_DIR })
}

export function killTree(child) {
  if (!child || !child.pid || child.killed) return
  if (IS_WIN) {
    spawnSync('taskkill', ['/pid', String(child.pid), '/T', '/F'], {
      stdio: 'ignore',
    })
  } else {
    try {
      child.kill('SIGTERM')
    } catch {
      // ignore if already exited
    }
  }
}
