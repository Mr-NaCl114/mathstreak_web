import {
  apiErrorFromPayload,
  http,
  getAccessToken,
  unwrap,
} from '@/api/client'
import { SseStreamParser, type ParsedSseEvent } from '@/services/sse'
import type {
  AiRun,
  AiRunEvent,
  AiSession,
  AiSessionCreatePayload,
  AiTurnAccepted,
} from '@/types/ai'

export function createAiSession(payload: AiSessionCreatePayload = {}): Promise<AiSession> {
  return unwrap<AiSession>(http.post('/ai/sessions', payload))
}

export function acceptAiTurn(
  sessionId: string,
  content: string,
  idempotencyKey: string,
): Promise<AiTurnAccepted> {
  return unwrap<AiTurnAccepted>(
    http.post(
      `/ai/sessions/${encodeURIComponent(sessionId)}/turns`,
      { content },
      { headers: { 'Idempotency-Key': idempotencyKey } },
    ),
  )
}

export function getAiRun(runId: string): Promise<AiRun> {
  return unwrap<AiRun>(http.get(`/ai/runs/${encodeURIComponent(runId)}`))
}

interface StreamRunOptions {
  runId: string
  afterSeq: number
  signal?: AbortSignal
  onEvent: (event: AiRunEvent) => void
}

/**
 * 使用 fetch 读取 SSE，以便携带 Bearer、Last-Event-ID 和 AbortSignal。
 */
export async function streamAiRunEvents(options: StreamRunOptions): Promise<void> {
  const baseURL =
    typeof http.defaults.baseURL === 'string' && http.defaults.baseURL
      ? http.defaults.baseURL.replace(/\/$/, '')
      : '/api'
  const headers: Record<string, string> = {
    Accept: 'text/event-stream',
  }
  const token = getAccessToken()
  if (token) headers.Authorization = `Bearer ${token}`
  if (options.afterSeq > 0) headers['Last-Event-ID'] = String(options.afterSeq)

  const response = await fetch(
    `${baseURL}/ai/runs/${encodeURIComponent(options.runId)}/events?afterSeq=${options.afterSeq}`,
    {
      method: 'GET',
      headers,
      credentials: 'include',
      signal: options.signal,
    },
  )

  if (!response.ok) {
    let payload: unknown = null
    try {
      payload = await response.json()
    } catch {
      payload = null
    }
    throw apiErrorFromPayload(payload, response.status)
  }
  if (!response.body) {
    throw new Error('当前浏览器不支持流式响应')
  }

  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  const parser = new SseStreamParser()
  let lastSeq = options.afterSeq

  const consume = (frames: ParsedSseEvent[]) => {
    for (const frame of frames) {
      if (!frame.data || frame.data.trim() === '') continue
      const event = parseRunEvent(frame)
      if (!event || event.seq <= lastSeq) continue
      lastSeq = event.seq
      options.onEvent(event)
    }
  }

  while (true) {
    const { value, done } = await reader.read()
    if (done) break
    consume(parser.feed(decoder.decode(value, { stream: true })))
  }
  consume(parser.feed(decoder.decode()))
  consume(parser.flush())
}

function parseRunEvent(frame: ParsedSseEvent): AiRunEvent | null {
  try {
    const event = JSON.parse(frame.data) as Partial<AiRunEvent>
    if (
      !event ||
      typeof event.runId !== 'string' ||
      typeof event.seq !== 'number' ||
      typeof event.type !== 'string'
    ) {
      return null
    }
    return {
      schemaVersion: typeof event.schemaVersion === 'number' ? event.schemaVersion : 1,
      runId: event.runId,
      seq: event.seq,
      type: event.type,
      occurredAt: typeof event.occurredAt === 'string' ? event.occurredAt : '',
      data: event.data ?? {},
    } as AiRunEvent
  } catch {
    return null
  }
}
