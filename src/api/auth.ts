import { http, unwrap } from '@/api/client'
import type { AuthTokens, AuthUser, LoginPayload, WsTicket } from '@/types/auth'
import type { RoleDefinition } from '@/types/settings'

export const authApi = {
  /** 游客初始化：首次进入站点时签发临时令牌 */
  guest: () => unwrap<AuthTokens>(http.post('/auth/guest')),

  login: (payload: LoginPayload) => unwrap<AuthTokens>(http.post('/auth/login', payload)),

  /** 依赖 HttpOnly Cookie 中的刷新令牌，不传参 */
  refresh: () => unwrap<AuthTokens>(http.post('/auth/refresh')),

  logout: () => http.post('/auth/logout'),

  /** 当前身份与生效权限，前端鉴权的唯一事实来源 */
  me: () => unwrap<AuthUser>(http.get('/users/me')),

  /** WebSocket 握手用的短时一次性票据 */
  wsTicket: () => unwrap<WsTicket>(http.post('/auth/ws-ticket')),

  roles: () => unwrap<RoleDefinition[]>(http.get('/auth/roles')),
}
