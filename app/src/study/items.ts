// Questionnaire instruments, counterbalancing, and pure validation helpers
// (docs/04-study-protocol.md §Design & §Measures). DOM-free for unit tests.
import { SETS, type Condition, type SetName } from './config.ts'

export type GodspeedSubscale = 'anthropomorphism' | 'animacy' | 'likeability' | 'intelligence' | 'safety'

export interface GodspeedItem {
  id: string
  subscale: GodspeedSubscale
  left: string
  right: string
}

/**
 * Full 24-item Godspeed instrument (Bartneck et al., 2009 / docs/04 §Measures).
 * Note: "Artificial – Lifelike" intentionally appears under both Anthropomorphism
 * (anthro_4) and Animacy (anim_4) so every subscale matches the standard scoring.
 */
export const GODSPEED_ITEMS: readonly GodspeedItem[] = [
  // Anthropomorphism (5)
  { id: 'anthro_1', subscale: 'anthropomorphism', left: 'Fake', right: 'Natural' },
  { id: 'anthro_2', subscale: 'anthropomorphism', left: 'Machinelike', right: 'Humanlike' },
  { id: 'anthro_3', subscale: 'anthropomorphism', left: 'Unconscious', right: 'Conscious' },
  { id: 'anthro_4', subscale: 'anthropomorphism', left: 'Artificial', right: 'Lifelike' },
  { id: 'anthro_5', subscale: 'anthropomorphism', left: 'Moving rigidly', right: 'Moving elegantly' },
  // Animacy (6)
  { id: 'anim_1', subscale: 'animacy', left: 'Dead', right: 'Alive' },
  { id: 'anim_2', subscale: 'animacy', left: 'Stagnant', right: 'Lively' },
  { id: 'anim_3', subscale: 'animacy', left: 'Mechanical', right: 'Organic' },
  { id: 'anim_4', subscale: 'animacy', left: 'Artificial', right: 'Lifelike' },
  { id: 'anim_5', subscale: 'animacy', left: 'Inert', right: 'Interactive' },
  { id: 'anim_6', subscale: 'animacy', left: 'Apathetic', right: 'Responsive' },
  // Likeability (5)
  { id: 'like_1', subscale: 'likeability', left: 'Dislike', right: 'Like' },
  { id: 'like_2', subscale: 'likeability', left: 'Unfriendly', right: 'Friendly' },
  { id: 'like_3', subscale: 'likeability', left: 'Unkind', right: 'Kind' },
  { id: 'like_4', subscale: 'likeability', left: 'Unpleasant', right: 'Pleasant' },
  { id: 'like_5', subscale: 'likeability', left: 'Awful', right: 'Nice' },
  // Perceived Intelligence (5)
  { id: 'intel_1', subscale: 'intelligence', left: 'Incompetent', right: 'Competent' },
  { id: 'intel_2', subscale: 'intelligence', left: 'Ignorant', right: 'Knowledgeable' },
  { id: 'intel_3', subscale: 'intelligence', left: 'Irresponsible', right: 'Responsible' },
  { id: 'intel_4', subscale: 'intelligence', left: 'Unintelligent', right: 'Intelligent' },
  { id: 'intel_5', subscale: 'intelligence', left: 'Foolish', right: 'Sensible' },
  // Perceived Safety (3)
  { id: 'safety_1', subscale: 'safety', left: 'Anxious', right: 'Relaxed' },
  { id: 'safety_2', subscale: 'safety', left: 'Agitated', right: 'Calm' },
  { id: 'safety_3', subscale: 'safety', left: 'Quiescent', right: 'Surprised' },
]

export type RtlxKey = 'mental' | 'physical' | 'temporal' | 'performance' | 'effort' | 'frustration'

export interface RtlxItem {
  id: RtlxKey
  label: string
  prompt: string
  left: string
  right: string
  reversed?: boolean
}

/** Raw NASA-TLX (Hart, 2006), 0–100. Performance is anchored 0 = Perfect, 100 = Failure. */
export const RTLX_ITEMS: readonly RtlxItem[] = [
  {
    id: 'mental',
    label: 'Mental Demand',
    prompt: 'How mentally demanding was the task?',
    left: 'Very Low',
    right: 'Very High',
  },
  {
    id: 'physical',
    label: 'Physical Demand',
    prompt: 'How physically demanding was the task?',
    left: 'Very Low',
    right: 'Very High',
  },
  {
    id: 'temporal',
    label: 'Temporal Demand',
    prompt: 'How hurried or rushed was the pace of the task?',
    left: 'Very Low',
    right: 'Very High',
  },
  {
    id: 'performance',
    label: 'Performance',
    prompt: 'How successful were you in accomplishing what you were asked to do?',
    left: 'Perfect (0)',
    right: 'Failure (100)',
    reversed: true,
  },
  {
    id: 'effort',
    label: 'Effort',
    prompt: 'How hard did you have to work to accomplish your level of performance?',
    left: 'Very Low',
    right: 'Very High',
  },
  {
    id: 'frustration',
    label: 'Frustration',
    prompt: 'How insecure, discouraged, irritated, stressed, and annoyed were you?',
    left: 'Very Low',
    right: 'Very High',
  },
]

