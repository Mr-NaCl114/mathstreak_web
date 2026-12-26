import type { InternalAxiosRequestConfig } from 'axios'
import { describe, expect, it } from 'vitest'
import { http } from '@/api/client'

function captureHeaders(configs: InternalAxiosRequestConfig[]) {
  return async (config: InternalAxiosRequestConfig) => {
    configs.push(config)
    return {
      data: { code: '0' },
      status: 200,
      statusText: 'OK',
      headers: {},
      config,
    }
  }
}

describe('统一请求幂等键', () => {
  it('为写请求生成幂等键并保留调用方显式值', async () => {
    const configs: InternalAxiosRequestConfig[] = []
    const adapter = captureHeaders(configs)

    await http.post('/sessions', {}, { adapter })
    await http.post('/sessions', {}, { adapter, headers: { 'Idempotency-Key': 'fixed-key' } })
    await http.get('/sessions', { adapter })

    expect(configs[0].headers.get('Idempotency-Key')).toEqual(expect.any(String))
    expect(configs[0].headers.get('Idempotency-Key')).not.toHaveLength(0)
    expect(configs[1].headers.get('Idempotency-Key')).toBe('fixed-key')
    expect(configs[2].headers.get('Idempotency-Key')).toBeUndefined()
  })
})
