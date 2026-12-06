import { computed } from 'vue'
import { useAuthStore } from '@/stores/auth'

/**
 * 组件内鉴权的统一入口。
 * 可见性看后端下发的 pages；can / canAny 只在系统管理员拿到 API 清单时有意义。
 */
export function usePermission() {
  const auth = useAuthStore()

  return {
    pages: computed(() => auth.pages),
    permissions: computed(() => auth.permissions),
    roleCode: computed(() => auth.roleCode),
    isGuest: computed(() => auth.isGuest),
    isAuthenticated: computed(() => auth.isAuthenticated),
    canSeePage: (pageKey: string) => auth.canSeePage(pageKey),
    canSeeAnyPage: (prefix: string) => auth.canSeeAnyPage(prefix),
    can: (code: string) => auth.can(code),
    canAny: (codes: string[]) => auth.canAny(codes),
  }
}
