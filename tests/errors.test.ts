import { describe, expect, it } from 'vitest'
import { apiErrorFromPayload, toErrorMessage } from '@/api/client'
import { ClientErrorCode } from '@/constants/errors'

describe('统一前端错误解析', () => {
  it('保留后端中文消息、业务码与 tid', () => {
    const error = apiErrorFromPayload(
      {
        code: 'BUSINESS_CONFLICT',
        msg: '业务状态冲突',
        tid: 'trace-123',
      },
      422,
    )
    expect(error.message).toBe('业务状态冲突')
    expect(error.code).toBe('BUSINESS_CONFLICT')
    expect(error.status).toBe(422)
    expect(error.traceId).toBe('trace-123')
    expect(toErrorMessage(error)).toBe('业务状态冲突（追踪号：trace-123）')
  })

  it('错误体缺失时使用集中中文兜底', () => {
    const error = apiErrorFromPayload(null, 502, ClientErrorCode.REQUEST_FAILED)
    expect(error.code).toBe(ClientErrorCode.REQUEST_FAILED)
    expect(error.message).toBe('请求失败')
    expect(error.status).toBe(502)
  })
})
