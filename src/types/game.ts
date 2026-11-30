export type GameStatus = 'WAITING' | 'ACTIVE' | 'GAME_OVER'
export type QuestionType = 'CHOICE' | 'FILL_BLANK'

export interface GameState {
  sessionId: string
  roundId: string
  questionId: string | null
  life: number
  streak: number
  maxStreak: number
  status: GameStatus
  educationStage: string | null
  difficulty: string | null
  stateVersion: number
  updatedAt: string
  activeAnswerers: number
}

export interface QuestionOption {
  id: number
  optionKey: string
  content: string
}

/** 答题视角的题目，绝不包含答案与判题参数 */
export interface QuestionView {
  id: number
  code: string
  type: QuestionType
  stem: string
  educationStage: string
  difficulty: string
  options: QuestionOption[]
}

export interface WrongQuestionStat {
  questionId: number
  questionCode: string
  wrongCount: number
}
