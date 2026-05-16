#!/bin/bash

# CoolAi 生产环境自动化部署脚本
# 适用于 Ubuntu 20.04.6 LTS
set -e  # 遇到错误立即退出

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# 日志函数
log_info() {
    echo -e "${BLUE}[INFO]${NC} $(date '+%Y-%m-%d %H:%M:%S') - $1"
}

log_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $(date '+%Y-%m-%d %H:%M:%S') - $1"
}

log_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $(date '+%Y-%m-%d %H:%M:%S') - $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $(date '+%Y-%m-%d %H:%M:%S') - $1"
}

# 检查是否为 root 用户
if [ "$EUID" -eq 0 ]; then
    log_warning "建议不要使用 root 用户运行此脚本，使用具有 sudo 权限的普通用户"
    read -p "是否继续？(y/n): " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        exit 1
    fi
fi

# 项目配置
PROJECT_DIR="$HOME/coolai"
BACKUP_DIR="/var/backups/coolai"
ENV_FILE="$PROJECT_DIR/.env.production"

# 欢迎信息
echo "============================================"
echo "  CoolAi 生产环境自动化部署"
echo "  适用于 Ubuntu 20.04.6 LTS"
echo "============================================"
echo ""

# 1. 系统准备
log_info "步骤 1/10: 系统准备"

# 更新系统
log_info "更新系统软件包..."
sudo apt-get update -y
sudo apt-get upgrade -y

# 安装必要工具
log_info "安装基础工具..."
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

log_success "系统准备完成"

# 2. 系统配置优化
log_info "步骤 2/10: 系统配置优化"

# 防火墙配置
log_info "配置防火墙..."
sudo apt-get install -y ufw
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw allow 8000:8010/tcp
sudo ufw --force enable

# Fail2ban 配置
log_info "配置 Fail2ban..."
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
sudo systemctl restart fail2ban
sudo systemctl enable fail2ban

# 系统参数优化
log_info "优化系统参数..."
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
sudo sysctl -p /etc/sysctl.d/99-coolai.conf

sudo tee /etc/security/limits.d/coolai.conf > /dev/null <<EOF
*       soft    nofile  65535
*       hard    nofile  65535
EOF

log_success "系统配置优化完成"

# 3. 安装 Docker
log_info "步骤 3/10: 安装 Docker"

# 添加 Docker GPG 密钥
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

# 将用户添加到 docker 组
sudo usermod -aG docker $USER

# 配置 Docker
sudo mkdir -p /etc/docker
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
sudo systemctl restart docker
sudo systemctl enable docker

log_success "Docker 安装完成"

# 4. 安装 Node.js 和 PNPM
log_info "步骤 4/10: 安装 Node.js 和 PNPM"

# 安装 Node.js
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo bash -
sudo apt-get install -y nodejs

# 安装 PNPM
curl -fsSL https://get.pnpm.io/install.sh | sh -
export PNPM_HOME="$HOME/.local/share/pnpm"
export PATH="$PNPM_HOME:$PATH"

log_success "Node.js 和 PNPM 安装完成"

# 5. 获取项目代码
log_info "步骤 5/10: 获取项目代码"

if [ -d "$PROJECT_DIR" ]; then
    log_warning "项目目录已存在，是否拉取最新代码？"
    read -p "(y/n): " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        cd "$PROJECT_DIR"
        git pull origin main
    fi
else
    git clone https://github.com/coolai/coolai.git "$PROJECT_DIR"
    cd "$PROJECT_DIR"
fi

# 6. 配置生产环境
log_info "步骤 6/10: 配置生产环境"

# 复制环境配置文件
if [ ! -f "$ENV_FILE" ]; then
    cp "$PROJECT_DIR/.env.example" "$ENV_FILE"
    
    # 生成随机密钥
    generate_secret() {
        openssl rand -base64 32 | tr -d '=+/' | head -c 32
    }
    
    JWT_SECRET=$(generate_secret)
    DB_PASSWORD=$(generate_secret)
    REDIS_PASSWORD=$(generate_secret)
    
    # 更新环境配置
    sed -i "s/JWT_SECRET=.*$/JWT_SECRET=$JWT_SECRET/" "$ENV_FILE"
    sed -i "s/DB_PASSWORD=.*$/DB_PASSWORD=$DB_PASSWORD/" "$ENV_FILE"
    sed -i "s/REDIS_PASSWORD=.*$/REDIS_PASSWORD=$REDIS_PASSWORD/" "$ENV_FILE"
    
    log_success "已自动生成安全密钥"
