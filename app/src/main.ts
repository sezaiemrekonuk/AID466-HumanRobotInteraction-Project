// Participant view: runs the whole session (docs/04 §Procedure) and logs every event (docs/03 §Event log).
import { createScene } from './scene/scene.ts'
import { Trial, type Fx } from './dialogue/trial.ts'
import { ERROR_TRIAL, ERROR_TRIALS, T, session, type Block, type SetName } from './study/config.ts'
import { blockQuestionnaire, consent, debrief, demographics, final, info, page } from './study/forms.ts'
import { CONF_MIN, perception } from './perception/perception.ts'
import { listen, send } from './bus.ts'

const q = new URLSearchParams(location.search)
const DEMO = q.has('demo') // perception drives the robot; keys work in this window (for the video)
const BENCH = q.has('bench') // pointing benchmark instead of the study
const world = createScene(document.querySelector<HTMLCanvasElement>('#c')!)
const ui = document.querySelector<HTMLElement>('#ui')!
const cursor = Object.assign(document.createElement('div'), { id: 'cursor' })
const banner = Object.assign(document.createElement('div'), { id: 'calib-banner' })
const hud = Object.assign(document.createElement('div'), { id: 'hud' }) // pointing overlay for the video (?cursor=1)
document.body.append(cursor, banner, hud)
const sleep = (ms: number) => new Promise<void>(r => setTimeout(r, ms))

// ---- log -------------------------------------------------------------------
const ctx = { pid: '', seq: '', block: 0, condition: '', objectSet: '', trial: 0 }
const events: Record<string, unknown>[] = []
const RUN = new Date().toISOString().slice(0, 19).replace(/\D/g, '') // one per page load: a restarted PID never overwrites the earlier backup
let backupOk = true
function log(event: string, data: Record<string, unknown> = {}) {
  const e = { ...ctx, event, t: +performance.now().toFixed(2), wall: new Date().toISOString(), data }
  events.push(e)
  try {
    localStorage.setItem(`aid466-${ctx.pid}-${RUN}`, JSON.stringify(events)) // backup if the tab crashes
  } catch {
    backupOk = false // storage full: the downloads still work; the wizard panel shows a warning
  }
  send({ type: 'log', e })
}
function download(tag: string) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([JSON.stringify(events, null, 1)], { type: 'application/json' }))
  a.download = `${ctx.pid}_${tag}.json`
  a.click()
}

// ---- speech (one fixed voice and rate for every utterance) -------------------
let voice: SpeechSynthesisVoice | undefined
const pickVoice = () => {
  const vs = speechSynthesis.getVoices()
  voice = vs.find(v => v.name === 'Samantha') ?? vs.find(v => v.lang === 'en-US' && v.localService) ?? vs.find(v => v.name === 'Google US English') ?? vs.find(v => v.lang === 'en-US')
}
speechSynthesis.onvoiceschanged = pickVoice
pickVoice()
const live = new Set<SpeechSynthesisUtterance>() // hold a reference: Chrome drops the events of garbage-collected utterances
function say(text: string, onStart?: () => void) {
  return new Promise<void>(resolve => {
    const u = new SpeechSynthesisUtterance(text)
    if (voice) u.voice = voice
    u.lang = 'en-US'
    u.rate = 1
    live.add(u)
    const end = (data: Record<string, unknown> = {}) => {
      if (!live.delete(u)) return
      clearTimeout(watchdog)
      world.robot.speaking = false
      log('TTS_END', data)
      resolve()
    }
    // If Chrome never fires onend the trial would hang; speech runs ~2.5 words/s, so this is generous.
    const watchdog = setTimeout(() => end({ watchdog: true }), 4000 + text.split(/\s+/).length * 600)
    u.onstart = () => {
      world.robot.speaking = true
      log('TTS_START', { text })
      onStart?.()
    }
    u.onend = () => end()
    u.onerror = e => end({ error: e.error })
    speechSynthesis.speak(u)
  })
}

