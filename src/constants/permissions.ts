export interface PermissionMeta {
  code: string
  name: string
  module: string
  risk: 'LOW' | 'MEDIUM' | 'HIGH'
  approval: boolean
}

/** 与后端 ms_auth_permission 种子数据保持一致，仅用于展示与路由声明 */
export const PERMISSIONS: PermissionMeta[] = [
  { code: 'GAME_VIEW', name: '查看全站状态', module: 'GAME', risk: 'LOW', approval: false },
  { code: 'GAME_PLAY', name: '参与答题', module: 'GAME', risk: 'LOW', approval: false },
  { code: 'STATS_WRONG_VIEW', name: '查看错题统计', module: 'STATS', risk: 'LOW', approval: false },
  { code: 'SETTINGS_PERSONAL', name: '个人设置', module: 'SETTINGS', risk: 'LOW', approval: false },
  { code: 'AI_SOLUTION_USE', name: 'AI 解题', module: 'AI', risk: 'MEDIUM', approval: false },
  { code: 'AI_CANVAS_USE', name: 'AI 画布批注', module: 'AI', risk: 'MEDIUM', approval: false },
  { code: 'POINTS_VIEW', name: '查看积分', module: 'POINTS', risk: 'LOW', approval: false },
  { code: 'POINTS_REDEEM', name: '积分兑换', module: 'POINTS', risk: 'MEDIUM', approval: false },
  { code: 'QUESTION_ADMIN_VIEW', name: '管理视角查看题目', module: 'QUESTION', risk: 'LOW', approval: false },
  { code: 'QUESTION_CREATE', name: '新增题目', module: 'QUESTION', risk: 'MEDIUM', approval: false },
  { code: 'QUESTION_UPDATE', name: '编辑题目', module: 'QUESTION', risk: 'MEDIUM', approval: false },
  { code: 'QUESTION_DELETE', name: '删除题目', module: 'QUESTION', risk: 'HIGH', approval: true },
  { code: 'ANSWER_CORRECT', name: '更正标准答案', module: 'QUESTION', risk: 'HIGH', approval: true },
  { code: 'IMPORT_QUESTIONS', name: '批量导入题目', module: 'QUESTION', risk: 'HIGH', approval: true },
  { code: 'QUESTION_REVIEW', name: '题目内容审核', module: 'QUESTION', risk: 'MEDIUM', approval: false },
  { code: 'APPROVAL_SUBMIT', name: '提交审批申请', module: 'APPROVAL', risk: 'LOW', approval: false },
  { code: 'APPROVAL_DECIDE', name: '处理题目类审批', module: 'APPROVAL', risk: 'HIGH', approval: false },
  { code: 'USER_VIEW', name: '查看人员列表', module: 'USER', risk: 'MEDIUM', approval: false },
  { code: 'USER_MANAGE', name: '管理人员', module: 'USER', risk: 'HIGH', approval: false },
  { code: 'ROLE_ASSIGN', name: '分配角色', module: 'USER', risk: 'HIGH', approval: false },
  { code: 'SETTINGS_SITE_MANAGE', name: '站点设置', module: 'SETTINGS', risk: 'HIGH', approval: false },
  { code: 'PERMISSION_MANAGE', name: '权限策略管理', module: 'SYSTEM', risk: 'HIGH', approval: false },
  { code: 'APPROVAL_POLICY_MANAGE', name: '审批策略管理', module: 'APPROVAL', risk: 'HIGH', approval: false },
  { code: 'AI_CONFIG_MANAGE', name: 'AI 服务配置', module: 'AI', risk: 'HIGH', approval: false },
  { code: 'POINTS_RULE_MANAGE', name: '积分规则管理', module: 'POINTS', risk: 'HIGH', approval: false },
  { code: 'AUDIT_VIEW', name: '查看审计日志', module: 'AUDIT', risk: 'HIGH', approval: false },
]

export const PERMISSION_BY_CODE = new Map(PERMISSIONS.map((p) => [p.code, p]))

/** 进入设置页任一管理分区所需的能力 */
export const SETTINGS_ENTRY_PERMISSIONS = [
  'SETTINGS_SITE_MANAGE',
  'PERMISSION_MANAGE',
  'AUDIT_VIEW',
]
