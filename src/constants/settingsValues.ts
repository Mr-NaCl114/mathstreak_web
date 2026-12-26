/**
 * 设置与权限模块中由后端和数据库共同确定的封闭取值。
 * 核心流向：types/settings -> settings API -> 设置页面。
 */

export const SettingValueType = {
  STRING: 'STRING',
  INT: 'INT',
  LONG: 'LONG',
  BOOL: 'BOOL',
  JSON: 'JSON',
  SECRET: 'SECRET',
} as const

export type SettingValueType = (typeof SettingValueType)[keyof typeof SettingValueType]

export const RiskLevel = {
  LOW: 'LOW',
  MEDIUM: 'MEDIUM',
  HIGH: 'HIGH',
} as const

export type RiskLevel = (typeof RiskLevel)[keyof typeof RiskLevel]

export const PermissionEffect = {
  GRANT: 'GRANT',
  DENY: 'DENY',
} as const

export type PermissionEffect = (typeof PermissionEffect)[keyof typeof PermissionEffect]

export const PermissionScopeType = {
  GLOBAL: 'GLOBAL',
  EDUCATION_STAGE: 'EDUCATION_STAGE',
  DIFFICULTY: 'DIFFICULTY',
  QUESTION_TYPE: 'QUESTION_TYPE',
} as const

export type PermissionScopeType =
  (typeof PermissionScopeType)[keyof typeof PermissionScopeType]

export const UserStatus = {
  ACTIVE: 'ACTIVE',
  DISABLED: 'DISABLED',
  LOCKED: 'LOCKED',
} as const

export type UserStatus = (typeof UserStatus)[keyof typeof UserStatus]
