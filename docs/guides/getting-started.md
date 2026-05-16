# CoolAi 开发指南

## 📖 目录

1. [环境准备](#环境准备)
2. [项目结构](#项目结构)
3. [快速开始](#快速开始)
4. [开发工作流](#开发工作流)
5. [API 开发](#api-开发)
6. [前端开发](#前端开发)
7. [测试](#测试)
8. [部署](#部署)

---

## 环境准备

### 系统要求

- **Node.js**: 20.x 或更高版本
- **pnpm**: 8.x 或更高版本
- **Rust**: 1.75+ (用于后端服务)
- **Go**: 1.21+ (用于部分后端服务)
- **Python**: 3.11+ (用于分析服务)
- **Docker**: 24.x 或更高版本
- **Docker Compose**: 2.x 或更高版本

### 安装依赖

```bash
# 安装 Node.js
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

# 安装 pnpm
npm install -g pnpm

# 安装 Rust
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh

# 安装 Go
wget https://go.dev/dl/go1.21.linux-amd64.tar.gz
sudo tar -C /usr/local -xzf go1.21.linux-amd64.tar.gz
export PATH=$PATH:/usr/local/go/bin
```

---

## 项目结构

```
coolai/
├── apps/                    # 应用程序
│   ├── web/                # Web 应用 (React)
│   ├── mobile/             # 移动应用 (React Native)
│   ├── desktop/            # 桌面应用 (Tauri)
│   └── admin/             # 管理后台 (React)
├── packages/               # 共享包
│   ├── types/             # TypeScript 类型定义
│   ├── api-client/       # API 客户端
│   ├── ui/               # UI 组件库
│   ├── config/           # 配置管理
│   └── test-utils/       # 测试工具
├── services/              # 后端服务
│   ├── user-service/     # 用户服务 (Rust)
│   ├── content-service/  # 内容服务 (Rust)
│   ├── payment-service/  # 支付服务 (Go)
│   ├── social-service/   # 社交服务 (Rust)
│   ├── media-service/    # 媒体服务 (Rust)
│   ├── notification-service/ # 通知服务 (Go)
│   └── analytics-service/ # 分析服务 (Python)
└── infrastructure/       # 基础设施
    ├── database/         # 数据库配置
    ├── k8s/             # Kubernetes 配置
    └── monitoring/      # 监控配置
```

---

## 快速开始

### 1. 克隆项目

```bash
git clone https://github.com/coolai/coolai.git
cd coolai
```

### 2. 安装依赖

```bash
pnpm install
```

### 3. 配置环境变量

```bash
cp .env.example .env.local
```

编辑 `.env.local` 文件，填入必要的环境变量。

### 4. 启动本地服务

```bash
# 启动数据库和 Redis
docker-compose up -d postgres redis

# 运行数据库迁移
pnpm db:migrate

# 启动开发服务器
pnpm dev
```

### 5. 访问应用

- Web 应用: http://localhost:3000
- 管理后台: http://localhost:3001
- API 文档: http://localhost:8000/docs

---

## 开发工作流

### 1. 创建新功能

```bash
# 创建新分支
git checkout -b feature/my-new-feature

# 进行开发...

# 提交代码
git add .
git commit -m "feat: add my new feature"

# 推送并创建 PR
git push origin feature/my-new-feature
```

### 2. 代码规范

项目使用以下工具进行代码规范：

- **ESLint**: TypeScript/JavaScript 代码检查
- **Prettier**: 代码格式化
- **TypeScript**: 严格类型检查

```bash
# 检查代码规范
pnpm lint

# 自动修复代码格式
pnpm format

# 类型检查
pnpm type-check
```

### 3. 测试

```bash
# 运行所有测试
pnpm test

# 运行特定包的测试
pnpm --filter @coolai/types test

# 生成测试覆盖率报告
pnpm test:coverage
```

---

## API 开发

### 后端服务架构

每个后端服务都有相同的结构：

```
services/{service-name}/
├── src/
│   ├── main.rs              # 服务入口
│   ├── config.rs           # 配置管理
│   ├── errors.rs           # 错误处理
│   ├── models.rs           # 数据模型
│   ├── handlers/           # HTTP 处理函数
│   ├── repositories/       # 数据访问层
│   ├── services/           # 业务逻辑
│   ├── middleware/         # 中间件
│   └── utils/             # 工具函数
├── Cargo.toml              # Rust 依赖
└── Dockerfile             # Docker 配置
```

### 添加新的 API 端点

1. 在 `models.rs` 中定义数据模型：

```rust
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct NewFeature {
    pub id: Uuid,
    pub name: String,
    pub description: String,
    pub created_at: DateTime<Utc>,
}
```

2. 在 `handlers/` 中添加处理函数：

```rust
pub async fn get_feature(
    Extension(pool): Extension<PgPool>,
    Path(id): Path<Uuid>,
) -> Result<Json<NewFeature>, AppError> {
    let feature = repository::get_feature_by_id(&pool, id).await?;
    Ok(Json(feature))
}
```

3. 在 `main.rs` 中注册路由：

```rust
Router::new()
    .route("/features/:id", get(handlers::get_feature))
```

---

## 前端开发

### 添加新页面

1. 创建页面组件：

```tsx
// apps/web/src/pages/MyPage.tsx
import React from 'react';

export function MyPage() {
  return (
    <div>
      <h1>My Page</h1>
    </div>
  );
}
```

2. 在路由中注册：

```tsx
// apps/web/src/App.tsx
import { MyPage } from './pages/MyPage';

<Route path="/my-page" element={<MyPage />} />
```

### 使用 API 客户端

```tsx
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@coolai/api-client';

function MyComponent() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['myData'],
    queryFn: () => apiClient.getMyData(),
  });

  if (isLoading) return <div>Loading...</div>;
  if (error) return <div>Error!</div>;

  return <div>{JSON.stringify(data)}</div>;
}
```

### 使用 UI 组件

```tsx
import { Button, Card, Input } from '@coolai/ui';

function MyForm() {
  return (
    <Card>
      <Input label="Name" placeholder="Enter your name" />
      <Button variant="primary">Submit</Button>
    </Card>
  );
}
```

---

## 测试

### 单元测试

```bash
# 运行所有单元测试
pnpm test

# 运行特定文件的测试
pnpm test src/utils/helper.test.ts

# 监听模式
pnpm test:watch
```

### 集成测试

```bash
# 启动测试数据库
docker-compose -f docker-compose.test.yml up -d

# 运行集成测试
pnpm test:integration
```

### 端到端测试

```bash
# 安装 Playwright
pnpm exec playwright install

# 运行 E2E 测试
pnpm test:e2e
```

---

## 部署

### Docker 部署

```bash
# 构建镜像
docker build -t coolai:latest .

# 运行容器
docker-compose up -d
```

### Kubernetes 部署

```bash
# 应用 Kubernetes 配置
kubectl apply -f infrastructure/k8s/

# 检查 Pod 状态
kubectl get pods -n coolai
```

### 持续部署

项目使用 GitHub Actions 进行 CI/CD。推送到 `main` 分支会自动部署到生产环境。

---

## 📚 更多资源

- [项目规格文档](./SPEC.md)
- [部署指南](./DEPLOYMENT.md)
- [API 文档](../docs/api/openapi.yaml)
- [架构设计](../docs/architecture/system-design.md)

---

**最后更新**: 2024年5月14日
**版本**: 1.0.0
