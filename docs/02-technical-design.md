# 技术设计

## 1. 设计原则

- 先满足单校实际业务，再为多校区和课程签到保留扩展点。
- 采用模块化单体，避免在需求未验证前引入微服务。
- 原始打卡记录与计算后的考勤结果分离。
- 所有影响考勤结果的操作可追溯、可审计。
- 业务规则集中管理，不把规则散落在页面代码中。

## 2. 推荐技术栈

| 层次 | 选择 | 选择理由 | 适用范围 | 风险 | 替代方案 |
|---|---|---|---|---|---|
| 教师端 | Vue 3 + TypeScript + Vant | 适合移动 H5，开发快，组件成熟 | 手机网页 | 后续做小程序需适配 | uni-app |
| 管理端 | Vue 3 + TypeScript + Element Plus | 表格、表单、筛选和后台布局成熟 | 管理员 Web | 组件较多，需控制页面复杂度 | Naive UI |
| 后端 | Node.js + NestJS | 前后端同语言，模块和依赖注入清晰 | 单体 API 服务 | 团队不熟悉 TypeScript 时有学习成本 | Fastify/Express、Spring Boot、FastAPI |
| ORM | Prisma | 类型安全、迁移和开发体验较好 | 常规关系型业务 | 复杂 SQL 需要回退到原生查询 | Drizzle、TypeORM |
| 数据库 | MySQL 8 | 关系、事务、备份和部署成熟 | 单校及中小规模系统 | 需要管理数据库备份 | PostgreSQL |
| API 文档 | OpenAPI/Swagger | 便于联调和验收 | 所有接口 | 需要保持文档同步 | Markdown 接口文档 |
| 测试 | Vitest、Jest、Playwright | 覆盖单元、接口和关键流程 | 前后端和浏览器流程 | E2E 编写和维护有成本 | Cypress |
| 部署 | Docker Compose + Nginx + HTTPS | 单机部署简单、环境一致 | 试运行和正式环境 | 需要基本服务器维护能力 | 云托管平台 |

### 2.1 暂不引入的技术

- Redis：第一版没有明确的缓存、队列或高并发需求时不引入。
- 微服务：业务规模和团队规模不足以抵消拆分成本。
- 人脸识别：隐私、合规和设备成本高，不是核心闭环所必需。
- SQLite：适合原型，但正式多人使用优先采用 MySQL。
- 原生 App：除非 H5/小程序无法满足设备和推送需求。

## 3. 总体架构

```text
┌──────────────────────┐       ┌──────────────────────┐
│ 教师端：移动 H5       │       │ 管理端：Web 后台       │
│ 打卡/记录/申请        │       │ 规则/审批/报表        │
└──────────┬───────────┘       └──────────┬───────────┘
           └──────────────┬──────────────┘
                          ▼
                 ┌─────────────────┐
                 │ NestJS API      │
                 │ 鉴权/业务/审计   │
                 └────────┬────────┘
                          ▼
                 ┌─────────────────┐
                 │ MySQL           │
                 │ 业务数据/日志    │
                 └─────────────────┘
```

第一版可以使用一个前端应用，通过路由和权限区分教师端与管理端；如果后续需要微信小程序，再增加独立客户端并复用 API。

## 4. 模块边界

### 前端模块

- `auth`：登录、退出、当前用户和权限。
- `teacher`：教师首页、打卡、个人记录、申请。
- `admin`：工作台、教师/部门、规则、审批、报表。
- `shared`：请求封装、错误处理、日期格式、权限指令。

### 后端模块

- `auth`：登录、会话、密码和身份认证。
- `organization`：部门、教师、岗位和校区。
- `permission`：角色、功能权限和数据范围。
- `attendance-rule`：班次、工作日、节假日和规则版本。
- `punch`：打卡校验和原始打卡记录。
- `attendance`：每日考勤结果计算和重算。
- `leave`：请假、外出和出差申请。
- `correction`：补卡和管理员修正。
- `approval`：审批节点、意见和状态流转。
- `report`：统计、查询和导出。
- `notification`：站内消息和后续外部通知。
- `audit`：操作日志、登录日志和数据变更记录。
- `period-lock`：月度考勤锁定、解锁和写操作保护。

## 5. 核心数据关系

```text
Department ──< User >──< UserRole >── Role
User ──< ScheduleAssignment >── AttendanceRule
AttendanceRule ──< RuleVersion
User ──< PunchRecord
User ──< AttendanceDaySummary
User ──< LeaveRequest ──< ApprovalRecord
User ──< CorrectionRequest ──< ApprovalRecord
User/管理员 ──< AuditLog
```

核心实体暂定为：`User`、`Department`、`Role`、`AttendanceRule`、`Schedule`、`Holiday`、`PunchRecord`、`AttendanceDaySummary`、`LeaveRequest`、`CorrectionRequest`、`ApprovalRecord`、`Location`、`AuditLog`。

## 6. 关键数据流

### 6.1 打卡

1. 客户端提交用户身份、打卡类型和打卡凭证。
2. 后端验证身份、服务器时间、考勤规则和打卡范围。
3. 写入不可直接修改的 `PunchRecord`。
4. 根据当天有效规则计算或重算 `AttendanceDaySummary`。
5. 返回打卡结果，并记录审计信息。

### 6.2 请假/补卡

1. 教师提交申请信息；附件上传暂不纳入当前里程碑，待存储和保存策略确认后扩展。
2. 后端校验时间范围、重复申请和申请期限。
3. 根据部门和申请类型生成审批节点。
4. 审批完成后重算受影响日期的考勤结果。
5. 保存审批意见、操作人和时间。

### 6.3 报表

报表默认读取每日考勤结果，不直接在页面临时拼接原始打卡数据；明细查询同时关联原始打卡记录。导出先采用带 UTF-8 BOM 的 Excel 兼容 CSV，避免在轻量版本中引入复杂文件处理依赖。

## 7. 目录结构

```text
teacher-attendance/
├─ apps/
│  ├─ client/                 # Vue 3：教师端与管理端路由
│  └─ api/                    # NestJS API
├─ packages/
│  └─ shared/                 # 类型、常量、错误码和通用校验
├─ prisma/
│  ├─ schema.prisma
│  └─ migrations/
├─ docs/
├─ deploy/
├─ tests/
├─ package.json
├─ package-lock.json
└─ README.md
```

## 8. 数据与安全约束

- 客户端提交的时间不能直接作为最终考勤时间，最终时间以服务器时间为准。
- 原始打卡记录只允许追加，不允许普通修改和删除。
- 删除业务数据优先使用停用或软删除，保留历史关联。
- 所有接口进行后端权限校验，前端隐藏按钮不作为安全措施。
- 管理员修正、审批、导出和解锁都必须写入审计日志。
- 密码不明文存储，敏感配置通过环境变量注入。
- 正式环境启用 HTTPS、数据库备份和最小权限账号。
- 定位、设备和附件只收集业务必需数据，并明确保存期限。
