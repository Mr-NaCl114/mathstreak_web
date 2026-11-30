<script setup lang="ts">
import type { WrongQuestionStat } from '@/types/game'

defineProps<{
  items: WrongQuestionStat[]
}>()
</script>

<template>
  <section class="ms-card">
    <div class="ms-card-head">
      <h2 class="ms-card-title">错题统计</h2>
      <span class="ms-badge">{{ items.length }}</span>
    </div>

    <div v-if="items.length === 0" class="ms-empty">
      <span class="ms-empty-title">暂无数据</span>
    </div>

    <table v-else class="ms-table">
      <thead>
        <tr>
          <th>题号</th>
          <th class="num">答错</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="item in items" :key="item.questionId">
          <td class="ms-mono">{{ item.questionCode }}</td>
          <td class="num">{{ item.wrongCount }}</td>
        </tr>
      </tbody>
    </table>
  </section>
</template>

<style scoped>
.num {
  text-align: right;
  font-variant-numeric: tabular-nums;
}
</style>
