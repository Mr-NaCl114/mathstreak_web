import { http, unwrap } from '@/api/client'
import type { PermissionEffect, PermissionScopeType } from '@/types/settings'
import type {
  PermissionDefinition,
  RoleDefinition,
  RolePermissionView,
  UserPage,
  UserPermissionView,
} from '@/types/settings'

export const permissionApi = {
  roles: () => unwrap<RoleDefinition[]>(http.get('/auth/roles')),

  permissions: () => unwrap<PermissionDefinition[]>(http.get('/auth/permissions')),

  rolePermissions: (roleCode: string) =>
    unwrap<RolePermissionView>(http.get(`/auth/roles/${encodeURIComponent(roleCode)}/permissions`)),

  updateRolePermissions: (roleCode: string, permissionCodes: string[]) =>
    unwrap<void>(
      http.put(`/auth/roles/${encodeURIComponent(roleCode)}/permissions`, { permissionCodes }),
    ),

  users: (keyword: string, pageNo = 1, pageSize = 20) =>
    unwrap<UserPage>(http.get('/users', { params: { keyword, pageNo, pageSize } })),

  assignRole: (userId: string, roleCode: string) =>
    unwrap<void>(http.put(`/users/${userId}/role`, { roleCode })),

  userPermissions: (userId: string) =>
    unwrap<UserPermissionView[]>(http.get(`/users/${userId}/permissions`)),

  updateUserPermissions: (
    userId: string,
    overrides: {
      permissionCode: string
      effect: PermissionEffect
      scopeType?: PermissionScopeType
      scopeValue?: string
    }[],
  ) => unwrap<void>(http.put(`/users/${userId}/permissions`, { overrides })),
}
