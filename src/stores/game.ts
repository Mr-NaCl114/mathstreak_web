import { ref } from 'vue'
import { defineStore } from 'pinia'
import { gameApi } from '@/api/game'
import { toErrorMessage } from '@/api/client'
import { LoadStatus } from '@/constants/loadStatus'
import type { GameState, QuestionView, WrongQuestionStat } from '@/types/game'

/** 全站挑战的只读快照。提交逻辑不在本期范围，仅提供状态与题目展示。 */
export const useGameStore = defineStore('game', () => {
  const state = ref<GameState | null>(null)
  const question = ref<QuestionView | null>(null)
  const wrongStats = ref<WrongQuestionStat[]>([])
  const status = ref<LoadStatus>(LoadStatus.IDLE)
  const error = ref<string | null>(null)

  async function load(): Promise<void> {
    status.value = LoadStatus.LOADING
    error.value = null

    const [stateResult, questionResult, statsResult] = await Promise.allSettled([
      gameApi.state(),
      gameApi.currentQuestion(),
      gameApi.wrongStats(),
    ])

    state.value = stateResult.status === 'fulfilled' ? stateResult.value : null
    question.value = questionResult.status === 'fulfilled' ? questionResult.value : null
    wrongStats.value = statsResult.status === 'fulfilled' ? statsResult.value : []

    const failed = [stateResult, questionResult, statsResult].filter(
      (result) => result.status === 'rejected',
    )

    if (failed.length === 3) {
      status.value = LoadStatus.ERROR
      const first = failed[0] as PromiseRejectedResult
      error.value = toErrorMessage(first.reason)
      return
    }

    if (failed.length > 0) {
      const first = failed[0] as PromiseRejectedResult
      error.value = toErrorMessage(first.reason)
    }

    status.value = LoadStatus.READY
  }

  return { state, question, wrongStats, status, error, load }
})
