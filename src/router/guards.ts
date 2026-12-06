import type { Router } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

export function installGuards(router: Router): void {
  router.beforeEach(async (to) => {
    const auth = useAuthStore()

    // 首次进入先完成身份收敛（本地令牌 / 静默刷新 / 游客），避免守卫读到空状态
    if (!auth.ready) {
      await auth.bootstrap()
    }

    if (to.name === 'login' && auth.isAuthenticated) {
      return { name: 'play' }
    }

    if (to.meta.requiresAuth && !auth.isAuthenticated) {
      return { name: 'login', query: { redirect: to.fullPath } }
    }

    // 页面可见性由后端下发的 pages 决定
    if (to.meta.pageKey && !auth.canSeePage(to.meta.pageKey)) {
      return { name: 'forbidden' }
    }
    if (to.meta.pagePrefix && !auth.canSeeAnyPage(to.meta.pagePrefix)) {
      return { name: 'forbidden' }
    }

    return true
  })

  router.afterEach((to) => {
    document.title = to.meta.title ? `${to.meta.title} · Math Streak` : 'Math Streak'
  })
}
