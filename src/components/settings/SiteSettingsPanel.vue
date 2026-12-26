<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { useSettingsStore } from '@/stores/settings'
import { SETTING_GROUP_LABEL, labelOf } from '@/constants/dict'
import { LoadStatus } from '@/constants/loadStatus'
import { SettingValueType } from '@/constants/settingsValues'
import type { SiteSetting } from '@/types/settings'

const store = useSettingsStore()
const drafts = reactive<Record<string, string>>({})
const savingKey = ref<string | null>(null)
const savedKey = ref<string | null>(null)

function isBool(item: SiteSetting): boolean {
  return item.valueType === SettingValueType.BOOL
}

function isSecret(item: SiteSetting): boolean {
  return item.valueType === SettingValueType.SECRET
}

function displayType(item: SiteSetting): string {
  return item.valueType
}

async function reload(): Promise<void> {
  await store.loadSite()
  for (const item of store.siteSettings) {
    drafts[item.key] = item.value
  }
}

async function save(key: string): Promise<void> {
  savingKey.value = key
  savedKey.value = null
  try {
    await store.saveSite(key, drafts[key] ?? '')
    savedKey.value = key
  } catch {
    // 错误已由 store 记录
  } finally {
    savingKey.value = null
  }
}

onMounted(() => {
  void reload()
})
</script>

<template>
  <div class="ms-stack">
    <div class="ms-row-between">
      <h3 class="ms-page-title">站点设置</h3>
      <button
        class="ms-btn ms-btn-sm"
        :disabled="store.siteStatus === LoadStatus.LOADING"
        @click="reload"
      >
        重新加载
      </button>
    </div>

    <div v-if="store.error" class="ms-alert">{{ store.error }}</div>

    <div v-if="store.siteStatus === LoadStatus.LOADING" class="ms-card">
      <div class="ms-empty"><span class="ms-empty-title">加载中</span></div>
    </div>

    <div v-else-if="store.siteSettings.length === 0" class="ms-card">
      <div class="ms-empty"><span class="ms-empty-title">暂无配置</span></div>
    </div>

    <section v-for="group in store.siteGroups" :key="group.group" class="ms-card">
      <div class="ms-card-head">
        <h4 class="ms-card-title">{{ labelOf(SETTING_GROUP_LABEL, group.group) }}</h4>
        <span class="ms-badge">{{ group.items.length }}</span>
      </div>

      <table class="ms-table">
        <thead>
          <tr>
            <th>配置项</th>
            <th>类型</th>
            <th>值</th>
            <th class="action-col"></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in group.items" :key="item.key">
            <td>
              <div class="key">{{ item.key }}</div>
              <div v-if="item.description" class="desc">{{ item.description }}</div>
            </td>
            <td><span class="ms-badge">{{ displayType(item) }}</span></td>
            <td>
              <select v-if="isBool(item)" v-model="drafts[item.key]" class="ms-select cell-input">
                <option value="true">开启</option>
                <option value="false">关闭</option>
              </select>
              <input
                v-else
                v-model="drafts[item.key]"
                class="ms-input cell-input"
                :type="isSecret(item) ? 'password' : 'text'"
                :placeholder="isSecret(item) && item.value ? '已配置' : ''"
              />
            </td>
            <td class="action-col">
              <button
                class="ms-btn ms-btn-sm"
                :disabled="store.saving || savingKey === item.key"
                @click="save(item.key)"
              >
                {{ savingKey === item.key ? '保存中' : savedKey === item.key ? '已保存' : '保存' }}
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </section>
  </div>
</template>

<style scoped>
.key {
  font-family: var(--ms-mono);
  font-size: 12px;
}

.desc {
  margin-top: 2px;
  font-size: 12px;
  color: var(--ms-text-muted);
}

.cell-input {
  width: 220px;
}

.action-col {
  width: 96px;
  text-align: right;
}
</style>
