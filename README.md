# CoolAi (酷爱) - 健康社交应用

> 跨平台健康社交应用，结合饮食、运动、社交、睡眠和压力管理，打造健康生活方式

[![License](https://img.shields.io/badge/license-Commercial-blue.svg)](LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.3-blue)](https://www.typescriptlang.org/)
[![Rust](https://img.shields.io/badge/Rust-1.75-orange)](https://www.rust-lang.org/)
[![React](https://img.shields.io/badge/React-18.2-61dafb)](https://react.dev/)

---

## 📋 目录

- [项目概述](#项目概述)
- [系统架构](#系统架构)
- [技术栈](#技术栈)
- [快速开始](#快速开始)
- [部署指南](#部署指南)
- [API 文档](#api-文档)
- [开发指南](#开发指南)
- [故障排查](#故障排查)

---

## 🚀 项目概述

CoolAi（酷爱）是一款生产级健康社交应用，专注于：

### 核心功能

| 模块 | 功能描述 |
|------|----------|
| **饮食 (Diet)** | 低碳水、生酮饮食管理，支持多种断食模式（16+8、18+6、OMAD、5:2）|
| **运动 (Exercise)** | 重度训练、抗阻训练、Zone 2、HIIT 等运动记录 |
| **社交 (Social)** | 图片/视频内容、创作者订阅、内容付费、评论、点赞、分享 |
| **睡眠 (Sleep)** | 睡眠知识、睡眠追踪、睡眠改善建议 |
| **压力 (Stress)** | 正念冥想、压力管理、放松训练 |

### 商业模式

- 内容付费（免费预览 70%，付费查看完整内容）
- 创作者订阅（月/年订阅）
- 70:30 分成模式（创作者 70%，平台 30%）

---

## 🏗️ 系统架构

### 架构图

```
┌─────────────────────────────────────────────────────────────────┐
│                          客户端层                                 │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐ ┌───────────┐ │
│  │    Web      │  │   Android   │  │    iOS      │ │  Desktop  │ │
│  │  (React)    │  │ (React Ntv) │  │ (React Ntv) │ │ (Tauri)   │ │
│  └──────┬──────┘  └──────┬──────┘  └──────┬──────┘ └─────┬─────┘ │
└─────────┼────────────────┼────────────────┼──────────────┼─────────┘
          │                │                │              │
          └────────────────┴────────────────┴──────────────┘
                           │
┌──────────────────────────┼─────────────────────────────────────────┐
│                          API 网关层                                │
│                      (Kong / Nginx)                                │
└──────────────────────────┼─────────────────────────────────────────┘
                           │
          ┌────────────────┼────────────────┐
          │                │                │
┌─────────▼────────┐ ┌────▼───────────┐ ┌──▼──────────────┐
│  用户/内容服务    │ │  支付/通知服务  │ │  分析/搜索服务    │
│   (Rust + Axum)   │ │  (Go + Fiber)  │ │  (Python/FastAPI) │
└─────────┬────────┘ └────┬───────────┘ └──┬───────────────┘
          │                │                │
┌─────────▼────────────────▼────────────────▼──────────┐
│                    数据存储层                          │
│  ┌──────────┐  ┌─────────┐  ┌─────────┐  ┌─────────┐ │
│ │ Postgres │  │  Redis  │  │  MinIO  │  │Elastic  │ │
│ │ (主数据)  │  │(缓存/队列)│ │(对象存储) │ │(搜索引擎)│ │
│  └──────────┘  └─────────┘  └─────────┘  └─────────┘ │
└────────────────────────────────────────────────────────┘
```

---

## 🛠️ 技术栈

### 前端技术

| 技术 | 版本 | 用途 |
|------|------|------|
| React | 18.2+ | UI 框架 |
| TypeScript | 5.3+ | 类型安全 |
| React Native | 0.73+ | 移动端 |
| Tauri | 2.0+ | 桌面端 |
| Zustand | 4.5+ | 状态管理 |
| React Query | 5.15+ | 数据获取 |
| Tailwind CSS | 3.4+ | 样式框架 |

### 后端技术

| 技术 | 用途 |
|------|------|
| Rust (Axum) | 用户、内容、社交等高性能核心服务 |
| Go (Fiber) | 支付、通知等 IO 密集型服务 |
| Python (FastAPI) | 数据分析、机器学习 |

### 基础设施

| 组件 | 技术 |
|------|------|
| 数据库 | PostgreSQL 16 |
| 缓存/队列 | Redis 7 |
| 对象存储 | MinIO / S3 |
| 搜索引擎 | Elasticsearch 8 |
| API 网关 | Kong / Nginx |
| 容器 | Docker / Docker Compose |
| 编排 | Kubernetes (生产) |

---

## 🚀 快速开始

### 前置要求

- **Node.js** >= 20.x
- **pnpm** >= 8.15
- **Docker** >= 25.x (带 Compose)
- **Rust** >= 1.75 (后端开发)
- **Go** >= 1.21 (后端开发)

### 1. 克隆项目

```bash
git clone <repository-url>
cd coolai
```

### 2. 设置环境变量

```bash
cp .env.example .env
# 编辑 .env 填入真实配置
```

### 3. 启动基础设施

```bash
# 启动所有数据库和基础设施
docker compose up -d

# 等待服务健康
docker compose ps
```

### 4. 安装依赖

```bash
pnpm install
```

### 5. 构建共享包

```bash
pnpm build
```

### 6. 启动开发服务器

```bash
# 启动 Web 应用
pnpm --filter @coolai/web dev

# 启动后端服务 (新终端)
cd services/user-service
cargo run
```

---

## 📦 部署指南

### 生产环境部署

#### 1. 基础设施准备

```bash
# 使用 Docker Compose 部署
docker compose -f docker-compose.prod.yml up -d
```

#### 2. 环境变量配置

生产环境需要配置这些关键变量：

```bash
# 应用
NODE_ENV=production
APP_URL=https://yourdomain.com
API_URL=https://api.yourdomain.com

# 数据库
POSTGRES_HOST=your-postgres-host
POSTGRES_USER=coolai
POSTGRES_PASSWORD=secure-random-password
DATABASE_URL=postgresql://...

# Redis
REDIS_URL=redis://your-redis-host:6379

# JWT
JWT_SECRET=your-very-secure-jwt-secret-key-change-this

# Stripe (支付)
STRIPE_SECRET_KEY=sk_live_...
STRIPE_PUBLISHABLE_KEY=pk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...
```

#### 3. Kubernetes 部署 (可选)

Kubernetes 配置在 `infrastructure/k8s/` 目录：

```bash
# 应用配置
kubectl apply -f infrastructure/k8s/namespace.yml
kubectl apply -f infrastructure/k8s/

# 检查部署状态
kubectl get pods -n coolai
```

---

## 📚 API 文档

完整 API 文档可通过以下方式访问：

- 开发环境: http://localhost:8000/docs
- 生产环境: https://api.yourdomain.com/docs

### 核心端点

| 模块 | 端点 | 方法 | 说明 |
|------|------|------|------|
| 认证 | `/auth/login` | POST | 登录 |
| 认证 | `/auth/register` | POST | 注册 |
| 饮食 | `/fasting/sessions` | POST | 开始断食 |
| 饮食 | `/fasting/sessions/:id/end` | PUT | 结束断食 |
| 社交 | `/posts` | POST | 创建帖子 |
| 社交 | `/posts/:id/preview` | GET | 获取预览内容 |
| 支付 | `/payments/purchase-content` | POST | 购买内容 |

---

## 🤝 开发指南

### 项目结构

```
coolai/
├── apps/                      # 应用
│   ├── web/                  # Web 应用 (React SPA)
│   ├── mobile/               # 移动端 (React Native)
│   └── desktop/              # 桌面端 (Tauri)
│
├── packages/                  # 共享包
│   ├── types/                # TypeScript 类型定义
│   ├── api-client/           # API 客户端
│   ├── ui/                   # UI 组件库
│   └── config/               # 配置
│
├── services/                  # 后端服务
│   ├── user-service/         # 用户服务 (Rust)
│   ├── content-service/      # 内容服务 (Rust)
│   └── payment-service/      # 支付服务 (Go)
│
└── infrastructure/           # 基础设施配置
```

### 代码规范

- **TypeScript**: `strict: true`，严格模式
- **Rust**: `clippy::all` 警告
- **Go**: `golint` 和 `govet` 检查
- **Git hooks**: Husky + lint-staged

### 测试

```bash
# 运行所有测试
pnpm test

# 类型检查
pnpm type-check

# 代码格式化
pnpm format
```

---

## 🐛 故障排查

### 常见问题

**Q: Docker 服务启动失败**

```bash
# 查看服务日志
docker compose logs postgres

# 重置数据卷
docker compose down -v
docker compose up -d
```

**Q: TypeScript 类型错误**

```bash
# 确保所有依赖已安装
pnpm install

# 清理构建缓存
pnpm clean
pnpm build
```

**Q: 支付服务连接失败**

检查 `.env` 文件中 Stripe 密钥配置是否正确。

---

## 📄 许可证

本项目为商业软件，未经许可不得分发。

---

## 📞 支持

如有问题，请联系：
- 技术支持: support@coolai.app
- 文档: https://docs.coolai.app

---

**感谢使用 CoolAi！** ❤️
