<script setup lang="ts">
import { computed, ref } from 'vue'
import { useAuthStore } from '@/stores/auth'
import AccountPanel from '@/components/settings/AccountPanel.vue'
import PermissionPanel from '@/components/settings/PermissionPanel.vue'
import UsersPanel from '@/components/settings/UsersPanel.vue'

type TabKey = 'account' | 'site' | 'roles' | 'users'

/** 页签与后端页面标识的对应关系；是否出现完全由 pages 决定 */
const TAB_PAGE: Record<TabKey, string> = {
  account: 'settings.account',
  site: 'settings.site',
  roles: 'settings.roles',
  users: 'settings.users',
}

/** 站点设置依赖 base 模块的 /api/admin/settings，后端尚未实现：保留页签但禁用 */
const DISABLED_TABS: TabKey[] = ['site']

const auth = useAuthStore()
const active = ref<TabKey>('account')

const tabs = computed(() =>
  (Object.keys(TAB_PAGE) as TabKey[])
    .map((key) => ({
      key,
      pageKey: TAB_PAGE[key],
      label: auth.pageByKey(TAB_PAGE[key])?.name ?? key,
      sortOrder: auth.pageByKey(TAB_PAGE[key])?.sortOrder ?? 0,
      disabled: DISABLED_TABS.includes(key),
    }))
    .filter((tab) => auth.canSeePage(tab.pageKey))
    .sort((a, b) => a.sortOrder - b.sortOrder),
)

const enabledTabs = computed(() => tabs.value.filter((tab) => !tab.disabled))

const current = computed<TabKey | null>(() => {
  const picked = enabledTabs.value.find((tab) => tab.key === active.value)
  return picked ? picked.key : (enabledTabs.value[0]?.key ?? null)
})
</script>

<template>
  <div class="ms-page">
    <h1 class="ms-page-title">设置</h1>

    <nav class="tabs">
      <button
        v-for="tab in tabs"
        :key="tab.key"
        class="tab"
        :class="{ active: current === tab.key }"
        :disabled="tab.disabled"
        :title="tab.disabled ? '后端尚未实现，暂不可用' : undefined"
        @click="active = tab.key"
      >
        {{ tab.label }}
      </button>
    </nav>

    <div v-if="current === null" class="ms-card">
      <div class="ms-empty">
        <span class="ms-empty-title">当前身份没有可用的设置页</span>
      </div>
    </div>

    <AccountPanel v-else-if="current === 'account'" />
    <PermissionPanel v-else-if="current === 'roles'" />
    <UsersPanel v-else-if="current === 'users'" />
  </div>
</template>

<style scoped>
.tabs {
  display: flex;
  gap: 4px;
  padding: 4px;
  width: fit-content;
  border: 1px solid var(--ms-border);
  border-radius: var(--ms-radius);
  background: var(--ms-surface);
}

.tab {
  height: 30px;
  padding: 0 16px;
  border: none;
  border-radius: var(--ms-radius-sm);
  background: transparent;
  color: var(--ms-text-secondary);
  font-size: 13px;
}

.tab:hover:not(:disabled) {
  background: var(--ms-surface-muted);
}

.tab:disabled {
  color: var(--ms-text-muted);
  cursor: not-allowed;
}

.tab.active {
  background: var(--ms-accent-soft);
  color: var(--ms-accent);
  font-weight: 500;
}
</style>
