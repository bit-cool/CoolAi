# CoolAi 生产部署与运维手册

## 目录

1. [系统架构与基础设施](#系统架构与基础设施)
2. [环境准备](#环境准备)
3. [部署流程](#部署流程)
4. [配置管理](#配置管理)
5. [监控与告警](#监控与告警)
6. [备份与恢复](#备份与恢复)
7. [安全](#安全)
8. [故障排查](#故障排查)

---

## 1. 系统架构与基础设施

### 生产环境要求

| 资源 | 最低配置 | 推荐配置 |
|------|----------|----------|
| CPU | 4 核 | 8+ 核 |
| 内存 | 8 GB | 16+ GB |
| 存储 | 100 GB SSD | 500 GB+ SSD |
| 网络 | 100 Mbps | 1 Gbps |

### 架构组件

```
┌─────────────────────────────────────────────────────────┐
│                    CDN & WAF (Cloudflare)               │
└────────────────────────────┬────────────────────────────┘
                             │
                    ┌────────▼────────┐
                    │   Load Balancer │
                    └────────┬────────┘
                             │
              ┌──────────────┼──────────────┐
              │              │              │
         ┌────▼────┐   ┌────▼────┐   ┌────▼────┐
         │ Web/App │   │ API GW  │   │ Static  │
         └────┬────┘   └────┬────┘   └────┬────┘
              │             │             │
              └─────────────┼─────────────┘
                            │
         ┌──────────────────┼──────────────────┐
         │                  │                  │
    ┌────▼────┐       ┌────▼────┐       ┌────▼────┐
    │ Services│       │  Queue  │       │ Storage │
    └────┬────┘       └────┬────┘       └────┬────┘
         │                  │                  │
    ┌────▼────┐       ┌────▼────┐       ┌────▼────┐
    │ Database│       │ Cache   │       │ S3/MinIO│
    └─────────┘       └─────────┘       └─────────┘
```

---

## 2. 环境准备

### 2.1 操作系统

推荐使用:
- **Ubuntu 22.04 LTS**
- **Debian 12**
- **Rocky Linux 9**

系统配置:

```bash
# 更新系统
sudo apt update && sudo apt upgrade -y

# 安装基础工具
sudo apt install -y \
  ca-certificates \
  curl \
  gnupg \
  lsb-release \
  htop \
  iotop \
  net-tools \
  vim \
  git
```

### 2.2 Docker 安装

```bash
# 安装 Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# 添加当前用户到 docker 组
sudo usermod -aG docker $USER

# 验证安装
docker --version
docker compose version
```

### 2.3 DNS 与证书

1. 配置域名解析
2. 使用 Let's Encrypt 获取 SSL 证书

```bash
# 安装 certbot
sudo apt install -y certbot python3-certbot-nginx

# 获取证书
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com
```

---

## 3. 部署流程

### 3.1 准备配置文件

```bash
# 复制生产环境配置
cp .env.example .env.production
vim .env.production  # 填入生产配置

# 验证配置
docker compose --env-file .env.production config
```

### 3.2 数据库初始化

```bash
# 启动数据库
docker compose --env-file .env.production up -d postgres redis

# 等待数据库健康
docker compose --env-file .env.production exec postgres pg_isready -U coolai

# 运行迁移 (从 user-service 目录执行)
cd services/user-service
cargo run -- migrate
```

### 3.3 完整部署

```bash
# 启动所有服务
docker compose --env-file .env.production up -d

# 查看日志
docker compose --env-file .env.production logs -f

# 检查服务状态
docker compose --env-file .env.production ps
```

### 3.4 蓝绿部署 (零停机)

```bash
# 部署新版本
docker compose --env-file .env.production up -d --no-deps --build web-app user-service

# 验证健康
curl http://localhost:8000/health

# 如有问题，快速回滚
docker compose --env-file .env.production up -d web-app@previous user-service@previous
```

---

## 4. 配置管理

### 4.1 环境变量

| 变量 | 必填 | 说明 |
|------|------|------|
| `NODE_ENV` | 是 | 运行环境 (`production`) |
| `DATABASE_URL` | 是 | PostgreSQL 连接 URL |
| `REDIS_URL` | 是 | Redis 连接 URL |
| `JWT_SECRET` | 是 | JWT 签名密钥 (生产环境必须强随机) |
| `STRIPE_SECRET_KEY` | 是 | Stripe 密钥 |
| `STRIPE_WEBHOOK_SECRET` | 是 | Stripe Webhook 签名 |

### 4.2 密钥管理

**使用环境变量 (推荐)**

```bash
# 生产环境建议使用 Docker secrets 或 Vault
# 生成 JWT_SECRET (示例)
openssl rand -hex 64
```

---

## 5. 监控与告警

### 5.1 系统监控

```bash
# 安装 Prometheus + Grafana
docker compose -f docker-compose.monitoring.yml up -d
```

### 5.2 关键指标

| 指标 | 告警阈值 | 说明 |
|------|----------|------|
| CPU 使用率 | > 80% | 15 分钟持续 |
| 内存使用率 | > 85% | 5 分钟持续 |
| 磁盘空间 | > 90% | 立即告警 |
| API 延迟 | > 500ms (P95) | 性能下降 |
| 错误率 | > 5% | 请求错误率高 |

### 5.3 日志聚合

使用 ELK 或 Loki + Promtail 进行日志聚合。

---

## 6. 备份与恢复

### 6.1 数据库备份

```bash
# 每日自动备份
0 2 * * * /var/backup/coolai/backup.sh

# backup.sh 内容
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
docker exec coolai-postgres pg_dump -U coolai coolai_db > /var/backup/coolai/db_$DATE.sql
gzip /var/backup/coolai/db_$DATE.sql

# 保留最近 30 天备份
find /var/backup/coolai -type f -name "db_*.sql.gz" -mtime +30 -delete
```

### 6.2 恢复流程

```bash
# 1. 停止应用服务
docker compose --env-file .env.production stop web-app user-service

# 2. 恢复数据库
gunzip -c db_backup.sql.gz | docker exec -i coolai-postgres psql -U coolai coolai_db

# 3. 重启服务
docker compose --env-file .env.production up -d
```

---

## 7. 安全

### 7.1 网络安全

```bash
# 配置防火墙 (ufw 示例)
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow ssh
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable

# 检查状态
sudo ufw status
```

### 7.2 容器安全

- 使用非 root 用户运行
- 定期更新基础镜像
- 限制容器资源

### 7.3 应用安全

- 所有请求经过 WAF
- 定期进行安全审计
- 密码哈希使用 bcrypt/argon2
- 敏感数据加密存储

---

## 8. 故障排查

### 8.1 数据库问题

```bash
# 检查数据库连接
docker compose --env-file .env.production exec postgres psql -U coolai -c "SELECT 1"

# 查看慢查询
docker compose --env-file .env.production exec postgres psql -U coolai -c """
SELECT query, calls, total_time, mean_time
FROM pg_stat_statements
ORDER BY mean_time DESC
LIMIT 10;
"""
```

### 8.2 应用日志

```bash
# 查看所有服务日志
docker compose --env-file .env.production logs -f

# 特定服务
docker compose --env-file .env.production logs user-service

# 最近 1000 行
docker compose --env-file .env.production logs --tail 1000 user-service
```

### 8.3 常见错误

| 错误 | 原因 | 解决方案 |
|------|------|----------|
| Connection refused (Postgres) | 数据库未启动或网络问题 | 检查 `docker compose ps` 和端口 |
| JWT verification failed | 密钥错误或过期 | 检查 `JWT_SECRET` |
| Payment gateway error | Stripe 密钥无效 | 检查 Stripe 配置 |

---

## 附录

### A. 生产环境检查清单

- [ ] 系统已更新并安全加固
- [ ] 防火墙已配置
- [ ] SSL 证书已安装并自动续期
- [ ] 数据库已初始化并备份
- [ ] 监控与告警已配置
- [ ] 日志聚合已配置
- [ ] 密钥管理已配置
- [ ] 蓝绿部署已测试
- [ ] 灾备演练已完成
- [ ] 文档已更新

### B. 联系信息

- 技术支持: support@coolai.app
- SLA: 24x7 关键服务
- 维护窗口: 每周一凌晨 2-4 点 (UTC)

---

**文档版本**: 1.0
**最后更新**: 2024-05-13
