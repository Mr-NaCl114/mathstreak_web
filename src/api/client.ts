import axios, { AxiosError, type AxiosRequestConfig, type AxiosResponse } from 'axios'
import type { ApiResponse } from '@/types/common'
import type { AuthTokens } from '@/types/auth'

const baseURL: string = import.meta.env.VITE_API_BASE ?? '/api'
const TOKEN_KEY = 'ms.access_token'

export class ApiError extends Error {
  readonly code: string
  readonly status?: number

  constructor(message: string, code = 'CLIENT_ERROR', status?: number) {
    super(message)
    this.name = 'ApiError'
    this.code = code
    this.status = status
  }
}

function readStoredToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY)
  } catch {
    return null
  }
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
  if (!body || typeof body.code !== 'string') {
    return body as unknown as T
  }
  if (body.code !== '0') {
    throw new ApiError(body.msg || '请求失败', body.code, response.status)
  }
  return body.data
}

/** 统一把异常转成可展示文案，避免各页面各自判断 */
export function toErrorMessage(error: unknown): string {
  if (error instanceof ApiError) return error.message
  if (axios.isAxiosError(error)) {
    if (!error.response) return '无法连接到服务'
    const body = error.response.data as Partial<ApiResponse<unknown>> | undefined
    if (body && typeof body.msg === 'string' && body.msg) return body.msg
    return `请求失败（${error.response.status}）`
  }
  return error instanceof Error ? error.message : '未知错误'
}
