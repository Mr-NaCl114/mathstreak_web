export const AI_RUN_STATES = [
  'ACCEPTED',
  'PREPARING',
  'RUNNING_MODEL',
  'RUNNING_TOOLS',
  'COMPLETED',
  'FAILED',
  'CANCELLED',
  'INTERRUPTED',
] as const

export type AiRunState = (typeof AI_RUN_STATES)[number]

export const AI_RUN_TERMINAL_STATES = [
  'COMPLETED',
  'FAILED',
  'CANCELLED',
  'INTERRUPTED',
] as const satisfies readonly AiRunState[]

export const AI_EVENT_TYPES = [
  'RUN_ACCEPTED',
  'RUN_STARTED',
  'MODEL_CALL_STARTED',
  'MODEL_TEXT_DELTA',
  'TOOL_STARTED',
  'TOOL_COMPLETED',
  'MODEL_COMPLETED',
  'MODEL_FAILED',
  'RUN_COMPLETED',
  'RUN_FAILED',
] as const

export type AiEventType = (typeof AI_EVENT_TYPES)[number]

export function isTerminalRunState(state: string | null | undefined): boolean {
  return AI_RUN_TERMINAL_STATES.includes(state as (typeof AI_RUN_TERMINAL_STATES)[number])
}
