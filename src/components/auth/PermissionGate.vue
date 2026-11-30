<script setup lang="ts">
import { computed } from 'vue'
import { useAuthStore } from '@/stores/auth'

const props = defineProps<{
  /** 单个权限码或"任一满足" */
  permission?: string | string[]
}>()

const auth = useAuthStore()

const allowed = computed(() => {
  if (!props.permission) return true
  const required = Array.isArray(props.permission) ? props.permission : [props.permission]
  return auth.canAny(required)
})
</script>

<template>
  <slot v-if="allowed" />
  <slot v-else name="fallback" />
</template>
