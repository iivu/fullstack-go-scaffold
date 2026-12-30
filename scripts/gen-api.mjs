import fs from 'node:fs'
import path from 'node:path'
import { API_DIR, ROOT_DIR, run } from './utils.mjs'

const OPENAPI_DIR = path.join(ROOT_DIR, 'contracts', 'openapi')
const API_CONTRACT = path.join('contracts', 'api', 'app.api')

console.log('==> [1/4] Validating contracts/api/app.api')
run('goctl', ['api', 'validate', '-api', API_CONTRACT])

console.log('==> [2/4] Generating go-zero server code into apps/api')
fs.mkdirSync(API_DIR, { recursive: true })
fs.mkdirSync(OPENAPI_DIR, { recursive: true })
run('goctl', ['api', 'go', '-api', API_CONTRACT, '-dir', path.join('apps', 'api'), '--style', 'go_zero'])

console.log('==> [3/4] Generating OpenAPI (Swagger 2.0) into contracts/openapi/app.json')
run('goctl', ['api', 'swagger', '--api', API_CONTRACT, '--dir', path.join('contracts', 'openapi'), '--filename', 'app'])

console.log('==> [4/4] Generating TypeScript client into packages/api-client')
run('pnpm', ['--filter', '@repo/api-client', 'gen'])

console.log('Done! Both Go server code and TS API client are up to date.')
