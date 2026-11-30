<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import PermissionGate from '@/components/auth/PermissionGate.vue'

const auth = useAuthStore()
const router = useRouter()
</script>

<template>
  <section class="ms-card">
    <div class="ms-card-head">
      <h2 class="ms-card-title">AI 辅助</h2>
      <span v-if="auth.isGuest" class="ms-badge">受限</span>
    </div>

    <div v-if="auth.isGuest" class="ms-card-body locked">
      <span class="ms-empty-title">登录后可用</span>
      <button class="ms-btn ms-btn-sm" @click="router.push({ name: 'login' })">登录</button>
    </div>

    <PermissionGate v-else permission="AI_SOLUTION_USE">
      <div class="ms-card-body actions">
        <button class="ms-btn" disabled>AI 解题</button>
        <button class="ms-btn" disabled>数学草稿</button>
      </div>
      <template #fallback>
        <div class="ms-empty">
          <span class="ms-empty-title">无可用权限</span>
        </div>
      </template>
    </PermissionGate>
  </section>
</template>

<style scoped>
.locked {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.actions {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--ms-gap-sm);
}
</style>
