# dsh-compaction-counter

Show the **cumulative number of completed context compactions** for the current session in the DeepSeek Harness composer dock (the statistics row under the input box), so long-running conversations can tell when it is time to start a fresh main session.

[简体中文](README.md) | English

> Status: v0.1.2. The Host-side `compactionStats` session projection has unit tests; the UI has been installed into a real profile and is verified manually.

## Features

- Adds a `compaction` control after the `activity` and `usage` statistics controls;
- Shows `Compactions: N` when the session has compaction records (N = completed summary compactions);
- Uses a custom four-bar long/short icon with a thicker stroke, matching the compact button style of `activity` and `usage`;
- Click the reading to open a details panel with succeeded / attempts / failed / tool-result prunes and the last success time;
- The count comes from a durable whole-session projection: it survives refresh, restart, and further compaction, rather than being a window-local counter;
- Does not change DSH compaction policy, does not trigger compaction, and sends no extra model requests.

## Count semantics

| Event | Meaning | Field |
|---|---|---|
| `compaction/start` | A compaction attempt starts | `attempts` |
| `compaction/summary` | A summary is completed successfully | `successes` |
| `compaction/end` with `error` | A compaction ends with a failure | `failures` |
| `compaction/prune` | Tool-result pruning (not a summary compaction) | `prunes` |

The displayed "Compactions: N" uses `successes`. Manual `/compact` and automatic compaction both count. `compaction/prune` is excluded from the compaction count.

## Compatibility

- DSH: `>=0.3.0-rc.1 <0.4.0` (`engines.dsh`)
- Node: `>=22.19.0` (DSH 0.3 itself requires Node `^24.22.3 || >=26.13.1`)
- Uses public DSH extension points: `sessionProjections` and `conversation.composer.dock`

## Install

```bash
# Install directly from GitHub
dsh plugin --profile web add github:man-han/dsh-compaction-counter

# Local development: install a linked checkout
dsh plugin --profile web add link:/absolute/path/to/dsh-compaction-counter
```

Restart `dsh web`, then open a new or existing session. The control appears only after the session has at least one `compaction/start` event.

## Development

```bash
npm install
npm test
```

Layout:

```text
index.js           Host entry: registers the compactionStats projection
projection.js      Event fold (compaction/start|summary|end|prune)
client.js          Client entry: registers the composer-dock control
cordis.patch.yml   Bundle patch
locale/            Plugin-manager title and description (Chinese/English)
docs/              Requirements, detail pages, and GitHub setup
test/              Projection unit tests
```

## Limitations

- Shows completed summary compactions only; no dropdown history, manual/auto split, or reclaimed-token count yet;
- Depends on DSH 0.3's `sessionProjections` and `conversation.composer.dock`; review after DSH upgrades;
- Does not start a new session after a compaction threshold, to avoid changing long-session behavior;
- This is a UI counter; it does not replace `/compact` or `compaction-basic`.

## Documentation

- [Requirements](docs/REQUIREMENTS.md) (Chinese)
- [Plugin detail (Chinese)](docs/DETAIL.md)
- [Plugin detail (English)](docs/DETAIL.en.md)
- [GitHub repository setup](docs/GITHUB_SETUP.md)

## License

To be confirmed when the repository license is chosen (MIT recommended).
