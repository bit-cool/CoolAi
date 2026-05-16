# CoolAi (酷爱) - 健康社交应用项目规划

## 一、项目概述

### 1.1 项目定位
CoolAi（酷爱）是一款跨平台健康社交应用，以"D-E-S-S"五大核心模块（Diet饮食、Exercise运动、Social社交、Sleep睡眠、Stress压力管理）为载体，融合优质内容与社交互动，构建健康生活方式的综合平台。

### 1.2 核心价值主张
- **内容价值**: 提供科学、专业的健康知识与实用指导
- **社交价值**: 连接健康领域的创作者与用户，建立社群
- **商业价值**: 通过订阅制和内容付费实现商业化变现

### 1.3 目标用户画像
| 用户类型 | 需求特征 |
|---------|---------|
| 健康追求者 | 希望改善饮食、运动、睡眠、压力管理 |
| 内容消费者 | 寻求专业健康知识、教程、指南 |
| 内容创作者 | 健康博主、健身教练、营养师、心理咨询师 |
| 社群参与者 | 希望加入健康社群、分享经验、互相激励 |

---

## 二、技术架构设计

### 2.1 整体架构图

```
┌─────────────────────────────────────────────────────────────┐
│                      CoolAi Architecture                     │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ┌─────────────────────────────────────────────────────┐   │
│  │              Cross-Platform Client Layer              │   │
│  │  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐    │   │
│  │  │   Web   │ │ Android │ │   iOS   │ │ Desktop │    │   │
│  │  │ (React) │ │ (React) │ │ (React) │ │ (React) │    │   │
│  │  └────┬────┘ └────┬────┘ └────┬────┘ └────┬────┘    │   │
│  └───────┼──────────┼──────────┼──────────┼───────────┘   │
│          └──────────┴──────────┴──────────┘               │
│                           │                                │
│                           ▼                                │
│  ┌─────────────────────────────────────────────────────┐   │
│  │              Shared Business Logic Layer              │   │
│  │  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐    │   │
│  │  │  Core   │ │  Auth   │ │ Social  │ │ Content │    │   │
│  │  │ Module  │ │ Module  │ │ Module  │ │ Module  │    │   │
│  │  └─────────┘ └─────────┘ └─────────┘ └─────────┘    │   │
│  │  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐    │   │
│  │  │  Diet   │ │Exercise │ │  Sleep  │ │ Stress  │    │   │
│  │  │ Module  │ │ Module  │ │ Module  │ │ Module  │    │   │
│  │  └─────────┘ └─────────┘ └─────────┘ └─────────┘    │   │
│  └─────────────────────────────────────────────────────┘   │
│                           │                                │
│                           ▼                                │
│  ┌─────────────────────────────────────────────────────┐   │
│  │                    API Gateway                       │   │
│  │           (Kong / NGINX + Auth + Rate Limit)         │   │
│  └─────────────────────────────────────────────────────┘   │
│                           │                                │
│                           ▼                                │
│  ┌─────────────────────────────────────────────────────┐   │
│  │                  Backend Services                     │   │
│  │  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐    │   │
│  │  │  User   │ │ Content │ │ Payment │ │Social   │    │   │
│  │  │ Service │ │ Service │ │ Service │ │ Service │    │   │
│  │  │ (Rust)  │ │ (Rust)  │ │(GoLang) │ │ (Rust)  │    │   │
│  │  └─────────┘ └─────────┘ └─────────┘ └─────────┘    │   │
│  │  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐    │   │
│  │  │ Media   │ │Notifi-  │ │Analytics│ │ Search  │    │   │
│  │  │ Service │ │cation   │ │ Service │ │ Service │    │   │
│  │  │ (Rust)  │ │(GoLang) │ │(Python) │ │(Rust)   │    │   │
│  │  └─────────┘ └─────────┘ └─────────┘ └─────────┘    │   │
│  └─────────────────────────────────────────────────────┘   │
│                           │                                │
│                           ▼                                │
│  ┌─────────────────────────────────────────────────────┐   │
│  │                    Data Layer                        │   │
│  │  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐    │   │
│  │  │PostgreSQL│ │  Redis  │ │ S3/MinIO│ │Elastic- │    │   │
│  │  │         │ │ Cache   │ │  Media  │ │ search  │    │   │
│  │  └─────────┘ └─────────┘ └─────────┘ └─────────┘    │   │
│  └─────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

### 2.2 技术栈选型

#### 前端技术栈 (跨平台客户端)
| 技术选型 | 说明 | 优势 |
|---------|------|------|
| **React 18+** | 核心框架 | 生态成熟、组件丰富、社区活跃 |
| **TypeScript 5.x** | 类型系统 | 类型安全、IDE支持、代码可维护性 |
| **React Native** | 移动端 | 一次编写多端运行、性能接近原生 |
| **Tauri** | 桌面端 | Rust后端、安全、轻量、快速启动 |
| **Tailwind CSS** | 样式方案 | 原子化CSS、开发效率高 |
| **Zustand** | 状态管理 | 轻量、TypeScript友好 |
| **React Query** | 数据获取 | 缓存、同步、乐观更新 |
| **React Router 6** | 路由管理 | 声明式路由、嵌套路由支持 |
| **i18next** | 国际化 | 多语言支持 |
| **Framer Motion** | 动画效果 | 声明式动画、性能优化 |

#### 后端技术栈 (微服务架构)
| 服务 | 技术选型 | 适用场景 | 优势 |
|------|---------|---------|------|
| **Rust (Axum/Actix)** | 用户、内容、媒体、社交服务 | 高性能核心服务 | 内存安全、高性能、低资源占用 |
| **GoLang (Gin/Fiber)** | 支付、通知服务 | 支付、实时消息 | 并发优秀、生态完善、易部署 |
| **Python (FastAPI)** | 数据分析服务 | 数据处理、机器学习 | 数据科学生态、异步支持 |

#### 数据存储层
| 组件 | 技术选型 | 用途 |
|------|---------|------|
| **主数据库** | PostgreSQL 15+ | 结构化数据存储 |
| **缓存** | Redis 7+ | 会话、热点数据缓存 |
| **消息队列** | Redis Streams / RabbitMQ | 异步任务、事件驱动 |
| **对象存储** | S3 / MinIO | 图片、视频、文件存储 |
| **搜索引擎** | Elasticsearch | 内容搜索、推荐 |
| **时序数据** | TimescaleDB | 用户行为分析 |

#### 基础设施
| 组件 | 技术选型 |
|------|---------|
| **容器化** | Docker + Docker Compose |
| **编排** | Kubernetes (生产) / Docker Compose (开发) |
| **CI/CD** | GitHub Actions / GitLab CI |
| **监控** | Prometheus + Grafana |
| **日志** | ELK Stack |
| **网关** | Kong / NGINX |

---

## 三、项目目录结构

### 3.1 整体目录规划

```
coolai/
├── apps/                          # 应用层
│   ├── web/                       # Web应用 (React SPA)
│   ├── mobile/                    # 移动端 (React Native)
│   ├── desktop/                   # 桌面端 (Tauri + React)
│   └── admin/                     # 管理后台
│
├── packages/                      # 共享包 (Monorepo)
│   ├── ui/                        # 通用UI组件库
│   │   ├── src/
│   │   │   ├── components/       # 基础组件
│   │   │   ├── hooks/            # 通用Hooks
│   │   │   ├── layouts/          # 布局组件
│   │   │   └── styles/           # 样式系统
│   │   └── package.json
│   │
│   ├── core/                      # 核心业务逻辑
│   │   ├── src/
│   │   │   ├── modules/          # 业务模块
│   │   │   │   ├── diet/         # 饮食模块
│   │   │   │   │   ├── fasting/  # 断食功能
│   │   │   │   │   ├── nutrition/# 营养追踪
│   │   │   │   │   └── recipes/  # 食谱库
│   │   │   │   ├── exercise/     # 运动模块
│   │   │   │   │   ├── training/ # 训练计划
│   │   │   │   │   └── cardio/   # 心肺训练
│   │   │   │   ├── social/       # 社交模块
│   │   │   │   │   ├── posts/    # 帖子功能
│   │   │   │   │   ├── comments/ # 评论功能
│   │   │   │   │   └── follows/  # 关注功能
│   │   │   │   ├── sleep/        # 睡眠模块
│   │   │   │   │   ├── tracking/ # 睡眠追踪
│   │   │   │   │   └── articles/ # 睡眠文章
│   │   │   │   └── stress/       # 压力模块
│   │   │   │       ├── meditation/# 冥想功能
│   │   │   │       └── guides/   # 减压指南
│   │   │   │
│   │   │   ├── domain/           # 领域模型
│   │   │   │   ├── entities/     # 实体定义
│   │   │   │   ├── value-objects/# 值对象
│   │   │   │   └── aggregates/    # 聚合根
│   │   │   │
│   │   │   ├── application/       # 应用层
│   │   │   │   ├── commands/      # 命令处理
│   │   │   │   ├── queries/       # 查询处理
│   │   │   │   └── services/      # 应用服务
│   │   │   │
│   │   │   ├── infrastructure/    # 基础设施层
│   │   │   │   ├── persistence/  # 持久化
│   │   │   │   ├── messaging/    # 消息队列
│   │   │   │   └── external/     # 外部服务
│   │   │   │
│   │   │   └── shared/           # 共享代码
│   │   │       ├── types/        # 类型定义
│   │   │       ├── utils/        # 工具函数
│   │   │       └── constants/    # 常量定义
│   │   └── package.json
│   │
│   ├── api-client/               # API客户端
│   │   ├── src/
│   │   │   ├── client.ts         # HTTP客户端
│   │   │   ├── endpoints/        # 接口定义
│   │   │   └── types/            # API类型
│   │   └── package.json
│   │
│   ├── config/                   # 配置管理
│   │   ├── src/
│   │   │   ├── client.ts         # 客户端配置
│   │   │   └── server.ts         # 服务端配置
│   │   └── package.json
│   │
│   ├── types/                    # 共享TypeScript类型
│   │   └── package.json
│   │
│   └── test-utils/               # 测试工具
│       └── package.json
│
├── services/                     # 后端服务
│   ├── user-service/             # 用户服务 (Rust)
│   │   ├── src/
│   │   │   ├── handlers/         # HTTP处理函数
│   │   │   ├── services/         # 业务逻辑
│   │   │   ├── repositories/     # 数据访问
│   │   │   ├── models/           # 数据模型
│   │   │   ├── middleware/       # 中间件
│   │   │   └── errors.rs         # 错误定义
│   │   ├── migrations/          # 数据库迁移
│   │   ├── proto/               # Protobuf定义
│   │   └── Cargo.toml
│   │
│   ├── content-service/         # 内容服务 (Rust)
│   ├── payment-service/         # 支付服务 (GoLang)
│   ├── social-service/          # 社交服务 (Rust)
│   ├── media-service/           # 媒体服务 (Rust)
│   ├── notification-service/    # 通知服务 (GoLang)
│   └── analytics-service/       # 分析服务 (Python)
│
├── infrastructure/               # 基础设施
│   ├── database/                # 数据库配置
│   │   ├── postgres/
│   │   └── migrations/         # SQL迁移脚本
│   ├── cache/                   # Redis配置
│   ├── storage/                 # 对象存储配置
│   ├── search/                  # 搜索引擎配置
│   └── monitoring/              # 监控配置
│
├── tools/                        # 开发工具
│   ├── generators/             # 代码生成器
│   ├── scripts/                 # 脚本集合
│   └── migrations/             # 数据迁移工具
│
├── docs/                        # 文档
│   ├── api/                    # API文档
│   ├── architecture/            # 架构文档
│   └── guides/                  # 开发指南
│
├── configs/                     # 配置文件
│   ├── eslint/
│   ├── prettier/
│   ├── typescript/
│   └── Cargo.toml (workspace)
│
├── .github/                     # GitHub配置
│   └── workflows/              # CI/CD流水线
│
├── docker/                     # Docker相关
│   ├── Dockerfile.*
│   └── docker-compose.yml
│
├── package.json                # 根package.json
├── pnpm-workspace.yaml         # Monorepo配置
├── turbo.json                  # Turborepo配置
├── tsconfig.base.json           # TypeScript基础配置
└── README.md
```

### 3.2 核心模块目录结构

#### 饮食模块 (Diet)

```
diet-module/
├── domain/
│   ├── entities/
│   │   ├── meal.ts             # 餐食实体
│   │   ├── nutrition.ts        # 营养素实体
│   │   └── fasting-record.ts   # 断食记录实体
│   │
│   ├── value-objects/
│   │   ├── calorie.ts          # 卡路里值对象
│   │   ├── macro-ratio.ts      # 宏量营养素比例
│   │   └── fasting-window.ts   # 断食窗口
│   │
│   └── aggregates/
│       └── daily-nutrition.ts  # 日营养聚合
│
├── application/
│   ├── commands/
│   │   ├── log-meal.command.ts
│   │   ├── start-fasting.command.ts
│   │   └── end-fasting.command.ts
│   │
│   ├── queries/
│   │   ├── get-nutrition-summary.query.ts
│   │   └── get-fasting-history.query.ts
│   │
│   └── services/
│       ├── fasting.service.ts  # 断食计时服务
│       └── nutrition-calculator.service.ts
│
├── infrastructure/
│   ├── persistence/
│   │   └── diet.repository.ts
│   │
│   └── external/
│       └── nutrition-api.client.ts
│
└── presentation/
    ├── components/
    │   ├── fasting-timer/
    │   ├── meal-logger/
    │   └── nutrition-chart/
    │
    └── pages/
        ├── diet-home/
        ├── fasting-tracker/
        └── recipe-browser/
