/**
 * Client half: one extra composer-dock pill.
 *
 * The visual shell mirrors the official activity/usage pills: a 14px product
 * icon, a compact button, a hover tooltip, and a click-open details panel.
 * The Host half supplies the durable compactionStats projection.
 */
window.__ModuleLoader__.load({
  id: 'dsh-compaction-counter',
  factory(require) {
    const React = require('react')
    const { createPortal } = require('react-dom')
    const { Tooltip } = require('@deepseek-ai/dsh-client-ui-primitives/client')
    const h = React.createElement
    const { useState, useEffect, useLayoutEffect, useRef } = React
    const NS = 'compaction-counter'

    const zh = {
      label: '压缩 {count} 次',
      title: '上下文压缩',
      value: '{count} 次',
      successes: '成功',
      attempts: '尝试',
      failures: '失败',
      prunes: '工具结果裁剪',
      lastSuccess: '最近成功',
      never: '暂无',
    }
    const en = {
      label: 'Compactions: {count}',
      title: 'Context compaction',
      value: '{count}',
      successes: 'Succeeded',
      attempts: 'Attempts',
      failures: 'Failed',
      prunes: 'Tool-result prunes',
      lastSuccess: 'Last success',
      never: 'None yet',
    }

    const STYLE = `
      .dsh-cc-anchor {
        display: inline-flex;
        min-width: 0;
        font-size: calc(var(--dsh-content-font-size-secondary, 13px) - 1px);
        line-height: calc(20px + var(--dsh-content-font-delta-secondary, 0px));
      }
      .dsh-cc-pill {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        box-sizing: border-box;
        max-width: 100%;
        padding: 1px 8px;
        border: none;
        border-radius: var(--dsw-radius-sm);
        background: transparent;
        color: var(--dsw-alias-label-tertiary);
        font: inherit;
        font-variant-numeric: tabular-nums;
        line-height: inherit;
        white-space: nowrap;
        cursor: pointer;
      }
      .dsh-cc-pill svg {
        width: 14px;
        height: 14px;
        flex: none;
      }
      .dsh-cc-pill[aria-expanded='true'] {
        background: var(--dsw-alias-interactive-bg-hover);
        color: var(--dsw-alias-label-secondary);
      }
      @media (hover: hover) {
        .dsh-cc-pill:hover {
          background: var(--dsw-alias-interactive-bg-hover);
          color: var(--dsw-alias-label-secondary);
        }
      }
      .dsh-cc-label {
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .dsh-cc-panel {
        position: fixed;
        z-index: 1100;
        box-sizing: border-box;
        min-width: min(300px, calc(100vw - 24px));
        max-width: min(440px, calc(100vw - 24px));
        padding: 16px;
        border: 0;
        border-radius: var(--dsw-radius-lg);
        background: var(--dsw-specific-menu);
        backdrop-filter: var(--dsw-menu-backdrop-filter);
        box-shadow: var(--dsw-elevation-prominent);
        font-size: 12px;
        line-height: 18px;
        color: var(--dsw-alias-label-secondary);
        cursor: default;
        max-height: calc(100dvh - 12px - max(12px, var(--dsh-frame-overlay-top, 12px)));
        overflow-x: hidden;
        overflow-y: auto;
        --dsh-scrollbar-thumb: var(--dsw-alias-scrollbar-bg-l2);
        --dsh-scrollbar-thumb-hover: var(--dsw-alias-scrollbar-hover-l2);
      }
      .dsh-cc-title {
        display: flex;
        justify-content: space-between;
        gap: 16px;
        margin-bottom: 8px;
        color: var(--dsw-alias-label-primary);
        font-weight: 500;
      }
      .dsh-cc-title-rule {
        margin-bottom: 10px;
        border-top: 0.5px solid var(--dsw-alias-border-l2);
      }
      .dsh-cc-title-label {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        min-width: 0;
      }
      .dsh-cc-title-label svg {
        width: 14px;
        height: 14px;
        flex: none;
      }
      .dsh-cc-title-value {
        font-variant-numeric: tabular-nums;
      }
      .dsh-cc-details {
        display: grid;
        grid-template-columns: minmax(76px, auto) minmax(0, 1fr);
        gap: 6px 16px;
        margin: 0;
        color: var(--dsw-alias-label-tertiary);
      }
      .dsh-cc-details dt,
      .dsh-cc-details dd {
        min-width: 0;
        margin: 0;
      }
      .dsh-cc-details dd {
        color: var(--dsw-alias-label-secondary);
        font-variant-numeric: tabular-nums;
        text-align: right;
      }
    `

    /** Four alternating long/short bars, thicker than the old compact icon. */
    function CompactionIcon({ size = 14 }) {
      const bar = (y, width) => h('path', {
        d: `M2.5 ${y}h${width}`,
        stroke: 'currentColor',
        strokeWidth: 2.4,
        strokeLinecap: 'round',
      })
      return h('svg', {
        width: size,
        height: size,
        viewBox: '0 0 16 16',
        fill: 'none',
        'aria-hidden': true,
      }, bar(3.3, 11), bar(6.7, 6.5), bar(10.1, 11), bar(13.5, 5.5))
    }

    function CompactionPill({ useProjection, t }) {
      const stats = useProjection('compactionStats')
      const [open, setOpen] = useState(false)
      const anchorRef = useRef(null)
      const panelRef = useRef(null)
      const [panelStyle, setPanelStyle] = useState(null)

      useEffect(() => {
        if (!open) return
        const onKeyDown = (event) => {
          if (event.key === 'Escape') setOpen(false)
        }
        const onPointerDown = (event) => {
          if (anchorRef.current?.contains(event.target)) return
          if (panelRef.current?.contains(event.target)) return
          setOpen(false)
        }
        document.addEventListener('keydown', onKeyDown)
        document.addEventListener('pointerdown', onPointerDown)
        return () => {
          document.removeEventListener('keydown', onKeyDown)
          document.removeEventListener('pointerdown', onPointerDown)
        }
      }, [open])

      useLayoutEffect(() => {
        if (!open) {
          setPanelStyle(null)
          return
        }
        const update = () => {
          const rect = anchorRef.current?.getBoundingClientRect()
          if (rect === undefined) return
          const maxWidth = Math.min(440, window.innerWidth - 24)
          const left = Math.max(12, Math.min(rect.left, window.innerWidth - maxWidth - 12))
          setPanelStyle({
            position: 'fixed',
            zIndex: 1100,
            left,
            bottom: Math.max(12, window.innerHeight - rect.top + 8),
            width: 'max-content',
            minWidth: Math.min(300, window.innerWidth - 24),
            maxWidth,
          })
        }
        update()
        window.addEventListener('resize', update)
        window.addEventListener('scroll', update, true)
        return () => {
          window.removeEventListener('resize', update)
          window.removeEventListener('scroll', update, true)
        }
      }, [open])

      if (stats == null || stats.attempts === 0) return null

      const label = t('label', { count: stats.successes })
      const title = t('title')
      const titleValue = t('value', { count: stats.successes })
      const last = stats.lastSuccessAt == null
        ? t('never')
        : new Date(stats.lastSuccessAt).toLocaleString()

      return h(React.Fragment, null,
        h('span', {
          ref: anchorRef,
          className: 'dsh-cc-anchor',
          'data-composer-stat': 'compaction',
        }, h(Tooltip, {
          label,
          side: 'top',
          portal: true,
          delayMs: 200,
          onlyWhenClipped: true,
          disabled: open,
        }, h('button', {
          type: 'button',
          className: 'dsh-cc-pill',
          'aria-haspopup': 'dialog',
          'aria-expanded': open,
          'aria-label': label,
          onClick: () => setOpen(value => !value),
        },
        h(CompactionIcon, { size: 14 }),
        h('span', { className: 'dsh-cc-label' }, label)))),
        open && panelStyle && createPortal(
          h('div', {
            ref: panelRef,
            className: 'dsh-cc-panel',
            role: 'dialog',
            'aria-label': title,
            style: panelStyle,
          },
          h('div', { className: 'dsh-cc-title' },
            h('span', { className: 'dsh-cc-title-label' },
              h(CompactionIcon, { size: 14 }),
              title),
            h('span', { className: 'dsh-cc-title-value' }, titleValue)),
          h('div', { className: 'dsh-cc-title-rule' }),
          h('dl', { className: 'dsh-cc-details' },
            h('dt', null, t('successes')), h('dd', null, String(stats.successes)),
            h('dt', null, t('attempts')), h('dd', null, String(stats.attempts)),
            h('dt', null, t('failures')), h('dd', null, String(stats.failures)),
            h('dt', null, t('prunes')), h('dd', null, String(stats.prunes)),
            h('dt', null, t('lastSuccess')), h('dd', null, last))),
          document.body),
      )
    }

    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        ctx.effect(
          () => ctx.locale.register(NS, { zh, en }),
          'compaction-counter: dictionaries',
        )
        ctx.effect(() => {
          const style = document.createElement('style')
          style.setAttribute('data-dsh-compaction-counter', '')
          style.textContent = STYLE
          document.head.appendChild(style)
          return () => style.remove()
        }, 'compaction-counter: styles')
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
