<script setup lang="ts">
import { computed } from 'vue'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()

const label = computed(() => {
  if (!auth.user) return '未连接'
  return auth.user.roleName || auth.user.roleCode
})

const tone = computed(() => {
  if (!auth.user) return 'ms-badge'
  return auth.isGuest ? 'ms-badge' : 'ms-badge-accent'
})
</script>

<template>
  <span class="ms-badge" :class="tone">{{ label }}</span>
</template>
