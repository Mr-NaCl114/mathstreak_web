/**
 * 前端本地错误码与中文消息。
 * 核心流向：api/services/store -> UI 统一错误展示。
 */

export const ClientErrorCode = {
  CLIENT_ERROR: 'CLIENT_ERROR',
  CONNECT_FAILED: 'CONNECT_FAILED',
  REQUEST_FAILED: 'REQUEST_FAILED',
  UNKNOWN_ERROR: 'UNKNOWN_ERROR',
} as const

export type ClientErrorCode = (typeof ClientErrorCode)[keyof typeof ClientErrorCode]

export const CLIENT_ERROR_MESSAGES: Record<ClientErrorCode, string> = {
  [ClientErrorCode.CLIENT_ERROR]: '请求处理失败',
  [ClientErrorCode.CONNECT_FAILED]: '无法连接到服务',
  [ClientErrorCode.REQUEST_FAILED]: '请求失败',
  [ClientErrorCode.UNKNOWN_ERROR]: '发生未知错误',
}

/**
 * 携带稳定前端错误码的本地异常。
 * 核心流向：本地校验/业务错误 -> ApiError 等统一错误展示。
 */
export class ClientException extends Error {
  readonly code: ClientErrorCode

  constructor(code: ClientErrorCode, message = CLIENT_ERROR_MESSAGES[code]) {
    super(message)
    this.name = 'ClientException'
    this.code = code
  }
}
