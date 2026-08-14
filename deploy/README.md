# 部署说明

本项目采用“Node.js 运行 API + Nginx 提供前端并反向代理 API + MySQL 数据库”的轻量部署方式。Docker Compose 模板负责启动 MySQL；当前仓库没有把前端和 API 打包成 Docker 镜像，以减少第一版部署复杂度。

正式部署前需要准备：

- Node.js 20 或更高版本。
- MySQL 8 或兼容数据库。
- Nginx 或其他 HTTPS 反向代理。
- 数据库备份位置。

## 使用 Docker 启动开发数据库

```powershell
Copy-Item .\deploy\.env.example .\deploy\.env
docker compose --env-file .\deploy\.env -f .\deploy\docker-compose.yml up -d
```

启动后，将 `apps/api/.env.example` 复制为 `apps/api/.env`，确认 `DATABASE_URL` 与数据库账号一致，再执行：

```powershell
npm run db:generate
npm run db:push --workspace=@glxt/api
$env:SEED_ADMIN_PASSWORD = "replace-with-a-development-password"
npm run db:seed --workspace=@glxt/api
```

## 构建和启动应用

在项目根目录执行：

```powershell
npm ci
npm run db:generate
npm run build
```

API 使用 `apps/api/.env` 启动：

```powershell
npm run start --workspace=@glxt/api
```

生产环境前端应使用相对 API 地址构建：

```powershell
$env:VITE_API_BASE_URL = "/api/v1"
npm run build --workspace=@glxt/client
```

将 `apps/client/dist` 配置为 Nginx 静态目录，并参考 [`nginx.conf.example`](./nginx.conf.example) 代理 `/api/` 到 API 服务。

## 备份和恢复

备份示例：

```powershell
mysqldump --single-transaction --no-tablespaces --routines --events `
  -h 127.0.0.1 -P 3306 -u attendance -p teacher_attendance `
  --result-file=teacher-attendance-backup.sql
```

恢复到已经创建好的目标数据库：

```powershell
mysql -h 127.0.0.1 -P 3306 -u attendance -p teacher_attendance < teacher-attendance-backup.sql
```

正式环境应将备份文件保存到独立位置，并定期执行恢复演练。示例密码只用于本地开发，不能直接用于生产环境。
