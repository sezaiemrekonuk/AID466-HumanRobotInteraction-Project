import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  CALIB_POINTS,
  VoteBuffer,
  applyAffine,
  fitAffine,
  median,
  medianPoint,
  pointingFeature,
  type AffineModel,
  type Point2D,
} from './math.ts'

test('pointingFeature mirrors X and extrapolates MCP -> TIP by k', () => {
  // Raw camera: MCP at (0.6, 0.5), TIP at (0.4, 0.3)
  // Mirrored X: MCP -> 0.4, TIP -> 0.6; delta = (+0.2, -0.2)
  const f = pointingFeature({ x: 0.6, y: 0.5 }, { x: 0.4, y: 0.3 }, 0.5)
  assert.ok(Math.abs(f.x - 0.7) < 1e-9)
  assert.ok(Math.abs(f.y - 0.2) < 1e-9)
})

test('median and medianPoint resist single-frame outliers', () => {
  assert.equal(median([10, 2, 100, 3, 4]), 4)
  assert.equal(median([1, 2, 3, 4]), 2.5)
  const mp = medianPoint([
    { x: 0.2, y: 0.5 },
    { x: 0.21, y: 0.49 },
    { x: 9.9, y: -5.0 },
    { x: 0.19, y: 0.51 },
    { x: 0.2, y: 0.5 },
  ])
  assert.deepEqual(mp, { x: 0.2, y: 0.5 })
  assert.equal(medianPoint([]), null)
})

test('fitAffine recovers exact affine transform with zero residual on 5 calibration dots', () => {
  const trueModel: AffineModel = {
    a: [1100, -45, 120],
    b: [30, 820, 40],
  }
  const src: Point2D[] = CALIB_POINTS.map(p => ({ x: p.nx, y: p.ny }))
  const dst: Point2D[] = src.map(p => applyAffine(trueModel, p))

  const fit = fitAffine(src, dst)
  assert.ok(fit !== null)
  assert.ok(fit.medianResidualPx < 1e-9)
  assert.ok(fit.rmsResidualPx < 1e-9)
  for (let i = 0; i < 3; i++) {
    assert.ok(Math.abs(fit.model.a[i] - trueModel.a[i]) < 1e-6)
    assert.ok(Math.abs(fit.model.b[i] - trueModel.b[i]) < 1e-6)
  }
})

test('fitAffine reports accurate pixel residuals on noisy targets and rejects collinear points', () => {
  const src: Point2D[] = CALIB_POINTS.map(p => ({ x: p.nx, y: p.ny }))
  const dst: Point2D[] = CALIB_POINTS.map((p, i) => ({
    x: p.nx * 1000 + (i === 2 ? 20 : 0),
    y: p.ny * 600,
  }))
  const fit = fitAffine(src, dst)
  assert.ok(fit !== null)
  assert.ok(fit.rmsResidualPx > 0 && fit.rmsResidualPx < 20)
  assert.equal(fit.perPointPx.length, 5)

  // Collinear inputs -> singular matrix -> null
  const collinear: Point2D[] = [
    { x: 0, y: 0 },
    { x: 0.5, y: 0.5 },
    { x: 1, y: 1 },
  ]
  assert.equal(fitAffine(collinear, collinear), null)
  assert.equal(fitAffine(src.slice(0, 2), dst.slice(0, 2)), null)
})

test('VoteBuffer returns 1 s majority vote, confidence share, and expires older samples', () => {
  const buf = new VoteBuffer(2000)
  // Old frames (> 1000 ms before t=2000) should be ignored
  buf.push('gear', 500)
  buf.push('gear', 700)
  buf.push('gear', 900)
  // Frames inside [1000, 2000]
  buf.push('magnet', 1100)
  buf.push(null, 1200)
  buf.push('lens', 1400)
  buf.push('magnet', 1600)
  buf.push('magnet', 1900)

  const res = buf.snapshot(2000, 1000)
  assert.equal(res.perceptionGuess, 'magnet')
  assert.equal(res.validSamples, 4)
  assert.equal(res.totalSamples, 5)
  assert.equal(res.perceptionConf, 0.75)

  // After window passes completely -> null guess
  const stale = buf.snapshot(3500, 1000)
  assert.equal(stale.perceptionGuess, null)
  assert.equal(stale.perceptionConf, 0)
  assert.equal(stale.validSamples, 0)
})
