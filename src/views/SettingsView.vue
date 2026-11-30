<script setup lang="ts">
import { computed, ref } from 'vue'
import { useAuthStore } from '@/stores/auth'
import AccountPanel from '@/components/settings/AccountPanel.vue'
import SiteSettingsPanel from '@/components/settings/SiteSettingsPanel.vue'
import PermissionPanel from '@/components/settings/PermissionPanel.vue'

type TabKey = 'account' | 'site' | 'permission'

const auth = useAuthStore()
const active = ref<TabKey>('account')

const tabs = computed<{ key: TabKey; label: string }[]>(() => {
  const list: { key: TabKey; label: string }[] = [{ key: 'account', label: '账号' }]
  if (auth.can('SETTINGS_SITE_MANAGE')) list.push({ key: 'site', label: '站点' })
  if (auth.can('PERMISSION_MANAGE')) list.push({ key: 'permission', label: '权限' })
  return list
})

const current = computed<TabKey>(() =>
  tabs.value.some((tab) => tab.key === active.value) ? active.value : 'account',
)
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
        @click="active = tab.key"
      >
        {{ tab.label }}
      </button>
    </nav>

    <AccountPanel v-if="current === 'account'" />
    <SiteSettingsPanel v-else-if="current === 'site'" />
    <PermissionPanel v-else />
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

.tab:hover {
  background: var(--ms-surface-muted);
}

.tab.active {
  background: var(--ms-accent-soft);
  color: var(--ms-accent);
  font-weight: 500;
}
</style>