const perceptionData = () => {
  const g = perception.guess()
  const name = g.guess === null ? null : world.names()[g.guess] ?? null // practice has 2 objects: other slots mean nothing
  return { perceptionGuess: name, perceptionConf: name === null ? 0 : +g.conf.toFixed(2) }
}
/** Perception is used when it is confident and agrees with the wizard's check; otherwise the wizard's target (WoZ fallback). */
function queryEnd(d: Record<string, unknown>) {
  const p = perceptionData()
  const source = p.perceptionGuess !== null && p.perceptionConf >= CONF_MIN && p.perceptionGuess === d.wizardTarget ? 'perception' : 'woz'
  hud.textContent = source === 'perception'
    ? `Pointing: ${p.perceptionGuess} (${p.perceptionConf}) ✓`
    : `WoZ fallback → ${d.wizardTarget}  (pointing: ${p.perceptionGuess ?? 'no hand'}, ${p.perceptionConf})`
  hud.className = source
  return { ...d, ...p, source }
}
const fx: Fx = {
  log: (ev, d = {}) => log(ev, ev === 'QUERY_END' ? queryEnd(d) : d),
  say,
  stopSpeech: () => speechSynthesis.cancel(),
  think: ms => world.robot.think(ms),
  deixis: i => world.robot.deixis(world.targetPoint(i)),
  reset: () => world.robot.resetPose(),
  wait: sleep,
}

// ---- wizard keys + status for the wizard panel -------------------------------
let current: Trial | null = null
let camState = '-' // shown on the wizard panel: loading / on (GPU) / off
let endBlock = false
let screen = 'start'
function key(k: string) {
  if (k === 'e') endBlock = true
  if (DEMO && k === ' ' && current?.state === 'IDLE') {
    const g = perception.guess()
    if (!current.wizardPressed && g.guess !== null && g.guess < world.names().length) current.key(String(g.guess + 1))
  }
  current?.key(k)
}
listen(m => m.type === 'key' && key(m.k))
if (DEMO)
  addEventListener('keydown', e => {
    if (e.repeat) return
    const tag = (e.target as HTMLElement | null)?.tagName
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return
    key(e.key.toLowerCase())
  })
setInterval(() => {
  const names = world.names()
  send({
    type: 'status', ...ctx, screen, names,
    state: current?.state ?? '-',
    target: current ? names[current.target] : null,
    wizardPressed: current?.wizardPressed ?? false,
    errorTrial: current?.cfg.error ?? false,
    robot: current ? names[current.robotTarget] : null,
    ...perceptionData(),
    cam: camState,
    backupOk,
  })
}, 200)

// ---- session -----------------------------------------------------------------
async function runBlock(n: number, b: Block) {
  Object.assign(ctx, { block: n, condition: b.condition, objectSet: b.set, trial: 0 })
  world.setObjects(b.set)
  screen = 'instructions'
  await info(ui, n === 0
    ? `<h1>Practice</h1><p>A yellow ring will briefly show one object. <b>Point at that object with your hand</b> and ask the robot about it, for example <i>"What does this one do?"</i>. Then wait for the robot.</p>`
    : `<h1>Robot ${n}</h1><p>Same task: when the yellow ring shows an object, <b>point at it</b> and ask the robot about it in your own words. If the robot asks you something, answer it out loud.</p>`)
  screen = 'trials'
  endBlock = false
  const names = world.names()
  log('BLOCK_START', { order: b.order.map(i => names[i]) })
  for (const [k, i] of b.order.entries()) {
    if (endBlock) break
    ctx.trial = k + 1
    world.cue(i, T.CUE)
    current = new Trial({ condition: b.condition, names, cued: i, error: ERROR_TRIALS && n > 0 && k + 1 === ERROR_TRIAL }, fx)
    await current.done
    current = null
    await sleep(1000)
  }
  ctx.trial = 0
}

