import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { settingsApi } from '@/api/settings'
import { toErrorMessage } from '@/api/client'
import { LoadStatus } from '@/constants/loadStatus'
import type { SiteSetting } from '@/types/settings'

export const useSettingsStore = defineStore('settings', () => {
  const siteSettings = ref<SiteSetting[]>([])
  const userSettings = ref<Record<string, string>>({})
  const siteStatus = ref<LoadStatus>(LoadStatus.IDLE)
  const userStatus = ref<LoadStatus>(LoadStatus.IDLE)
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
    siteStatus.value = LoadStatus.LOADING
    error.value = null
    try {
      siteSettings.value = await settingsApi.listSiteSettings()
      siteStatus.value = LoadStatus.READY
    } catch (cause) {
      siteStatus.value = LoadStatus.ERROR
      error.value = toErrorMessage(cause)
    }
  }

  async function loadUser(): Promise<void> {
    userStatus.value = LoadStatus.LOADING
    try {
      userSettings.value = await settingsApi.getUserSettings()
      userStatus.value = LoadStatus.READY
    } catch {
      userStatus.value = LoadStatus.ERROR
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
