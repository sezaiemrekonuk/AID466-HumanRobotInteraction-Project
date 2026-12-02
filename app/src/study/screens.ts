// In-app study screens mounted inside #ui (app/index.html, styled by app/src/style.css).
// Covers consent, demographics, 5-point calibration, practice/block intros,
// per-block questionnaires (Godspeed 24 + Raw NASA-TLX 6 + manipulation check),
// final preference + why, and full WoZ/error-trial debriefing.
import {
  CALIB_HOLD_MS,
  CALIB_MIN_SAMPLES,
  CALIB_POINTS,
  CALIB_SETTLE_MS,
  fitAffine,
  medianPoint,
  type CalibFit,
  type Point2D,
} from '../perception/math.ts'
import type { PerceptionTracker } from '../perception/tracker.ts'
import { ERROR_TRIALS, type Condition } from './config.ts'
import {
  AGE_RANGES,
  GENDER_OPTIONS,
  GODSPEED_ITEMS,
  MANIPULATION_CHECK,
  PREFERENCE_QUESTION,
  RTLX_ITEMS,
  shuffle,
  validateBlockResponses,
  type BlockQuestionnaireData,
  type ModalityChoice,
  type RtlxKey,
} from './items.ts'

export type LogFn = (event: string, data?: Record<string, unknown>) => void

export interface DemographicsData {
  kind: 'demographics'
  ageRange: string
  gender: string
  fieldOfStudy: string
  priorRobotExp: number
}

export interface FinalQuestionnaireData {
  kind: 'final'
  preference: ModalityChoice
  why: string
  comments: string
}

export interface CalibrationOutcome {
  fit: CalibFit | null
  missedDots: number
  skipped: boolean
}

const sleep = (ms: number) => new Promise<void>(r => setTimeout(r, ms))

export function clearUi(ui: HTMLElement) {
  ui.innerHTML = ''
}

function mountCard(ui: HTMLElement, html: string): HTMLElement {
  ui.innerHTML = ''
  const card = document.createElement('div')
  card.className = 'card'
  card.innerHTML = html
  ui.appendChild(card)
  ui.scrollTop = 0
  return card
}

function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]!)
}

/** 1. Informed consent screen. Logs CONSENT. */
export function showConsent(ui: HTMLElement, pid: string, log: LogFn): Promise<void> {
  return new Promise(resolve => {
    const card = mountCard(
      ui,
      `
      <h1>Informed Consent</h1>
      <p><strong>Participant ID:</strong> ${escapeHtml(pid)}</p>
      <p>
        You are invited to take part in a short, screen-only course study for
        <strong>AID466 Human–Robot Interaction</strong> (Hacettepe University).
        You will point at objects shown on a table and ask an on-screen robot what they do,
        then answer brief questionnaires (~20–25 minutes total).
      </p>
      <ul>
        <li><strong>Privacy:</strong> Your webcam is used live in the browser to estimate pointing direction only. <strong>No video frames or audio are recorded or stored.</strong></li>
        <li><strong>Anonymity:</strong> Your responses are saved only under your anonymous Participant ID (${escapeHtml(pid)}).</li>
        <li><strong>Voluntary participation:</strong> You may stop at any time without giving a reason and ask to withdraw your data before anonymized aggregation on <strong>13 Dec 2026</strong>.</li>
      </ul>
      <label class="opt" style="margin-top:1em;">
        <input type="checkbox" id="consent-agree" />
        I confirm I am 18 or older, have read the consent sheet, and agree to participate.
      </label>
      <button id="consent-btn" disabled>Continue</button>
      `,
    )
    const box = card.querySelector<HTMLInputElement>('#consent-agree')!
    const btn = card.querySelector<HTMLButtonElement>('#consent-btn')!
    box.addEventListener('change', () => {
      btn.disabled = !box.checked
    })
    btn.addEventListener('click', () => {
      log('CONSENT', { agreed: true })
      clearUi(ui)
      resolve()
    })
  })
}

