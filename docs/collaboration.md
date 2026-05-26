# 协作开发规范（V1）

## 1. 当前范围

- 本阶段先做 3 个功能：
  - Prompt Volumes
  - Answer Engine Insights
  - Agent Enhance
- `Agent Analytics` 暂缓，不进入当前迭代。

## 2. 团队分工

- 平台 Owner（你）：负责框架集成、Prisma 迁移合并、发布与联调。
- 功能 Owner A：负责 Prompt Volumes。
- 功能 Owner B：负责 Answer Engine Insights。
- 功能 Owner C：负责 Agent Enhance。

## 3. 目录与边界

- `app/`：Next.js 路由与页面壳子（布局、导航、页面入口、API route 入口）。
- `features/`：按功能模块组织业务代码（每个功能独立目录）。
- `lib/`：公共基础能力（db、env、logger、utils）。

约束：

- `app` 负责组装，不承载复杂业务逻辑。
- 各功能模块主要在 `features/<module>/` 内开发。
- 禁止跨 feature 直接依赖内部实现；跨模块复用走 `lib/`。

## 4. 页面壳子约定

- 在 `app` 中提供统一 dashboard 页面结构：左侧边栏 + 右侧内容区。
- 侧边栏仅负责导航（切换到各功能路由），不放业务逻辑。
- 各功能页面在右侧内容区渲染对应 feature 组件。

## 5. 数据与权限约定

- 业务最小原子是 `Brand`，所有功能围绕品牌工作区操作。
- 所有业务数据表必须带 `brandId`，查询默认按当前品牌过滤。
- 角色模型：`USER` / `DISTRIBUTOR` / `ADMIN`（详见 `docs/data-model.md`）。

## 6. 分支与提交流程

- `main` 仅通过 PR 合并，禁止直接 push。
- 分支命名：`feat/<module>-<topic>`。
- 每个 PR 聚焦单一目标，尽量小步提交。
- PR 前至少通过：
  - `bun run typecheck`
  - `bun run lint`
  - `bun run db:generate`

## 7. Prisma 协作规则

- 仅平台 Owner 负责最终迁移合并与落库执行。
- 其他成员可提交 schema 变更建议，但不直接合并冲突 migration。
- 统一使用 Prisma 6 方案，优先稳定性。

## 8. 测试与联调方式（当前阶段）

- AI 模块默认不强制单元测试（除非明确要求）。
- 优先做真实流程联调：
  - 功能页面手测
  - API 调用验证
  - 数据落库校验
  - 日志上下文校验（`requestId` / `brandId` / `userId`）

## 9. P1 共享协议（已启用）

- 统一错误码：`lib/contracts/error-codes.ts`
- 统一 API 响应结构：`lib/contracts/api-response.ts`
- 统一 API 返回工具：`lib/http/response.ts`
- 统一 Job 契约：`lib/contracts/jobs.ts`
- Job 接口（内存队列占位）：
  - `POST /api/jobs`
  - `GET /api/jobs/:jobId`
  - `DELETE /api/jobs/:jobId`
- 各 feature 的输入/输出 schema 文件：
  - `features/prompt-volumes/contracts.ts`
  - `features/answer-engine-insights/contracts.ts`
  - `features/agent-enhance/contracts.ts`

## 10. AI Runtime 共享约束（已启用）

- 统一 AI 运行时入口：`lib/ai/runtime.ts`
- 统一 Provider 选择与模型解析：`lib/ai/provider.ts`
- 支持 Provider：
  - `openai`
  - `anthropic`
- 支持 `BASE_URL` 配置（用于代理/网关/私有地址）：
  - 通用：`AI_BASE_URL`
  - OpenAI 专用：`OPENAI_BASE_URL`
  - Anthropic 专用：`ANTHROPIC_BASE_URL`
- 环境变量优先级：
  - Provider 级 `*_BASE_URL` > `AI_BASE_URL`
- 运行时统一使用 AI SDK，不在 feature 内直接初始化 provider client。

## 11. 认证与后台框架（已启用）

- 认证模型：邮箱+密码登录（数据库会话）
- 公共页面：
  - `/login`
  - `/dashboard`（后台壳子：左侧边栏 + 右侧内容区）
- 会话：
  - `UserSession` 表持久化
  - httpOnly cookie：`oak_session`
- 角色：
  - `ADMIN` 可访问 `/dashboard/admin`
  - 非 admin 自动重定向到 `/dashboard`
- 品牌工作区：
  - 顶部品牌切换器
  - 切换结果持久化到 `UserPreference.activeBrandId`