async function run() {
  screen = 'start'
  const { pid } = await page(ui, `<h1>Experimenter setup</h1><p>Participant ID (P01…P99). Open <code>wizard.html</code> in a second window first.</p>
    <input type="text" name="pid" pattern="P\\d{2}" required placeholder="P01">`, 'Begin')
  const cfg = session(pid)
  Object.assign(ctx, { pid, seq: cfg.seq })
  log('SESSION_START', { blocks: cfg.blocks, voice: voice?.name ?? null, mode: BENCH ? 'bench' : DEMO ? 'demo' : 'study', simcam: q.has('simcam'), ua: navigator.userAgent })

  const overlay = DEMO || BENCH || q.has('cursor')
  hud.hidden = !overlay
  // Camera permission prompt + model download now, while the experimenter is still here and the consent screens show.
  const camReady = perception.start(overlay ? cursor : undefined, world.screenOf)
  camState = 'loading'
  camReady.then(ok => (camState = ok ? `on (${perception.delegate})` : 'off'))

  if (!BENCH) {
    screen = 'consent'
    await consent(ui)
    log('CONSENT')
    screen = 'demographics'
    log('QUESTIONNAIRE_SUBMIT', { form: 'demographics', ...(await demographics(ui)) })
  }

  screen = 'calibration'
  const cam = await camReady
  let calibAcc: number | null = null
  if (cam) {
    world.setObjects('C')
    perception.setPreview(true)
    await info(ui, `<h1>Calibration</h1><p>A yellow ring will appear under each ball in turn. <b>Point at the ball with the ring</b> using your index finger (check that your hand is visible in the top-right preview) and hold until the ring moves.</p>`)
    for (let n = 0; n < 3 && (calibAcc ?? 0) < 0.8; n++) {
      if (n) {
        const msg = calibAcc === null
          ? 'Your pointing hand was not clearly detected on all 5 balls.'
          : `Calibration accuracy was <b>${Math.round(calibAcc * 100)}%</b> (target ≥ 80%).`
        await info(ui, `<h1>Once more</h1><p>${msg} Keep your index finger clearly in front of the camera and point at each ringed ball.</p>`)
      }
      banner.style.display = 'block'
      calibAcc = await perception.calibrate(
        5,
        i => world.cue(i, 0),
        world.clearCue,
        log,
        (step, total, msg) => (banner.textContent = `Calibration (${step}/${total}): ${msg}`),
      )
      banner.style.display = 'none'
    }
    world.setObjects(null)
    perception.setPreview(overlay)
  }
  log('CALIB_DONE', { calibAcc, skipped: !cam, delegate: perception.delegate })

  if (BENCH) return bench()

  await runBlock(0, { condition: 'practice', set: 'P', order: [0, 1] })
  for (const [k, b] of cfg.blocks.entries()) {
    await runBlock(k + 1, b)
    screen = 'questionnaire'
    log('QUESTIONNAIRE_SUBMIT', { form: 'block', ...(await blockQuestionnaire(ui, k + 1)) })
    log('BLOCK_END')
    download(`block${k + 1}`)
  }
  Object.assign(ctx, { block: 0, condition: '', objectSet: '' })
  screen = 'final'
  log('QUESTIONNAIRE_SUBMIT', { form: 'final', ...(await final(ui)) })
  screen = 'debrief'
  await debrief(ui)
  log('SESSION_END')
  download('session')
  screen = 'done'
  ui.innerHTML = '<div class="card"><h1>Session complete</h1><p>Thank you. Please tell the researcher you are done.</p></div>'
}

/** Pointing benchmark (docs/03 §Perception 5): 10 rounds × 5 targets, ring cue → vote. */
async function bench() {
  const set: SetName = 'S1'
  Object.assign(ctx, { block: 0, condition: 'bench', objectSet: set })
  world.setObjects(set)
  await info(ui, `<h1>Pointing test</h1><p>Point at the object with the yellow ring and keep pointing until the ring moves.</p>`)
  screen = 'bench'
  for (let r = 0; r < 10; r++)
    for (const i of [0, 1, 2, 3, 4].sort(() => Math.random() - 0.5)) {
      ctx.trial++
      world.cue(i, T.CUE)
      await sleep(T.CUE)
      const g = perception.guess()
      log('BENCH', { target: world.names()[i], guess: g.guess === null ? null : world.names()[g.guess] ?? null, conf: +g.conf.toFixed(2) })
      await sleep(400)
    }
  log('SESSION_END')
  download('bench')
  ui.innerHTML = '<div class="card"><h1>Done</h1><p>Benchmark saved.</p></div>'
}

if (q.has('debug')) {
  // 1-5 select, g gaze, p point, d deixis, t think, r reset, s swap sets
  let i = 0, si = 0
  const sets: SetName[] = ['S1', 'S2', 'P']
  world.setObjects('S1')
  addEventListener('keydown', e => {
    const p = () => world.targetPoint(i)
    if (/^[1-5]$/.test(e.key)) world.cue((i = Math.min(+e.key - 1, world.names().length - 1)), 1000)
    if (e.key === 'g') world.robot.gazeAt(p())
    if (e.key === 'p') world.robot.pointAt(p())
    if (e.key === 'd') world.robot.deixis(p())
    if (e.key === 't') world.robot.think(2000)
    if (e.key === 'r') world.robot.resetPose()
    if (e.key === 's') world.setObjects(sets[(si = (si + 1) % 3)])
  })
} else run()
