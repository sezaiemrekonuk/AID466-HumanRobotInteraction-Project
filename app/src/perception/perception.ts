// Webcam pointing estimate (docs/03 §Perception). Frames stay in memory; nothing is stored.
// Calibration: the participant points at each of the 5 object slots; afterwards each frame is
// classified as the slot with the nearest median calibration centroid (scaled by calibration spread).
import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision'
import { isIndexExtended, medianPoint, nearest, spread, vote, type P } from './fit.ts'

const WASM = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.2.3/wasm'
const MODEL = 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task'
/** MCP→TIP extrapolation factor; tune in the pilot with ?k=. */
const K = +(new URLSearchParams(location.search).get('k') ?? 0.25)
/** ?simcam=1: no webcam, the mouse position stands in for the fingertip. For testing the flow only; logged as delegate 'SIM'. */
const SIM = new URLSearchParams(location.search).has('simcam')
/** Vote share needed to accept the estimate; below it (or no hand) the wizard's target is used: WoZ fallback. */
export const CONF_MIN = 0.6

let feature: P | null = null // latest pointing feature, mirrored image coords 0..1
let frameSeq = 0
let centroids: P[] | null = null
let scale: P = [1, 1]
let picks: { t: number; i: number | null }[] = []
let previewEl: HTMLElement | null = null
const sleep = (ms: number) => new Promise(r => setTimeout(r, ms))

async function createLandmarker() {
  const vision = await FilesetResolver.forVisionTasks(WASM)
  for (const delegate of ['GPU', 'CPU'] as const) {
    try {
      const hl = await HandLandmarker.createFromOptions(vision, {
        baseOptions: { modelAssetPath: MODEL, delegate },
        runningMode: 'VIDEO',
        numHands: 1,
      })
      return { hl, delegate }
    } catch (e) {
      console.warn(`HandLandmarker ${delegate} delegate failed`, e)
    }
  }
  throw new Error('HandLandmarker failed on both GPU and CPU delegates')
}

export const perception = {
  ok: false,
  delegate: null as 'GPU' | 'CPU' | 'SIM' | null,

  setPreview(visible: boolean) {
    if (previewEl) previewEl.style.display = visible ? 'block' : 'none'
  },

  /** Start webcam + HandLandmarker. screenOf(i) places the debug cursor on slot i. Resolves false if unavailable. */
  async start(cursor?: HTMLElement, screenOf?: (i: number) => [number, number] | null) {
    /** Classify the latest feature and keep 2 s of picks for the vote. */
    const track = (now: number) => {
      const i = nearest(centroids, feature, scale)
      picks.push({ t: now, i })
      picks = picks.filter(p => now - p.t < 2000)
      if (cursor) {
        const pt = i === null ? null : screenOf?.(i)
        cursor.style.display = pt ? 'block' : 'none'
        if (pt) cursor.style.transform = `translate(${pt[0]}px, ${pt[1]}px)`
      }
    }
    if (SIM) {
      let m: P | null = null
      addEventListener('pointermove', e => (m = [e.clientX / innerWidth, e.clientY / innerHeight]))
      document.documentElement.addEventListener('pointerleave', () => (m = null)) // mouse off the page = no hand
      setInterval(() => ((feature = m), frameSeq++, track(performance.now())), 33) // ~30 fps like the webcam
      this.delegate = 'SIM'
      return (this.ok = true)
    }
    try {
      const video = document.createElement('video')
      video.srcObject = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480 } })
      video.muted = true
      video.playsInline = true
      await video.play()

      // Live mirrored preview (never recorded or stored); shown during calibration and overlay modes.
      previewEl = document.createElement('div')
      previewEl.id = 'cam-preview'
      const box = document.createElement('div')
      box.className = 'cam-box'
      const dot = document.createElement('div')
      dot.className = 'cam-dot'
      box.append(video, dot)
      const status = document.createElement('div')
      status.className = 'cam-status'
      status.textContent = 'Starting hand tracker…'
      previewEl.append(box, status)
      document.body.append(previewEl)

      const { hl, delegate } = await createLandmarker()
      this.delegate = delegate
      status.textContent = 'No hand in camera view'

      let lastVideoTime = -1
      let lastTs = 0
      let errCount = 0
      const loop = () => {
        try {
          const now = performance.now()
          if (video.readyState >= 2 && video.videoWidth > 0 && video.currentTime !== lastVideoTime) {
            lastVideoTime = video.currentTime
            const ts = Math.max(Math.floor(now), lastTs + 1)
            lastTs = ts
            const lm = hl.detectForVideo(video, ts).landmarks[0]
            const pointing = !!lm && isIndexExtended(lm[0], lm[6], lm[8])
            feature = pointing ? [1 - (lm[8].x + K * (lm[8].x - lm[5].x)), lm[8].y + K * (lm[8].y - lm[5].y)] : null
            frameSeq++
            status.textContent = feature ? 'Pointing hand detected' : lm ? 'Extend index finger' : 'No hand in camera view'
            status.dataset.ok = feature ? '1' : '0'
            dot.style.display = feature ? 'block' : 'none'
            if (lm && feature) {
              dot.style.left = `${(1 - lm[8].x) * 100}%`
              dot.style.top = `${lm[8].y * 100}%`
            }
            track(now)
          }
        } catch (e) {
          if (++errCount <= 3) console.warn('perception frame error', e)
        } finally {
          requestAnimationFrame(loop)
        }
      }
      requestAnimationFrame(loop)
      return (this.ok = true)
    } catch (e) {
      previewEl?.remove()
      previewEl = null
      console.warn('perception unavailable', e)
      return false
    }
  },

  /** Majority vote over the last ms (docs/03: 1 s before QUERY_END). */
  guess(ms = 1000) {
    const now = performance.now()
    return vote(picks.filter(p => now - p.t < ms).map(p => p.i))
  },

  /** Cue each of n slots; participant points at it for ~2 s. Returns training accuracy (share of frames classified right). */
  async calibrate(
    n: number,
    cue: (i: number) => void,
    clearCue: () => void,
    log: (e: string, d: Record<string, unknown>) => void,
    onProgress?: (step: number, total: number, msg: string) => void,
  ) {
    centroids = null
    scale = [1, 1]
    picks = []
    const frames: P[][] = []
    for (let i = 0; i < n; i++) {
      cue(i)
      onProgress?.(i + 1, n, 'Point at the ball with the yellow ring…')
      await sleep(900) // time to move the hand
      const waitEnd = performance.now() + 2000
      while (!feature && performance.now() < waitEnd) await sleep(50)
      onProgress?.(i + 1, n, feature ? 'Hold steady…' : 'Hand not seen — raise finger into camera view')
      const got: P[] = []
      let lastSeq = -1
      const collectEnd = performance.now() + 1600
      while (got.length < 20 && performance.now() < collectEnd) {
        if (feature && frameSeq !== lastSeq) {
          got.push(feature)
          lastSeq = frameSeq
        }
        await sleep(50)
      }
      frames.push(got)
      log('CALIB_POINT', { i, feature: got.length ? medianPoint(got) : null, frames: got.length })
    }
    clearCue()
    if (frames.some(f => f.length < 3)) return null
    centroids = frames.map(medianPoint)
    scale = spread(frames, centroids)
    const all = frames.flatMap((f, i) => f.map(p => nearest(centroids, p, scale) === i))
    return all.filter(Boolean).length / all.length
  },
}
