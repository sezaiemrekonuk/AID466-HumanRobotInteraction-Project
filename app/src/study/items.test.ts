import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  GODSPEED_ITEMS,
  RTLX_ITEMS,
  sessionPlan,
  shuffle,
  validateBlockResponses,
  type RtlxKey,
} from './items.ts'

test('Godspeed has 24 items (5+6+5+5+3) with unique IDs and both Artificial–Lifelike items', () => {
  assert.equal(GODSPEED_ITEMS.length, 24)
  const counts = new Map<string, number>()
  const ids = new Set<string>()
  for (const item of GODSPEED_ITEMS) {
    counts.set(item.subscale, (counts.get(item.subscale) ?? 0) + 1)
    ids.add(item.id)
  }
  assert.equal(ids.size, 24)
  assert.equal(counts.get('anthropomorphism'), 5)
  assert.equal(counts.get('animacy'), 6)
  assert.equal(counts.get('likeability'), 5)
  assert.equal(counts.get('intelligence'), 5)
  assert.equal(counts.get('safety'), 3)

  const al = GODSPEED_ITEMS.filter(i => i.left === 'Artificial' && i.right === 'Lifelike')
  assert.deepEqual(
    al.map(i => i.subscale),
    ['anthropomorphism', 'animacy'],
  )
})

test('Raw NASA-TLX has 6 items with Performance reverse-anchored (0 = Perfect)', () => {
  assert.equal(RTLX_ITEMS.length, 6)
  const perf = RTLX_ITEMS.find(i => i.id === 'performance')!
  assert.equal(perf.reversed, true)
  assert.match(perf.left, /Perfect/i)
  assert.match(perf.right, /Failure/i)
})

test('shuffle preserves all elements without mutating input', () => {
  const orig = GODSPEED_ITEMS.map(i => i.id)
  let seed = 42
  const rng = () => ((seed = (seed * 1664525 + 1013904223) % 2 ** 32) / 2 ** 32)
  const out = shuffle(orig, rng)
  assert.notDeepEqual(out, orig)
  assert.deepEqual([...out].sort(), [...orig].sort())
  assert.deepEqual(orig, GODSPEED_ITEMS.map(i => i.id))
})

test('sessionPlan matches docs/04 PID mod 4 counterbalancing table', () => {
  const cases: [string, string, [string, string], [string, string]][] = [
    ['P01', 'AB-S1', ['verbal', 'S1'], ['deictic', 'S2']],
    ['P02', 'BA-S1', ['deictic', 'S1'], ['verbal', 'S2']],
    ['P03', 'AB-S2', ['verbal', 'S2'], ['deictic', 'S1']],
    ['P04', 'BA-S2', ['deictic', 'S2'], ['verbal', 'S1']],
    ['P05', 'AB-S1', ['verbal', 'S1'], ['deictic', 'S2']],
  ]
  for (const [pid, seq, b1, b2] of cases) {
    const plan = sessionPlan(pid)
    assert.equal(plan.seq, seq)
    assert.deepEqual([plan.blocks[0].condition, plan.blocks[0].objectSet], b1)
    assert.deepEqual([plan.blocks[1].condition, plan.blocks[1].objectSet], b2)
    assert.deepEqual([...plan.blocks[0].trialOrder].sort(), [0, 1, 2, 3, 4])
    assert.deepEqual([...plan.blocks[1].trialOrder].sort(), [0, 1, 2, 3, 4])
  }
})

test('validateBlockResponses accepts complete responses and flags missing fields', () => {
  const gs: Record<string, number> = {}
  for (const item of GODSPEED_ITEMS) gs[item.id] = 4
  const rtlx: Record<RtlxKey, number> = {
    mental: 25,
    physical: 10,
    temporal: 15,
    performance: 10,
    effort: 20,
    frustration: 5,
  }
  assert.deepEqual(validateBlockResponses(gs, rtlx, 'deictic'), [])

  delete gs.intel_3
  const partialRtlx: Partial<Record<RtlxKey, number>> = { ...rtlx }
  delete partialRtlx.effort
  const missing = validateBlockResponses(gs, partialRtlx, null)
  assert.deepEqual(missing, ['godspeed:intel_3', 'rtlx:effort', 'manipulationCheck'])
})
