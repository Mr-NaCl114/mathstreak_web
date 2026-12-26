import type { AiEventType, AiRunState } from '@/constants/aiValues'

export interface AiSession {
  id: string
  ownerUserId: string
  agentCode: string
  status: 'ACTIVE' | 'CLOSED'
  activeRunId: string | null
  version: number
  createdAt: string
  updatedAt: string
}

export interface AiSessionCreatePayload {
  agentCode?: string
}

export interface AiTurnAccepted {
  sessionId: string
  turnId: string
  runId: string
  status: 'ACCEPTED' | 'RUNNING' | 'COMPLETED' | 'FAILED'
  eventsUrl: string
}

export interface AiRun {
  id: string
  sessionId: string
  turnId: string
  state: AiRunState
  lastEventSeq: number
  errorCode: string | null
  errorMessage: string | null
  eventsUrl: string
  createdAt: string
  updatedAt: string
}

export interface AiUsage {
  promptTokens?: number | null
  completionTokens?: number | null
  totalTokens?: number | null
}

export interface AiRunEventData {
  delta?: string | null
  toolName?: string | null
  toolCallId?: string | null
  finalText?: string | null
  errorCode?: string | null
  errorMessage?: string | null
  usage?: AiUsage | null
}

export interface AiRunEvent {
  schemaVersion: number
  runId: string
  seq: number
  type: AiEventType
  occurredAt: string
  data: AiRunEventData
}

export interface ChatToolActivity {
  callId: string
  name: string
  status: 'running' | 'done'
}

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  status: 'done' | 'streaming' | 'error'
  runId?: string
  tools: ChatToolActivity[]
}

export interface PendingTurn {
  sessionId: string
  content: string
  idempotencyKey: string
  userMessageId: string
  assistantMessageId: string
}
