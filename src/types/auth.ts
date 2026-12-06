/** 页面资源：后端只给可见性，前端据此决定菜单与页签是否出现 */
export interface PageView {
  code: string
  pageKey: string
  name: string
  sortOrder: number
}

/** GET /api/users/me 的返回结构；可见页面由后端计算，前端只消费不推导 */
export interface AuthUser {
  id: number
  nickname: string
  /** 角色编码不写死枚举：自建角色由后端下发 */
  roleCode: string
  roleName: string
  roleLevel: number
  pages: PageView[]
  /** 可执行 API 权限码：仅系统管理员下发，其余角色为空数组 */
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