```

#### 社交模块 (Social)

```
social-module/
├── domain/
│   ├── entities/
│   │   ├── post.ts             # 帖子实体
│   │   ├── comment.ts          # 评论实体
│   │   ├── user.ts             # 用户实体 (社交上下文)
│   │   └── subscription.ts    # 订阅实体
│   │
│   ├── value-objects/
│   │   ├── post-content.ts     # 帖子内容
│   │   ├── engagement.ts        # 互动数据
│   │   └── content-access.ts   # 内容访问权限
│   │
│   └── aggregates/
│       └── creator-profile.ts  # 创作者档案聚合
│
├── application/
│   ├── commands/
│   │   ├── create-post.command.ts
│   │   ├── like-post.command.ts
│   │   ├── subscribe.command.ts
│   │   └── purchase-content.command.ts
│   │
│   ├── queries/
│   │   ├── get-feed.query.ts
│   │   ├── get-creator.query.ts
│   │   └── get-post-preview.query.ts
│   │
│   └── services/
│       ├── content-access.service.ts  # 内容访问控制
│       ├── subscription.service.ts
│       └── engagement.service.ts
│
├── infrastructure/
│   ├── persistence/
│   │   ├── post.repository.ts
│   │   └── comment.repository.ts
│   │
│   ├── messaging/
│   │   └── notification.handler.ts
│   │
│   └── external/
│       ├── payment.client.ts
│       └── media.client.ts
│
└── presentation/
    ├── components/
    │   ├── post-card/
    │   ├── comment-section/
    │   ├── creator-card/
    │   └── content-paywall/
    │
    └── pages/
        ├── feed/
        ├── creator-profile/
        └── post-detail/
