<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const router = useRouter()
const route = useRoute()

const form = reactive({ username: '', password: '' })
const submitting = ref(false)

async function submit(): Promise<void> {
  if (!form.username || !form.password) return
  submitting.value = true
  try {
    await auth.login({ username: form.username, password: form.password })
    const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : '/play'
    await router.replace(redirect)
  } catch {
    // 错误信息由 store 暴露
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div class="login-wrap">
    <section class="ms-card login-card">
      <div class="ms-card-head">
        <h1 class="ms-card-title">登录</h1>
      </div>

      <form class="ms-card-body ms-stack" @submit.prevent="submit">
        <label class="ms-field">
          <span class="ms-label">用户名</span>
          <input v-model="form.username" class="ms-input" autocomplete="username" />
        </label>

        <label class="ms-field">
          <span class="ms-label">密码</span>
          <input
            v-model="form.password"
            class="ms-input"
            type="password"
            autocomplete="current-password"
          />
        </label>

        <div v-if="auth.error" class="ms-alert">{{ auth.error }}</div>

        <button
          class="ms-btn ms-btn-primary"
          type="submit"
          :disabled="submitting || !form.username || !form.password"
        >
          {{ submitting ? '登录中' : '登录' }}
        </button>
      </form>
    </section>
  </div>
</template>

<style scoped>
.login-wrap {
  display: flex;
  justify-content: center;
  padding: 64px var(--ms-gap-lg);
}

.login-card {
  width: 360px;
}
</style>
