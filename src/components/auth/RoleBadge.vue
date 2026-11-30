<script setup lang="ts">
import { computed } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { ROLE_LABEL } from '@/constants/roles'

const auth = useAuthStore()

const label = computed(() => {
  if (!auth.user) return '未连接'
  return ROLE_LABEL[auth.user.roleCode] ?? auth.user.roleName
})

const tone = computed(() => {
  if (!auth.user) return 'ms-badge'
  return auth.isGuest ? 'ms-badge' : 'ms-badge-accent'
})
</script>

<template>
  <span class="ms-badge" :class="tone">{{ label }}</span>
</template>
