# Features

按功能模块拆分业务代码，避免跨模块耦合。

- `prompt-volumes/`
- `answer-engine-insights/`
- `agent-enhance/`

约定：

- 每个模块只维护自己的数据读写与业务逻辑。
- 跨模块复用逻辑放到 `lib/`，避免相互直接依赖内部实现。

