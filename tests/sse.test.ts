import { describe, expect, it } from 'vitest'
import { SseStreamParser } from '@/services/sse'

describe('SseStreamParser', () => {
  it('parses CRLF frames split across chunks and ignores heartbeat comments', () => {
    const parser = new SseStreamParser()

    expect(parser.feed('id: 1\r\nevent: MODEL_TEXT_DELTA\r\ndata: {"delta":"你')).toEqual([])
    const frames = parser.feed('好"}\r\n\r\n: heartbeat\r\n\r\nid: 2\ndata: line-1\ndata: line-2\n\n')

    expect(frames).toEqual([
      {
        id: '1',
        event: 'MODEL_TEXT_DELTA',
        data: '{"delta":"你好"}',
      },
      {
        id: '2',
        data: 'line-1\nline-2',
      },
    ])
  })

  it('flushes a final frame without a trailing blank line', () => {
    const parser = new SseStreamParser()
    parser.feed('id: 3\nevent: RUN_COMPLETED\ndata: done')

    expect(parser.flush()).toEqual([
      {
        id: '3',
        event: 'RUN_COMPLETED',
        data: 'done',
      },
    ])
  })
})