fi

echo ""
echo "请编辑生产环境配置文件: $ENV_FILE"
read -p "按回车键继续..."

# 7. 安装项目依赖
log_info "步骤 7/10: 安装项目依赖"

cd "$PROJECT_DIR"
pnpm install

# 8. 构建项目
log_info "步骤 8/10: 构建项目"

# 构建前端应用
pnpm build

# 9. 部署服务
log_info "步骤 9/10: 部署服务"

# 部署基础设施
docker compose -f "$PROJECT_DIR/docker-compose.production.yml" up -d postgres redis minio

# 等待数据库启动
log_info "等待数据库启动..."
sleep 15

# 执行数据库迁移
log_info "执行数据库迁移..."
docker cp "$PROJECT_DIR/infrastructure/database/migrations/001_initial_schema.sql" coolai_postgres:/tmp/
docker exec coolai_postgres psql -U coolai_user -d coolai_db -f /tmp/001_initial_schema.sql

# 部署所有服务
log_info "部署所有后端服务..."
docker compose -f "$PROJECT_DIR/docker-compose.production.yml" up -d --build

# 10. 部署 Nginx
log_info "步骤 10/10: 部署 Nginx"

# 安装 Nginx
sudo apt-get install -y nginx

# 创建 Nginx 配置
sudo tee /etc/nginx/sites-available/coolai > /dev/null <<EOF
server {
    listen 80;
    server_name _;

    # Web 应用
    location / {
        root $PROJECT_DIR/apps/web/dist;
        try_files \$uri \$uri/ /index.html;
    }

    # 用户服务 API
    location /api/users {
        proxy_pass http://localhost:8000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
    }

    # 内容服务 API
    location /api/content {
        proxy_pass http://localhost:8001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
    }

    # 支付服务 API
    location /api/payment {
        proxy_pass http://localhost:8002;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
    }

    # 社交服务 API
    location /api/social {
        proxy_pass http://localhost:8003;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
    }

    # 媒体服务 API
    location /api/media {
        proxy_pass http://localhost:8004;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
    }

    # 通知服务 API
    location /api/notification {
        proxy_pass http://localhost:8005;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
    }

    # 分析服务 API
    location /api/analytics {
        proxy_pass http://localhost:8006;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
    }

    # Gzip 压缩
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/plain text/css text/xml text/javascript application/javascript application/xml+rss application/json image/svg+xml;
}
EOF

# 启用网站
sudo ln -sf /etc/nginx/sites-available/coolai /etc/nginx/sites-enabled/
sudo rm -f /etc/nginx/sites-enabled/default

# 测试配置
sudo nginx -t

# 重启 Nginx
sudo systemctl restart nginx
sudo systemctl enable nginx

# 创建备份目录
sudo mkdir -p "$BACKUP_DIR"
sudo chown $USER:$USER "$BACKUP_DIR"

log_success "Nginx 部署完成"

# 部署完成
echo ""
echo "============================================"
echo "  部署完成！"
echo "============================================"
echo ""
log_success "CoolAi 生产环境部署成功"
echo ""
echo "下一步操作:"
echo "  1. 配置域名 DNS 解析"
echo "  2. 安装 SSL 证书 (使用 Certbot)"
echo "  3. 配置支付和邮件等服务"
echo "  4. 访问应用进行测试"
echo ""
echo "服务状态:"
cd "$PROJECT_DIR" && docker compose -f docker-compose.production.yml ps
echo ""
echo "查看日志:"
echo "  docker compose -f docker-compose.production.yml logs -f"
echo ""
echo "详细文档请参考: docs/guides/production-deployment.md"
echo ""
