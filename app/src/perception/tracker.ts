// Browser MediaPipe HandLandmarker tracker + #cursor debug overlay.
// Privacy by design: webcam frames are processed live in memory and never stored.
import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision'
import {
  DEFAULT_EXTRAPOLATION_K,
  VoteBuffer,
  applyAffine,
  pointingFeature,
  type AffineModel,
  type Point2D,
  type VoteResult,
} from './math.ts'

export const DEFAULT_WASM_URL = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision/wasm'
export const DEFAULT_MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task'

export interface FrameState {
  t: number
  feature: Point2D | null
  screen: Point2D | null
  hit: string | null
  vote: VoteResult
}

export interface TrackerOpts {
  /** Maps calibrated screen CSS (x, y) to an object name (or null). */
  pickLabel: (x: number, y: number) => string | null
  k?: number
  wasmUrl?: string
  modelUrl?: string
  onFrame?: (state: FrameState) => void
}

export class PerceptionTracker {
  private opts: TrackerOpts
  private k: number
  private landmarker: HandLandmarker | null = null
  private stream: MediaStream | null = null
  private video: HTMLVideoElement | null = null
  private rafId = 0
  private lastVideoTime = -1
  private running = false
  private affine: AffineModel | null = null
  private votes = new VoteBuffer(2000)
  private latestFeature: Point2D | null = null
  private latestScreen: Point2D | null = null
  private latestHit: string | null = null
  private listeners = new Set<(state: FrameState) => void>()
  private delegateUsed: 'GPU' | 'CPU' | null = null

  constructor(opts: TrackerOpts) {
    this.opts = opts
    this.k = opts.k ?? DEFAULT_EXTRAPOLATION_K
    if (opts.onFrame) this.listeners.add(opts.onFrame)
  }

  get extrapolationK() {
    return this.k
  }

  get delegate() {
    return this.delegateUsed
  }

  isRunning() {
    return this.running
  }

  isCalibrated() {
    return this.affine !== null
  }

  setAffine(model: AffineModel | null) {
    this.affine = model
    this.votes.clear()
  }

  getAffine(): AffineModel | null {
    return this.affine
  }

  getRawFeature(): Point2D | null {
    return this.latestFeature
  }

  getScreenPoint(): Point2D | null {
    return this.latestScreen
  }

  getCurrentHit(): string | null {
    return this.latestHit
  }

  onFrame(fn: (state: FrameState) => void): () => void {
    this.listeners.add(fn)
    return () => this.listeners.delete(fn)
  }

  clearVotes() {
    this.votes.clear()
  }

  snapshotVote(windowMs = 1000): VoteResult {
    return this.votes.snapshot(performance.now(), windowMs)
  }

  async start(): Promise<void> {
    if (this.running) return

    const fileset = await FilesetResolver.forVisionTasks(this.opts.wasmUrl ?? DEFAULT_WASM_URL)
    const modelAssetPath = this.opts.modelUrl ?? DEFAULT_MODEL_URL

    try {
      this.landmarker = await HandLandmarker.createFromOptions(fileset, {
        baseOptions: { modelAssetPath, delegate: 'GPU' },
        runningMode: 'VIDEO',
        numHands: 1,
      })
      this.delegateUsed = 'GPU'
    } catch {
      this.landmarker = await HandLandmarker.createFromOptions(fileset, {
        baseOptions: { modelAssetPath, delegate: 'CPU' },
        runningMode: 'VIDEO',
        numHands: 1,
      })
      this.delegateUsed = 'CPU'
    }

    this.stream = await navigator.mediaDevices.getUserMedia({
      video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: 'user' },
      audio: false,
    })

    const video = document.createElement('video')
    video.srcObject = this.stream
    video.muted = true
    video.playsInline = true
    await video.play()
    this.video = video
    this.lastVideoTime = -1
    this.running = true

    const loop = () => {
      if (!this.running || !this.video || !this.landmarker) return
      if (this.video.readyState >= 2 && this.video.currentTime !== this.lastVideoTime) {
        this.lastVideoTime = this.video.currentTime
        this.processFrame(performance.now())
      }
      this.rafId = requestAnimationFrame(loop)
    }
    this.rafId = requestAnimationFrame(loop)
  }

  private processFrame(now: number) {
    if (!this.landmarker || !this.video) return
    const res = this.landmarker.detectForVideo(this.video, now)
    const hand = res.landmarks[0]

    let feature: Point2D | null = null
    let screen: Point2D | null = null
    let hit: string | null = null

    if (hand && hand.length > 8) {
      feature = pointingFeature(hand[5], hand[8], this.k)
      if (this.affine) {
        screen = applyAffine(this.affine, feature)
        hit = this.opts.pickLabel(screen.x, screen.y)
      }
    }

    this.latestFeature = feature
    this.latestScreen = screen
    this.latestHit = hit

    if (this.affine) this.votes.push(hit, now)

    const state: FrameState = {
      t: now,
      feature,
      screen,
      hit,
      vote: this.votes.snapshot(now, 1000),
    }
    for (const fn of this.listeners) fn(state)
  }

  stop() {
    this.running = false
    if (this.rafId) cancelAnimationFrame(this.rafId)
    this.rafId = 0
    if (this.stream) {
      for (const track of this.stream.getTracks()) track.stop()
      this.stream = null
    }
    if (this.video) {
      this.video.srcObject = null
      this.video = null
    }
    if (this.landmarker) {
      this.landmarker.close()
      this.landmarker = null
    }
    this.latestFeature = null
    this.latestScreen = null
    this.latestHit = null
  }
}

/** Visual #cursor overlay + corner status badge for ?debug=1 and ?demo=1. */
export class PointingOverlay {
  private cursor: HTMLDivElement
  private badge: HTMLDivElement
  private enabled = false

  constructor(demoMode = false) {
    let cursor = document.querySelector<HTMLDivElement>('#cursor')
    if (!cursor) {
      cursor = document.createElement('div')
      cursor.id = 'cursor'
      document.body.appendChild(cursor)
    }
    this.cursor = cursor

    const badge = document.createElement('div')
    badge.style.cssText =
      'position:fixed;top:12px;left:12px;padding:6px 10px;border-radius:8px;' +
      'background:rgba(31,41,51,.85);color:#fff;font:13px/1.35 system-ui,sans-serif;' +
      'pointer-events:none;z-index:20;display:none;'
    badge.dataset.demo = demoMode ? '1' : '0'
    document.body.appendChild(badge)
    this.badge = badge
  }

  setEnabled(on: boolean) {
    this.enabled = on
    this.badge.style.display = on ? 'block' : 'none'
    if (!on) this.cursor.style.display = 'none'
  }

  update(state: FrameState, extra = '') {
    if (!this.enabled) return
    if (state.screen) {
      this.cursor.style.display = 'block'
      this.cursor.style.left = `${state.screen.x}px`
      this.cursor.style.top = `${state.screen.y}px`
    } else {
      this.cursor.style.display = 'none'
    }
    const prefix = this.badge.dataset.demo === '1' ? 'DEMO MODE (perception-driven) · ' : 'Perception · '
    const guess = state.vote.perceptionGuess
      ? `${state.vote.perceptionGuess} (${Math.round(state.vote.perceptionConf * 100)}%)`
      : state.feature
        ? 'no object hit'
        : 'no hand'
    this.badge.textContent = `${prefix}1s vote: ${guess}${extra ? ` · ${extra}` : ''}`
  }

  destroy() {
    this.cursor.style.display = 'none'
    this.badge.remove()
  }
}