```

---

## 四、模块化架构设计

### 4.1 领域驱动设计 (DDD) 层次

```
┌────────────────────────────────────────────────────────────┐
│                    Presentation Layer                       │
│              (UI Components, Pages, Controllers)             │
├────────────────────────────────────────────────────────────┤
│                    Application Layer                        │
│         (Commands, Queries, Application Services)            │
├────────────────────────────────────────────────────────────┤
│                      Domain Layer                           │
│    (Entities, Value Objects, Aggregates, Domain Services)   │
├────────────────────────────────────────────────────────────┤
│                   Infrastructure Layer                      │
│     (Repositories, External Services, Messaging, Caching)    │
└────────────────────────────────────────────────────────────┘
```

### 4.2 模块依赖规则

```
┌──────────────┐
│  Presentation │
│    Layer      │
└──────┬───────┘
       │ depends on
       ▼
┌──────────────┐
│  Application  │
│    Layer      │
└──────┬───────┘
       │ depends on
       ▼
┌──────────────┐
│    Domain     │
│    Layer      │  ◄── No dependencies on other modules!
└──────────────┘
       ▲
       │ used by
┌──────┴───────┐
│ Infrastructure│
│    Layer      │
└──────────────┘
```

### 4.3 模块间通信

#### 同步通信 (API调用)

```typescript
// 通过依赖注入的服务接口
interface IUserService {
  getUserById(id: string): Promise<User>;
  updateProfile(userId: string, data: ProfileUpdate): Promise<void>;
}

