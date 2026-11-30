<script setup lang="ts">
import type { GameState } from '@/types/game'
import { GAME_STATUS_LABEL } from '@/constants/dict'

defineProps<{
  state: GameState | null
}>()

function value(input: number | undefined): string {
  return input === undefined ? '—' : String(input)
}
</script>

<template>
  <section class="ms-card">
    <div class="ms-card-head">
      <h2 class="ms-card-title">全站状态</h2>
      <span
        v-if="state"
        class="ms-badge"
        :class="state.status === 'ACTIVE' ? 'ms-badge-success' : 'ms-badge'"
      >
        {{ GAME_STATUS_LABEL[state.status] ?? state.status }}
      </span>
      <span v-else class="ms-badge">未连接</span>
    </div>

    <div class="ms-card-body">
      <dl class="metrics">
        <div class="metric">
          <dt>生命</dt>
          <dd>{{ value(state?.life) }}</dd>
        </div>
        <div class="metric">
          <dt>连胜</dt>
          <dd>{{ value(state?.streak) }}</dd>
        </div>
        <div class="metric">
          <dt>最高连胜</dt>
          <dd>{{ value(state?.maxStreak) }}</dd>
        </div>
        <div class="metric">
          <dt>在线答题</dt>
          <dd>{{ value(state?.activeAnswerers) }}</dd>
        </div>
      </dl>

      <div class="meta">
        <span class="ms-mono">轮次 {{ state?.roundId ?? '—' }}</span>
        <span class="ms-mono">版本 {{ state?.stateVersion ?? '—' }}</span>
      </div>
    </div>
  </section>
</template>

<style scoped>
.metrics {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: var(--ms-gap-sm);
  margin: 0;
}

.metric {
  padding: 10px;
  border-radius: var(--ms-radius-sm);
  background: var(--ms-surface-muted);
}

.metric dt {
  font-size: 12px;
  color: var(--ms-text-muted);
}

.metric dd {
  margin: 2px 0 0;
  font-size: 20px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}

.meta {
  display: flex;
  gap: var(--ms-gap);
  margin-top: 12px;
  color: var(--ms-text-muted);
}
</style>