/** 2. Demographics screen. Logs QUESTIONNAIRE_SUBMIT (kind: 'demographics'). */
export function showDemographics(ui: HTMLElement, log: LogFn): Promise<DemographicsData> {
  return new Promise(resolve => {
    const ageOpts = AGE_RANGES.map(a => `<option value="${a}">${a}</option>`).join('')
    const genderOpts = GENDER_OPTIONS.map(g => `<option value="${g}">${g}</option>`).join('')
    const expRadios = [1, 2, 3, 4, 5]
      .map(
        v =>
          `<label style="margin-right:1em;"><input type="radio" name="exp" value="${v}" required /> ${v}</label>`,
      )
      .join('')

    const card = mountCard(
      ui,
      `
      <h1>About You</h1>
      <form id="demo-form">
        <fieldset>
          <legend>Age range</legend>
          <select name="ageRange" required>
            <option value="" disabled selected>Select…</option>
            ${ageOpts}
          </select>
        </fieldset>
        <fieldset>
          <legend>Gender (optional)</legend>
          <select name="gender">${genderOpts}</select>
        </fieldset>
        <fieldset>
          <legend>Field of study or background</legend>
          <input type="text" name="fieldOfStudy" placeholder="e.g. AI Engineering, Psychology, Mechanical Engineering" required />
        </fieldset>
        <fieldset>
          <legend>Prior experience with robots (1 = None, 5 = Extensive)</legend>
          <div style="margin-top:.4em;">${expRadios}</div>
        </fieldset>
        <p id="demo-err" style="color:#c1121f;display:none;"></p>
        <button type="submit">Continue</button>
      </form>
      `,
    )

    const form = card.querySelector<HTMLFormElement>('#demo-form')!
    const err = card.querySelector<HTMLParagraphElement>('#demo-err')!
    form.addEventListener('submit', e => {
      e.preventDefault()
      const fd = new FormData(form)
      const ageRange = String(fd.get('ageRange') ?? '')
      const gender = String(fd.get('gender') ?? 'Prefer not to say')
      const fieldOfStudy = String(fd.get('fieldOfStudy') ?? '').trim()
      const priorRobotExp = Number(fd.get('exp'))
      if (!ageRange || !fieldOfStudy || !Number.isInteger(priorRobotExp)) {
        err.textContent = 'Please complete all required fields.'
        err.style.display = 'block'
        return
      }
      const data: DemographicsData = {
        kind: 'demographics',
        ageRange,
        gender,
        fieldOfStudy,
        priorRobotExp,
      }
      log('QUESTIONNAIRE_SUBMIT', data as unknown as Record<string, unknown>)
      clearUi(ui)
      resolve(data)
    })
  })
}

/**
 * 3. Five-point pointing calibration screen (#dot).
 * Collects 2 s per dot, fits a 2D affine map, sets it on tracker, logs CALIB_POINT & CALIB_DONE.
 */
