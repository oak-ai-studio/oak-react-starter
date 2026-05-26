# OAK AEO

## 项目描述
帮助用户分析自己品牌、竞品在 AI 模型中的出现/曝光度。

系统分为2个阶段，4个功能：

🔍 第一阶段：AI 搜索洞察（Understand）
这一阶段主要解决：“用户在 AI 里问什么？”以及“AI 是怎么提到我们的？”

1. Prompt Volumes（提示词搜索量 / 提示词需求量）
所处环节：用户需求发现（相当于传统 SEO 的关键词调研）。

具体做什么：追踪和估算用户在 ChatGPT、Gemini 等 AI 引擎中询问某类话题、品牌或产品的频率。因为 AI 用户很少重复输入一模一样的关键词，所以它主要用来量化某一“用户意图”或“话题”的热度，帮品牌决定该针对哪些 AI 热点去布局内容。

2. Answer Engine Insights（答案引擎洞察）
所处环节：可见性与声量监测（相当于传统 SEO 的排名追踪）。

具体做什么：分析 AI 引擎在回答用户问题时，是否提到了你的品牌？是以什么态度提到了你？以及它的信息来源（引用源）是哪里？ 它能帮你洞察品牌在 AI 答案中的“市场份额”（Share of Voice）。

🤖 第二阶段：AI 智能体优化与分析（Optimize & Track）
随着 AI 从简单的“问答搜索引擎（Answer Engine）”演变为可以帮用户执行任务的“AI 智能体（AI Agents）”，营销的触角也延伸到了 Agent 层面。

3. Agent Enhance（智能体优化 / 增强）
所处环节：内容与策略优化（相当于传统 SEO 的页面内容优化/外链建设）。

具体做什么：通过优化你的网站结构、API 接口、结构化数据（Schema）以及高权威内容，让各类第三方 AI Agent（如企业的 AI 助理、购物助手、大模型插件）能够更轻松地抓取、理解和信任你的数据，从而在 Agent 执行任务或推荐商品时，优先选择你的品牌。

4. Agent Analytics（智能体分析 / 数据回溯）
所处环节：效果度量与 ROI 转化（相当于传统 SEO 的 Google Analytics 流量分析）。

具体做什么：当 AI 流量真正进入你的网站，或者 Agent 替用户完成了购买后，进行数据分析。它主要统计：有哪些流量或转化是由 AI Agent 贡献的？哪些 Agent 带来的客户最精准？ 从而评估整个 GEO 战略的最终回报率。

## 如何部署
1. 配置 PostgreSQL 和环境变量，至少准备 `DATABASE_URL`。
2. 安装依赖：`bun install`
3. 初始化数据库：`bun run db:generate`，然后执行 `bun run db:migrate`
4. 导入初始数据：`bun run db:seed`
5. 生产环境构建并启动：`bun run build`，`bun run start`

## 如何启动
1. 复制 `.env.example` 为 `.env.local`，并填写必要配置。
2. 执行 `bun install`
3. 执行 `bun run db:generate`
4. 执行 `bun run db:migrate`
5. 执行 `bun run db:seed`
6. 执行 `bun run dev`

## 初始用户名密码
- 管理员：`admin@example.com` / `admin123456`
- 渠道商：`distributor@example.com` / `dist123456`
- 普通用户：`user@example.com` / `user123456`
