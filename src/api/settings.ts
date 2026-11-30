import { http, unwrap } from '@/api/client'
import type { SiteSetting } from '@/types/settings'

export const settingsApi = {
  /** 站点设置：需要 SETTINGS_SITE_MANAGE */
  listSiteSettings: () => unwrap<SiteSetting[]>(http.get('/admin/settings')),

  saveSiteSetting: (key: string, value: string) =>
    unwrap<void>(http.put(`/admin/settings/${encodeURIComponent(key)}`, { value })),

  /** 个人偏好：按当前登录身份读写，游客设置只存本地 */
  getUserSettings: () => unwrap<Record<string, string>>(http.get('/users/me/settings')),

  saveUserSettings: (patch: Record<string, string>) =>
    unwrap<void>(http.put('/users/me/settings', patch)),
}
