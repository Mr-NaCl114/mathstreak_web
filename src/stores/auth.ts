import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { authApi } from '@/api/auth'
import {
  getAccessToken,
  setAccessToken,
  setSessionExpiredHandler,
  toErrorMessage,
} from '@/api/client'
import type { AuthUser, LoginPayload, PageView } from '@/types/auth'

/**
 * 前端鉴权中枢。
 * 可见页面完全来自后端 /users/me 的 pages，前端不做角色推导。
 */
export const useAuthStore = defineStore('auth', () => {
  const user = ref<AuthUser | null>(null)
  const ready = ref(false)
  const busy = ref(false)
  const error = ref<string | null>(null)

  const pages = computed<PageView[]>(() => user.value?.pages ?? [])
  const pageKeys = computed(() => pages.value.map((page) => page.pageKey))

  /** 可执行 API 权限码：只有系统管理员会拿到，其余角色为空 */
  const permissions = computed(() => user.value?.permissions ?? [])
  const isGuest = computed(() => !user.value || user.value.guest)
  const isAuthenticated = computed(() => !!user.value && !user.value.guest)
  const roleCode = computed(() => user.value?.roleCode ?? 'GUEST')

  function canSeePage(pageKey: string): boolean {
    return pageKeys.value.includes(pageKey)
  }

  /** 容器页判定：自身或任意子页面可见即视为可见，如 settings 与 settings.roles */
  function canSeeAnyPage(prefix: string): boolean {
    return pageKeys.value.some((key) => key === prefix || key.startsWith(`${prefix}.`))
  }

  function pageByKey(pageKey: string): PageView | undefined {
    return pages.value.find((page) => page.pageKey === pageKey)
  }

  function can(code: string): boolean {
    return permissions.value.includes(code)
  }

  function canAny(codes: string[]): boolean {
    return codes.some((code) => can(code))
  }

  async function loadMe(): Promise<AuthUser> {
    const me = await authApi.me()
    user.value = me
    return me
  }

  /** 启动流程：本地令牌 -> 静默刷新 -> 游客初始化，任一步成功即收敛 */
  async function bootstrap(): Promise<void> {
    if (ready.value) return
    busy.value = true
    error.value = null
    try {
      if (getAccessToken()) {
        try {
          await loadMe()
          return
        } catch {
          setAccessToken(null)
        }
      }

      try {
        await authApi.refresh()
        await loadMe()
        return
      } catch {
        // 没有可用的刷新令牌，继续走游客
      }

      try {
        const tokens = await authApi.guest()
        setAccessToken(tokens.accessToken)
        await loadMe()
      } catch (cause) {
        error.value = toErrorMessage(cause)
      }
    } finally {
      ready.value = true
      busy.value = false
    }
  }

  async function login(payload: LoginPayload): Promise<void> {
    busy.value = true
    error.value = null
    try {
      const tokens = await authApi.login(payload)
      setAccessToken(tokens.accessToken)
      await loadMe()
    } catch (cause) {
      error.value = toErrorMessage(cause)
      throw cause
    } finally {
      busy.value = false
    }
  }

  async function logout(): Promise<void> {
    try {
      await authApi.logout()
    } catch {
      // 登出失败不阻塞本地状态清理
    }
    setAccessToken(null)
    user.value = null
    try {
      const tokens = await authApi.guest()
      setAccessToken(tokens.accessToken)
      await loadMe()
    } catch {
      // 后端不可用时保持未登录态
    }
  }

  function clear(): void {
    setAccessToken(null)
    user.value = null
  }

  // 刷新失败时由请求层回调，统一清理会话
  setSessionExpiredHandler(clear)

  return {
    user,
    ready,
    busy,
    error,
    pages,
    pageKeys,
    permissions,
    isGuest,
    isAuthenticated,
    roleCode,
    canSeePage,
    canSeeAnyPage,
    pageByKey,
    can,
    canAny,
    bootstrap,
    login,
    logout,
    clear,
  }
})
