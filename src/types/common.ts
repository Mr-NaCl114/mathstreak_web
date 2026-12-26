/** 后端统一响应包装：code 为 "0" 表示成功 */
export interface ApiResponse<T> {
  code: string | number
  msg: string
  tid: string
  data: T
}

export interface PageResult<T> {
  items: T[]
  total: number
  pageNo: number
  pageSize: number
}
