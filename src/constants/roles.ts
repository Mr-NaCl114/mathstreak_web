import type { RoleCode } from '@/types/auth'

/** 与后端 ms_auth_role.role_level 对齐，仅用于展示排序，不参与鉴权判定 */
export const ROLE_LEVEL: Record<RoleCode, number> = {
  GUEST: 10,
  ANSWERER: 20,
  QUESTION_MANAGER: 30,
  PERSONNEL_MANAGER: 40,
  SYSTEM_ADMIN: 50,
}

export const ROLE_LABEL: Record<RoleCode, string> = {
  GUEST: '游客',
  ANSWERER: '答题人',
  QUESTION_MANAGER: '题库管理',
  PERSONNEL_MANAGER: '人员管理',
  SYSTEM_ADMIN: '系统管理员',
}

/** 从高到低，用于权限矩阵展示 */
export const ROLE_ORDER: RoleCode[] = [
  'SYSTEM_ADMIN',
  'PERSONNEL_MANAGER',
  'QUESTION_MANAGER',
  'ANSWERER',
  'GUEST',
]

export function isAtLeast(role: RoleCode, target: RoleCode): boolean {
  return ROLE_LEVEL[role] >= ROLE_LEVEL[target]
}
