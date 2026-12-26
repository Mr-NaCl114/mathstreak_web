export interface ParsedSseEvent {
  id?: string
  event?: string
  data: string
  retry?: number
}

/**
 * 增量 SSE 解析器：支持跨 chunk 缓冲、CRLF、多行 data、注释心跳与空行分帧。
 */
export class SseStreamParser {
  private buffer = ''
  private current = this.emptyEvent()
  private hasFields = false

  feed(chunk: string): ParsedSseEvent[] {
    this.buffer = (this.buffer + chunk).replace(/\r\n/g, '\n')
    const lines = this.buffer.split('\n')
    this.buffer = lines.pop() ?? ''

    const events: ParsedSseEvent[] = []
    for (const line of lines) {
      this.consumeLine(line, events)
    }

    return events
  }

  flush(): ParsedSseEvent[] {
    const events: ParsedSseEvent[] = []
    if (this.buffer) {
      const remaining = this.buffer
      this.buffer = ''
      this.consumeLine(remaining, events)
    }
    if (this.hasFields) {
      events.push(this.buildEvent(this.current))
      this.current = this.emptyEvent()
      this.hasFields = false
    }
    return events
  }

  private consumeLine(line: string, events: ParsedSseEvent[]): void {
    if (line === '') {
      if (this.hasFields) {
        events.push(this.buildEvent(this.current))
        this.current = this.emptyEvent()
        this.hasFields = false
      }
      return
    }
    if (line.startsWith(':')) {
      return
    }

    const colon = line.indexOf(':')
    const field = colon === -1 ? line : line.slice(0, colon)
    let value = colon === -1 ? '' : line.slice(colon + 1)
    if (value.startsWith(' ')) value = value.slice(1)

    if (field === 'data') {
      this.current.data.push(value)
      this.hasFields = true
    } else if (field === 'event') {
      this.current.event = value
      this.hasFields = true
    } else if (field === 'id') {
      this.current.id = value
      this.hasFields = true
    } else if (field === 'retry') {
      const parsed = Number(value)
      if (Number.isFinite(parsed) && parsed >= 0) {
        this.current.retry = parsed
        this.hasFields = true
      }
    }
  }

  private emptyEvent(): { id?: string; event?: string; data: string[]; retry?: number } {
    return { data: [] }
  }

  private buildEvent(event: {
    id?: string
    event?: string
    data: string[]
    retry?: number
  }): ParsedSseEvent {
    return {
      ...(event.id !== undefined ? { id: event.id } : {}),
      ...(event.event !== undefined ? { event: event.event } : {}),
      data: event.data.join('\n'),
      ...(event.retry !== undefined ? { retry: event.retry } : {}),
    }
  }
}
