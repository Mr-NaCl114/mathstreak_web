<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import RoleBadge from '@/components/auth/RoleBadge.vue'

const auth = useAuthStore()
const router = useRouter()

/** 导航项与后端页面标识的对应关系；是否显示由 pages 决定 */
const NAV_ITEMS = [
  { name: 'play', title: '答题', pageKey: 'play' },
  { name: 'ai-chat', title: 'AI 对话', authOnly: 'authenticated' },
  { name: 'settings', title: '设置', pagePrefix: 'settings' },
] as const

const visibleNav = computed(() =>
  NAV_ITEMS.filter((item) => {
    if ('pageKey' in item) return auth.canSeePage(item.pageKey)
    if ('pagePrefix' in item) return auth.canSeeAnyPage(item.pagePrefix)
    return auth.isAuthenticated
  }),
)

function goLogin(): void {
  void router.push({ name: 'login' })
}

async function handleLogout(): Promise<void> {
  await auth.logout()
  void router.push({ name: 'play' })
}
</script>

<template>
  <div class="shell">
    <header class="shell-header">
      <div class="shell-brand">
        <span class="brand-mark">∑</span>
        <span class="brand-name">Math Streak</span>
      </div>

      <nav class="shell-nav">
        <RouterLink
          v-for="item in visibleNav"
          :key="item.name"
          class="nav-item"
          :to="{ name: item.name }"
        >
          {{ item.title }}
        </RouterLink>
      </nav>

      <div class="shell-account">
        <RoleBadge />
        <button v-if="auth.isGuest" class="ms-btn ms-btn-sm" @click="goLogin">登录</button>
        <button v-else class="ms-btn ms-btn-sm ms-btn-ghost" @click="handleLogout">退出</button>
      </div>
    </header>

    <main class="shell-main">
      <slot />
    </main>
  </div>
</template>

<style scoped>
.shell {
  min-height: 100%;
  display: flex;
  flex-direction: column;
}

.shell-header {
  position: sticky;
  top: 0;
  z-index: 10;
  display: flex;
  align-items: center;
  gap: var(--ms-gap-lg);
  height: 56px;
  padding: 0 var(--ms-gap-lg);
  background: var(--ms-surface);
  border-bottom: 1px solid var(--ms-border);
}

.shell-brand {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 600;
}

.brand-mark {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  border-radius: 6px;
  background: var(--ms-accent);
  color: #fff;
  font-size: 14px;
}

.brand-name {
  letter-spacing: 0.2px;
}

.shell-nav {
  display: flex;
  gap: 4px;
}

.nav-item {
  padding: 6px 12px;
  border-radius: var(--ms-radius-sm);
  color: var(--ms-text-secondary);
  font-size: 13px;
}

.nav-item:hover {
  background: var(--ms-surface-muted);
  color: var(--ms-text);
}

.nav-item.router-link-active {
  background: var(--ms-accent-soft);
  color: var(--ms-accent);
  font-weight: 500;
}

.shell-account {
  margin-left: auto;
  display: flex;
  align-items: center;
  gap: 8px;
}

.shell-main {
  flex: 1;
}
</style>
