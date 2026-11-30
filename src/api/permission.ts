import { http, unwrap } from '@/api/client'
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

  assignRole: (userId: number, roleCode: string) =>
    unwrap<void>(http.put(`/users/${userId}/role`, { roleCode })),

  userPermissions: (userId: number) =>
    unwrap<UserPermissionView[]>(http.get(`/users/${userId}/permissions`)),

  updateUserPermissions: (
    userId: number,
    overrides: { permissionCode: string; effect: string; scopeType?: string; scopeValue?: string }[],
  ) => unwrap<void>(http.put(`/users/${userId}/permissions`, { overrides })),
}
