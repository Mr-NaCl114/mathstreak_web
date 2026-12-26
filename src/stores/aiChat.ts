import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import {
  acceptAiTurn,
  createAiSession,
  getAiRun,
  streamAiRunEvents,
} from '@/api/ai'
import { toErrorMessage } from '@/api/client'
import { isTerminalRunState, type AiRunState } from '@/constants/aiValues'
import type {
  AiRun,
  AiRunEvent,
  ChatMessage,
  ChatToolActivity,
  PendingTurn,
} from '@/types/ai'

const MAX_RECONNECT_ATTEMPTS = 3

export const useAiChatStore = defineStore('aiChat', () => {
  const sessionId = ref<string | null>(null)
  const runId = ref<string | null>(null)
  const runState = ref<AiRunState | null>(null)
  const messages = ref<ChatMessage[]>([])
  const streaming = ref(false)
  const error = ref<string | null>(null)
  const pendingTurn = ref<PendingTurn | null>(null)
  const lastSeq = ref(0)

  let activeAssistantMessageId: string | null = null
  let abortController: AbortController | null = null

  const canSend = computed(() => !streaming.value)
  const hasMessages = computed(() => messages.value.length > 0)
  const hasPendingRetry = computed(() => pendingTurn.value !== null && !streaming.value)

  async function sendMessage(rawContent: string): Promise<void> {
    const content = rawContent.trim()
    if (!content || streaming.value) return

    error.value = null
    pendingTurn.value = null
    streaming.value = true
    runState.value = 'ACCEPTED'
    lastSeq.value = 0
    runId.value = null

    try {
      if (!sessionId.value) {
        const session = await createAiSession()
        sessionId.value = session.id
      }
    } catch (cause) {
      streaming.value = false
      runState.value = 'FAILED'
      error.value = toErrorMessage(cause)
      return
    }

    const now = Date.now()
    const userMessage: ChatMessage = {
      id: createId(`user-${now}`),
      role: 'user',
      content,
      status: 'done',
      tools: [],
    }
    const assistantMessage: ChatMessage = {
      id: createId(`assistant-${now}`),
      role: 'assistant',
      content: '',
      status: 'streaming',
      tools: [],
    }
    messages.value.push(userMessage, assistantMessage)
    activeAssistantMessageId = assistantMessage.id
    pendingTurn.value = {
      sessionId: sessionId.value as string,
      content,
      idempotencyKey: createId('turn'),
      userMessageId: userMessage.id,
      assistantMessageId: assistantMessage.id,
    }
    await submitPendingTurn()
  }

  async function retryPendingTurn(): Promise<void> {
    if (!pendingTurn.value || streaming.value) return
    error.value = null
    streaming.value = true
    runState.value = 'ACCEPTED'
    if (pendingTurn.value.assistantMessageId) {
      activeAssistantMessageId = pendingTurn.value.assistantMessageId
      updateMessage(activeAssistantMessageId, (message) => ({
        ...message,
        status: 'streaming',
        content: '',
        tools: [],
      }))
    }
    await submitPendingTurn()
  }

  async function submitPendingTurn(): Promise<void> {
    const pending = pendingTurn.value
    if (!pending) return
    try {
      const accepted = await acceptAiTurn(
        pending.sessionId,
        pending.content,
        pending.idempotencyKey,
      )
      pendingTurn.value = null
      runId.value = accepted.runId
      lastSeq.value = 0
      updateMessage(pending.assistantMessageId, (message) => ({
        ...message,
        runId: accepted.runId,
        status: 'streaming',
      }))
      await consumeRun(accepted.runId, 0)
    } catch (cause) {
      failCurrentMessage(cause)
    }
  }

  async function consumeRun(targetRunId: string, attempt: number): Promise<void> {
    abortController = new AbortController()
    try {
      await streamAiRunEvents({
        runId: targetRunId,
        afterSeq: lastSeq.value,
        signal: abortController.signal,
        onEvent: handleEvent,
      })

      if (!isTerminalRunState(runState.value)) {
        const run = await getAiRun(targetRunId)
        applyRunSnapshot(run)
        if (!isTerminalRunState(run.state) && attempt < MAX_RECONNECT_ATTEMPTS) {
          await delay(400 * (attempt + 1))
          await consumeRun(targetRunId, attempt + 1)
        }
      }
    } catch (cause) {
      if (isAbortError(cause)) return
      try {
        const run = await getAiRun(targetRunId)
        applyRunSnapshot(run)
        if (isTerminalRunState(run.state)) return
      } catch {
        // 继续走有限重连，最终由 failCurrentMessage 给出可读错误
      }
      if (attempt < MAX_RECONNECT_ATTEMPTS) {
        await delay(500 * (attempt + 1))
        await consumeRun(targetRunId, attempt + 1)
        return
      }
      failCurrentMessage(cause)
    }
  }

  function handleEvent(event: AiRunEvent): void {
    lastSeq.value = Math.max(lastSeq.value, event.seq)
    if (!activeAssistantMessageId) return
    const messageId = activeAssistantMessageId

    switch (event.type) {
      case 'RUN_STARTED':
      case 'MODEL_CALL_STARTED':
        runState.value = 'RUNNING_MODEL'
        break
      case 'MODEL_TEXT_DELTA':
        runState.value = 'RUNNING_MODEL'
        if (event.data.delta) {
          updateMessage(messageId, (message) => ({
            ...message,
            content: message.content + event.data.delta,
            status: 'streaming',
          }))
        }
        break
      case 'TOOL_STARTED':
        runState.value = 'RUNNING_TOOLS'
        updateMessage(messageId, (message) => ({
          ...message,
          tools: mergeTool(message.tools, event, 'running'),
        }))
        break
      case 'TOOL_COMPLETED':
        runState.value = 'RUNNING_MODEL'
        updateMessage(messageId, (message) => ({
          ...message,
          tools: mergeTool(message.tools, event, 'done'),
        }))
        break
      case 'MODEL_COMPLETED':
        if (event.data.finalText) {
          updateMessage(messageId, (message) => ({
            ...message,
            content: message.content || event.data.finalText || '',
          }))
        }
        break
      case 'MODEL_FAILED':
        updateMessage(messageId, (message) => ({
          ...message,
          status: 'error',
          content: message.content || event.data.errorMessage || '模型调用失败',
        }))
        break
      case 'RUN_COMPLETED':
        runState.value = 'COMPLETED'
        streaming.value = false
        error.value = null
        updateMessage(messageId, (message) => ({
          ...message,
          status: 'done',
          content: message.content || event.data.finalText || '已完成',
        }))
        break
      case 'RUN_FAILED':
        runState.value = 'FAILED'
        streaming.value = false
        error.value = event.data.errorMessage || event.data.errorCode || '运行失败'
        updateMessage(messageId, (message) => ({
          ...message,
          status: 'error',
          content: message.content || event.data.errorMessage || '运行失败',
        }))
        break
      default:
        break
    }
  }

  function applyRunSnapshot(run: AiRun): void {
    runState.value = run.state
    if (!isTerminalRunState(run.state)) return

    streaming.value = false
    if (run.state === 'FAILED' || run.state === 'INTERRUPTED') {
      error.value = run.errorMessage || run.errorCode || '运行未正常完成'
    }
    if (!activeAssistantMessageId) return
    updateMessage(activeAssistantMessageId, (message) => ({
      ...message,
      status: run.state === 'COMPLETED' ? 'done' : 'error',
      content:
        message.content ||
        (run.state === 'COMPLETED'
          ? '已完成'
          : run.errorMessage || run.errorCode || '运行未正常完成'),
    }))
  }

  function failCurrentMessage(cause: unknown): void {
    if (isAbortError(cause)) return
    const message = toErrorMessage(cause)
    error.value = message
    streaming.value = false
    runState.value = 'FAILED'
    if (activeAssistantMessageId) {
      updateMessage(activeAssistantMessageId, (current) => ({
        ...current,
        status: 'error',
        content: current.content || message,
      }))
    }
  }

  function mergeTool(
    current: ChatToolActivity[],
    event: AiRunEvent,
    status: ChatToolActivity['status'],
  ): ChatToolActivity[] {
    const callId = event.data.toolCallId || `${event.type}-${event.seq}`
    const name = event.data.toolName || 'tool'
    const existing = current.find((tool) => tool.callId === callId)
    if (existing) {
      return current.map((tool) =>
        tool.callId === callId ? { ...tool, name, status } : tool,
      )
    }
    return [...current, { callId, name, status }]
  }

  function updateMessage(
    messageId: string,
    updater: (message: ChatMessage) => ChatMessage,
  ): void {
    messages.value = messages.value.map((message) =>
      message.id === messageId ? updater(message) : message,
    )
  }

  function resetConversation(): void {
    abort()
    sessionId.value = null
    runId.value = null
    runState.value = null
    messages.value = []
    streaming.value = false
    error.value = null
    pendingTurn.value = null
    lastSeq.value = 0
    activeAssistantMessageId = null
  }

  function abort(): void {
    abortController?.abort()
    abortController = null
  }

  function createId(prefix: string): string {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return `${prefix}-${crypto.randomUUID()}`
    }
    return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`
  }

  function isAbortError(cause: unknown): boolean {
    return cause instanceof DOMException
      ? cause.name === 'AbortError'
      : cause instanceof Error && cause.name === 'AbortError'
  }

  function delay(milliseconds: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, milliseconds))
  }

  return {
    sessionId,
    runId,
    runState,
    messages,
    streaming,
    error,
    pendingTurn,
    lastSeq,
    canSend,
    hasMessages,
    hasPendingRetry,
    sendMessage,
    retryPendingTurn,
    resetConversation,
    abort,
  }
})
