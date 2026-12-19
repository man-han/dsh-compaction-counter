# Compaction counter

Adds a "Compactions: N" reading to the composer dock (the statistics row under the input box).

- Counts completed summary compactions for the current session; manual `/compact` and automatic compaction both count.
- The reading uses a four-bar icon and the same compact button style as the Activity and Usage readings.
- Click the reading to open a details panel with succeeded / attempts / failed / tool-result prunes and the last success time.
- The count comes from durable session events, so it survives refresh, restart, and further compaction.
- It does not change the compaction policy and makes no extra model calls.

Compatibility: DSH `>=0.3.0-rc.1 <0.4.0`.

Count semantics: `compaction/start` increments attempts, `compaction/summary` increments successes, `compaction/end` with an `error` increments failures, and `compaction/prune` is tracked separately and is not a summary compaction.