// 模块A调用模块B
class PostService {
  constructor(
    private userService: IUserService,  // 依赖注入
    private postRepository: IPostRepository
  ) {}

  async createPost(userId: string, data: CreatePostDTO) {
    const user = await this.userService.getUserById(userId);
    // 创建帖子逻辑
  }
}
```

#### 异步通信 (事件驱动)

```typescript
// 定义领域事件
interface DomainEvent {
  eventType: string;
  occurredAt: Date;
  aggregateId: string;
}

interface PostCreatedEvent extends DomainEvent {
  postId: string;
  authorId: string;
  content: string;
  isPremium: boolean;
}

// 事件发布
class PostService {
  constructor(private eventBus: IEventBus) {}

  async createPost(data: CreatePostDTO): Promise<Post> {
    const post = Post.create(data);
    await this.postRepository.save(post);
    
    // 发布事件
    await this.eventBus.publish({
      eventType: 'POST_CREATED',
      occurredAt: new Date(),
      aggregateId: post.id,
      postId: post.id,
      authorId: post.authorId,
      content: post.content,
      isPremium: post.isPremium
    });
    
    return post;
  }
}

// 事件订阅处理
class NotificationService {
  @EventHandler('POST_CREATED')
  async handlePostCreated(event: PostCreatedEvent) {
    // 发送通知给关注者
    await this.notifyFollowers(event.authorId, event.postId);
  }
}
```

---

## 五、接口设计规范

### 5.1 RESTful API 设计

#### 基础规范

```
Base URL: /api/v1

资源命名:
- 使用复数名词: /users, /posts, /comments
- 嵌套资源: /users/{userId}/posts
- 动作使用HTTP方法: GET, POST, PUT, PATCH, DELETE

响应格式:
{
  "success": true,
  "data": { ... },
  "meta": {
    "page": 1,
    "pageSize": 20,
    "total": 100
  }
}

错误格式:
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid input",
    "details": [...]
  }
}
```

#### 饮食模块 API

```
# 饮食记录
GET    /api/v1/meals                    # 获取餐食列表
POST   /api/v1/meals                    # 创建餐食记录
GET    /api/v1/meals/{mealId}           # 获取餐食详情
PUT    /api/v1/meals/{mealId}           # 更新餐食
DELETE /api/v1/meals/{mealId}           # 删除餐食

# 断食追踪
GET    /api/v1/fasting/sessions         # 获取断食会话列表
POST   /api/v1/fasting/sessions         # 开始断食会话
GET    /api/v1/fasting/sessions/{id}    # 获取会话详情
PUT    /api/v1/fasting/sessions/{id}/end # 结束断食会话
GET    /api/v1/fasting/current          # 获取当前断食状态
GET    /api/v1/fasting/stats            # 获取断食统计数据

# 营养摘要
GET    /api/v1/nutrition/summary        # 获取日/周/月营养摘要
GET    /api/v1/nutrition/macros         # 获取宏量营养素数据

# 食谱
GET    /api/v1/recipes                   # 获取食谱列表
GET    /api/v1/recipes/{recipeId}        # 获取食谱详情
GET    /api/v1/recipes/search            # 搜索食谱
```

#### 运动模块 API

```
# 训练计划
GET    /api/v1/workouts                  # 获取训练计划列表
POST   /api/v1/workouts                  # 创建训练计划
GET    /api/v1/workouts/{workoutId}      # 获取训练详情
PUT    /api/v1/workouts/{workoutId}      # 更新训练计划
DELETE /api/v1/workouts/{workoutId}      # 删除训练计划

# 训练记录
GET    /api/v1/workouts/logs             # 获取训练日志
POST   /api/v1/workouts/logs             # 记录训练
GET    /api/v1/workouts/logs/{logId}     # 获取训练日志详情

# 训练类型
GET    /api/v1/workouts/types            # 获取训练类型列表
GET    /api/v1/workouts/types/{typeId}/exercises # 获取类型下的练习

# Zone 2 心率训练
GET    /api/v1/cardio/zone2               # Zone 2 训练数据
POST   /api/v1/cardio/zone2/logs         # 记录 Zone 2 训练
```

#### 社交模块 API

```
# 帖子
GET    /api/v1/posts                     # 获取帖子列表 (Feed)
POST   /api/v1/posts                     # 创建帖子
GET    /api/v1/posts/{postId}            # 获取帖子详情
PUT    /api/v1/posts/{postId}            # 更新帖子
DELETE /api/v1/posts/{postId}            # 删除帖子

# 互动
POST   /api/v1/posts/{postId}/like       # 点赞
DELETE /api/v1/posts/{postId}/like       # 取消点赞
POST   /api/v1/posts/{postId}/share      # 转发
GET    /api/v1/posts/{postId}/preview    # 获取预览内容 (70%)

# 评论
GET    /api/v1/posts/{postId}/comments   # 获取评论列表
POST   /api/v1/posts/{postId}/comments   # 添加评论
PUT    /api/v1/comments/{commentId}      # 更新评论
DELETE /api/v1/comments/{commentId}      # 删除评论

