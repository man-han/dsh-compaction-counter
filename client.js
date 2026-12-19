/**
 * Client half: one extra composer-dock pill.
 * The projection is supplied by this bundle's Host half; useProjection is a
 * standard session-slot prop, so no cross-plugin imports are needed.
 */
window.__ModuleLoader__.load({
  id: 'dsh-compaction-counter',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const NS = 'compaction-counter'

    const zh = {
      label: '压缩 {count} 次',
      details: '成功 {successes} · 尝试 {attempts} · 失败 {failures} · 裁剪 {prunes}',
      last: '最近成功：{time}',
    }
    const en = {
      label: 'Compactions: {count}',
      details: 'Succeeded {successes} · Attempts {attempts} · Failed {failures} · Pruned {prunes}',
      last: 'Last success: {time}',
    }

    function CompactionPill({ useProjection, t }) {
      const stats = useProjection('compactionStats')
      if (stats == null || stats.attempts === 0) return null

      const label = t('label', { count: stats.successes })
      const details = t('details', {
        successes: stats.successes,
        attempts: stats.attempts,
        failures: stats.failures,
        prunes: stats.prunes,
      })
      const last = stats.lastSuccessAt == null
        ? ''
        : `\n${t('last', { time: new Date(stats.lastSuccessAt).toLocaleString() })}`

      return h('span', {
        'data-composer-stat': 'compaction',
        title: `${details}${last}`,
        'aria-label': `${label}. ${details}`,
        style: {
          display: 'inline-flex',
          alignItems: 'center',
          gap: '4px',
          color: 'var(--dsw-alias-label-secondary)',
          fontSize: '12px',
          lineHeight: '18px',
          whiteSpace: 'nowrap',
        },
      }, h('span', null, label))
    }

    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        ctx.effect(
          () => ctx.locale.register(NS, { zh, en }),
          'compaction-counter: dictionaries',
        )
        ctx.effect(
          () => ctx.slots.inject('conversation.composer.dock', () => ctx.slots.register({
            name: 'conversation.composer.dock',
            id: 'compaction',
            order: 2,
            locale: NS,
          }, CompactionPill)),
          'compaction-counter: dock pill',
        )
      },
    }
  },
})