export async function showCalibration(
  ui: HTMLElement,
  tracker: PerceptionTracker,
  log: LogFn,
  opts: { allowSkip?: boolean } = {},
): Promise<CalibrationOutcome> {
  const allowSkip = opts.allowSkip ?? true

  for (;;) {
    // Intro card
    const action = await new Promise<'start' | 'skip'>(resolve => {
      const card = mountCard(
        ui,
        `
        <h1>Pointing Calibration</h1>
        <p>
          Sit comfortably at your normal distance from the screen.
          Five red dots will appear one by one.
          <strong>Point at each red dot with your index finger and hold steady for 2 seconds.</strong>
        </p>
        <p id="calib-status" style="color:#52606d;font-size:.9rem;"></p>
        <button id="calib-start">Start calibration</button>
        ${allowSkip ? '<button id="calib-skip" type="button" style="background:#616e7c;margin-left:.6em;">Skip (no camera)</button>' : ''}
        `,
      )
      const startBtn = card.querySelector<HTMLButtonElement>('#calib-start')!
      const status = card.querySelector<HTMLParagraphElement>('#calib-status')!
      startBtn.addEventListener('click', async () => {
        startBtn.disabled = true
        if (!tracker.isRunning()) {
          status.textContent = 'Starting webcam and hand tracker…'
          try {
            await tracker.start()
          } catch (e) {
            status.style.color = '#c1121f'
            status.textContent = `Could not start webcam/hand tracker: ${e instanceof Error ? e.message : String(e)}`
            startBtn.disabled = false
            return
          }
        }
        resolve('start')
      })
      card.querySelector<HTMLButtonElement>('#calib-skip')?.addEventListener('click', () => resolve('skip'))
    })

    if (action === 'skip') {
      log('CALIB_DONE', { skipped: true, medianResidualPx: null, rmsResidualPx: null })
      clearUi(ui)
      return { fit: null, missedDots: CALIB_POINTS.length, skipped: true }
    }

    // Fullscreen dot sequence
    clearUi(ui)
    const dot = document.createElement('div')
    dot.id = 'dot'
    const hint = document.createElement('div')
    hint.style.cssText =
      'position:fixed;bottom:24px;left:50%;transform:translateX(-50%);' +
      'background:rgba(31,41,51,.85);color:#fff;padding:8px 16px;border-radius:8px;'
    document.body.append(dot, hint)

    const src: Point2D[] = []
    const dst: Point2D[] = []
    let missedDots = 0

    try {
      for (let i = 0; i < CALIB_POINTS.length; i++) {
        const pt = CALIB_POINTS[i]
        const sx = Math.round(pt.nx * window.innerWidth)
        const sy = Math.round(pt.ny * window.innerHeight)
        dot.style.left = `${sx}px`
        dot.style.top = `${sy}px`
        hint.textContent = `Dot ${i + 1} of ${CALIB_POINTS.length}: point steadily at the red dot…`

        const samples: Point2D[] = []
        const startT = performance.now()
        const unsub = tracker.onFrame(f => {
          if (f.feature && f.t - startT >= CALIB_SETTLE_MS) samples.push(f.feature)
        })
        await sleep(CALIB_HOLD_MS)
        unsub()

        const feat = samples.length >= CALIB_MIN_SAMPLES ? medianPoint(samples) : null
        log('CALIB_POINT', {
          index: i,
          targetPx: [sx, sy],
          feature: feat ? [Number(feat.x.toFixed(5)), Number(feat.y.toFixed(5))] : null,
          samples: samples.length,
        })
        if (feat) {
          src.push(feat)
          dst.push({ x: sx, y: sy })
        } else {
          missedDots++
        }
      }
    } finally {
      dot.remove()
      hint.remove()
    }

    const fit = fitAffine(src, dst)
    if (fit) {
      tracker.setAffine(fit.model)
      log('CALIB_DONE', {
        skipped: false,
        k: tracker.extrapolationK,
        delegate: tracker.delegate,
        missedDots,
        medianResidualPx: Number(fit.medianResidualPx.toFixed(2)),
        rmsResidualPx: Number(fit.rmsResidualPx.toFixed(2)),
        perPointPx: fit.perPointPx.map(e => Number(e.toFixed(2))),
        matrix: fit.model,
        viewport: [window.innerWidth, window.innerHeight],
      })
    } else {
      tracker.setAffine(null)
      log('CALIB_DONE', {
        skipped: false,
        failed: true,
        missedDots,
        medianResidualPx: null,
        rmsResidualPx: null,
      })
    }

    // Quality summary + Recalibrate / Continue
    const next = await new Promise<'retry' | 'continue'>(resolve => {
      const summary = fit
        ? `<p>Calibration complete. Median residual error: <strong>${fit.medianResidualPx.toFixed(1)} px</strong> (RMS ${fit.rmsResidualPx.toFixed(1)} px${missedDots > 0 ? `, ${missedDots} dot(s) missed` : ''}).</p>`
        : `<p style="color:#c1121f;">Calibration did not detect your hand clearly enough (${missedDots} of ${CALIB_POINTS.length} dots missed). Please recalibrate in good lighting.</p>`
      const card = mountCard(
        ui,
        `
        <h1>Calibration Result</h1>
        ${summary}
        <button id="calib-continue" ${!fit && !allowSkip ? 'disabled' : ''}>Continue</button>
        <button id="calib-retry" type="button" style="background:#616e7c;margin-left:.6em;">Recalibrate</button>
        `,
      )
      card.querySelector<HTMLButtonElement>('#calib-continue')!.addEventListener('click', () => resolve('continue'))
      card.querySelector<HTMLButtonElement>('#calib-retry')!.addEventListener('click', () => resolve('retry'))
    })

    if (next === 'continue') {
      clearUi(ui)
      return { fit, missedDots, skipped: false }
    }
  }
}