# 关注
GET    /api/v1/users/{userId}/followers  # 获取粉丝列表
GET    /api/v1/users/{userId}/following  # 获取关注列表
POST   /api/v1/users/{userId}/follow     # 关注用户
DELETE /api/v1/users/{userId}/follow     # 取消关注

# 订阅
GET    /api/v1/creators                  # 获取创作者列表
GET    /api/v1/creators/{creatorId}     # 获取创作者详情
POST   /api/v1/creators/{creatorId}/subscribe # 订阅
DELETE /api/v1/creators/{creatorId}/subscribe # 取消订阅
GET    /api/v1/subscriptions             # 获取订阅列表
```

#### 睡眠模块 API

```
# 睡眠追踪
GET    /api/v1/sleep/sessions            # 获取睡眠会话
POST   /api/v1/sleep/sessions            # 开始睡眠追踪
PUT    /api/v1/sleep/sessions/{id}/end   # 结束睡眠
GET    /api/v1/sleep/sessions/{id}      # 获取睡眠详情
GET    /api/v1/sleep/stats               # 获取睡眠统计

# 睡眠文章
GET    /api/v1/sleep/articles            # 获取文章列表
GET    /api/v1/sleep/articles/{articleId} # 获取文章详情
GET    /api/v1/sleep/articles/search     # 搜索文章
```

#### 压力管理模块 API

```
# 冥想
GET    /api/v1/meditation/sessions      # 获取冥想记录
POST   /api/v1/meditation/sessions      # 开始冥想
PUT    /api/v1/meditation/sessions/{id}/end # 结束冥想

# 正念练习
GET    /api/v1/mindfulness/exercises    # 获取正念练习列表
POST   /api/v1/mindfulness/exercises/{id}/start # 开始练习

# 减压指南
GET    /api/v1/stress/articles           # 获取减压文章
GET    /api/v1/stress/guides              # 获取减压指南
```

#### 用户与认证 API

```
# 认证
POST   /api/v1/auth/register             # 注册
POST   /api/v1/auth/login                # 登录
POST   /api/v1/auth/refresh              # 刷新Token
POST   /api/v1/auth/logout                # 登出
POST   /api/v1/auth/forgot-password      # 忘记密码
POST   /api/v1/auth/reset-password        # 重置密码

# 用户
GET    /api/v1/users/me                  # 获取当前用户
PUT    /api/v1/users/me                  # 更新个人资料
GET    /api/v1/users/{userId}            # 获取用户详情
PUT    /api/v1/users/me/avatar           # 更新头像

# 订阅与支付
GET    /api/v1/payments/methods          # 获取支付方式
POST   /api/v1/payments/methods          # 添加支付方式
POST   /api/v1/payments/subscribe        # 订阅专栏
GET    /api/v1/payments/history          # 支付历史
POST   /api/v1/payments/purchase-content # 购买内容
```

### 5.2 GraphQL API (可选)

```graphql
type Query {
  # Feed
  feed(cursor: String, limit: Int): PostConnection!
  
  # Posts
  post(id: ID!): Post
  postPreview(id: ID!): PostPreview!
  
  # Creators
  creator(id: ID!): Creator
  creators(category: String, cursor: String): CreatorConnection!
  
  # Nutrition
  nutritionSummary(date: Date!): NutritionSummary!
  fastingStats: FastingStats!
  
  # User
  me: User
  user(id: ID!): User
}

type Mutation {
  # Post
  createPost(input: CreatePostInput!): Post!
  likePost(postId: ID!): Post!
  purchaseContent(postId: ID!!): PurchaseResult!
  
  # Fasting
  startFasting(input: FastingInput!): FastingSession!
  endFasting(sessionId: ID!): FastingSession!
  
  # Subscription
  subscribe(creatorId: ID!): Subscription!
  unsubscribe(creatorId: ID!): Boolean!
}
```

### 5.3 WebSocket 实时通信

```
# 实时事件
WS /ws/v1/events

事件类型:
- POST_CREATED       # 新帖子
- COMMENT_ADDED      # 新评论
- LIKE_RECEIVED      # 收到点赞
- FOLLOWER_JOINED    # 新粉丝
- MESSAGE_RECEIVED   # 收到消息
- FASTING_COMPLETED  # 断食完成
```

---

## 六、数据模型设计

### 6.1 核心实体关系图

```
┌─────────────┐
│    User     │
├─────────────┤
│ id          │
│ email       │
│ password    │
│ username    │
│ avatar_url  │
│ bio         │
│ role        │  ───────────────┐
│ created_at  │                  │
└──────┬──────┘                  │
       │                         │
       │ 1:N                     │
       ▼                         │
┌─────────────┐                  │
│   Post      │                  │
├─────────────┤                  │
│ id          │                  │
│ author_id   │◄──────────────────┘
│ title       │
│ content     │
│ media_urls  │
│ category    │  ────────────────────────────────┐
│ is_premium  │                                      │
│ preview_pct │                                      │
│ price       │                                      │
│ created_at  │                                      │
└──────┬──────┘                                      │
       │                                             │
       │ 1:N                                          │
       ▼                                             │
┌─────────────┐         ┌─────────────┐             │
│   Comment   │         │    Like     │             │
├─────────────┤         ├─────────────┤             │
│ id          │         │ id          │             │
│ post_id     │         │ post_id     │             │
│ user_id     │         │ user_id     │             │
│ content     │         │ created_at  │             │
│ created_at  │         └─────────────┘             │
└─────────────┘                                       │
                                                      │
