# Shared Skills（随仓库共享）

本目录用于统一团队可复用的 Agent Skills，跟随仓库版本管理。

## 目录约定

- 技能目录：`.agents/skills/<skill-name>/`
- 文档索引：`docs/skills/README.md`

## 技术栈相关 Skills（当前启用）

1. `nextjs`
- 路径：`.agents/skills/nextjs/SKILL.md`
- 用途：Next.js App Router、RSC/Client 边界、layout/page、proxy、缓存与数据获取。

2. `shadcn`
- 路径：`.agents/skills/shadcn/SKILL.md`
- 用途：shadcn 组件选型、组合、约束和 CLI 操作。

3. `ai-sdk`
- 路径：`.agents/skills/ai-sdk/SKILL.md`
- 用途：AI SDK runtime、streaming、tool calling、provider 对接（OpenAI/Anthropic）。

4. `prisma-cli`
- 路径：`.agents/skills/prisma-cli/SKILL.md`
- 用途：Prisma CLI 命令、generate/migrate/db 系列。

5. `prisma-client-api`
- 路径：`.agents/skills/prisma-client-api/SKILL.md`
- 用途：Prisma 查询、关系、事务、过滤器等 Client API。

6. `prisma-database-setup`
- 路径：`.agents/skills/prisma-database-setup/SKILL.md`
- 用途：Prisma + PostgreSQL 配置、连接、环境与落库流程。

7. `systematic-debugging`
- 路径：`.agents/skills/systematic-debugging/SKILL.md`
- 用途：线上/本地故障排查，先找根因再修复。

8. `verification-before-completion`
- 路径：`.agents/skills/verification-before-completion/SKILL.md`
- 用途：提交前验证，避免“未验证就声称完成”。

## 使用原则

1. 同类问题优先复用现有 Skill，不重复造流程。
2. 先读 `SKILL.md`，再按其中步骤执行；不要只凭经验跳过。
3. 业务约束优先于通用 Skill（以仓库 `AGENTS.md` 为准）。
4. 若 Skill 与当前项目约束冲突，以本仓库约束为准。

## 版本维护

1. 升级 Skill 时，直接更新 `.agents/skills/<name>/` 内容并提交。
2. 新增/移除 Skill 时，同步更新本文件与 `AGENTS.md` 的“使用场景映射”。
