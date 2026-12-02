// Pure perception math: index-finger pointing feature, 5-point 2D affine OLS fit,
// and 1 s rolling majority vote. Kept DOM-free so unit tests run in Node.

export interface Point2D {
  x: number
  y: number
}

export interface AffineModel {
  /** sx = a[0]*fx + a[1]*fy + a[2] */
  a: [number, number, number]
  /** sy = b[0]*fx + b[1]*fy + b[2] */
  b: [number, number, number]
}

export interface CalibFit {
  model: AffineModel
  perPointPx: number[]
  medianResidualPx: number
  rmsResidualPx: number
}

export interface VoteResult {
  perceptionGuess: string | null
  perceptionConf: number
  validSamples: number
  totalSamples: number
}

export const DEFAULT_EXTRAPOLATION_K = 0.5
export const CALIB_HOLD_MS = 2000
export const CALIB_SETTLE_MS = 350
export const CALIB_MIN_SAMPLES = 5

/** Five calibration targets in normalized viewport coordinates (0..1). */
export const CALIB_POINTS: readonly { id: number; nx: number; ny: number }[] = [
  { id: 0, nx: 0.2, ny: 0.35 },
  { id: 1, nx: 0.8, ny: 0.35 },
  { id: 2, nx: 0.5, ny: 0.55 },
  { id: 3, nx: 0.2, ny: 0.72 },
  { id: 4, nx: 0.8, ny: 0.72 },
]

/**
 * Index-finger pointing feature from MediaPipe normalized landmarks:
 * landmark 5 (index MCP) -> landmark 8 (index TIP), extrapolated by k * length,
 * with X mirrored (1 - x) so webcam coordinates match screen left/right.
 */
export function pointingFeature(mcp: Point2D, tip: Point2D, k = DEFAULT_EXTRAPOLATION_K): Point2D {
  const mxMcp = 1 - mcp.x
  const mxTip = 1 - tip.x
  return {
    x: mxTip + k * (mxTip - mxMcp),
    y: tip.y + k * (tip.y - mcp.y),
  }
}

export function median(values: readonly number[]): number {
  if (values.length === 0) return NaN
  const sorted = [...values].sort((a, b) => a - b)
  const mid = Math.floor(sorted.length / 2)
  return sorted.length % 2 === 1 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2
}

/** Component-wise median of 2D feature points (robust to single-frame jitter). */
export function medianPoint(pts: readonly Point2D[]): Point2D | null {
  if (pts.length === 0) return null
  return {
    x: median(pts.map(p => p.x)),
    y: median(pts.map(p => p.y)),
  }
}

/** Solve 3x3 linear system M * x = rhs via Gaussian elimination with partial pivoting. */
function solve3x3(M: number[][], rhs: number[]): [number, number, number] | null {
  const A = M.map((row, i) => [...row, rhs[i]])
  for (let col = 0; col < 3; col++) {
    let pivot = col
    for (let r = col + 1; r < 3; r++) {
      if (Math.abs(A[r][col]) > Math.abs(A[pivot][col])) pivot = r
    }
    if (Math.abs(A[pivot][col]) < 1e-12) return null
    if (pivot !== col) [A[col], A[pivot]] = [A[pivot], A[col]]
    const div = A[col][col]
    for (let j = col; j < 4; j++) A[col][j] /= div
    for (let r = 0; r < 3; r++) {
      if (r === col) continue
      const f = A[r][col]
      for (let j = col; j < 4; j++) A[r][j] -= f * A[col][j]
    }
  }
  return [A[0][3], A[1][3], A[2][3]]
}

/**
 * Least-squares 2D affine fit mapping src (feature coords) -> dst (screen CSS px).
 * Requires at least 3 non-collinear points; returns null if underdetermined or singular.
 */
export function fitAffine(src: readonly Point2D[], dst: readonly Point2D[]): CalibFit | null {
  const n = src.length
  if (n < 3 || dst.length !== n) return null

  const xtx = [
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
  ]
  const xtyX = [0, 0, 0]
  const xtyY = [0, 0, 0]

  for (let i = 0; i < n; i++) {
    const row = [src[i].x, src[i].y, 1]
    for (let r = 0; r < 3; r++) {
      xtyX[r] += row[r] * dst[i].x
      xtyY[r] += row[r] * dst[i].y
      for (let c = 0; c < 3; c++) xtx[r][c] += row[r] * row[c]
    }
  }

  const a = solve3x3(xtx, xtyX)
  const b = solve3x3(xtx, xtyY)
  if (!a || !b) return null

  const model: AffineModel = { a, b }
  const perPointPx = src.map((p, i) => {
    const pred = applyAffine(model, p)
    return Math.hypot(pred.x - dst[i].x, pred.y - dst[i].y)
  })
  const rmsResidualPx = Math.sqrt(perPointPx.reduce((s, e) => s + e * e, 0) / n)
  return {
    model,
    perPointPx,
    medianResidualPx: median(perPointPx),
    rmsResidualPx,
  }
}

export function applyAffine(model: AffineModel, p: Point2D): Point2D {
  return {
    x: model.a[0] * p.x + model.a[1] * p.y + model.a[2],
    y: model.b[0] * p.x + model.b[1] * p.y + model.b[2],
  }
}

interface VoteSample {
  t: number
  label: string | null
}

/** Rolling majority-vote buffer over the last windowMs (default 1000 ms). */
export class VoteBuffer {
  private samples: VoteSample[] = []
  private maxAgeMs: number

  constructor(maxAgeMs = 2000) {
    this.maxAgeMs = maxAgeMs
  }

  push(label: string | null, t: number) {
    this.samples.push({ t, label })
    const cutoff = t - this.maxAgeMs
    let drop = 0
    while (drop < this.samples.length && this.samples[drop].t < cutoff) drop++
    if (drop > 0) this.samples.splice(0, drop)
  }

  clear() {
    this.samples.length = 0
  }

  snapshot(now: number, windowMs = 1000): VoteResult {
    const cutoff = now - windowMs
    const counts = new Map<string, number>()
    let totalSamples = 0
    let validSamples = 0

    for (let i = this.samples.length - 1; i >= 0; i--) {
      const s = this.samples[i]
      if (s.t < cutoff) break
      totalSamples++
      if (s.label !== null) {
        validSamples++
        counts.set(s.label, (counts.get(s.label) ?? 0) + 1)
      }
    }

    if (validSamples === 0) {
      return { perceptionGuess: null, perceptionConf: 0, validSamples: 0, totalSamples }
    }

    let bestLabel: string | null = null
    let bestCount = -1
    for (const [label, count] of counts) {
      if (count > bestCount) {
        bestLabel = label
        bestCount = count
      }
    }

    return {
      perceptionGuess: bestLabel,
      perceptionConf: Number((bestCount / validSamples).toFixed(3)),
      validSamples,
      totalSamples,
    }
  }
}
