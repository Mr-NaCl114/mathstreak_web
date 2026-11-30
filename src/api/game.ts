import { http, unwrap } from '@/api/client'
import type { GameState, QuestionView, WrongQuestionStat } from '@/types/game'

export const gameApi = {
  state: () => unwrap<GameState>(http.get('/game/state')),

  /** 当前题目只返回公开字段，答案与判题参数由后端保留 */
  currentQuestion: () => unwrap<QuestionView | null>(http.get('/game/current-question')),

  wrongStats: () => unwrap<WrongQuestionStat[]>(http.get('/statistics/wrong-questions')),
}
