<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { permissionApi } from '@/api/permission'
import { toErrorMessage } from '@/api/client'
import { PermissionEffect, PermissionScopeType } from '@/constants/settingsValues'
import type {
  PermissionDefinition,
  RoleDefinition,
  UserPermissionView,
  UserSummary,
} from '@/types/settings'

const props = defineProps<{
  roles: RoleDefinition[]
  permissions: PermissionDefinition[]
  currentUserId: string | null
}>()

const keyword = ref('')
const users = ref<UserSummary[]>([])
const total = ref(0)
const loading = ref(false)
const error = ref<string | null>(null)
const drafts = reactive<Record<string, string>>({})
const savingId = ref<string | null>(null)

const expandedId = ref<string | null>(null)
const overrides = ref<UserPermissionView[]>([])
const overridesLoading = ref(false)
const addCode = ref('')
const addEffect = ref<PermissionEffect>(PermissionEffect.GRANT)

function isSelf(user: UserSummary): boolean {
  return props.currentUserId !== null && user.id === props.currentUserId
}

async function load(): Promise<void> {
  loading.value = true
  error.value = null
  try {
    const page = await permissionApi.users(keyword.value)
    users.value = page.items
    total.value = page.total
    for (const user of page.items) {
      drafts[user.id] = user.roleCode
    }
  } catch (cause) {
    error.value = toErrorMessage(cause)
  } finally {
    loading.value = false
  }
}

async function saveRole(user: UserSummary): Promise<void> {
  savingId.value = user.id
  error.value = null
  try {
    await permissionApi.assignRole(user.id, drafts[user.id])
    await load()
  } catch (cause) {
    error.value = toErrorMessage(cause)
  } finally {
    savingId.value = null
  }
}

async function toggleOverrides(user: UserSummary): Promise<void> {
  if (expandedId.value === user.id) {
    expandedId.value = null
    return
  }
  expandedId.value = user.id
  overrides.value = []
  addCode.value = ''
  overridesLoading.value = true
  try {
    overrides.value = await permissionApi.userPermissions(user.id)
  } catch (cause) {
    error.value = toErrorMessage(cause)
  } finally {
    overridesLoading.value = false
  }
}

async function persistOverrides(userId: string, list: UserPermissionView[]): Promise<void> {
  try {
    await permissionApi.updateUserPermissions(
      userId,
      list.map((item) => ({
        permissionCode: item.permissionCode,
        effect: item.effect,
        scopeType: item.scopeType,
        scopeValue: item.scopeValue,
      })),
    )
    overrides.value = await permissionApi.userPermissions(userId)
  } catch (cause) {
    error.value = toErrorMessage(cause)
  }
}

async function addOverride(): Promise<void> {
  if (expandedId.value === null || !addCode.value) return
  const next = overrides.value
    .filter((item) => item.permissionCode !== addCode.value)
    .concat({
      permissionCode: addCode.value,
      effect: addEffect.value,
      scopeType: PermissionScopeType.GLOBAL,
      scopeValue: '',
    })
  await persistOverrides(expandedId.value, next)
  addCode.value = ''
}

async function removeOverride(code: string): Promise<void> {
  if (expandedId.value === null) return
  await persistOverrides(
    expandedId.value,
    overrides.value.filter((item) => item.permissionCode !== code),
  )
}

onMounted(() => {
  void load()
})
</script>

<template>
  <section class="ms-card">
    <div class="ms-card-head">
      <div class="ms-row">
        <h3 class="ms-card-title">用户角色</h3>
        <span class="ms-badge">{{ total }}</span>
      </div>
      <div class="ms-row">
        <input
          v-model="keyword"
          class="ms-input search"
          placeholder="用户名或昵称"
          @keyup.enter="load"
        />
        <button class="ms-btn ms-btn-sm" :disabled="loading" @click="load">查询</button>
      </div>
    </div>

    <div v-if="error" class="ms-alert user-alert">{{ error }}</div>

    <table class="ms-table">
      <thead>
        <tr>
          <th>用户</th>
          <th>昵称</th>
          <th>角色</th>
          <th class="right">操作</th>
        </tr>
      </thead>
      <tbody>
        <template v-for="user in users" :key="user.id">
          <tr>
            <td class="ms-mono">{{ user.username }}</td>
            <td>{{ user.nickname }}</td>
            <td>
              <select
                v-model="drafts[user.id]"
                class="ms-select role-select"
                :disabled="isSelf(user)"
              >
                <option v-for="role in roles" :key="role.roleCode" :value="role.roleCode">
                  {{ role.roleName }}
                </option>
              </select>
            </td>
            <td class="right actions">
              <button
                class="ms-btn ms-btn-sm"
                :disabled="isSelf(user) || savingId === user.id || drafts[user.id] === user.roleCode"
                @click="saveRole(user)"
              >
                保存角色
              </button>
              <button class="ms-btn ms-btn-sm" :disabled="isSelf(user)" @click="toggleOverrides(user)">
                权限覆盖
              </button>
            </td>
          </tr>

          <tr v-if="expandedId === user.id" class="expand-row">
            <td colspan="4">
              <div v-if="overridesLoading" class="ms-empty">
                <span class="ms-empty-title">加载中</span>
              </div>
              <div v-else class="override-panel">
                <div class="override-list">
                  <span v-if="overrides.length === 0" class="ms-empty-title">暂无覆盖</span>
                  <div v-for="item in overrides" :key="item.permissionCode" class="override-item">
                    <span class="ms-mono">{{ item.permissionCode }}</span>
                    <span
                      class="ms-badge"
                      :class="
                        item.effect === PermissionEffect.DENY
                          ? 'ms-badge-danger'
                          : 'ms-badge-success'
                      "
                    >
                      {{ item.effect }}
                    </span>
                    <button class="ms-btn ms-btn-sm ms-btn-ghost" @click="removeOverride(item.permissionCode)">
                      移除
                    </button>
                  </div>
                </div>

                <div class="override-add">
                  <select v-model="addCode" class="ms-select">
                    <option value="">选择权限</option>
                    <option v-for="perm in permissions" :key="perm.code" :value="perm.code">
                      {{ perm.name }}（{{ perm.code }}）
                    </option>
                  </select>
                  <select v-model="addEffect" class="ms-select effect-select">
                    <option :value="PermissionEffect.GRANT">GRANT</option>
                    <option :value="PermissionEffect.DENY">DENY</option>
                  </select>
                  <button class="ms-btn ms-btn-sm" :disabled="!addCode" @click="addOverride">添加</button>
                </div>
              </div>
            </td>
          </tr>
        </template>
      </tbody>
    </table>

    <div v-if="!loading && users.length === 0" class="ms-empty">
      <span class="ms-empty-title">暂无用户</span>
    </div>
  </section>
</template>

<style scoped>
.search {
  width: 180px;
}

.user-alert {
  margin: 12px 16px 0;
}

.role-select {
  width: 150px;
}

.right {
  text-align: right;
}

.actions {
  display: flex;
  gap: 8px;
  justify-content: flex-end;
}

.expand-row td {
  background: var(--ms-surface-muted);
}

.override-panel {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 6px 0;
}

.override-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
}

.override-item {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 4px 8px;
  border: 1px solid var(--ms-border);
  border-radius: var(--ms-radius-sm);
  background: var(--ms-surface);
}

.override-add {
  display: flex;
  gap: 8px;
  align-items: center;
}

.effect-select {
  width: 96px;
}
</style>
