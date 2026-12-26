import type { Difficulty, EducationStage, GameStatus, QuestionType } from '@/types/game'

export const EDUCATION_STAGE_LABEL: Record<EducationStage, string> = {
  PRIMARY: '小学',
  JUNIOR_HIGH: '初中',
  SENIOR_HIGH: '高中',
  UNIVERSITY: '大学',
}

export const DIFFICULTY_LABEL: Record<Difficulty, string> = {
  EASY: '简单',
  MEDIUM: '中等',
  HARD: '困难',
  EXPERT: '挑战',
}

export const QUESTION_TYPE_LABEL: Record<QuestionType, string> = {
  CHOICE: '选择题',
  FILL_BLANK: '填空题',
}

export const GAME_STATUS_LABEL: Record<GameStatus, string> = {
  WAITING: '等待开始',
  ACTIVE: '进行中',
  GAME_OVER: '已结束',
}

export const SETTING_GROUP_LABEL: Record<string, string> = {
  PLATFORM: '平台',
  UI: '界面',
  COMMON: '通用',
  GAME: '竞答',
  QUOTA: '额度',
  AI: 'AI',
  CANVAS: '画布',
  APPROVAL: '审批',
  POINTS: '积分',
}

export const MODULE_LABEL: Record<string, string> = {
  GAME: '竞答',
  STATS: '统计',
  SETTINGS: '设置',
  AI: 'AI',
  POINTS: '积分',
  QUESTION: '题库',
  APPROVAL: '审批',
  USER: '人员',
  SYSTEM: '系统',
  AUDIT: '审计',
}

export function labelOf(map: Record<string, string>, key?: string | null): string {
  if (!key) return '—'
  return map[key] ?? key
}
