/**
 * Whole-session compaction statistics.
 *
 * Counts the durable compaction events already written by DSH:
 *   compaction/start   -> attempts
 *   compaction/summary -> successes (one completed summary)
 *   compaction/end     -> failures when data.error is present
 *   compaction/prune   -> prunes (tool-result pruning; not a summary compaction)
 *
 * The state is a plain JSON object so the projection cache can persist it.
 */
import { z } from 'zod'

const stateSchema = z.object({
  attempts: z.number().int().nonnegative(),
  successes: z.number().int().nonnegative(),
  failures: z.number().int().nonnegative(),
  prunes: z.number().int().nonnegative(),
  lastSuccessAt: z.number().nonnegative().nullable(),
}).strict()

export const compactionStatsProjectionDefinition = {
  key: 'compactionStats',
  stateVersion: 1,
  stateSchema,
  init: () => ({
    attempts: 0,
    successes: 0,
    failures: 0,
    prunes: 0,
    lastSuccessAt: null,
  }),
  apply: (state, event) => {
    switch (event.type) {
      case 'compaction/start':
        return { ...state, attempts: state.attempts + 1 }
      case 'compaction/summary': {
        const time = typeof event.time === 'number' && Number.isFinite(event.time)
          ? event.time
          : state.lastSuccessAt
        return { ...state, successes: state.successes + 1, lastSuccessAt: time }
      }
      case 'compaction/end':
        return event.data?.error
          ? { ...state, failures: state.failures + 1 }
          : state
      case 'compaction/prune':
        return { ...state, prunes: state.prunes + 1 }
      default:
        return state
    }
  },
  wire: {
    viewSchema: stateSchema,
    view: state => ({
      attempts: state.attempts,
      successes: state.successes,
      failures: state.failures,
      prunes: state.prunes,
      lastSuccessAt: state.lastSuccessAt,
    }),
    summary: false,
  },
}
