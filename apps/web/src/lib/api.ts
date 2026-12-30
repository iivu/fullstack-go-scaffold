import { client } from '@repo/api-client'

const serverBaseUrl =
  (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env
    ?.API_BASE_URL || 'http://127.0.0.1:8888'

const baseUrl = typeof window === 'undefined' ? serverBaseUrl : ''

client.setConfig({ baseUrl })

export * from '@repo/api-client'
