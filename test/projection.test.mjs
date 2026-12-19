import test from 'node:test'
import assert from 'node:assert/strict'

import { compactionStatsProjectionDefinition as definition } from '../projection.js'

function apply(events) {
  return events.reduce(definition.apply, definition.init())
}

test('counts attempts, successes, failures, and prunes separately', () => {
  const state = apply([
    { type: 'compaction/start', time: 1000, data: { compactionId: 'c1', turn: 1 } },
    { type: 'compaction/summary', time: 2000, data: { compactionId: 'c1', summary: [] } },
    { type: 'compaction/end', time: 2100, data: { compactionId: 'c1', turn: 1 } },
    { type: 'compaction/start', time: 3000, data: { compactionId: 'c2', turn: null } },
    { type: 'compaction/end', time: 3100, data: { compactionId: 'c2', turn: null, error: 'summary failed' } },
    { type: 'compaction/prune', time: 4000, data: {} },
  ])

  assert.deepEqual(definition.wire.view(state), {
    attempts: 2,
    successes: 1,
    failures: 1,
    prunes: 1,
    lastSuccessAt: 2000,
  })
  assert.deepEqual(definition.wire.viewSchema.parse(definition.wire.view(state)), definition.wire.view(state))
})

test('ignores unrelated events and keeps a stable state reference', () => {
  const initial = definition.init()
  assert.equal(definition.apply(initial, { type: 'step/start', time: 1, data: {} }), initial)
  assert.deepEqual(definition.wire.view(initial), {
    attempts: 0,
    successes: 0,
    failures: 0,
    prunes: 0,
    lastSuccessAt: null,
  })
})
