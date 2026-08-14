# 教师考勤管理系统

当前阶段：第一版已完成，阶段 6 联调测试与交付已通过。源码托管于 GitHub，本地不再保留运行环境；需要使用时从仓库克隆并按下方步骤恢复。

## 项目目标

交付一套可实际运行的教师考勤管理系统，支持教师移动端和管理员 Web 端，完成以下闭环：

```text
教师登录 → 上下班打卡 → 系统计算考勤结果
→ 请假/补卡申请 → 管理员审批 → 统计报表导出
```

## 当前假设

- 面向单个学校，先覆盖教师上下班考勤。
- 教师端优先采用手机 H5；是否增加微信小程序待确认。
- 管理员使用电脑浏览器访问管理后台。
- 第一版包含请假、补卡、审批、统计和权限，不包含学生考勤和工资核算。
- 第一版采用模块化单体架构，不引入微服务。

## 文档入口

- [功能清单](./teacher-attendance-system-features.md)
- [需求与验收标准](./docs/01-requirements.md)
- [技术设计](./docs/02-technical-design.md)
- [开发计划](./docs/03-development-plan.md)
- [接口约定](./docs/04-api-conventions.md)
- [测试记录](./docs/05-test-records.md)
- [变更记录](./docs/06-change-log.md)
- [使用说明](./docs/07-user-guide.md)
- [项目跟踪](./docs/08-project-tracking.md)
- [技术决策记录](./docs/09-decision-log.md)
- [阶段 1 总结](./docs/milestones/phase-1-summary.md)
- [阶段 2 总结](./docs/milestones/phase-2-summary.md)
- [阶段 3 总结](./docs/milestones/phase-3-summary.md)
- [阶段 4 总结](./docs/milestones/phase-4-summary.md)
- [阶段 5 总结](./docs/milestones/phase-5-summary.md)
- [阶段 6 总结](./docs/milestones/phase-6-summary.md)

## 从 GitHub 恢复运行（新机器部署）

仓库内已包含完整数据库备份 `database/backup.sql`（全表 + 业务数据）。恢复步骤：

### 1. 克隆并安装依赖

```text
git clone https://github.com/ling0zero0/glxt.git
cd glxt
npm ci
```

### 2. 准备便携版 MySQL（与本地一键启动相同的环境）

下载 MySQL 8.4 Windows 便携版，解压到 `.runtime\mysql-8.4.9-winx64`，然后初始化数据目录：

```text
.runtime\mysql-8.4.9-winx64\bin\mysqld.exe --initialize-insecure --datadir="D:\<项目路径>\.runtime\mysql-data"
mkdir .runtime\logs
```

### 3. 启动 MySQL 并创建用户

```text
.runtime\mysql-8.4.9-winx64\bin\mysqld.exe --datadir="D:\<项目路径>\.runtime\mysql-data" --port=3307 --bind-address=127.0.0.1 --log-error=".runtime\logs\mysql-3307.err"
```

```sql
CREATE USER 'attendance'@'localhost' IDENTIFIED BY 'devpass';
CREATE USER 'attendance'@'127.0.0.1' IDENTIFIED BY 'devpass';
GRANT ALL PRIVILEGES ON teacher_attendance.* TO 'attendance'@'localhost';
GRANT ALL PRIVILEGES ON teacher_attendance.* TO 'attendance'@'127.0.0.1';
```

### 4. 导入数据库备份

```text
.runtime\mysql-8.4.9-winx64\bin\mysql.exe --protocol=tcp --host=127.0.0.1 --port=3307 --user=attendance --password=devpass < database\backup.sql
```

### 5. 生成 Prisma Client 并配置环境变量

```text
npm run db:generate
```

在 `apps\api\.env` 中填写（参考 `.env.example`）：

```text
DATABASE_URL=mysql://attendance:devpass@127.0.0.1:3307/teacher_attendance
JWT_SECRET=<随机长字符串>
SEED_ADMIN_PASSWORD=<自定义管理员密码>
```

管理员账号 `admin` 的密码通过 `npm run db:seed --workspace=@glxt/api`（需要 `SEED_ADMIN_PASSWORD` 环境变量）更新，或使用备份中原有的账号密码。

### 6. 启动

```text
npm run dev
```

访问 [http://127.0.0.1:5173](http://127.0.0.1:5173)，API 健康检查 [http://127.0.0.1:3000/api/v1/health/ready](http://127.0.0.1:3000/api/v1/health/ready)。

> 端口约定：MySQL `3307`、API `3000`、前端 `5173`；数据库用户 `attendance`。

## Windows 本地一键启动

开发环境已提供两个批处理脚本：

```text
双击 start.bat  -> 启动或复用 MySQL、API 和前端
双击 stop.bat   -> 关闭本项目由脚本启动的进程
```

启动前请确认已安装 Node.js 20 或更高版本，并在项目根目录执行过 `npm ci`。脚本会使用工作区内的便携 MySQL 数据目录 `.runtime\mysql-data`，默认端口为：MySQL `3307`、API `3000`、前端 `5173`。

启动成功后访问 [http://127.0.0.1:5173](http://127.0.0.1:5173)。API 健康检查地址为 [http://127.0.0.1:3000/api/v1/health/ready](http://127.0.0.1:3000/api/v1/health/ready)。

脚本会在 `.runtime\pids` 中保存本次启动的 PID，并通过进程树精确关闭；不会使用 `taskkill /IM node.exe`，因此不会影响其他项目。如果 3000 或 3307 已经有可用服务，`start.bat` 会复用它们，`stop.bat` 不会关闭这些未由本脚本启动的服务。

## 当前状态

阶段 1 至阶段 6 已完成，当前版本已形成可运行、可测试、可部署的第一版交付候选版本。

待确认的范围事项包括打卡方式、教师端是否增加微信小程序、审批层级、多校区范围以及是否需要课程签到。在没有新意见前按当前假设推进。
