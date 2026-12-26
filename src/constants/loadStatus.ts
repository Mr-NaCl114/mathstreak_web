/**
 * 前端异步加载状态的封闭取值。
 * 核心流向：Pinia stores -> 页面加载与禁用状态。
 */

export const LoadStatus = {
  IDLE: 'idle',
  LOADING: 'loading',
  READY: 'ready',
  ERROR: 'error',
} as const

export type LoadStatus = (typeof LoadStatus)[keyof typeof LoadStatus]
