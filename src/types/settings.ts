export type SettingValueType = 'STRING' | 'INT' | 'LONG' | 'BOOL' | 'JSON' | 'SECRET'

export interface SiteSetting {
  key: string
  value: string
  valueType: SettingValueType
  group: string
  description?: string
  editableRole?: string
}

export interface RoleDefinition {
  id: number
  roleCode: string
  roleName: string
  roleLevel: number
  description?: string
}

export interface PermissionDefinition {
  code: string
  name: string
  module: string
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH'
  requiresApproval: boolean
}

export interface RolePermissionView {
  roleCode: string
  own: string[]
  effective: string[]
}

export interface UserSummary {
  id: number
  username: string
  nickname: string
  roleCode: string
  roleName: string
  status: string
  lastLoginAt?: string
}

export interface UserPage {
  items: UserSummary[]
  total: number
}

export type PermissionEffect = 'GRANT' | 'DENY'

export interface UserPermissionView {
  permissionCode: string
  effect: PermissionEffect
  scopeType: string
  scopeValue: string
  expireAt?: string
}
