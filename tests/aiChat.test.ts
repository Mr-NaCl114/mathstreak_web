import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { acceptAiTurn, createAiSession, getAiRun, streamAiRunEvents } from '@/api/ai'
import { useAiChatStore } from '@/stores/aiChat'
import type { AiRunEvent } from '@/types/ai'

vi.mock('@/api/ai', () => ({
  createAiSession: vi.fn(),
  acceptAiTurn: vi.fn(),
  getAiRun: vi.fn(),
  streamAiRunEvents: vi.fn(),
}))

const mockedCreateSession = vi.mocked(createAiSession)
const mockedAcceptTurn = vi.mocked(acceptAiTurn)
const mockedGetRun = vi.mocked(getAiRun)
const mockedStream = vi.mocked(streamAiRunEvents)

function event(
  seq: number,
  type: AiRunEvent['type'],
  data: AiRunEvent['data'] = {},
): AiRunEvent {
  return {
    schemaVersion: 1,
    runId: 'run-1',
    seq,
    type,
    occurredAt: '2026-12-23T00:00:00Z',
    data,
  }
}

describe('useAiChatStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
    mockedCreateSession.mockResolvedValue({
      id: 'session-1',
      ownerUserId: 1,
      agentCode: 'math-assistant',
      status: 'ACTIVE',
      activeRunId: null,
      version: 0,
      createdAt: '',
      updatedAt: '',
    })
    mockedAcceptTurn.mockResolvedValue({
      sessionId: 'session-1',
      turnId: 'turn-1',
      runId: 'run-1',
      status: 'ACCEPTED',
      eventsUrl: '/api/ai/runs/run-1/events',
    })
  })

  it('streams text and tool events into one assistant message', async () => {
    mockedStream.mockImplementation(async ({ onEvent }) => {
      onEvent(event(1, 'RUN_STARTED'))
      onEvent(event(2, 'MODEL_CALL_STARTED'))
      onEvent(event(3, 'TOOL_STARTED', { toolName: 'demo_echo', toolCallId: 'call-1' }))
      onEvent(event(4, 'TOOL_COMPLETED', { toolName: 'demo_echo', toolCallId: 'call-1' }))
      onEvent(event(5, 'MODEL_TEXT_DELTA', { delta: '工具返回：' }))
      onEvent(event(6, 'MODEL_TEXT_DELTA', { delta: 'hello' }))
      onEvent(event(7, 'RUN_COMPLETED', { finalText: '工具返回：hello' }))
    })

    const store = useAiChatStore()
    await store.sendMessage('请调用工具')

    expect(store.sessionId).toBe('session-1')
    expect(store.runId).toBe('run-1')
    expect(store.runState).toBe('COMPLETED')
    expect(store.streaming).toBe(false)
    expect(store.messages).toHaveLength(2)
    expect(store.messages[1].content).toBe('工具返回：hello')
    expect(store.messages[1].tools).toEqual([
      { callId: 'call-1', name: 'demo_echo', status: 'done' },
    ])
    expect(mockedAcceptTurn).toHaveBeenCalledTimes(1)
    expect(mockedGetRun).not.toHaveBeenCalled()
  })

  it('reuses the same idempotency key when retrying a failed accept request', async () => {
    mockedAcceptTurn
      .mockRejectedValueOnce(new Error('临时网络错误'))
      .mockResolvedValueOnce({
        sessionId: 'session-1',
        turnId: 'turn-1',
        runId: 'run-1',
        status: 'ACCEPTED',
        eventsUrl: '/api/ai/runs/run-1/events',
      })
    mockedStream.mockImplementation(async ({ onEvent }) => {
      onEvent(event(1, 'MODEL_TEXT_DELTA', { delta: '恢复成功' }))
      onEvent(event(2, 'RUN_COMPLETED', { finalText: '恢复成功' }))
    })

    const store = useAiChatStore()
    await store.sendMessage('幂等重试')

    expect(store.hasPendingRetry).toBe(true)
    expect(store.error).toContain('临时网络错误')
    const firstKey = mockedAcceptTurn.mock.calls[0][2]

    await store.retryPendingTurn()

    expect(mockedAcceptTurn).toHaveBeenCalledTimes(2)
    expect(mockedAcceptTurn.mock.calls[1][2]).toBe(firstKey)
    expect(store.runState).toBe('COMPLETED')
    expect(store.error).toBeNull()
    expect(store.messages[1].content).toBe('恢复成功')
  })
})
