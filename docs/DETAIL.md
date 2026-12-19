# Compaction counter

在 composer dock（输入框下方的统计栏）增加一个“压缩 N 次”读数。

- 按会话统计，手动 `/compact` 与自动压缩都会计入；
- 显示的是成功生成摘要的次数；点击读数打开详情面板，可看尝试 / 成功 / 失败 / 工具结果裁剪次数与最近成功时间；
- 统计来自持久会话事件，刷新、重启和上下文压缩不会丢失；
- 不改变压缩策略，不触发额外模型调用。

兼容：DSH `>=0.3.0-rc.1 <0.4.0`。

计数定义：`compaction/start` 为尝试，`compaction/summary` 为成功，带 `error` 的 `compaction/end` 为失败；`compaction/prune` 单独记为裁剪，不计入摘要压缩次数。