/** 4. Practice / Block 1 / Block 2 instruction screen. */
export function showIntro(ui: HTMLElement, kind: 'practice' | 'block1' | 'block2'): Promise<void> {
  const copy = {
    practice: {
      title: 'Practice Round',
      body: 'First, let us do 2 quick practice questions so you can get used to the scene. When a yellow ring highlights an object, point at it and ask what it is or what it does, in your own words. Wait for the robot.',
      btn: 'Start practice',
    },
    block1: {
      title: 'Part 1 of 2',
      body: 'Now we begin Part 1 (5 objects). When a yellow ring highlights an object, point at it and ask what it is or what it does, in your own words. Wait for the robot to respond.',
      btn: 'Start Part 1',
    },
    block2: {
      title: 'Part 2 of 2',
      body: 'Now we begin Part 2 (5 new objects). Just like before, point at the highlighted object and ask what it is or what it does, in your own words. Wait for the robot to respond.',
      btn: 'Start Part 2',
    },
  }[kind]

  return new Promise(resolve => {
    const card = mountCard(
      ui,
      `
      <h1>${copy.title}</h1>
      <p>${copy.body}</p>
      <button id="intro-start">${copy.btn}</button>
      `,
    )
    card.querySelector<HTMLButtonElement>('#intro-start')!.addEventListener('click', () => {
      clearUi(ui)
      resolve()
    })
  })
}

/**
 * 5. Per-block questionnaire: Godspeed (24 items, randomized order) + Raw NASA-TLX (6) + Manipulation check.
 * Logs QUESTIONNAIRE_SUBMIT (kind: 'block').
 */
