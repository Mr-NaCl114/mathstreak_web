import { computed } from 'vue'
import { useAuthStore } from '@/stores/auth'

/**
 * 组件内鉴权的统一入口。
 * 只读取后端下发的 permissions，不做角色推导。
 */
export function usePermission() {
  const auth = useAuthStore()

  return {
    permissions: computed(() => auth.permissions),
    roleCode: computed(() => auth.roleCode),
    isGuest: computed(() => auth.isGuest),
    isAuthenticated: computed(() => auth.isAuthenticated),
    can: (code: string) => auth.can(code),
    canAny: (codes: string[]) => auth.canAny(codes),
  }
}
