/** Host half: register the compactionStats session projection. */
import { compactionStatsProjectionDefinition } from './projection.js'

export const name = 'compaction-counter'
export const inject = ['sessionProjections']

export async function apply(ctx) {
  await ctx.sessionProjections.register(compactionStatsProjectionDefinition)
}
