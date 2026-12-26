export const GameStatus = {
  WAITING: 'WAITING',
  ACTIVE: 'ACTIVE',
  GAME_OVER: 'GAME_OVER',
} as const

export type GameStatus = (typeof GameStatus)[keyof typeof GameStatus]

export const QuestionType = {
  CHOICE: 'CHOICE',
  FILL_BLANK: 'FILL_BLANK',
} as const

export type QuestionType = (typeof QuestionType)[keyof typeof QuestionType]

export const EducationStage = {
  PRIMARY: 'PRIMARY',
  JUNIOR_HIGH: 'JUNIOR_HIGH',
  SENIOR_HIGH: 'SENIOR_HIGH',
  UNIVERSITY: 'UNIVERSITY',
} as const

export type EducationStage = (typeof EducationStage)[keyof typeof EducationStage]

export const Difficulty = {
  EASY: 'EASY',
  MEDIUM: 'MEDIUM',
  HARD: 'HARD',
  EXPERT: 'EXPERT',
} as const

export type Difficulty = (typeof Difficulty)[keyof typeof Difficulty]

export interface GameState {
  sessionId: string
  roundId: string
  questionId: string | null
  life: number
  streak: number
  maxStreak: number
  status: GameStatus
  educationStage: EducationStage | null
  difficulty: Difficulty | null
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
  educationStage: EducationStage
  difficulty: Difficulty
  options: QuestionOption[]
}

export interface WrongQuestionStat {
  questionId: number
  questionCode: string
  wrongCount: number
}
