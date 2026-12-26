<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { permissionApi } from '@/api/permission'
import { toErrorMessage } from '@/api/client'
import { MODULE_LABEL, labelOf } from '@/constants/dict'
import { RiskLevel } from '@/constants/settingsValues'
import type { PermissionDefinition, RoleDefinition } from '@/types/settings'

const props = defineProps<{
  roles: RoleDefinition[]
  permissions: PermissionDefinition[]
}>()

const selectedRole = ref<string>('')
const own = ref<string[]>([])
const effective = ref<string[]>([])
const loading = ref(false)
const saving = ref(false)
const error = ref<string | null>(null)
const saved = ref(false)

const currentRole = computed(() => props.roles.find((r) => r.roleCode === selectedRole.value))
const readOnly = computed(() => selectedRole.value === 'SYSTEM_ADMIN')

const grouped = computed(() => {
  const map = new Map<string, PermissionDefinition[]>()
  for (const item of props.permissions) {
    const list = map.get(item.module) ?? []
    list.push(item)
    map.set(item.module, list)
  }
  return [...map.entries()].map(([module, items]) => ({ module, items }))
})

function isOwned(code: string): boolean {
  return own.value.includes(code)
}

function isInherited(code: string): boolean {
  return !isOwned(code) && effective.value.includes(code)
}

function toggle(code: string): void {
  if (readOnly.value) return
  saved.value = false
  const index = own.value.indexOf(code)
  if (index >= 0) own.value.splice(index, 1)
  else own.value.push(code)
}

async function loadRole(roleCode: string): Promise<void> {
  if (!roleCode) return
  loading.value = true
  error.value = null
  saved.value = false
  try {
    const view = await permissionApi.rolePermissions(roleCode)
    own.value = [...view.own]
    effective.value = [...view.effective]
  } catch (cause) {
    error.value = toErrorMessage(cause)
  } finally {
    loading.value = false
  }
}

async function save(): Promise<void> {
  if (readOnly.value) return
  saving.value = true
  error.value = null
  try {
    await permissionApi.updateRolePermissions(selectedRole.value, own.value)
    await loadRole(selectedRole.value)
    saved.value = true
  } catch (cause) {
    error.value = toErrorMessage(cause)
  } finally {
    saving.value = false
  }
}

watch(
  () => props.roles,
  (roles) => {
    if (!selectedRole.value && roles.length > 0) {
      selectedRole.value = roles[0].roleCode
    }
  },
  { immediate: true },
)

watch(selectedRole, (roleCode) => {
  void loadRole(roleCode)
})
</script>

<template>
  <div class="role-layout">
    <aside class="ms-card role-list">
      <div class="ms-card-head">
        <h3 class="ms-card-title">角色</h3>
      </div>
      <button
        v-for="role in roles"
        :key="role.roleCode"
        class="role-item"
        :class="{ active: role.roleCode === selectedRole }"
        @click="selectedRole = role.roleCode"
      >
        <span class="role-name">{{ role.roleName }}</span>
        <span class="ms-mono role-level">L{{ role.roleLevel }}</span>
      </button>
    </aside>

    <section class="ms-card matrix">
      <div class="ms-card-head">
        <div class="ms-row">
          <h3 class="ms-card-title">{{ currentRole?.roleName ?? '角色权限' }}</h3>
          <span class="ms-badge">{{ own.length }} 直接授权</span>
          <span class="ms-badge ms-badge-accent">{{ effective.length }} 生效</span>
        </div>
        <div class="ms-row">
          <button class="ms-btn ms-btn-sm" :disabled="loading" @click="loadRole(selectedRole)">
            重置
          </button>
          <button
            class="ms-btn ms-btn-sm ms-btn-primary"
            :disabled="saving || loading || readOnly"
            @click="save"
          >
            {{ saving ? '保存中' : saved ? '已保存' : '保存' }}
          </button>
        </div>
      </div>

      <div v-if="error" class="ms-alert matrix-alert">{{ error }}</div>
      <div v-if="readOnly" class="ms-alert ms-alert-muted matrix-alert">
        系统管理员权限由内置规则固定，不可在此修改
      </div>

      <div class="matrix-body" :class="{ readonly: readOnly }">
        <div v-for="group in grouped" :key="group.module" class="group">
          <div class="group-title">{{ labelOf(MODULE_LABEL, group.module) }}</div>
          <label v-for="item in group.items" :key="item.code" class="perm-row">
            <input
              type="checkbox"
              :checked="isOwned(item.code)"
              :disabled="readOnly"
              @change="toggle(item.code)"
            />
            <span class="perm-name">{{ item.name }}</span>
            <span class="ms-mono perm-code">{{ item.code }}</span>
            <span v-if="isInherited(item.code)" class="ms-badge">继承</span>
            <span
              v-if="item.riskLevel === RiskLevel.HIGH"
              class="ms-badge ms-badge-danger"
            >高</span>
            <span v-if="item.requiresApproval" class="ms-badge ms-badge-warning">审批</span>
          </label>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.role-layout {
  display: grid;
  grid-template-columns: 220px minmax(0, 1fr);
  gap: var(--ms-gap);
  align-items: start;
}

.role-list {
  padding-bottom: 6px;
}

.role-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: calc(100% - 12px);
  margin: 4px 6px;
  padding: 8px 10px;
  border: none;
  border-radius: var(--ms-radius-sm);
  background: transparent;
  color: var(--ms-text-secondary);
  text-align: left;
}

.role-item:hover {
  background: var(--ms-surface-muted);
}

.role-item.active {
  background: var(--ms-accent-soft);
  color: var(--ms-accent);
}

.role-name {
  font-size: 13px;
  font-weight: 500;
}

.role-level {
  color: var(--ms-text-muted);
}

.matrix-alert {
  margin: 12px 16px 0;
}

.matrix-body {
  padding: 8px 16px 16px;
  max-height: 560px;
  overflow: auto;
}

.matrix-body.readonly {
  opacity: 0.72;
}

.group-title {
  margin: 14px 0 4px;
  font-size: 12px;
  color: var(--ms-text-muted);
}

.perm-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 7px 4px;
  border-bottom: 1px solid var(--ms-border);
  cursor: pointer;
}

.perm-row:last-child {
  border-bottom: none;
}

.perm-name {
  font-size: 13px;
}

.perm-code {
  margin-left: auto;
  color: var(--ms-text-muted);
}

@media (max-width: 900px) {
  .role-layout {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
