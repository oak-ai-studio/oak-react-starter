P0（先补，不然3人并行会互相卡）

  1. 模块边界和目录约定
     先把 3 个功能拆成固定目录（例如 features/prompt-volumes、features/answer-engine-insights、features/agent-enhance），每人只改自己模块。
  2. Prisma 基础骨架
     建 prisma/schema.prisma、prisma/migrations、lib/db.ts（PrismaClient 单例），先把核心表定义好。
  3. 环境变量体系
     增加 .env.example + lib/env.ts（zod 校验），启动即校验关键变量（DATABASE_URL、AI Key 等）。
  4. 日志与请求上下文
     增加统一 logger 封装（pino），并在 API 层注入 requestId/traceId。

  P1（并行开发时效率提升很大）

  1. API 契约先行
     先写每个功能的输入/输出 schema（zod），避免前后端各写各的。
  2. 任务执行层
     这类 AI/分析任务通常异步，建议预留 job 接口（哪怕先用内存队列占位）。
  3. 错误码规范
     定义统一错误码和错误响应结构，后面接前端和日志都省事。

  P2（后续补）

  1. 权限与组织模型（多租户/团队）
  2. 观测面板（慢查询、任务失败率）
  3. Agent Analytics 预留表结构（先不做功能，但留扩展位）