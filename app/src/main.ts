import * as THREE from 'three'
import { PerceptionTracker, PointingOverlay } from './perception/tracker.ts'
import { createScene } from './scene/scene.ts'
import { EXPLANATIONS, T, type SetName } from './study/config.ts'
import {
  showBlockQuestionnaire,
  showCalibration,
  showConsent,
  showDebrief,
  showDemographics,
  showFinalQuestionnaire,
  showIntro,
  type LogFn,
} from './study/screens.ts'

const world = createScene(document.querySelector<HTMLCanvasElement>('#c')!)
const ui = document.querySelector<HTMLDivElement>('#ui')!
world.setObjects('S1')

const params = new URLSearchParams(location.search)
const debugMode = params.has('debug')
const demoMode = params.has('demo')
const screensPreview = params.has('screens')
const pid = params.get('pid') ?? 'P01'

const tracker = new PerceptionTracker({
  pickLabel: (x, y) => {
    const idx = world.pick(x, y)
    return idx === null ? null : (world.names()[idx] ?? null)
  },
})

const overlay = new PointingOverlay(demoMode)
tracker.onFrame(state => overlay.update(state, demoMode ? 'press SPACE to query' : ''))

const events: { event: string; t: number; wall: string; data?: Record<string, unknown> }[] = []
const log: LogFn = (event, data) => {
  const entry = { event, t: Number(performance.now().toFixed(2)), wall: new Date().toISOString(), data }
  events.push(entry)
  console.log('[study]', entry)
}

function demoSpeak(text: string): Promise<void> {
  if (!('speechSynthesis' in window)) return new Promise(r => setTimeout(r, 1200))
  return new Promise(resolve => {
    speechSynthesis.cancel()
    const u = new SpeechSynthesisUtterance(text)
    u.lang = 'en-US'
    u.rate = 1.0
    u.onend = () => resolve()
    u.onerror = () => resolve()
    speechSynthesis.speak(u)
  })
}

async function runScreensPreview() {
  await showConsent(ui, pid, log)
  await showDemographics(ui, log)
  await showCalibration(ui, tracker, log, { allowSkip: true })
  await showIntro(ui, 'practice')
  await showIntro(ui, 'block1')
  await showBlockQuestionnaire(ui, 1, 'verbal', log)
  await showIntro(ui, 'block2')
  await showBlockQuestionnaire(ui, 2, 'deictic', log)
  await showFinalQuestionnaire(ui, log)
  await showDebrief(ui, pid, log)
}

if (screensPreview) {
  void runScreensPreview()
}

// ?demo=1: perception-driven demo mode (for demo video recording; never used in study sessions)
if (demoMode) {
  let busy = false
  overlay.setEnabled(true)
  void showCalibration(ui, tracker, log, { allowSkip: false }).then(res => {
    if (!res.fit) return
    addEventListener('keydown', async e => {
      if (e.key !== ' ' || busy) return
      const vote = tracker.snapshotVote(1000)
      if (!vote.perceptionGuess) return
      const idx = world.names().indexOf(vote.perceptionGuess)
      if (idx < 0) return
      busy = true
      try {
        log('QUERY_END', { demoMode: true, ...vote })
        await world.robot.think(T.PROCESSING)
        await world.robot.deixis(world.targetPoint(idx))
        await new Promise(r => setTimeout(r, T.HOLD))
        await demoSpeak(EXPLANATIONS[vote.perceptionGuess])
        await world.robot.resetPose()
      } finally {
        busy = false
      }
    })
  })
}

// ?debug=1: 1-5 select, g gaze, p point, d deixis, t think, r reset, s swap sets, c calibrate, q screens
if (debugMode) {
  let i = 0
  const sets: SetName[] = ['S1', 'S2', 'P']
  let si = 0
  addEventListener('keydown', e => {
    if (ui.children.length > 0) return
    const p = () => world.targetPoint(i)
    if (/^[1-5]$/.test(e.key)) world.cue((i = Math.min(+e.key - 1, world.names().length - 1)), 1000)
    if (e.key === 'g') world.robot.gazeAt(p())
    if (e.key === 'p') world.robot.pointAt(p())
    if (e.key === 'd') world.robot.deixis(p())
    if (e.key === 't') world.robot.think(2000)
    if (e.key === 'r') world.robot.resetPose()
    if (e.key === 's') world.setObjects(sets[(si = (si + 1) % 3)])
    if (e.key === 'c') {
      overlay.setEnabled(true)
      void showCalibration(ui, tracker, log, { allowSkip: true })
    }
    if (e.key === 'q') void runScreensPreview()
  })
  Object.assign(window, { world, tracker, overlay, events, THREE })
}
