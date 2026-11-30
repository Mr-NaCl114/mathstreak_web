<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { ROLE_LABEL } from '@/constants/roles'

const auth = useAuthStore()
const router = useRouter()

const identity = computed(() => auth.user)

function goLogin(): void {
  void router.push({ name: 'login' })
}
</script>

<template>
  <div class="ms-stack">
    <section class="ms-card">
      <div class="ms-card-head">
        <h2 class="ms-card-title">当前身份</h2>
        <span class="ms-badge" :class="auth.isGuest ? '' : 'ms-badge-accent'">
          {{ identity ? ROLE_LABEL[identity.roleCode] : '未连接' }}
        </span>
      </div>

      <div class="ms-card-body">
        <dl class="info">
          <div>
            <dt>昵称</dt>
            <dd>{{ identity?.nickname || '—' }}</dd>
          </div>
          <div>
            <dt>用户 ID</dt>
            <dd class="ms-mono">{{ identity?.id ?? '—' }}</dd>
          </div>
          <div>
            <dt>权限版本</dt>
            <dd class="ms-mono">{{ identity?.permissionVersion ?? '—' }}</dd>
          </div>
          <div>
            <dt>权限数量</dt>
            <dd>{{ auth.permissions.length }}</dd>
          </div>
        </dl>

        <div class="actions">
          <button v-if="auth.isGuest" class="ms-btn ms-btn-primary ms-btn-sm" @click="goLogin">
            登录
          </button>
          <button v-else class="ms-btn ms-btn-sm" @click="auth.logout()">退出登录</button>
        </div>
      </div>
    </section>

    <section class="ms-card">
      <div class="ms-card-head">
        <h2 class="ms-card-title">个人偏好</h2>
      </div>
      <div class="ms-card-body prefs">
        <label class="ms-field">
          <span class="ms-label">字号</span>
          <select class="ms-select" disabled>
            <option>标准</option>
          </select>
        </label>
        <label class="ms-field">
          <span class="ms-label">主题</span>
          <select class="ms-select" disabled>
            <option>浅色</option>
          </select>
        </label>
      </div>
    </section>
  </div>
</template>

<style scoped>
.info {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: var(--ms-gap-sm);
  margin: 0;
}

.info dt {
  font-size: 12px;
  color: var(--ms-text-muted);
}

.info dd {
  margin: 2px 0 0;
  font-weight: 500;
}

.actions {
  margin-top: var(--ms-gap);
  display: flex;
  justify-content: flex-end;
}

.prefs {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 220px));
  gap: var(--ms-gap);
}
</style>
