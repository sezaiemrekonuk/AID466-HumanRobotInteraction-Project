// One trial of the dialogue state machine (docs/03 §Trial state machine).
// Pure logic: all side effects (speech, robot, logging, timers) are injected,
// so the same code runs in the browser and in the unit tests.
import { EXPLANATIONS, SAY, T, type Condition } from '../study/config.ts'

export interface Fx {
  log(event: string, data?: Record<string, unknown>): void
  /** Resolves when speech ends (or is cancelled). onStart fires at the TTS onstart event. */
  say(text: string, onStart?: () => void): Promise<void>
  stopSpeech(): void
  think(ms: number): Promise<void>
  deixis(i: number): Promise<void> // look + point at object i, ends after T.POINT
  reset(): Promise<void> // back to neutral, T.RESET
  wait(ms: number): Promise<void>
}

export interface TrialCfg {
  condition: Condition
  names: readonly string[]
  cued: number // object the participant was cued to ask about
  error: boolean // scripted wrong-object trial
}

export type State = 'IDLE' | 'PROCESSING' | 'CONFIRM' | 'WAIT_REPLY' | 'HOLD' | 'EXPLAIN' | 'REPAIR' | 'DONE'

/** The object the robot confirms on an error trial: the right-hand neighbour (left one at the end). */
export const neighbour = (i: number, n: number) => (i === n - 1 ? i - 1 : i + 1)

export class Trial {
  state: State = 'IDLE'
  target: number // wizard ground truth; pre-filled with the cued object
  wizardPressed = false // did the wizard press 1-5 this trial?
  aborted = false
  readonly done: Promise<void>
  private finish!: () => void
  private epoch = 0 // bumped on interrupt; stale async continuations check it and stop
  private repaired = false
  private noCount = 0
  private prompt = ''
  readonly cfg: TrialCfg
  private fx: Fx

  constructor(cfg: TrialCfg, fx: Fx) {
    this.cfg = cfg
    this.fx = fx
    this.target = cfg.cued
    this.done = new Promise(r => (this.finish = r))
  }

  get robotTarget() {
    return this.cfg.error && !this.repaired ? neighbour(this.target, this.cfg.names.length) : this.target
  }

  private name = (i: number) => this.cfg.names[i]

  /** Wizard key: ' ' query end · 1-5 target · y/n reply · r repeat · e end block. */
  key(k: string) {
    const { state } = this
    const n = +k
    if (n >= 1 && n <= this.cfg.names.length) {
      this.target = n - 1
      this.wizardPressed = true
      if (state === 'REPAIR') this.confirm()
    } else if (k === ' ') {
      if (state === 'IDLE') this.process()
      else if (state === 'REPAIR') this.confirm()
    } else if (k === 'y' && state === 'WAIT_REPLY') {
      this.fx.log('REPLY_YES')
      this.explain(this.robotTarget)
    } else if (k === 'n' && this.cfg.condition !== 'practice' && ['WAIT_REPLY', 'HOLD', 'EXPLAIN'].includes(state)) {
      this.fx.log('REPLY_NO', { during: state })
      this.noCount++
      this.repair()
    } else if (k === 'r' && (state === 'WAIT_REPLY' || state === 'REPAIR') && this.prompt) {
      this.fx.log('REPEAT', { text: this.prompt })
      this.fx.say(this.prompt)
    } else if (k === 'e' && state !== 'DONE') {
      this.interrupt()
      this.aborted = true
      this.end()
    }
  }

  private interrupt() {
    this.epoch++
    this.fx.stopSpeech()
  }

  private async process() {
    const e = this.epoch
    this.state = 'PROCESSING'
    this.fx.log('QUERY_END', {
      wizardTarget: this.name(this.target),
      cued: this.name(this.cfg.cued),
      wizardPressed: this.wizardPressed,
      errorTrial: this.cfg.error,
    })
    await this.fx.think(T.PROCESSING)
    if (e !== this.epoch) return
    this.fx.log('PROCESSING_END')
    if (this.cfg.condition === 'practice') this.explain(this.target)
    else this.confirm()
  }

  private async confirm() {
    const e = this.epoch
    const robot = this.robotTarget
    this.state = 'CONFIRM'
    this.fx.log('CONFIRM_START', { robotTarget: this.name(robot), wizardTarget: this.name(this.target) })
    if (this.cfg.condition === 'verbal') {
      this.prompt = SAY.confirm(this.name(robot))
      await this.fx.say(this.prompt)
      if (e !== this.epoch) return
      this.fx.log('CONFIRM_END')
      this.state = 'WAIT_REPLY'
    } else {
      await this.fx.deixis(robot)
      if (e !== this.epoch) return
      this.fx.log('CONFIRM_END')
      this.state = 'HOLD'
      await this.fx.wait(T.HOLD)
      if (e !== this.epoch) return
      this.explain(robot)
    }
  }

  private async repair() {
    this.interrupt()
    const e = this.epoch
    this.repaired = true
    this.state = 'CONFIRM' // robot speaking; keys other than 1-5/e ignored until REPAIR
    this.fx.log('REPAIR_START')
    this.prompt = SAY.repair
    // the deictic robot is still pointing; it lowers its arm while asking
    await Promise.all([this.fx.say(this.prompt), this.cfg.condition === 'deictic' ? this.fx.reset() : null])
    if (e !== this.epoch) return
    this.state = 'REPAIR' // wait for the participant to point again; wizard presses 1-5 or SPACE
  }

  private async explain(i: number) {
    const e = this.epoch
    this.state = 'EXPLAIN'
    await this.fx.say(EXPLANATIONS[this.name(i)], () => this.fx.log('EXPLAIN_START', { object: this.name(i) }))
    if (e !== this.epoch) return
    this.fx.log('EXPLAIN_END')
    await this.fx.reset() // same in every condition (a no-op motion when already neutral)
    if (e !== this.epoch) return
    this.end()
  }

  private end() {
    this.state = 'DONE'
    this.fx.log('TRIAL_END', {
      wizardTarget: this.name(this.target),
      errorTrial: this.cfg.error,
      detected: this.cfg.error ? this.noCount > 0 : null,
      repairs: this.noCount,
      aborted: this.aborted,
    })
    this.finish()
  }
}
