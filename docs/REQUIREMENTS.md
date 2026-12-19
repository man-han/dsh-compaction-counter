# 需求说明：dsh-compaction-counter

## 1. 背景

使用 DSH 进行大型功能开发时，常常在同一个主对话中持续迭代。会话经过多次上下文压缩（compaction）后，早期信息的可靠性会下降。用户需要知道**当前主对话一共发生过多少次压缩**，作为“是否该新建/切换主对话”的客观信号。

DSH 0.3.0-rc.4 的 composer dock 已有：

- `activity`：轮数、步数、速度
- `usage`：token 总量、缓存命中
- 上下文占用圆环

但底栏没有累计 compaction 次数。用户目前只能进 Context 面板或看压缩节点，无法一眼判断长对话的压缩次数。

## 2. 目标

1. 在输入框下方的 dock 增加一个**压缩次数**读数。
2. 一个数字就能回答：“这个主对话已经压缩过多少次？”
3. 计数必须是**整会话持久统计**，不能因为 UI 分页、重新加载、重启 DSH 或再次 compaction 而丢失。
4. 不改变 DSH 的压缩算法、触发阈值或模型行为；不增加模型请求。
5. 做成独立 DSH 插件，不改核心、不 fork DSH。

## 3. 非目标

- 不自动压缩、不自动新建会话、不改阈值；
- 不展示完整的压缩历史列表（后续可扩展为点击弹窗）；
- 不区分手动/自动压缩（第一版合计；后续可在弹窗拆分）；
- 不统计工具结果裁剪为“压缩”；
- 不做跨会话统计或全局画像。

## 4. 计数语义

DSH 的会话日志已经包含以下持久事件：

| 事件 | 含义 | 计数 |
|---|---|---|
| `compaction/start` | 一次压缩事务开始 | `attempts + 1` |
| `compaction/summary` | 成功生成摘要 | `successes + 1`，记录 `lastSuccessAt` |
| `compaction/end` 且有 `error` | 压缩失败结束 | `failures + 1` |
| `compaction/end` 无 `error` | 正常释放锁 | 不额外计数 |
| `compaction/prune` | 工具结果裁剪 | `prunes + 1`（单独字段，不计入压缩次数） |

**界面上的“压缩 N 次”取 `successes`**。手动 `/compact` 和自动压力压缩都会产生 `compaction/summary`，因此都计入。

### 边界

- `compaction/start` 后失败（有 `compaction/end.error`）：`attempts` 增加，`successes` 不增加，`failures` 增加。
- 一次压缩只应记一次成功；当前实现按 `compaction/summary` 事件计数，若未来出现重复 summary 事件，应在投影中用 `compactionId` 去重。
- 没有发生压缩的会话，控件不显示。
- 已发生压缩但尚未成功的会话，控件可显示“压缩 0 次”，点击打开详情查看失败/尝试次数。

## 5. 交互设计

### 5.1 位置

`conversation.composer.dock` 槽位，新增 list entry：

```text
id: compaction
order: 2   （在 activity=0、usage=1 之后）
```

不替换现有 `activity` / `usage` 控件，不移动上下文圆环。

### 5.2 显示

使用官方产品图标 `IconCompactOutlineRegular`，按钮外观与 `activity` / `usage` 一致。默认紧凑模式：

```text
压缩 3 次
```

有压缩记录时显示；无压缩时不显示，避免空会话出现无意义读数。

点击读数打开的详情面板：

```text
成功 3 · 尝试 4 · 失败 1 · 裁剪 5
最近成功：2026-12-19 10:42:00
```

> 当前详情面板已显示累计尝试/成功/失败/裁剪与最近成功时间；每次压缩的时间明细可在后续版本扩展。

### 5.3 语言

客户端通过 DSH Client locale 服务注册 `zh` / `en`；当前文件：

- 中文：`压缩 {count} 次`
- 英文：`Compactions: {count}`

## 6. 数据与实现

### 6.1 Host 侧

新增会话投影：

```text
key: compactionStats
stateVersion: 1
state:
  attempts: number
  successes: number
  failures: number
  prunes: number
  lastSuccessAt: number | null
```

通过：

```js
export const inject = ['sessionProjections']
await ctx.sessionProjections.register(compactionStatsProjectionDefinition)
```

注册。投影的 `apply` 是纯事件折叠，状态是可 JSON 序列化的；`wire.view` 暴露 5 个字段，`summary: false`。

### 6.2 Client 侧

通过 `ctx.slots.register` 向 `conversation.composer.dock` 注册 `id: 'compaction'`、`order: 2` 的 React 组件；组件通过标准 session slot prop `useProjection('compactionStats')` 取数，不直接读 DOM、不依赖其他插件。

### 6.3 为什么不用改核心

DSH 0.3 的 `conversation.composer.dock` 是 list 型官方槽位，文档明确说明：

- 同 id + 同 order 是替换现有控件；
- **新 id 是新增控件**。

因此这个功能可以独立发布，不需要修改 `dsh-client-ui-chat`。官方 `sessionProjections` 也提供了持久投影机制。

## 7. 兼容性

| 项 | 要求 |
|---|---|
| DSH | `>=0.3.0-rc.1 <0.4.0` |
| Node | `>=22.19.0`；DSH 0.3 自身要求 `^24.22.3 || >=26.13.1` |
| 平台 | Web / Desktop 的 composer dock |
| 依赖 | `zod`（投影 schema）；DSH 运行时提供 session projection 服务 |

## 8. 验收标准

- [ ] 在 DSH 0.3.0-rc.4 上安装后，已有 `activity` / `usage` 控件保持不变；
- [ ] 无压缩的会话不显示新控件；
- [ ] 执行一次 `/compact` 后，控件显示 `压缩 1 次`；
- [ ] 自动压缩后数字增加；
- [ ] 刷新页面、重启 DSH 后数字不丢；
- [ ] 会话再次被压缩后，数字继续增加；
- [ ] 点击读数后详情面板包含成功/尝试/失败/裁剪与最近成功时间；
- [ ] 卸载插件后控件消失，会话与压缩数据不受影响；
- [ ] 不触发任何额外模型请求。

## 9. 后续可能

- 点击弹窗展示每次压缩的明细；
- 区分自动/手动压缩；
- 在控件上提示“建议新建对话”阈值（用户自定义）；
- 把同一功能提交为 DSH 核心的 `sessionStats` + ui-chat 控件，作为标准能力。
