# CoolAi 生产环境部署快速参考

## 概述

本项目为 CoolAi（酷爱）健康社交应用提供完整的生产级部署方案，适用于 Ubuntu 20.04.6 LTS 系统。

## 📁 关键文件清单

### 部署文档
- `docs/guides/production-deployment.md` - 完整的分步骤部署指南
- `docs/guides/getting-started.md` - 入门指南

### 部署配置
- `docker-compose.production.yml` - Docker Compose 生产环境配置
- `infrastructure/k8s/` - Kubernetes 部署配置
- `infrastructure/database/migrations/001_initial_schema.sql` - 数据库迁移

### 自动化脚本
- `tools/scripts/deploy-production.sh` - 完整自动化部署脚本
- `tools/scripts/backup.sh` - 数据库备份脚本
- `tools/scripts/restore.sh` - 数据库恢复脚本

### 服务配置
- 所有服务的 Dockerfile 已在各服务目录下
- `.env.production.example` - 生产环境配置示例

## 🚀 快速开始

### 方法 1: 自动化部署（推荐）

```bash
# 1. 克隆项目
git clone https://github.com/coolai/coolai.git
cd coolai

# 2. 运行自动化部署脚本
# 注意: 需要先在脚本所在目录运行
chmod +x tools/scripts/deploy-production.sh
./tools/scripts/deploy-production.sh

# 3. 配置生产环境变量
cp .env.production.example .env.production
# 编辑 .env.production 填入真实配置

# 4. 部署服务
docker compose -f docker-compose.production.yml up -d
```

### 方法 2: 手动部署

详细步骤请参考 `docs/guides/production-deployment.md`

## 🔒 生产环境安全检查清单

部署前请确保:

- [ ] 修改所有默认密码（数据库、Redis、MinIO、Grafana）
- [ ] 生成强 JWT_SECRET（至少 32 字符）
- [ ] 配置有效的 SSL 证书（使用 Let's Encrypt）
- [ ] 启用防火墙（UFW）
- [ ] 配置 Fail2ban
- [ ] 设置定期备份
- [ ] 配置监控和日志收集
- [ ] 禁用不必要的服务和端口

## 📊 部署架构

### 服务端口分配

| 服务 | 端口 | 说明 |
|------|------|------|
| PostgreSQL | 5432 | 主数据库 |
| Redis | 6379 | 缓存和队列 |
| MinIO | 9000/9001 | 对象存储（9001是控制台） |
| User Service | 8000 | 用户服务 |
| Content Service | 8001 | 内容服务 |
| Payment Service | 8002 | 支付服务 |
| Social Service | 8003 | 社交服务 |
| Media Service | 8004 | 媒体服务 |
| Notification Service | 8005 | 通知服务 |
| Analytics Service | 8006 | 分析服务 |
| Nginx | 80/443 | 反向代理和静态文件服务 |
| Prometheus | 9090 | 监控指标收集 |
| Grafana | 3000 | 仪表板 |

## 🔧 常用命令

### Docker Compose 命令

```bash
# 启动所有服务
docker compose -f docker-compose.production.yml up -d

# 查看服务状态
docker compose -f docker-compose.production.yml ps

# 查看服务日志
docker compose -f docker-compose.production.yml logs -f <service_name>

# 重启服务
docker compose -f docker-compose.production.yml restart <service_name>

# 更新服务
docker compose -f docker-compose.production.yml up -d --build <service_name>
```

### 数据库操作

```bash
# 备份数据库
pg_dump -U coolai_user -d coolai_db -F c -b -v -f backup.sql

# 恢复数据库
pg_restore -U coolai_user -d coolai_db backup.sql

# 连接到数据库
docker exec -it coolai_postgres psql -U coolai_user -d coolai_db
```

### 系统检查

```bash
# 查看系统资源
htop

# 查看磁盘使用
df -h

# 查看内存使用
free -h

# 检查端口占用
netstat -tlnp
```

## 📈 监控和运维

### 监控仪表板

- Grafana: http://your-server:3000
  - 默认用户名: admin
  - 默认密码: admin123 (生产环境必须修改!)

- Prometheus: http://your-server:9090

### 日志管理

所有服务的日志由 Docker 统一管理:

```bash
# 查看所有服务日志
docker compose -f docker-compose.production.yml logs -f

# 查看特定服务日志
docker compose -f docker-compose.production.yml logs -f user-service
```

## 💳 支付服务配置

支付服务支持三种支付方式:

1. **Stripe** - 国际支付
2. **微信支付** - 国内支付
3. **支付宝** - 国内支付

### 配置步骤

1. 在 Stripe、微信支付、支付宝平台注册账号
2. 获取相应的 API 密钥
3. 在 `.env.production` 中配置相应的密钥
4. 重启支付服务

## 📱 应用访问

部署完成后:

- **Web 应用**: https://yourdomain.com
- **管理后台**: https://yourdomain.com/admin
- **API 文档**: https://yourdomain.com/api/docs
- **MinIO 控制台**: http://your-server:9001

## 🐛 故障排查

### 常见问题

1. **服务无法启动**
   ```bash
   # 检查日志
   docker compose -f docker-compose.production.yml logs <service_name>
   ```

2. **数据库连接问题**
   ```bash
   # 检查数据库服务状态
   docker compose -f docker-compose.production.yml ps postgres
   ```

3. **Nginx 配置错误**
   ```bash
   # 测试配置
   sudo nginx -t
   # 重启 Nginx
   sudo systemctl restart nginx
   ```

### 完整故障排查指南

详见 `docs/guides/production-deployment.md` 第 9 章。

## 🔄 升级和更新

### 升级服务

```bash
# 拉取最新代码
git pull origin main

# 构建并重启服务
docker compose -f docker-compose.production.yml up -d --build
```

### 数据库迁移

```bash
# 备份数据库（重要！）
./tools/scripts/backup.sh

# 执行迁移
docker exec coolai_postgres psql -U coolai_user -d coolai_db -f /path/to/migration.sql
```

## 📞 技术支持

- 文档: `docs/` 目录
- 架构设计: `infrastructure/` 目录
- 问题反馈: 使用 GitHub Issues

## 📝 版本信息

- 当前版本: 1.0.0
- 兼容系统: Ubuntu 20.04.6 LTS
- 部署架构: Docker / Kubernetes
