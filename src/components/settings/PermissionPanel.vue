<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { permissionApi } from '@/api/permission'
import { toErrorMessage } from '@/api/client'
import RolePermissionEditor from '@/components/settings/RolePermissionEditor.vue'
import type { PermissionDefinition, RoleDefinition } from '@/types/settings'

const roles = ref<RoleDefinition[]>([])
const permissions = ref<PermissionDefinition[]>([])
const loading = ref(true)
const error = ref<string | null>(null)

onMounted(async () => {
  try {
    const [roleList, permissionList] = await Promise.all([
      permissionApi.roles(),
      permissionApi.permissions(),
    ])
    roles.value = roleList
    permissions.value = permissionList
  } catch (cause) {
    error.value = toErrorMessage(cause)
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <div class="ms-stack">
    <div v-if="error" class="ms-alert">{{ error }}</div>

    <div v-if="loading" class="ms-card">
      <div class="ms-empty">
        <span class="ms-empty-title">加载中</span>
      </div>
    </div>

    <RolePermissionEditor v-else :roles="roles" :permissions="permissions" />
  </div>
</template>
