# AGENTS

## 项目结构

- `app/`: Next.js App Router 页面、布局和全局样式。
- `components/`: 通用组件与 `components/ui/` 里的 shadcn UI 组件。
- `hooks/`: 自定义 React hooks。
- `lib/`: 业务工具、封装和共享逻辑。
- `public/`: 静态资源。
- `docs/`: 项目文档目录，后续文档统一放这里。

## 技术栈

- 前端框架: Next.js
- 数据库: PostgreSQL
- ORM: Prisma
- 包管理: Bun
- UI 组件: shadcn/ui
- AI 组件: AI SDK

## 约定

- 新文档优先放入 `docs/`。
- 数据库相关代码优先通过 Prisma 管理。
- UI 组件优先复用 `components/ui/` 中的 shadcn 组件。
- 前端组件选型优先级：先用 shadcn 原生组件，实在不合适再用 Base UI，最后才手搓。

## 可观测性

- 日志模块统一使用 `pino`。
- 开发环境可使用 `pino-pretty`，生产环境仅输出结构化 JSON。
- 禁止在业务代码中直接使用 `console.log`、`console.warn`、`console.error`。
- 关键日志尽量携带 `requestId`、`traceId`、`userId` 等上下文。
- 错误日志必须包含 `err` 对象和必要的业务上下文。

## AI 约束

- AI 模块默认不编写测试用例，除非用户明确要求。
- 开发 Agent 模块时，不要用强规则、强正则或硬编码分支去迎合单元测试。
- 需要约束 Agent 行为时，优先通过提示词、上下文和输出格式约定来实现。

## 环境变量

- 本地开发使用 `.env.local`，不要提交到仓库。
- 可提交的变量模板放在 `.env.example`，新增或修改环境变量时要同步更新。
- 生产和预发布环境变量只通过部署平台或 CI 配置，不写死在代码里。
- 客户端可见变量必须使用 `NEXT_PUBLIC_` 前缀，其余变量默认只允许服务端读取。
- 数据库、密钥、token 等敏感配置必须保持服务端私有，优先通过集中配置层读取。
- 关键环境变量缺失时要尽早失败，并输出明确错误信息。
