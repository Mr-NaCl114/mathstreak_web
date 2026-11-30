export type RoleCode =
  | 'GUEST'
  | 'ANSWERER'
  | 'QUESTION_MANAGER'
  | 'PERSONNEL_MANAGER'
  | 'SYSTEM_ADMIN'

/** GET /api/users/me 的返回结构；权限集合由后端计算，前端只消费不推导 */
export interface AuthUser {
  id: number
  nickname: string
  roleCode: RoleCode
  roleName: string
  roleLevel: number
  permissions: string[]
  permissionVersion: number
  guest: boolean
}

export interface AuthTokens {
  accessToken: string
  expiresIn: number
}

export interface LoginPayload {
  username: string
  password: string
}

export interface WsTicket {
  ticket: string
  expiresIn: number
}
