import type {
  PermissionEffect,
  PermissionScopeType,
  RiskLevel,
  SettingValueType,
  UserStatus,
} from '@/constants/settingsValues'

export type {
  PermissionEffect,
  PermissionScopeType,
  RiskLevel,
  SettingValueType,
  UserStatus,
}

export interface SiteSetting {
  key: string
  value: string
  valueType: SettingValueType
  group: string
  description?: string
  editableRole?: string
}

export interface RoleDefinition {
  id: string
  roleCode: string
  roleName: string
  roleLevel: number
  description?: string
}

export interface PermissionDefinition {
  code: string
  name: string
  module: string
  riskLevel: RiskLevel
  requiresApproval: boolean
}

export interface RolePermissionView {
  roleCode: string
  own: string[]
  effective: string[]
}

export interface UserSummary {
  id: string
  username: string
  nickname: string
  roleCode: string
  roleName: string
  status: UserStatus
  lastLoginAt?: string
}

export interface UserPage {
  items: UserSummary[]
  total: number
}

export interface UserPermissionView {
  permissionCode: string
  effect: PermissionEffect
  scopeType: PermissionScopeType
  scopeValue: string
  expireAt?: string
}
