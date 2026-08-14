# 接口约定

当前文件记录已实现接口的调用约定；如果后续生成 OpenAPI 文档，以实现和 OpenAPI 为准。

## 1. 基础约定

- 协议：HTTPS。
- 前缀：`/api/v1`。
- 数据格式：JSON。
- 字段命名：后端和接口统一使用 `camelCase`。
- 时间格式：ISO 8601；服务端时区为 `Asia/Shanghai`。
- 分页参数：`page`、`pageSize`。
- 排序参数：`sortBy`、`sortOrder`。
- 所有写操作返回业务结果和可追踪的请求编号。

## 2. 初始接口分组

### 运行状态

- `GET /health`：进程存活检查，不要求数据库。
- `GET /health/ready`：数据库就绪检查；未配置或不可连接时返回 `not_ready`。

### 认证

- `POST /auth/login`
- `GET /auth/me`

当前 JWT 版本由客户端清除 token 完成退出；服务端注销和 refresh token 留在后续安全增强阶段。

认证接口说明：登录请求使用工号或手机号和密码；成功后返回短期 Bearer token。除健康检查和登录外的业务接口必须经过身份守卫，管理接口再经过角色守卫。

### 教师端

- `GET /attendance/today`
- `POST /attendance/punch-in`
- `POST /attendance/punch-out`
- `GET /attendance/my-records`（阶段 5）
- `POST /leave-requests`
- `POST /correction-requests`
- `GET /my-requests`
- `POST /leave-requests/:id/withdraw`
- `POST /correction-requests/:id/withdraw`

### 管理端

- `GET/POST/PATCH /departments`
- `GET /roles`
- `GET /users`
- `POST /users`
- `PATCH /users/:id/status`
- `GET/POST/PATCH /attendance-rules`（阶段 3）
- `GET/POST/PATCH /holidays`（阶段 3）
- `GET/POST/PATCH /attendance-locations`（阶段 3）
- `GET /attendance-records`（阶段 5，支持日期、部门、教师、状态筛选）
- `GET /attendance-records/export`（阶段 5，明细 CSV）
- `GET /approval-requests`（阶段 4，管理员/部门负责人按数据范围返回待审批申请）
- `POST /approval-requests/:requestType/:id/approve`（阶段 4，`requestType` 为 `LEAVE` 或 `CORRECTION`）
- `POST /approval-requests/:requestType/:id/reject`（阶段 4，驳回必须填写 `comment`）
- `GET /reports/monthly`（阶段 5）
- `GET /reports/monthly/export`（阶段 5）
- `GET /attendance-period-locks`（阶段 5）
- `GET /attendance-period-locks/:month`（阶段 5）
- `POST /attendance-period-locks/:month/lock`（阶段 5）
- `POST /attendance-period-locks/:month/unlock`（阶段 5）
- `GET /audit-logs`（阶段 5）

## 3. 错误格式

```json
{
  "code": "ATTENDANCE_OUT_OF_RANGE",
  "message": "当前不在允许打卡范围内",
  "requestId": "request-id",
  "details": {}
}
```

错误码应稳定、可检索，页面展示文案可以独立配置。

## 4. 打卡接口约束

- 打卡请求必须经过身份、时间、规则和地点校验。
- 后端生成最终时间，客户端时间仅作为展示参考。
- 使用幂等键或请求编号防止网络重试产生重复业务结果。
- 原始记录追加保存，重复打卡策略由考勤规则决定。
- 失败时返回明确原因，不把所有错误统一显示为“打卡失败”。

## 5. 申请与审批接口约束

- 请假申请请求体：`leaveType`、`startAt`、`endAt`、`reason`。
- 补卡申请请求体：`attendanceDate`、至少一个 `requestedInAt`/`requestedOutAt`、`reason`。
- 申请状态流转为 `PENDING → APPROVED`、`PENDING → REJECTED` 或 `PENDING → WITHDRAWN`。
- 只有申请人可以撤回自己的待审批申请；已通过或已驳回申请不能撤回。
- 全局管理员和考勤管理员可审批全校申请，部门负责人只能审批本部门申请。
- 审批通过后，系统重算受影响日期；请假结果为 `LEAVE`，补卡时间参与正常考勤计算。
- 审批记录保存申请类型、申请编号、审批人、决定、意见和时间。

## 6. 报表、锁定与审计接口约束

- 明细查询默认按当前日期查询，日期范围单次最多 94 天；结果包含每日汇总和原始打卡记录。
- 月报使用 `month=YYYY-MM`，统计到服务器当前日期；未来日期不计入月报。
- 导出接口返回带 UTF-8 BOM 的 CSV，Excel 可直接打开；导出操作写入审计日志。
- 月度锁定和解锁仅允许系统管理员、考勤管理员执行；部门负责人只能查询授权范围内的考勤。
- 锁定月份后，打卡、请假、补卡和审批相关写操作返回冲突错误，解锁后恢复。
- 审计日志记录审批、打卡、申请、导出、锁定和解锁等关键操作。

## 7. 接口文档维护要求

- 接口实现前先更新请求、响应、权限和错误码说明。
- 接口变更必须同步更新变更记录和测试记录。
- 每个已交付接口至少有一个成功用例和一个失败用例。