┌─────────────┐         ┌─────────────┐              │
│ Subscription│         │   Payment   │              │
├─────────────┤         ├─────────────┤              │
│ id          │         │ id          │              │
│ subscriber  │         │ user_id     │              │
│ creator_id  │         │ amount      │              │
│ tier        │         │ currency    │              │
│ status      │         │ type        │              │
│ expires_at  │         │ status      │              │
│ created_at  │         │ reference   │              │
└─────────────┘         │ created_at  │              │
                        └─────────────┘              │
                                                      │
                        ┌─────────────┐              │
                        │   Content   │              │
                        │   Purchase   │              │
                        ├─────────────┤              │
                        │ id          │              │
                        │ user_id     │              │
                        │ post_id     │              │
                        │ price_paid  │              │
                        │ created_at  │              │
                        └─────────────┘              │
```

### 6.2 断食模式数据模型

```typescript
// 断食模式枚举
enum FastingMode {
  '16_8' = '16:8',      // 16小时断食，8小时进食窗口
  '18_6' = '18:6',      // 18小时断食，6小时进食窗口
  'OMAD' = 'OMAD',      // One Meal A Day
  '5_2' = '5:2',        // 5天正常，2天低卡
  'CUSTOM' = 'custom'   // 自定义
}

// 断食会话
interface FastingSession {
  id: string;
  userId: string;
  mode: FastingMode;
  startTime: Date;
  endTime?: Date;
  targetDuration: number;  // 分钟
  actualDuration?: number;
  status: 'active' | 'completed' | 'cancelled';
  notes?: string;
}

// 断食计划
interface FastingPlan {
  id: string;
  userId: string;
  mode: FastingMode;
  targetStartTime: string;  // HH:mm
  targetEndTime?: string;
  fastingDays?: number[];   // [0-6] for 5:2
  reminderEnabled: boolean;
  notificationTimes: string[];
}
```

---

## 七、支付系统设计

### 7.1 支付架构

```
┌─────────────────────────────────────────────────────────────┐
│                      Payment Flow                            │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  User ──► App ──► API Gateway ──► Payment Service           │
│                    │                    │                     │
│                    │                    ▼                     │
│                    │           ┌───────────────┐            │
│                    │           │ Payment Router│            │
│                    │           └───────┬───────┘            │
│                    │                   │                     │
│                    │       ┌───────────┼───────────┐        │
│                    │       ▼           ▼           ▼        │
│                    │   ┌──────┐   ┌────────┐  ┌─────────┐    │
│                    │   │ Stripe│   │ Alipay │  │ WeChat  │    │
│                    │   └──────┘   └────────┘  └─────────┘    │
│                    │       │           │           │         │
│                    │       └───────────┴───────────┘         │
│                    │                   │                     │
│                    │                   ▼                     │
│                    │           ┌───────────────┐            │
│                    │           │ Payment Result│            │
│                    │           └───────┬───────┘            │
│                    │                   │                     │
│                    └───────────────────▼──────────────► User │
│                                         │                     │
│                                         ▼                     │
│                               ┌───────────────┐              │
│                               │ Update Content│              │
│                               │    Access      │              │
│                               └───────────────┘              │
└─────────────────────────────────────────────────────────────┘
```

### 7.2 内容付费流程

```typescript
// 1. 内容预览API (免费70%)
interface PostPreview {
  id: string;
  fullContent: string;  // 前70%
  previewEnd: string;   // 标记预览结束位置
  hasMore: true;        // 标识有更多内容
  unlockPrice: number;  // 解锁价格
}

// 2. 内容解锁流程
interface PurchaseContentCommand {
  postId: string;
  paymentMethodId: string;
}

interface PurchaseResult {
  success: boolean;
  transactionId?: string;
  fullContent?: string;  // 解锁后返回完整内容
  error?: string;
}

// 3. 订阅专栏流程
interface SubscribeCommand {
  creatorId: string;
  tier: 'monthly' | 'yearly';
  paymentMethodId: string;
}

interface SubscriptionResult {
  success: boolean;
  subscriptionId: string;
  accessToken: string;  // 用于访问付费内容
  expiresAt: Date;
}
```

### 7.3 支付集成

```typescript
// 支付服务接口
interface PaymentProvider {
  // 创建支付
  createPayment(amount: number, currency: string, metadata: PaymentMetadata): Promise<PaymentIntent>;
  
  // 确认支付
  confirmPayment(paymentIntentId: string): Promise<PaymentResult>;
  
  // 创建订阅
  createSubscription(customerId: string, priceId: string): Promise<Subscription>;
  
  // 取消订阅
  cancelSubscription(subscriptionId: string): Promise<void>;
  
  // 退款
  refund(paymentIntentId: string, amount?: number): Promise<RefundResult>;
}

// 支持的支付渠道
enum PaymentChannel {
  STRIPE = 'stripe',
  ALIPAY = 'alipay', 
  WECHAT_PAY = 'wechat_pay',
  APPLE_PAY = 'apple_pay',
  GOOGLE_PAY = 'google_pay'
}

// 支付类型
enum PaymentType {
  CONTENT_PURCHASE = 'content_purchase',   // 内容购买
  SUBSCRIPTION = 'subscription',           // 订阅
  TIP = 'tip',                              // 打赏
  COURSE = 'course'                         // 课程购买
}
```

---

## 八、依赖项管理策略

### 8.1 Monorepo 结构 (pnpm + Turborepo)

```json
// pnpm-workspace.yaml
packages:
  - 'apps/*'
  - 'packages/*'
  - 'services/*'
