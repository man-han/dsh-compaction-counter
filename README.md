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