export function showBlockQuestionnaire(
  ui: HTMLElement,
  block: 1 | 2,
  condition: Exclude<Condition, 'practice'>,
  log: LogFn,
  rng: () => number = Math.random,
): Promise<BlockQuestionnaireData> {
  const ordered = shuffle(GODSPEED_ITEMS, rng)

  const godspeedHtml = ordered
    .map(
      item => `
      <fieldset class="sd" data-gs="${item.id}">
        <span>${escapeHtml(item.left)}</span>
        ${[1, 2, 3, 4, 5]
          .map(
            v =>
              `<input type="radio" name="gs_${item.id}" value="${v}" aria-label="${escapeHtml(item.left)} to ${escapeHtml(item.right)}: ${v}" />`,
          )
          .join('')}
        <span>${escapeHtml(item.right)}</span>
      </fieldset>
      `,
    )
    .join('')

  const rtlxHtml = RTLX_ITEMS.map(
    item => `
    <fieldset class="tlx" data-tlx="${item.id}">
      <legend>${escapeHtml(item.label)} — <span id="val_${item.id}" style="color:#616e7c;">move slider to answer</span></legend>
      <div style="font-size:.88rem;color:#52606d;margin-bottom:.3em;">${escapeHtml(item.prompt)}</div>
      <input type="range" name="tlx_${item.id}" min="0" max="100" step="5" value="50" />
      <div class="ends"><span>${escapeHtml(item.left)}</span><span>${escapeHtml(item.right)}</span></div>
    </fieldset>
    `,
  ).join('')

  const manipHtml = MANIPULATION_CHECK.options
    .map(
      o => `
      <label class="opt">
        <input type="radio" name="manip" value="${o.value}" />
        ${escapeHtml(o.label)}
      </label>
      `,
    )
    .join('')

  return new Promise(resolve => {
    const card = mountCard(
      ui,
      `
      <h1>Questionnaire — Part ${block} of 2</h1>
      <form id="block-q">
        <p style="color:#52606d;">Please rate your impression of the robot on every scale below.</p>
        ${godspeedHtml}
        <h2 style="margin-top:1.4em;font-size:1.25rem;">Task Workload (0–100)</h2>
        <p style="color:#52606d;font-size:.9rem;">Click or drag every slider to record your rating.</p>
        ${rtlxHtml}
        <h2 style="margin-top:1.4em;font-size:1.25rem;">Quick Check</h2>
        <fieldset>
          <legend>${escapeHtml(MANIPULATION_CHECK.prompt)}</legend>
          ${manipHtml}
        </fieldset>
        <p id="q-err" style="color:#c1121f;display:none;"></p>
        <button type="submit">Submit Part ${block}</button>
      </form>
      `,
    )

    const touchedTlx = new Set<RtlxKey>()
    for (const item of RTLX_ITEMS) {
      const slider = card.querySelector<HTMLInputElement>(`input[name="tlx_${item.id}"]`)!
      const readout = card.querySelector<HTMLSpanElement>(`#val_${item.id}`)!
      const mark = () => {
        touchedTlx.add(item.id)
        readout.textContent = slider.value
        readout.style.color = '#1d4ed8'
      }
      slider.addEventListener('input', mark)
      slider.addEventListener('pointerdown', mark)
    }

    const form = card.querySelector<HTMLFormElement>('#block-q')!
    const err = card.querySelector<HTMLParagraphElement>('#q-err')!

    form.addEventListener('submit', e => {
      e.preventDefault()
      const fd = new FormData(form)
      const godspeed: Record<string, number> = {}
      for (const item of ordered) {
        const raw = fd.get(`gs_${item.id}`)
        if (raw !== null) godspeed[item.id] = Number(raw)
      }
      const rtlx: Partial<Record<RtlxKey, number>> = {}
      for (const item of RTLX_ITEMS) {
        if (touchedTlx.has(item.id)) rtlx[item.id] = Number(fd.get(`tlx_${item.id}`))
      }
      const manipRaw = fd.get('manip')
      const manipulationCheck = (manipRaw === 'verbal' || manipRaw === 'deictic' || manipRaw === 'none'
        ? manipRaw
        : null) as ModalityChoice | null

      const missing = validateBlockResponses(godspeed, rtlx, manipulationCheck)
      if (missing.length > 0) {
        err.textContent = `Please answer all items before continuing (${missing.length} remaining).`
        err.style.display = 'block'
        return
      }

      const payload: BlockQuestionnaireData = {
        kind: 'block',
        block,
        condition,
        godspeed,
        godspeedOrder: ordered.map(i => i.id),
        rtlx: rtlx as Record<RtlxKey, number>,
        manipulationCheck: manipulationCheck!,
      }
      log('QUESTIONNAIRE_SUBMIT', payload as unknown as Record<string, unknown>)
      clearUi(ui)
      resolve(payload)
    })
  })
}