```

```json
// turbo.json
{
  "pipeline": {
    "build": {
      "dependsOn": ["^build"],
      "outputs": ["dist/**", ".next/**"]
    },
    "dev": {
      "cache": false,
      "persistent": true
    },
    "lint": {},
    "test": {
      "dependsOn": ["build"]
    }
  }
}
```

### 8.2 前端依赖隔离

```json
// packages/ui/package.json
{
  "name": "@coolai/ui",
  "version": "1.0.0",
  "peerDependencies": {
    "react": "^18.0.0",
    "react-dom": "^18.0.0"
  },
  "dependencies": {
    "@coolai/tokens": "1.0.0",
    "framer-motion": "^10.0.0",
    "lucide-react": "^0.300.0"
  }
}

// packages/core/package.json  
{
  "name": "@coolai/core",
  "version": "1.0.0",
  "dependencies": {
    "@coolai/types": "1.0.0",
    "@coolai/api-client": "1.0.0",
    "zod": "^3.22.0",
    "date-fns": "^2.30.0"
  }
}

// apps/web/package.json
{
  "name": "@coolai/web",
  "dependencies": {
    "@coolai/ui": "1.0.0",
    "@coolai/core": "1.0.0",
    "@coolai/config": "1.0.0"
  }
}
```

### 8.3 后端服务依赖 (Rust)

```toml
# services/user-service/Cargo.toml
[package]
name = "coolai-user-service"
version = "0.1.0"
edition = "2021"

[dependencies]
# Web框架
axum = "0.7"
tower = "0.4"
tower-http = { version = "0.5", features = ["cors", "trace"] }

# 异步运行时
tokio = { version = "1", features = ["full"] }

# 数据库
sqlx = { version = "0.7", features = ["runtime-tokio", "postgres", "uuid", "chrono"] }
deadpool-postgres = "0.12"

# 缓存
redis = { version = "0.24", features = ["tokio-comp", "connection-manager"] }

# 认证
jsonwebtoken = "9"
bcrypt = "0.15"

# 验证
validator = { version = "0.16", features = ["derive"] }

# 日志
tracing = "0.1"
tracing-subscriber = { version = "0.3", features = ["env-filter"] }

# 配置
config = "0.14"

# 序列化
serde = { version = "1", features = ["derive"] }
serde_json = "1"

# 错误处理
thiserror = "1"
anyhow = "1"

# 健康检查
axum-prometheus = "0.2"

[dev-dependencies]
tokio-test = "0.4"
mockall = "0.12"
```

---

## 九、关键功能实现指南

### 9.1 断食计时器 (核心功能)

```typescript
// 断食计时器 Hook
interface UseFastingTimer {
  session: FastingSession;
  elapsedTime: number;      // 已过时间 (秒)
  remainingTime: number;    // 剩余时间 (秒)
  progress: number;         // 进度 (0-1)
  status: 'fasting' | 'eating' | 'completed';
  startFasting: (mode: FastingMode) => void;
  endFasting: () => Promise<void>;
}

function useFastingTimer(sessionId?: string): UseFastingTimer {
  const [session, setSession] = useState<FastingSession | null>(null);
  const [elapsed, setElapsed] = useState(0);
  
  // 定时器逻辑
  useEffect(() => {
    if (!session || session.status !== 'active') return;
    
    const interval = setInterval(() => {
      const now = Date.now();
      const elapsed = (now - session.startTime.getTime()) / 1000;
      setElapsed(elapsed);
      
      // 检查是否完成
      if (elapsed >= session.targetDuration * 60) {
        setSession({ ...session, status: 'completed' });
      }
    }, 1000);
    
    return () => clearInterval(interval);
  }, [session]);
  
  return {
    session,
    elapsedTime: elapsed,
    remainingTime: session ? session.targetDuration * 60 - elapsed : 0,
    progress: session ? elapsed / (session.targetDuration * 60) : 0,
    status: getStatus(session, elapsed),
    startFasting: async (mode) => { /* 启动断食 */ },
    endFasting: async () => { /* 结束断食 */ }
  };
}

// 断食模式配置
const FASTING_MODES = {
  '16:8': { fasting: 16, eating: 8, label: '16+8 轻断食' },
  '18:6': { fasting: 18, eating: 6, label: '18+6 断食' },
  'OMAD': { fasting: 23, eating: 1, label: '一日一餐 (OMAD)' },
  '5:2': { fasting: 2, eating: 5, label: '5+2 间歇断食' }
};
```

### 9.2 内容预览与付费解锁

```typescript
// 内容访问控制 Hook
interface UseContentAccess {
  content: Post;
  preview: PostPreview;
  isUnlocked: boolean;
  unlock: () => Promise<void>;
  isLoading: boolean;
}

function useContentAccess(postId: string): UseContentAccess {
  const { user } = useAuth();
  const { data: content, isLoading } = useQuery(['post', postId], 
    () => api.posts.get(postId)
  );
  
  // 计算预览内容 (70%)
  const preview = useMemo(() => {
    if (!content) return null;
    const previewLength = Math.floor(content.content.length * 0.7);
    return {
      ...content,
      content: content.content.slice(0, previewLength),
      hasMore: true,
      unlockPrice: content.price
    };
  }, [content]);
  
  // 检查是否已购买
  const { data: purchase } = useQuery(
    ['purchase', postId],
    () => api.payments.checkPurchase(postId),
    { enabled: !!user }
  );
  
  const unlock = async () => {
    // 调用支付API
    await api.payments.purchaseContent(postId);
    // 重新获取完整内容
    queryClient.invalidateQueries(['post', postId]);
  };
  
  return {
    content,
    preview,
    isUnlocked: !!purchase,
    unlock,
    isLoading
  };
}
```

### 9.3 社交 Feed 算法

```typescript
// Feed 服务
interface FeedAlgorithm {
  // 排序权重
  weights: {
    recency: number;      // 时间新度
    engagement: number;   // 互动量
    relevance: number;    // 相关性
    subscription: number; // 订阅优先
    quality: number;      // 内容质量
  };
  
