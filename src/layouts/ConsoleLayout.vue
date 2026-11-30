<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import RoleBadge from '@/components/auth/RoleBadge.vue'

const auth = useAuthStore()
const router = useRouter()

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
        <RouterLink class="nav-item" :to="{ name: 'play' }">答题</RouterLink>
        <RouterLink class="nav-item" :to="{ name: 'settings' }">设置</RouterLink>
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