export type ModalityChoice = 'verbal' | 'deictic' | 'none'

export const MANIPULATION_CHECK = {
  prompt: 'How did the robot show which object it thought you meant?',
  options: [
    { value: 'verbal' as const, label: "It said the object's name" },
    { value: 'deictic' as const, label: 'It looked and pointed at it' },
    { value: 'none' as const, label: "I didn't notice" },
  ],
}

export const PREFERENCE_QUESTION = {
  prompt: 'Which robot behaviour did you prefer?',
  options: [
    { value: 'verbal' as const, label: "Saying the object's name" },
    { value: 'deictic' as const, label: 'Looking and pointing at it' },
    { value: 'none' as const, label: 'No preference' },
  ],
}

export const AGE_RANGES = ['18–21', '22–25', '26–30', '31–40', '41+'] as const
export const GENDER_OPTIONS = ['Prefer not to say', 'Woman', 'Man', 'Non-binary'] as const

/** Non-mutating Fisher-Yates shuffle. */
export function shuffle<T>(items: readonly T[], rng: () => number = Math.random): T[] {
  const out = [...items]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

export interface BlockPlan {
  block: 1 | 2
  condition: Exclude<Condition, 'practice'>
  objectSet: Exclude<SetName, 'P'>
  /** Shuffled 0-based object indices (length 5). */
  trialOrder: number[]
}

export interface SessionPlan {
  pid: string
  seq: 'AB-S1' | 'BA-S1' | 'AB-S2' | 'BA-S2'
  practiceOrder: number[]
  blocks: [BlockPlan, BlockPlan]
}

export function parsePidNumber(pid: string): number {
  const m = pid.match(/\d+/)
  if (!m) throw new Error(`Invalid participant ID: ${pid}`)
  return Number.parseInt(m[0], 10)
}

/**
 * Counterbalancing rotation by PID mod 4 (docs/04-study-protocol.md §Design).
 * 1: Verbal S1 -> Deictic S2 | 2: Deictic S1 -> Verbal S2
 * 3: Verbal S2 -> Deictic S1 | 0: Deictic S2 -> Verbal S1
 */
export function sessionPlan(pid: string, rng: () => number = Math.random): SessionPlan {
  const mod = ((parsePidNumber(pid) % 4) + 4) % 4
  const map: Record<number, { seq: SessionPlan['seq']; b1: [BlockPlan['condition'], BlockPlan['objectSet']]; b2: [BlockPlan['condition'], BlockPlan['objectSet']] }> = {
    1: { seq: 'AB-S1', b1: ['verbal', 'S1'], b2: ['deictic', 'S2'] },
    2: { seq: 'BA-S1', b1: ['deictic', 'S1'], b2: ['verbal', 'S2'] },
    3: { seq: 'AB-S2', b1: ['verbal', 'S2'], b2: ['deictic', 'S1'] },
    0: { seq: 'BA-S2', b1: ['deictic', 'S2'], b2: ['verbal', 'S1'] },
  }
  const entry = map[mod]
  const idx5 = [0, 1, 2, 3, 4]
  return {
    pid,
    seq: entry.seq,
    practiceOrder: Array.from({ length: SETS.P.length }, (_, i) => i),
    blocks: [
      { block: 1, condition: entry.b1[0], objectSet: entry.b1[1], trialOrder: shuffle(idx5, rng) },
      { block: 2, condition: entry.b2[0], objectSet: entry.b2[1], trialOrder: shuffle(idx5, rng) },
    ],
  }
}

export interface BlockQuestionnaireData {
  kind: 'block'
  block: 1 | 2
  condition: Exclude<Condition, 'practice'>
  godspeed: Record<string, number>
  godspeedOrder: string[]
  rtlx: Record<RtlxKey, number>
  manipulationCheck: ModalityChoice
}

export function validateBlockResponses(
  godspeed: Record<string, number>,
  rtlx: Partial<Record<RtlxKey, number>>,
  manipulationCheck: ModalityChoice | null,
): string[] {
  const missing: string[] = []
  for (const item of GODSPEED_ITEMS) {
    const v = godspeed[item.id]
    if (!Number.isInteger(v) || v < 1 || v > 5) missing.push(`godspeed:${item.id}`)
  }
  for (const item of RTLX_ITEMS) {
    const v = rtlx[item.id]
    if (typeof v !== 'number' || Number.isNaN(v) || v < 0 || v > 100) missing.push(`rtlx:${item.id}`)
  }
  if (manipulationCheck !== 'verbal' && manipulationCheck !== 'deictic' && manipulationCheck !== 'none') {
    missing.push('manipulationCheck')
  }
  return missing
}
