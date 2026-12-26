import axios, { AxiosError, type AxiosRequestConfig, type AxiosResponse } from 'axios'
import {
  CLIENT_ERROR_MESSAGES,
  ClientErrorCode,
  ClientException,
} from '@/constants/errors'
import type { ApiResponse } from '@/types/common'
import type { AuthTokens } from '@/types/auth'

const baseURL: string = import.meta.env.VITE_API_BASE ?? '/api'
const TOKEN_KEY = 'ms.access_token'
const IDEMPOTENT_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE'])

export class ApiError extends Error {
  readonly code: string
  readonly status?: number
  readonly traceId?: string

  constructor(
    message: string,
    code: string = ClientErrorCode.CLIENT_ERROR,
    status?: number,
    traceId?: string,
  ) {
    super(message || CLIENT_ERROR_MESSAGES[ClientErrorCode.CLIENT_ERROR])
    this.name = 'ApiError'
    this.code = code
    this.status = status
    this.traceId = traceId
  }
}

interface ErrorPayload {
  code?: unknown
  msg?: unknown
  tid?: unknown
}

function stringValue(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}

/** 将后端错误体收敛为带 code、中文消息与 tid 的 ApiError。 */
export function apiErrorFromPayload(
  payload: unknown,
  status: number | undefined,
  fallbackCode: string = ClientErrorCode.REQUEST_FAILED,
  fallbackMessage?: string,
): ApiError {
  const body =
    payload !== null && typeof payload === 'object'
      ? (payload as ErrorPayload)
      : {}
  const code =
    typeof body.code === 'string' || typeof body.code === 'number'
      ? String(body.code)
      : fallbackCode
  const defaultMessage =
    CLIENT_ERROR_MESSAGES[fallbackCode as ClientErrorCode] ??
    CLIENT_ERROR_MESSAGES[ClientErrorCode.REQUEST_FAILED]
  return new ApiError(
    stringValue(body.msg) || fallbackMessage || defaultMessage,
    code,
    status,
    stringValue(body.tid) || undefined,
  )
}

function readStoredToken(): string | null {
  if (typeof window === 'undefined') return null
  try {
    return localStorage.getItem(TOKEN_KEY)
  } catch {
    return null
  }
}

function createIdempotencyKey(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`
}

let accessToken: string | null = readStoredToken()

/**
 * 只持久化短期访问令牌；刷新令牌必须由后端通过 HttpOnly + Secure + SameSite Cookie 下发，
 * 前端不接触也不存储它。
 */
export function setAccessToken(token: string | null): void {
  accessToken = token
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token)
    else localStorage.removeItem(TOKEN_KEY)
  } catch {
    // 隐私模式下 localStorage 不可用时降级为内存态
  }
}

export function getAccessToken(): string | null {
  return accessToken
}

export const http = axios.create({
  baseURL,
  timeout: 15000,
  withCredentials: true,
})

http.interceptors.request.use((config) => {
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`
  }
  const method = config.method?.toUpperCase() ?? 'GET'
  if (IDEMPOTENT_METHODS.has(method) && !config.headers['Idempotency-Key']) {
    config.headers['Idempotency-Key'] = createIdempotencyKey()
  }
  return config
})

interface RetriableConfig extends AxiosRequestConfig {
  _retried?: boolean
}

let refreshInFlight: Promise<boolean> | null = null
let sessionExpiredHandler: (() => void) | null = null

/** 由 auth store 注册：刷新失败后的统一登出/重新初始化入口 */
export function setSessionExpiredHandler(handler: (() => void) | null): void {
  sessionExpiredHandler = handler
}

/** 单飞刷新：并发 401 只触发一次 /auth/refresh，其余请求等待同一结果 */
function refreshAccessToken(): Promise<boolean> {
  if (!refreshInFlight) {
    refreshInFlight = axios
      .post<ApiResponse<AuthTokens>>(`${baseURL}/auth/refresh`, null, {
        withCredentials: true,
        timeout: 10000,
      })
      .then((response) => {
        const token = response.data?.data?.accessToken
        if (!token) return false
        setAccessToken(token)
        return true
      })
      .catch(() => false)
      .finally(() => {
        refreshInFlight = null
      })
  }
  return refreshInFlight
}

http.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const config = error.config as RetriableConfig | undefined
    const status = error.response?.status
    const isAuthEndpoint = !!config?.url && /\/auth\/(login|guest|refresh)$/.test(config.url)

    if (!config || status !== 401 || config._retried || isAuthEndpoint) {
      return Promise.reject(error)
    }

    config._retried = true
    const refreshed = await refreshAccessToken()
    if (!refreshed) {
      setAccessToken(null)
      sessionExpiredHandler?.()
      return Promise.reject(error)
    }
    return http(config)
  },
)

/** 拆开 { code, msg, tid, data } 包装，非 0 视为业务失败 */
export async function unwrap<T>(call: Promise<AxiosResponse<ApiResponse<T>>>): Promise<T> {
  const response = await call
  const body = response.data
  if (!body || !('code' in body)) {
    return body as unknown as T
  }
  if (String(body.code) !== '0') {
    throw apiErrorFromPayload(body, response.status)
  }
  return ('data' in body ? body.data : undefined) as T
}

/** 统一把异常转成可展示文案，避免各页面各自判断 */
export function toErrorMessage(error: unknown): string {
  if (error instanceof ClientException) return error.message
  if (error instanceof ApiError) {
    return error.traceId
      ? `${error.message}（追踪号：${error.traceId}）`
      : error.message
  }
  if (axios.isAxiosError(error)) {
    if (!error.response) {
      return CLIENT_ERROR_MESSAGES[ClientErrorCode.CONNECT_FAILED]
    }
    const parsed = apiErrorFromPayload(
      error.response.data,
      error.response.status,
      ClientErrorCode.REQUEST_FAILED,
      `${CLIENT_ERROR_MESSAGES[ClientErrorCode.REQUEST_FAILED]}（${error.response.status}）`,
    )
    return parsed.traceId
      ? `${parsed.message}（追踪号：${parsed.traceId}）`
      : parsed.message
  }
  if (error instanceof Error && error.message) return error.message
  return CLIENT_ERROR_MESSAGES[ClientErrorCode.UNKNOWN_ERROR]
}
