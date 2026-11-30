import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { settingsApi } from '@/api/settings'
import { toErrorMessage } from '@/api/client'
import type { SiteSetting } from '@/types/settings'
import type { LoadStatus } from '@/stores/game'

export const useSettingsStore = defineStore('settings', () => {
  const siteSettings = ref<SiteSetting[]>([])
  const userSettings = ref<Record<string, string>>({})
  const siteStatus = ref<LoadStatus>('idle')
  const userStatus = ref<LoadStatus>('idle')
  const saving = ref(false)
  const error = ref<string | null>(null)

  const siteGroups = computed(() => {
    const groups = new Map<string, SiteSetting[]>()
    for (const item of siteSettings.value) {
      const list = groups.get(item.group) ?? []
      list.push(item)
      groups.set(item.group, list)
    }
    return [...groups.entries()].map(([group, items]) => ({ group, items }))
  })

  async function loadSite(): Promise<void> {
    siteStatus.value = 'loading'
    error.value = null
    try {
      siteSettings.value = await settingsApi.listSiteSettings()
      siteStatus.value = 'ready'
    } catch (cause) {
      siteStatus.value = 'error'
      error.value = toErrorMessage(cause)
    }
  }

  async function loadUser(): Promise<void> {
    userStatus.value = 'loading'
    try {
      userSettings.value = await settingsApi.getUserSettings()
      userStatus.value = 'ready'
    } catch {
      userStatus.value = 'error'
    }
  }

  async function saveSite(key: string, value: string): Promise<void> {
    saving.value = true
    error.value = null
    try {
      await settingsApi.saveSiteSetting(key, value)
      const target = siteSettings.value.find((item) => item.key === key)
      if (target) target.value = value
    } catch (cause) {
      error.value = toErrorMessage(cause)
      throw cause
    } finally {
      saving.value = false
    }
  }

  async function saveUser(patch: Record<string, string>): Promise<void> {
    saving.value = true
    try {
      await settingsApi.saveUserSettings(patch)
      userSettings.value = { ...userSettings.value, ...patch }
    } finally {
      saving.value = false
    }
  }

  return {
    siteSettings,
    userSettings,
    siteStatus,
    userStatus,
    saving,
    error,
    siteGroups,
    loadSite,
    loadUser,
    saveSite,
    saveUser,
  }
})
