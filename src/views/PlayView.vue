<script setup lang="ts">
import { onMounted } from 'vue'
import { useGameStore } from '@/stores/game'
import GlobalStatePanel from '@/components/play/GlobalStatePanel.vue'
import QuestionStage from '@/components/play/QuestionStage.vue'
import WrongQuestionPanel from '@/components/play/WrongQuestionPanel.vue'
import AiDock from '@/components/play/AiDock.vue'

const game = useGameStore()

onMounted(() => {
  void game.load()
})
</script>

<template>
  <div class="ms-page">
    <div class="ms-row-between">
      <h1 class="ms-page-title">全站挑战</h1>
      <button class="ms-btn ms-btn-sm" :disabled="game.status === 'loading'" @click="game.load()">
        刷新
      </button>
    </div>

    <div v-if="game.error" class="ms-alert">{{ game.error }}</div>

    <GlobalStatePanel :state="game.state" />

    <div class="ms-grid-play">
      <QuestionStage :question="game.question" :loading="game.status === 'loading'" />

      <aside class="ms-stack">
        <WrongQuestionPanel :items="game.wrongStats" />
        <AiDock />
      </aside>
    </div>
  </div>
</template>