  // 获取 Feed
  getFeed(params: FeedParams): Promise<FeedResponse>;
}

class CoolAiFeedAlgorithm implements FeedAlgorithm {
  async getFeed({ 
    userId, 
    cursor, 
    limit = 20,
    category 
  }: FeedParams): Promise<FeedResponse> {
    // 1. 获取用户兴趣标签
    const interests = await this.userService.getInterests(userId);
    
    // 2. 获取用户订阅的创作者
    const subscriptions = await this.subscriptionService.getActive(userId);
    
    // 3. 构建查询
    const posts = await this.postRepository.query({
      where: {
        ...(category && { category }),
        OR: [
          { authorId: { in: subscriptions } },      // 订阅内容优先
          { tags: { hasAny: interests } },           // 兴趣相关
          { trending: true }                       // 热门内容
        ]
      },
      orderBy: [
        { score: 'desc' },   // 综合分数
        { createdAt: 'desc' } // 时间新度
      ],
      take: limit,
      cursor: cursor ? { id: cursor } : undefined
    });
    
    // 4. 计算动态分数
    const scoredPosts = posts.map(post => ({
      ...post,
      feedScore: this.calculateScore(post, { interests, subscriptions })
    }));
    
    // 5. 混合推送 (避免信息茧房)
    return this.diversifyFeed(scoredPosts, {
      minFromSubscriptions: 5,
      maxFromSameAuthor: 3
    });
  }
  
  private calculateScore(post: Post, ctx: FeedContext): number {
    const recencyScore = this.calculateRecency(post.createdAt);
    const engagementScore = this.calculateEngagement(post);
    const subscriptionBonus = ctx.subscriptions.includes(post.authorId) ? 1.5 : 1;
    const qualityScore = post.qualityScore || 1;
    
    return (
      recencyScore * this.weights.recency +
      engagementScore * this.weights.engagement +
      qualityScore * this.weights.quality
    ) * subscriptionBonus;
  }
}
```

---

## 十、开发阶段规划

### 阶段一: 基础建设 (第 1-4 周)
- [ ] 项目脚手架搭建 (Monorepo)
- [ ] 基础架构设计完成
- [ ] 数据库设计与迁移
- [ ] 认证系统实现
- [ ] API Gateway 配置

### 阶段二: 核心功能 (第 5-10 周)
- [ ] 五大 Tab 页面框架
- [ ] 饮食模块全功能
- [ ] 断食计时器功能
- [ ] 运动模块基础功能
- [ ] 社交模块核心功能
- [ ] 睡眠与压力模块

### 阶段三: 社交与商业化 (第 11-16 周)
- [ ] 完整的社交功能
- [ ] 支付系统集成
- [ ] 内容付费系统
- [ ] 订阅系统
- [ ] UGC 激励体系

### 阶段四: 跨平台发布 (第 17-20 周)
- [ ] Web 应用优化
- [ ] iOS 应用构建
- [ ] Android 应用构建
- [ ] 桌面应用构建
- [ ] 应用商店上架

### 阶段五: 运营支持 (持续)
- [ ] 数据分析系统
- [ ] 推荐算法优化
- [ ] 内容审核系统
- [ ] 客服系统

---

## 十一、质量保障

### 11.1 代码质量
- **TypeScript 严格模式**: 启用所有严格检查
- **ESLint + Prettier**: 统一代码风格
- **Husky**: Git hooks 强制检查
- **SonarQube**: 代码质量扫描

### 11.2 测试策略
```typescript
// 测试金字塔
{
  "unit_tests": "占比 70% - Jest/Vitest",
  "integration_tests": "占比 20% - Supertest",
  "e2e_tests": "占比 10% - Playwright"
}
```

### 11.3 性能指标
- **首屏加载**: < 2s (3G网络)
- **交互响应**: < 100ms
- **API 响应**: < 200ms (P95)
- **构建时间**: < 5min (CI)

---

## 十二、总结与建议

### 技术建议
1. **前端**: 采用 React + TypeScript 作为核心，React Native 用于移动端，Tauri 用于桌面端
2. **后端**: Rust 用于性能和安全性要求高的服务，GoLang 用于支付等需要快速迭代的服务
3. **架构**: 遵循 DDD 原则，确保业务逻辑清晰、模块解耦
4. **DevOps**: 从 Day 1 接入 CI/CD，确保代码质量

### 商业化建议
1. **支付系统**: 从第一天就接入 Stripe/Alipay/WeChat Pay
2. **内容付费**: 70/30 分成比例激励创作者
3. **订阅制**: 提供月/年订阅选项
4. **数据分析**: 建立数据驱动的内容和运营策略

### 扩展性保证
1. **模块化**: 每个功能模块独立，便于后续扩展
2. **微服务**: 服务间通过 API 通信，便于独立扩展
3. **插件化**: 内容类型、支付渠道等采用插件架构
4. **国际化**: 从 Day 1 考虑多语言支持

---

*文档版本: 1.0.0*
*最后更新: 2026-05-13*
*作者: CoolAi Team*
