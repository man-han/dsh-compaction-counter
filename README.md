# dsh-compaction-counter

简体中文 | [English](README.en.md)

在 DeepSeek Harness 的 composer dock（输入框下方统计栏）显示**当前会话累计完成的上下文压缩次数**，帮助长对话判断“该换主对话了”。

> 状态：v0.1.2。Host 侧的 `compactionStats` 会话投影有单元测试；UI 插件尚未在真实 profile 中做安装/视觉验收，详见 [需求说明](docs/REQUIREMENTS.md) 与 [GitHub 仓库准备](docs/GITHUB_SETUP.md)。

## 功能

- 在 `activity` / `usage` 两个统计控件之后新增一个 `compaction` 控件；
- 有压缩记录时显示 `压缩 N 次`（N = 成功完成的摘要压缩次数）；
- 使用自绘的四条长短横条图标，线条加粗；按钮样式与 `activity` / `usage` 统计块一致；
- 点击读数打开详情面板：成功 / 尝试 / 失败 / 裁剪次数，以及最近一次成功压缩的时间；
- 计数来自整条会话日志的持久投影，**跨刷新、跨重启、跨 compaction 继续累计**，不是当前窗口的临时计数；
- 不改变 DSH 的压缩策略，不触发压缩，不发送任何额外模型请求。

## 计数口径

| 事件 | 含义 | 字段 |
|---|---|---|
| `compaction/start` | 一次压缩中断或成功开始 | `attempts` |
| `compaction/summary` | 成功生成摘要 | `successes` |
| `compaction/end` 且带 `error` | 压缩失败结束 | `failures` |
| `compaction/prune` | 工具结果裁剪（不是摘要压缩） | `prunes` |

界面显示的“压缩 N 次”取 `successes`；手动 `/compact` 与自动压缩都计入。`compaction/prune` 不计入压缩次数。


## 推荐工作流：压缩计数 + 记忆库 + 交接文档

这个插件只显示压缩次数，本身不会自动生成交接文档或切换主对话。推荐与记忆库插件（例如 `dsh-obsidian-mem`）配合，用于大型项目中“一个功能节点需要多轮迭代”的开发场景：

1. **记忆库**保存长期有效的知识：设计决策、项目约定、术语、踩坑和长期待办；
2. 当一个功能节点完成、且压缩次数已经比较多时，在切换主对话前，让当前主对话生成一份**交接文档**，内容包括：
   - 本次功能节点的目标、设计现状和验收标准；
   - 已完成工作与证据（代码位置、测试、提交/分支）；
   - 待办事项、已知风险、未决问题；
   - 给新主对话的指引：先读哪些记忆/文件、如何验证、从哪里继续。
3. 把交接文档放在同一工作路径下（例如仓库 `docs/`），长期决策同步写入记忆库；
4. 在**同一个工作路径**中新建主对话，第一条消息直接使用交接文档里的“新对话指引”；
5. 新主对话读取记忆库和交接文档，检查仓库当前状态后继续设计/实现；旧主对话保留作历史参考。

这样可以把“长期知识”和“本次切换的现场状态”分开，避免新主对话重新阅读长会话，也避免在多次 compaction 后继续依赖失真的早期上下文。**压缩次数多 + 一个功能节点完成**，通常就是更换主对话的合适时机。

> 注意：压得次数多不是唯一标准；设计尚未收敛或关键问题未解决时，应先拆解问题或继续当前对话。插件不会自动执行这个流程，交接文档与会话切换需要开发者主动完成。

## 兼容性

- DSH：`>=0.3.0-rc.1 <0.4.0`（`engines.dsh`）
- Node：`>=22.19.0`（DSH 0.3 自身要求 Node `^24.22.3 || >=26.13.1`）
- 使用官方公开扩展点：`sessionProjections` 与 `conversation.composer.dock`

## 安装（发布后）

```bash
# 直接从 GitHub 安装
dsh plugin --profile web add github:man-han/dsh-compaction-counter

# 本地开发：安装链接目录
dsh plugin --profile web add link:/absolute/path/to/dsh-compaction-counter
```

重启 `dsh web` 后，新建或恢复一个会话，在输入框下方可见统计栏。只有这个会话发生过至少一次 `compaction/start` 才会显示控件。

## 开发

```bash
npm install
npm test
```

目录：

```text
index.js           Host 入口：注册 compactionStats 投影
projection.js      事件折叠（compaction/start|summary|end|prune）
client.js          Client 入口：注册 composer dock 控件
cordis.patch.yml   Bundle patch
locale/            插件管理器标题、描述
docs/              需求说明、详情页、GitHub 准备
test/              投影单元测试
```

## 限制

- 当前只显示成功的摘要压缩次数；暂不提供下拉历史、手动/自动拆分、tokens 回收量；
- 依赖 DSH 0.3 的 `sessionProjections` 与 `conversation.composer.dock`；升级 DSH 后需要复核；
- 不做“压缩多少次后自动新建会话”，避免改变长会话行为；
- 这是一个 UI 计数插件，不替代官方 `/compact` 或 `compaction-basic`。

## 文档

- [需求说明](docs/REQUIREMENTS.md)
- [插件详情页](docs/DETAIL.md)
- [GitHub 仓库准备](docs/GITHUB_SETUP.md)

## License

待仓库创建时确认（建议 MIT）。
