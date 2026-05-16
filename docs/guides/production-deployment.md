# CoolAi 生产级部署指南

## 📖 文档信息

- **操作系统**: Ubuntu 20.04.6 LTS
- **部署标准**: 生产级
- **项目**: CoolAi (酷爱) 健康社交应用
- **版本**: 1.0.0
- **最后更新**: 2026-05-15

---

## 📋 目录

1. [服务器准备](#1-服务器准备)
2. [系统配置](#2-系统配置)
3. [基础设施部署](#3-基础设施部署)
4. [后端服务部署](#4-后端服务部署)
5. [前端应用部署](#5-前端应用部署)
6. [域名和HTTPS配置](#6-域名和https配置)
7. [监控和日志](#7-监控和日志)
8. [备份和恢复](#8-备份和恢复)
9. [常见问题和故障排查](#9-常见问题和故障排查)
10. [生产级运维清单](#10-生产级运维清单)

---

## 1. 服务器准备

### 1.1 硬件要求

#### 生产环境最小配置
```
CPU: 4 核心
内存: 8 GB
磁盘: 100 GB SSD
带宽: 10 Mbps
公网IP: 1个
```

#### 生产环境推荐配置
```
CPU: 8 核心或更多
内存: 16 GB 或更多
磁盘: 200 GB SSD 或更多
带宽: 50 Mbps 或更多
公网IP: 1个
```

### 1.2 系统更新和升级

```bash
# 更新软件包索引
sudo apt-get update

# 升级所有软件包
sudo apt-get upgrade -y

# 重启系统（如果有内核更新）
sudo reboot
```

### 1.3 安装必要的系统工具

```bash
# 安装基础工具
sudo apt-get install -y \
    curl \
    wget \
    git \
    vim \
    htop \
    iotop \
    net-tools \
    telnet \
    unzip \
    zip \
    software-properties-common \
    ca-certificates \
    gnupg \
    lsb-release \
    fail2ban
```

### 1.4 创建专用用户

```bash
# 创建 coolai 用户
sudo adduser coolai

# 添加到 sudo 组（可选）
sudo usermod -aG sudo coolai

# 切换到 coolai 用户
sudo su - coolai
```

---

## 2. 系统配置

### 2.1 防火墙配置

```bash
# 安装 ufw 防火墙
sudo apt-get install -y ufw

# 设置默认策略
sudo ufw default deny incoming
sudo ufw default allow outgoing

# 允许必要的端口
sudo ufw allow 22/tcp      # SSH
sudo ufw allow 80/tcp      # HTTP
sudo ufw allow 443/tcp     # HTTPS
sudo ufw allow 8000:8010/tcp # 服务端口范围

# 启用防火墙
sudo ufw enable

# 检查状态
sudo ufw status
```

### 2.2 SSH 安全配置

```bash
# 编辑 SSH 配置
sudo vim /etc/ssh/sshd_config

# 添加或修改以下配置
PermitRootLogin no
PasswordAuthentication yes
ClientAliveInterval 300
ClientAliveCountMax 2
MaxAuthTries 3

# 重启 SSH 服务
sudo systemctl restart sshd
```

### 2.3 Fail2ban 配置

```bash
# 创建 Fail2ban SSH 配置
sudo tee /etc/fail2ban/jail.local > /dev/null <<EOF
[DEFAULT]
bantime = 7200
findtime = 300
maxretry = 3

[sshd]
enabled = true
port = ssh
logpath = %(sshd_log)s
backend = %(sshd_backend)s
EOF

# 重启 Fail2ban
sudo systemctl restart fail2ban
sudo systemctl enable fail2ban
```

### 2.4 系统参数优化

```bash
# 创建系统参数优化配置
sudo tee /etc/sysctl.d/99-coolai.conf > /dev/null <<EOF
# 网络优化
net.core.somaxconn = 65535
net.core.netdev_max_backlog = 65536
net.ipv4.tcp_max_syn_backlog = 65536
net.ipv4.tcp_tw_reuse = 1
net.ipv4.tcp_fin_timeout = 15
net.core.rmem_max = 16777216
net.core.wmem_max = 16777216
net.ipv4.tcp_rmem = 4096 87380 16777216
net.ipv4.tcp_wmem = 4096 65536 16777216

# 文件描述符
fs.file-max = 65535
EOF

# 应用配置
sudo sysctl -p /etc/sysctl.d/99-coolai.conf

# 配置文件描述符限制
sudo tee /etc/security/limits.d/coolai.conf > /dev/null <<EOF
*       soft    nofile  65535
*       hard    nofile  65535
EOF
```

---

## 3. 基础设施部署

### 3.1 安装 Docker

```bash
# 添加 Docker 官方 GPG 密钥
sudo install -m 0755 -d /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /etc/apt/keyrings/docker.gpg
sudo chmod a+r /etc/apt/keyrings/docker.gpg

# 添加 Docker 仓库
echo \
  "deb [arch="$(dpkg --print-architecture)" signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/ubuntu \
  "$(. /etc/os-release && echo "$VERSION_CODENAME")" stable" | \
  sudo tee /etc/apt/sources.list.d/docker.list > /dev/null

# 安装 Docker
sudo apt-get update
sudo apt-get install -y \
    docker-ce \
    docker-ce-cli \
    containerd.io \
    docker-buildx-plugin \
    docker-compose-plugin

# 将当前用户添加到 docker 组
sudo usermod -aG docker $USER
newgrp docker

# 验证 Docker 安装
docker --version
docker compose version
```

### 3.2 配置 Docker

```bash
# 创建 Docker 配置目录
sudo mkdir -p /etc/docker

# 配置 Docker daemon
sudo tee /etc/docker/daemon.json > /dev/null <<EOF
{
  "log-driver": "json-file",
  "log-opts": {
    "max-size": "10m",
    "max-file": "3"
  },
  "storage-driver": "overlay2",
  "default-ulimits": {
    "nofile": {
      "Name": "nofile",
      "Hard": 65535,
      "Soft": 65535
    }
  }
}
EOF

# 重启 Docker
sudo systemctl restart docker
sudo systemctl enable docker
```

### 3.3 部署基础设施服务

```bash
# 进入项目目录
cd ~/coolai

# 创建生产环境配置文件
cp .env.example .env.production

# 编辑生产环境配置
vim .env.production

# 使用 Docker Compose 部署基础设施
docker compose -f docker-compose.yml up -d \
    postgres \
    redis \
    minio

# 检查服务状态
docker compose ps
```

### 3.4 数据库初始化

```bash
# 等待数据库启动
sleep 10

# 复制迁移脚本到数据库容器
docker cp infrastructure/database/migrations/001_initial_schema.sql coolai_postgres:/tmp/

# 执行数据库迁移
docker exec -it coolai_postgres psql -U coolai_user -d coolai_db -f /tmp/001_initial_schema.sql

# 验证数据
docker exec -it coolai_postgres psql -U coolai_user -d coolai_db -c "\dt"
```

---

## 4. 后端服务部署

### 4.1 构建后端服务

```bash
# 进入项目目录
cd ~/coolai

# 构建所有后端服务
docker compose -f docker-compose.yml build
```

### 4.2 部署用户服务

```bash
# 部署用户服务
docker compose -f docker-compose.yml up -d user-service

# 查看日志
docker compose logs -f user-service

# 健康检查
curl http://localhost:8000/health
```

### 4.3 部署内容服务

```bash
# 部署内容服务
docker compose -f docker-compose.yml up -d content-service

# 查看日志
docker compose logs -f content-service

# 健康检查
curl http://localhost:8001/health
```

### 4.4 部署其他服务

```bash
# 部署支付服务
docker compose -f docker-compose.yml up -d payment-service

# 部署社交服务
docker compose -f docker-compose.yml up -d social-service

# 部署媒体服务
docker compose -f docker-compose.yml up -d media-service

# 部署通知服务
docker compose -f docker-compose.yml up -d notification-service

# 部署分析服务
docker compose -f docker-compose.yml up -d analytics-service

# 验证所有服务
docker compose ps
```

### 4.5 服务配置和环境变量

确保 `.env.production` 文件包含以下配置：

```env
# 数据库
DATABASE_URL=postgresql://coolai_user:your_strong_password@localhost:5432/coolai_db

# Redis
REDIS_URL=redis://localhost:6379/0

# JWT 密钥
JWT_SECRET=your_very_secure_jwt_secret_key_here_32chars_min

# Stripe 支付
STRIPE_SECRET_KEY=sk_live_your_stripe_secret_key
STRIPE_PUBLISHABLE_KEY=pk_live_your_stripe_publishable_key

# 微信支付
WECHATPAY_MCH_ID=your_merchant_id
WECHATPAY_API_KEY=your_api_key

# 支付宝
ALIPAY_APP_ID=your_alipay_app_id
ALIPAY_PRIVATE_KEY=your_private_key

# 邮件配置
SMTP_HOST=smtp.yourdomain.com
SMTP_PORT=587
SMTP_USER=noreply@coolai.app
SMTP_PASS=your_smtp_password

# 文件存储
MINIO_ENDPOINT=http://localhost:9000
MINIO_ACCESS_KEY=minioadmin
MINIO_SECRET_KEY=minioadmin
```

---

## 5. 前端应用部署

### 5.1 安装 Node.js 和 PNPM

```bash
# 安装 Node.js
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo bash -
sudo apt-get install -y nodejs

# 安装 PNPM
curl -fsSL https://get.pnpm.io/install.sh | sh -
source ~/.bashrc

# 验证安装
node --version
pnpm --version
```

### 5.2 构建 Web 应用

```bash
# 进入项目目录
cd ~/coolai

# 安装依赖
pnpm install

# 构建 Web 应用
pnpm build:web
```

### 5.3 部署 Nginx 反向代理

```bash
# 安装 Nginx
sudo apt-get install -y nginx

# 创建 Nginx 配置目录
sudo mkdir -p /etc/nginx/sites-available
sudo mkdir -p /etc/nginx/sites-enabled

# 创建配置文件
sudo tee /etc/nginx/sites-available/coolai > /dev/null <<EOF
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;

    # Web 应用
    location / {
        root /home/coolai/coolai/apps/web/dist;
        try_files $uri $uri/ /index.html;
    }

    # 用户服务 API
    location /api/users {
        proxy_pass http://localhost:8000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # 内容服务 API
    location /api/content {
        proxy_pass http://localhost:8001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # 支付服务 API
    location /api/payment {
        proxy_pass http://localhost:8002;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # 社交服务 API
    location /api/social {
        proxy_pass http://localhost:8003;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # 媒体服务 API
    location /api/media {
        proxy_pass http://localhost:8004;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # 通知服务 API
    location /api/notification {
        proxy_pass http://localhost:8005;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # 分析服务 API
    location /api/analytics {
        proxy_pass http://localhost:8006;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # Gzip 压缩
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/plain text/css text/xml text/javascript application/javascript application/xml+rss application/json image/svg+xml;
}
EOF

# 启用网站
sudo ln -s /etc/nginx/sites-available/coolai /etc/nginx/sites-enabled/

# 测试配置
sudo nginx -t

# 重启 Nginx
sudo systemctl restart nginx
sudo systemctl enable nginx
```

---

## 6. 域名和HTTPS配置

### 6.1 域名配置

1. 登录域名管理控制台（阿里云、腾讯云、Cloudflare 等）
2. 创建以下 DNS 记录：

```
A记录: yourdomain.com -> 您的服务器IP
A记录: www.yourdomain.com -> 您的服务器IP
```

### 6.2 使用 Certbot 安装 SSL 证书

```bash
# 安装 Certbot
sudo apt-get install -y certbot python3-certbot-nginx

# 获取证书
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com

# 证书自动续期
sudo certbot renew --dry-run

# 创建自动续期 cron 任务
sudo tee /etc/cron.d/certbot > /dev/null <<EOF
0 0,12 * * * root certbot renew --quiet --post-hook "systemctl reload nginx"
EOF
```

### 6.3 更新 Nginx 配置为 HTTPS

```bash
# 编辑 Nginx 配置，Certbot 会自动更新
sudo vim /etc/nginx/sites-available/coolai
```

---

## 7. 监控和日志

### 7.1 部署监控服务

```bash
# 部署 Prometheus 和 Grafana
docker compose -f docker-compose.yml up -d prometheus grafana

# 配置 Prometheus 数据源
# 在 Grafana 中添加数据源: http://prometheus:9090

# 部署日志收集
docker compose -f docker-compose.yml up -d loki promtail
```

### 7.2 配置系统监控

```bash
# 安装 node-exporter
docker run -d \
  --name node-exporter \
  --restart always \
  --net host \
  --pid host \
  -v /:/host:ro,rslave \
  quay.io/prometheus/node-exporter:latest \
  --path.rootfs=/host
```

---

## 8. 备份和恢复

### 8.1 配置自动备份

```bash
# 创建备份脚本
sudo tee /usr/local/bin/coolai-backup.sh > /dev/null <<EOF
#!/bin/bash

# 配置
BACKUP_DIR="/var/backups/coolai"
DATE=$(date +%Y%m%d_%H%M%S)
DB_NAME="coolai_db"
DB_USER="coolai_user"

# 创建目录
mkdir -p $BACKUP_DIR

# 备份数据库
docker exec coolai_postgres pg_dump -U $DB_USER $DB_NAME | gzip > $BACKUP_DIR/db_$DATE.sql.gz

# 备份上传文件
docker exec coolai_minio mkdir -p /data/backup
docker exec coolai_minio mc alias set local http://localhost:9000 minioadmin minioadmin
docker exec coolai_minio mc cp -r /data/uploads /data/backup/$DATE/

# 清理 7 天前的备份
find $BACKUP_DIR -name "db_*.sql.gz" -mtime +7 -delete
EOF

# 设置执行权限
sudo chmod +x /usr/local/bin/coolai-backup.sh

# 添加到 cron，每天凌晨 2 点执行
sudo tee /etc/cron.d/coolai-backup > /dev/null <<EOF
0 2 * * * root /usr/local/bin/coolai-backup.sh >> /var/log/coolai-backup.log 2>&1
EOF
```

### 8.2 恢复流程

```bash
#!/bin/bash

# 恢复数据库
gunzip -c /var/backups/coolai/db_20260515_020000.sql.gz | docker exec -i coolai_postgres psql -U coolai_user coolai_db

# 恢复文件
# 根据备份策略恢复 MinIO 文件
```

---

## 9. 常见问题和故障排查

### 9.1 服务无法启动

```bash
# 查看服务日志
docker compose logs -f <service_name>

# 检查资源使用
df -h
free -h
docker stats

# 检查端口占用
netstat -tlnp
```

### 9.2 数据库连接问题

```bash
# 检查数据库服务
docker compose ps postgres
docker compose logs postgres

# 测试连接
docker exec -it coolai_postgres psql -U coolai_user -d coolai_db
```

### 9.3 SSL 证书问题

```bash
# 检查证书状态
sudo certbot certificates

# 手动续期
sudo certbot renew --force-renewal

# 查看详细日志
tail -f /var/log/letsencrypt/letsencrypt.log
```

---

## 10. 生产级运维清单

### 10.1 每日检查清单
- [ ] 服务器健康检查（CPU, 内存, 磁盘）
- [ ] 服务运行状态检查
- [ ] 数据库健康检查
- [ ] 备份执行检查

### 10.2 每周检查清单
- [ ] 日志检查和分析
- [ ] 性能监控分析
- [ ] 安全日志检查

### 10.3 每月检查清单
- [ ] 系统安全更新
- [ ] SSL 证书检查
- [ ] 备份完整性验证
- [ ] 性能优化

### 10.4 紧急响应流程
1. 确认问题
2. 查看相关日志
3. 检查监控数据
4. 尝试恢复
5. 记录和复盘

---

## 🎉 部署完成

恭喜！您已成功完成 CoolAi 生产级部署。

### 验证部署

```bash
# 访问应用
https://yourdomain.com

# 访问管理后台
https://yourdomain.com/admin

# 检查 API 健康
https://yourdomain.com/api/users/health
https://yourdomain.com/api/content/health
```

### 后续步骤

1. **配置监控警报** - 设置 Grafana 警报规则
2. **配置自动扩展** - 根据负载配置自动扩展策略
3. **添加 CI/CD** - 配置自动化部署流程
4. **文档完善** - 根据实际部署情况补充文档
5. **性能测试** - 进行压力测试和优化

---

## 📞 技术支持

如有问题，请参考：
- [项目文档](docs/)
- [架构设计](infrastructure/)
- [问题模板](.github/ISSUE_TEMPLATE/)

**祝部署顺利！**