/** 6. Final preference + "Why?" + comments screen. Logs QUESTIONNAIRE_SUBMIT (kind: 'final'). */
export function showFinalQuestionnaire(ui: HTMLElement, log: LogFn): Promise<FinalQuestionnaireData> {
  const prefHtml = PREFERENCE_QUESTION.options
    .map(
      o => `
      <label class="opt">
        <input type="radio" name="preference" value="${o.value}" />
        ${escapeHtml(o.label)}
      </label>
      `,
    )
    .join('')

  return new Promise(resolve => {
    const card = mountCard(
      ui,
      `
      <h1>Final Questions</h1>
      <form id="final-q">
        <fieldset>
          <legend>${escapeHtml(PREFERENCE_QUESTION.prompt)}</legend>
          ${prefHtml}
        </fieldset>
        <fieldset>
          <legend>Why?</legend>
          <textarea name="why" rows="3" placeholder="Briefly explain your preference (or why you had no preference)." required></textarea>
        </fieldset>
        <fieldset>
          <legend>Any other comments? (optional)</legend>
          <textarea name="comments" rows="2" placeholder="Optional feedback about the robot or session."></textarea>
        </fieldset>
        <p id="final-err" style="color:#c1121f;display:none;"></p>
        <button type="submit">Continue to Debriefing</button>
      </form>
      `,
    )

    const form = card.querySelector<HTMLFormElement>('#final-q')!
    const err = card.querySelector<HTMLParagraphElement>('#final-err')!

    form.addEventListener('submit', e => {
      e.preventDefault()
      const fd = new FormData(form)
      const pref = fd.get('preference')
      const why = String(fd.get('why') ?? '').trim()
      const comments = String(fd.get('comments') ?? '').trim()
      if ((pref !== 'verbal' && pref !== 'deictic' && pref !== 'none') || !why) {
        err.textContent = 'Please select a preference and tell us why.'
        err.style.display = 'block'
        return
      }
      const payload: FinalQuestionnaireData = {
        kind: 'final',
        preference: pref,
        why,
        comments,
      }
      log('QUESTIONNAIRE_SUBMIT', payload as unknown as Record<string, unknown>)
      clearUi(ui)
      resolve(payload)
    })
  })
}

/** 7. Debriefing screen with full WoZ & deliberate-error disclosure. Logs SESSION_END. */
export function showDebrief(
  ui: HTMLElement,
  pid: string,
  log: LogFn,
  errorTrials = ERROR_TRIALS,
): Promise<void> {
  return new Promise(resolve => {
    const errorNote = errorTrials
      ? `<li><strong>Intentional wrong-object trials:</strong> On one trial in each part, the robot deliberately confirmed a neighbouring object so we could observe how easily people notice and correct mistakes in each style.</li>`
      : ''

    const card = mountCard(
      ui,
      `
      <h1>Thank You — Debriefing</h1>
      <p>Thank you for participating in our AID466 Human–Robot Interaction study (Participant ID: <strong>${escapeHtml(pid)}</strong>).</p>
      <ul>
        <li><strong>Study purpose:</strong> We compared <em>verbal confirmation</em> ("Do you mean the X?") against <em>deictic gesture confirmation</em> (looking and pointing at the object) to see how each affects perceived human-likeness, perceived intelligence, and interaction fluidity.</li>
        <li><strong>Wizard-of-Oz method:</strong> To keep the robot's timing and responses consistent across participants, a researcher behind the scenes marked when your questions ended and confirmed which object you pointed at. In parallel, our webcam hand-tracking module estimated your pointing target for a separate accuracy evaluation.</li>
        ${errorNote}
        <li><strong>Privacy &amp; right to withdraw:</strong> No video or audio was recorded. You may still withdraw your data (referencing ID <strong>${escapeHtml(pid)}</strong>) at any time before anonymized aggregation on <strong>13 Dec 2026</strong>.</li>
        <li><strong>Please keep this confidential:</strong> Please do not tell other potential participants about the hidden operator or the scripted errors until data collection finishes.</li>
      </ul>
      <button id="debrief-done">Finish &amp; Save</button>
      `,
    )
    card.querySelector<HTMLButtonElement>('#debrief-done')!.addEventListener('click', () => {
      log('SESSION_END', { completed: true })
      clearUi(ui)
      resolve()
    })
  })
}
