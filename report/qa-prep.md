# Oral-exam prep: backup-slide material and answers (Group 5)

Written 16 Dec 2026 for the 23 Dec talk, and checked against `main` at 68e5d5d (after the post-pilot fixes). The instructor
asked three things at the Week 1 talks: what the studies in the related work actually did, how each number on the slides
was computed, and how the set-up was built. Sections 1–3 answer them; section 4 lists likely questions per member.

**Rules for this file.** Real data only. **P01 is the pilot** (Deviations log, 16 Dec) and is never analysed: `run_all.py`
excludes it (`PILOT`, `analysis/run_all.py:17, 139`). P01 numbers here are labelled **worked example, N = 1, not a result**.
They are hand calculations, with main's formulas, on the private P01 log, and they show how a number is computed, never what
the study found. No demographics or free text appear here. Literature rows were checked against each paper's abstract, and
against its method section where the full text was readable. Anything not checked is marked **UNVERIFIED**.

---

## 1. Related work: what each study actually did

### 1a. Works we cite (report.tex, proposal)

| Reference | Robot / platform | Task | Design + N | Measures | Main finding | How we differ |
|---|---|---|---|---|---|---|
| **Maniscalco, Minutolo, Storniolo, Esposito (2024)**, *Robotics and Autonomous Systems* 171:104561, doi:10.1016/j.robot.2023.104561 | Pepper, running a three-level conversational architecture that fuses multimodal sensing with "anthropomorphic mechanisms and metaphors" | Museum visitors talk with the robot about a Leonardo da Vinci exhibit | Comparative user-experience study, robot vs a voice app, plus a robot-only UX questionnaire; age groups compared. **N: UNVERIFIED** | User-experience questionnaire(s). **Exact instrument: UNVERIFIED** | (Abstract) visitors found the robot more pleasant, attractive and friendly, with more natural and lasting engagement | A field study of a whole system. No single cue is isolated, and nothing is about confirming a referent. We manipulate only the confirmation modality, within subjects. **Whether gaze or pointing was among its cues: UNVERIFIED** (full text paywalled) |
| **Huang, Ranucci, Stogsdill, Clark, Schott, Higger, Han, Williams (2024)**, *HRI '24*, pp. 293–302, doi:10.1145/3610977.3634924 | Pepper in 360° VR videos (Exp. 2); Exp. 1 was human–human | Exp. 1: people describe objects in a large building. Exp. 2: watch the robot refer to visible and non-visible objects, then guess the referent | Exp. 1: 14 participants, 254 descriptions. Exp. 2: 2 (gesture: Precise Deictic vs Abstract Pointing) × 2 (referent visible / not) × 3 (direction), within subjects, Latin square, **N = 34** | Referent guesses (effectiveness), Godspeed Anthropomorphism (5-pt), naturalness and understandability items; Bayesian RM-ANOVA (JASP 0.18) | Precise deixis works best for visible referents (≈ 80 % read it as visible). **Abstract Pointing was rated *more* humanlike** (M 3.43 vs 3.12, BF₁₀ = 22.2) | The robot *directs* attention to a referent; ours *confirms* a referent the human chose. Theirs is an observer study in VR comparing two gesture types; ours is interactive, gesture vs a verbal question |
| **Bartneck, Kulić, Croft, Zoghbi (2009)**, *Int. J. Social Robotics* 1(1):71–81, doi:10.1007/s12369-008-0001-3 | No robot study of its own | Literature review of measurement instruments | Five questionnaires distilled from earlier work. Reliability is reported from prior studies, e.g. Anthropomorphism α = .878, and .929 / .923 / .856 in three within-subject conditions | Semantic-differential scales (Godspeed) | Recommends α ≥ 0.7 (after Nunnally); report α separately per within condition. Artificial/Lifelike appears in both Anthropomorphism and Animacy "as expected", and a correlation analysis is recommended when both are given | We use all 24 published items, including the duplicate pair (see section 4, Sezai Q8) |
| **Hart (2006)**, *Proc. HFES 50th Annual Meeting* 50(9):904–908, doi:10.1177/154193120605000909 | — | Review of 20 years of NASA-TLX use | — | — | (Abstract) the TLX is easy to use and sensitive to experimental manipulations. **What it says about the unweighted "Raw TLX": UNVERIFIED** (full text not read; the NASA server timed out) | We use Raw TLX: the unweighted mean of 6 subscales (0–100) |
| **Inamura, Mizuchi (2021)**, *Frontiers in Robotics and AI* 8:549360, doi:10.3389/frobt.2021.549360 (proposal ref. [3] only) | SIGVerse: a cloud VR platform with a ROS–Unity bridge | Platform paper, applied to RoboCup@Home tasks | **N of any user evaluation: UNVERIFIED** | — | VR plus the cloud makes HRI experiments cheaper and more reproducible, and the recorded interactions can be replayed | We dropped ROS/VR for a browser simulation (section 3) |

**Huang et al. 2024, checked against the full text (the internal review suspected a mismatch).** The review was half right.
The paper is about **referring gestures in large-scale environments**: precise deictic pointing vs abstract pointing,
toward **visible vs out-of-view** objects. It is not about confirmation. It *did* measure anthropomorphism (Godspeed
Anthropomorphism), but as a comparison between two gesture types, not gesture vs no gesture, and the less precise gesture
came out more humanlike. So it cannot support "pointing makes a robot more human-like". Cite it only as evidence that the
*form* of a robot's pointing changes how humanlike and effective it seems.

### 1b. Closest works: a robot confirming or grounding a referent with gaze/pointing vs speech

| Reference | Robot / platform | Task | Design + N | Measures | Main finding | How we differ |
|---|---|---|---|---|---|---|
| **Whitney, Rosen, MacGlashan, Wong, Tellex (2017)**, *ICRA 2017*, pp. 1006–1013, doi:10.1109/ICRA.2017.7989121 | Baxter + Kinect; speech + pointing input; autonomous FETCH-POMDP | User asks for one of 6 items. The robot fetches it, or **hovers its arm over an item and asks "this one?"** | 3 feedback policies (never ask / always ask / POMDP decides), within users; item layout (ambiguous vs not) between users. **N = 16**, 54 trials each | Accuracy, interaction time | The POMDP was 2.17 s (25 %) faster than a state-of-the-art baseline and 2.1 % more accurate. In the ambiguous layout it was 1.05 s faster than always asking (p = .03) and 11.1 % more accurate than never asking (p = .003) | Their confirmation **combines** pointing and a question, and the robot decides when to ask. We separate the two modalities and measure perception (Godspeed) as well as time. Their result supports our design idea: "gesture by default, ask when uncertain" |
| **Breazeal, Kidd, Thomaz, Hoffman, Berlin (2005)**, *IROS 2005*, pp. 708–713, doi:10.1109/IROS.2005.1545011 | Autonomous expressive humanoid (**name "Leonardo": UNVERIFIED**) | Naive subjects teach the robot a physical task using speech and gesture | Explicit cues only vs explicit + implicit non-verbal cues (gaze, facial expression, blinks). **N: UNVERIFIED** | Questionnaire + video coding | Implicit non-verbal behaviour improved understandability, efficiency, and robustness to miscommunication errors | The closest idea: the robot shows its internal state *non-verbally*. But they compared non-verbal cues vs none, not gesture vs an explicit verbal confirmation question. **Numbers: UNVERIFIED** (PDF host blocked) |
| **Hough, Schlangen (2017)**, *HRI '17*, pp. 274–282, doi:10.1145/2909824.3020214 | ShapeOko2 gantry pick-and-place arm, ASR, vision; incremental grounding state machine | Robot places Pentomino pieces on spoken instructions; it shows its grounding and uncertainty through *how it moves* (no speech output) | Video-observation study, within subjects, 2 systems (uncertainty through movement vs repair only), 8 clips. **N = 12 (11 analysed)** | Per-clip ratings (1–7) of perceived understanding and confidence, correlated with the system's internal values | Perceived understanding tracked internal understanding (Pearson r = .92 / .84). Confidence was readable only when expressed in movement (r = .73 vs .40) | Shows that people read grounding from robot *action*. Theirs is an observer study with no verbal-confirmation alternative; ours is interactive, gesture vs speech |
| **Admoni, Weng, Hayes, Scassellati (2016)**, *HRI '16*, pp. 51–58, doi:10.1109/HRI.2016.7451733 | NAO, autonomous deictic model (looking + pointing) | Robot gives block-assembly instructions; participants memorise them, then build | 2 (deictic NVB vs none) × 2 (memory load) × 2 (interruption), between subjects. **48 recruited, 46 analysed** | Recall accuracy, completion time, Godspeed (anthropomorphism, animacy, likeability, intelligence; α > .7) | Deictic behaviour helped only in the hard conditions. **Godspeed: no significant difference** | Direct counter-evidence for H1a/H1b: deictic gestures *alongside speech* did not raise Godspeed. Ours *replace* a verbal turn. Cite this honestly |
| **Sauppé, Mutlu (2014)**, *HRI '14*, pp. 342–349, doi:10.1145/2559636.2559657 | NAO, puppeteered gestures with a gaze model | Robot refers to blocks on a table; participants circle the referent | 6 gestures (pointing, presenting, touching, exhibiting, grouping, sweeping) + 2 verbal-only baselines × 6 settings, within participants. **N = 24** | Referent accuracy, perceived effectiveness, naturalness (α = .79) | Touching and exhibiting were the most accurate. In the neutral setting, plain pointing was perceived as *less* effective than a fully articulated verbal description | The robot-initiated reference problem, mirrored; no confirmation and no human-initiated pointing. Shows pointing alone is not always clearer than words |
| **Holladay, Dragan, Srinivasa (2014)**, *RO-MAN '14*, pp. 217–223, doi:10.1109/ROMAN.2014.6926256 | HERB (bimanual mobile manipulator); pointing configurations from a legibility model | Participants see **images** of the robot pointing and say which object it means | Main study: 2 (legibility-optimised vs cost-optimised pointing) × 2 (viewpoint), between subjects, **N = 80** (Mechanical Turk, 20 per cell). Side studies: within subjects, 20 participants each | Prediction correctness + confidence; clarity ratings | Legible pointing was predicted correctly more often (Wald χ² = 12.68, p < .001) and with more confidence (F(1,76) = 21.86, p < .0001). The side studies show the viewpoint matters as much as legibility | How a robot should *shape* a point so it is read correctly. Our deictic condition points straight at the object from one fixed viewpoint, so its legibility is assumed, not optimised (a limitation) |

**Our gap, in one sentence.** These studies show robots *directing* attention with gestures (Sauppé, Admoni, Huang),
pointing *legibly* (Holladay), showing their understanding with action or non-verbal cues (Breazeal, Hough), or confirming
with point + question combined (Whitney). None compared, interactively, **gesture alone vs a verbal question as the
confirmation of a referent that the human chose by pointing**.

**Fix in report.tex (intro, line 24; still unchanged on main 68e5d5d).** It says gaze and pointing "make interactions feel
more human-like" and cites Maniscalco and Huang. The checked evidence doesn't support that wording (see the Huang check above;
Admoni 2016 found no Godspeed effect). Safer wording: "gaze and pointing help people resolve robot references [Sauppé,
Admoni, Holladay], and non-verbal displays of understanding improve efficiency and error robustness [Breazeal, Whitney];
effects on perceived anthropomorphism are mixed [Huang, Admoni]".

---

## 2. How every number on the slides is computed

`run_all.py` = `analysis/run_all.py` on main 68e5d5d. Event names follow `docs/03-system-design.md`. Times `t` are
`performance.now()` in ms (`app/src/main.ts:26`). P01 values: **worked example, N = 1, not a result** (P01 = pilot).

### 2.1 Godspeed subscale means
- **Formula.** For each block questionnaire: subscale = mean of its items (1–5). Anthropomorphism ANT1–5, Animacy ANI1–6,
  Likeability LIK1–5, Perceived Intelligence INT1–5, Safety SAF1–3; 24 items in random order (`app/src/study/forms.ts:4-14`,
  shuffle at `:57`). Artificial–Lifelike is both ANT4 and ANI4, as in the published scale. The per-participant value per
  condition is that block's mean. The slide value is the mean (SD) over participants.
- **Log.** `QUESTIONNAIRE_SUBMIT {form: 'block', ANT1…SAF3, itemOrder}`.
- **Code.** `run_all.py:68-76` (subscale mean `:74`), descriptives table `:167-173`.
- **P01 (worked example, N = 1, not a result).** Anthropomorphism Verbal (4+3+3+2+3)/5 = **3.00**; Deictic (3+2+3+2+4)/5 = **2.80**.
  Perceived Intelligence Verbal (3+4+3+4+5)/5 = **3.80**; Deictic (3+4+4+4+4)/5 = **3.80**. Animacy 3.33 / 3.67,
  Likeability 4.00 / 4.40, Safety 4.33 / 4.00. The duplicate pair agreed: ANT4 = ANI4 in both blocks.

### 2.2 Cronbach's α
- **Formula.** α = k/(k−1) · (1 − Σ var(itemᵢ) / var(Σ items)), with variances taken across rows (ddof = 1). On main, one α
  per subscale is computed **pooled over both conditions** (2N rows), and printed as **n.a. below 10 rows**.
- **Code.** `run_all.py:80-86`, called at `:170`.
- **P01 (worked example, N = 1, not a result).** 2 rows, so **n.a.** α needs N ≥ 5 participants (10 rows) before it prints.
  Pooling the two conditions is a deviation from Bartneck's "separately per condition", chosen because per-condition α
  at N ≈ 5 is meaningless (the review's fake-data run printed −2.69).

### 2.3 Δ, 95 % CI, d_z
- **Formula.** d = Deictic − Verbal per participant (pairs with a missing value are dropped). Δ = mean(d).
  **95 % t-based CI** = Δ ± t₀.₉₇₅,ₙ₋₁ · SD(d)/√n. On main this replaced the percentile bootstrap, which undercovers at
  n ≤ 12 (only 126 distinct resamples at n = 5). d_z = mean(d) / SD(d), with ddof = 1.
- **Code.** `paired()` at `run_all.py:89-108` (d_z `:95`, CI `:96-97`).
- **P01 (worked example, N = 1, not a result).** Anthropomorphism Δ = 2.80 − 3.00 = **−0.20**; Intelligence Δ = **0.00**;
  RTLX Δ = **−7.50**. The CI and d_z are **NaN**, because there is no SD from one value.
  At N = 5, t₀.₉₇₅,₄ = 2.78, so the CI half-width is 1.24 × SD(d): expect wide intervals.

### 2.4 Wilcoxon W, p, matched rank-biserial r, effective n
- **Formula.** Drop zero differences (`zero_method='wilcox'`); the **effective n** is the number of non-zero differences.
  Rank |d|, then W⁺ = sum of ranks of positive d and W⁻ = sum of ranks of negative d. SciPy's two-sided statistic is
  **W = min(W⁺, W⁻)**, with an exact p at small n. r_rb = (W⁺ − W⁻)/(W⁺ + W⁻), from −1 to +1; positive means Deictic is higher.
- **Code.** `run_all.py:98-107` (n_eff `:99`).
- **P01 (worked example, N = 1, not a result).** Anthropomorphism: one negative difference, so W⁺ = 0 and W⁻ = 1. Then
  **W = 0, p = 1.000, r_rb = −1.00, effective n = 1**. Intelligence: the difference is 0, so the effective n is 0 and there
  is no test (NaN).
- **Smallest possible p** = 2/2^(effective n), reached when all non-zero differences have the same sign (`:157-159`).
  At N = 5 with no zeros it is 2/32 = **.0625**, so p < .05 is impossible. With one zero (effective n = 4) it is **.125**.

### 2.5 Holm correction (H1a, H1b)
- **Formula.** Sort the m = 2 p-values. p₍₁₎ × 2, then p₍₂₎ × 1; each adjusted value is at least the previous one, and the
  cap is 1. On main, if either p is NaN, both adjusted values stay NaN.
- **Code.** `holm()` at `run_all.py:111-121`, applied at `:177`.
- **Arithmetic illustration (not data).** Even the best case at N = 5 (p = .0625 for both) gives Holm p = .125 and .125.
- **Sensitivity (main).** H1 is re-run without participants whose deictic error trial went undetected (`:181-184`):
  an undetected deictic error can pull down the deictic ratings, and the blocking verbal robot can't make that error.

### 2.6 Latency and H2: time cost of the verbal turn (estimation, not a test)
- **Formula.** For each normal trial: **first `EXPLAIN_START.t` − `QUERY_END.t`**, converted to seconds. Error trials and
  aborted trials are excluded. Each participant's mean is taken per condition. On main, **H2 = Verbal − Deictic in seconds,
  with a 95 % t CI**: no test and no d_z, because the deictic latency is fixed by design. Two sensitivity versions are also
  reported: without trial 1, and without normal trials that had an unscripted repair. Also reported: the verbal reply time
  (first `REPLY_YES` − first `CONFIRM_END`, median and IQR) and the SD of the deictic latency.
- **Log.** `QUERY_END` (wizard SPACE at the end of the question; `app/src/dialogue/trial.ts:94`). `EXPLAIN_START` is logged
  at the TTS `onstart` event of the explanation (`trial.ts:149`, `main.ts:67-71`), so the voice's start-up delay is included.
- **Code.** `run_all.py:65` (per trial), `:63` (reply time), `:166` (normal-trial means), `:185-199` (H2 estimate).
- **P01 (worked example, N = 1, not a result).** Verbal trials 1, 2, 3, 5: 11.22, 6.14, 8.17, 6.32 s → mean **7.96 s**.
  Deictic trials 1, 2, 3, 5: 4.32, 4.27, 4.26, 4.16 s → mean **4.25 s**, SD **0.07 s**.
  The estimate is Verbal − Deictic = **+3.71 s** (+2.65 s without trial 1; +4.32 s without verbal trial 2, which had an
  unscripted repair). The CI is NaN at N = 1. Reply time: 7.10, 2.19, 4.16, 2.12 s → median **3.18 s**, IQR 2.18–4.90.
  The figure `report/figures/trial_timeline.png` (`analysis/timeline.py`) breaks one trial of each condition into phases:

  | Phase (event → event) | Verbal trial 3 (pulley) | Deictic trial 3 (bulb) |
  |---|---|---|
  | think: QUERY_END → PROCESSING_END (designed 2.0 s) | 2.02 s | 2.01 s |
  | confirm: CONFIRM_START → CONFIRM_END | 1.62 s ("Do you mean the pulley?", including 0.20 s TTS start) | 0.80 s (look + point) |
  | CONFIRM_END → REPLY_YES (participant answers, wizard presses Y) | 4.16 s | — |
  | → EXPLAIN_START (TTS onset / 1.0 s hold + TTS onset) | 0.36 s | 1.45 s |
  | **latency** | **8.17 s** | **4.26 s** |

  The deictic floor is set by the design: 2.0 + 0.8 + 1.0 = 3.8 s, plus 0.3–0.5 s of TTS onset. So H2 measures how much
  longer the verbal turn takes than the 1.8 s that deixis adds. The 16 Dec pose fix (the robot lowers its arm as the
  explanation starts, `trial.ts:149`) happens after `EXPLAIN_START`, so it doesn't change this measure.

### 2.7 Raw NASA-TLX (RTLX)
- **Formula.** Mean of the 6 sliders (0–100, step 5): Mental, Physical, Temporal, Performance, Effort, Frustration.
  Performance is anchored "Perfect" (0) to "Failure" (100), so higher already means worse and no reversal is needed
  (`forms.ts:15-22`).
- **Code.** `run_all.py:75`.
- **P01 (worked example, N = 1, not a result).** Verbal (10+20+10+25+5+10)/6 = **13.33**; Deictic (5+5+5+10+5+5)/6 = **5.83**.

### 2.8 Manipulation-check rate
- **Formula.** A block is correct if the answer is the condition-specific option. On main the key is Verbal → "It asked me
  a question", Deictic → "It looked and pointed at it"; "Both" and "I didn't notice" count as wrong. The rate is computed
  over **all sessions, before exclusions**. Pre-registered exclusion: wrong in both blocks.
- **Code.** `run_all.py:20, 71` (rate `:138, 156`, exclusion `:140-142`).
- **⚠ Mismatch on main.** `forms.ts:63` still shows the **old** question and options ("It said the object's name" / "It
  looked and pointed at it" / "I didn't notice"). With main as it is, every Verbal block would be scored wrong. Update
  forms.ts before P02.
- **P01 (worked example, N = 1, not a result).** It answered the old question: "It said the object's name" (Verbal) and
  "It looked and pointed at it" (Deictic), so it scored 2/2 under the old key. Under the new key the Verbal answer would not
  match. This doesn't matter, because P01 is the pilot.

### 2.9 Preference binomial test
- **Formula.** k = number choosing "Look & point", m = k + number choosing "Name" ("No preference" is excluded).
  Two-sided exact binomial test against 0.5.
- **Code.** `run_all.py:215-219`.
- **P01 (worked example, N = 1, not a result).** 1/1, p = 1.000. At N = 5, even 5/5 gives p = .0625, and 4/5 gives p = .375.

### 2.10 Error trials (RQ3, exploratory)
- **Formula.** Trial 4 of each block is scripted. On main the robot confirms the neighbour of the **cued** object
  (`trial.ts:27, 51-53`), so a wizard mis-key can no longer move the error. detected = at least one `REPLY_NO` in that trial
  (`trial.ts:160`); since 16 Dec, N during the question or the gesture also counts (`trial.ts:72`).
  Detection time = first `REPLY_NO.t` − first `CONFIRM_START.t`.
- **Code.** `run_all.py:67, 220-224`; `config.ts:15-16`.
- **P01 (worked example, N = 1, not a result).** Verbal: detected, **7.00 s** (during WAIT_REPLY). Deictic: detected,
  **6.15 s** (during EXPLAIN). P01 ran the old rule: the wizard keyed pulley instead of the cued gear, so the "wrong" object
  (spring) was two slots from the intended one.

### 2.11 Pointing accuracy (in study)
- **Formula.** Over study trials that have a prediction: accuracy = share where `perceptionGuess == wizardTarget`. The
  prediction is the **majority vote** of frame-wise nearest-centroid picks over the **last 1 s before QUERY_END**.
  Confidence = votes for the winner / all frames in that second, *including no-hand frames*. Main also reports a one-sided
  binomial test against chance (1/5), and a ground-truth check: wizard target = cued object on normal trials.
- **Log.** `QUERY_END {cued, wizardTarget, perceptionGuess, perceptionConf, source}`.
- **Code.** Frame pick `app/src/perception/fit.ts:6-12` (nearest, axis-scaled), vote `fit.ts:39-45`,
  `perception.ts:135-138`, attached to QUERY_END at `main.ts:78-92`. Accuracy `run_all.py:234-248` (chance test `:243-244`,
  wizard-vs-cue `:237-239`). Confusion matrix `:276-285`. Practice trials are excluded (`:48`).
- **P01 (worked example, N = 1, not a result).** **2/10 = 20 %**, and chance is 20 %; the one-sided binomial p = **.62**.
  The 2 hits had low confidence (.39, .22); the 8 misses all said the right-most slot (valve or compass) with confidence 1.0.
  Wizard = cue on **8/8** normal trials.

### 2.12 WoZ fallback rate and its 3 reasons (perception in shadow mode)
- **Formula.** The robot **always acts on the wizard-verified target**. `source = perception` only says that perception
  alone would have been right: guess ≠ null **and** conf ≥ 0.6 **and** guess == wizard target (`main.ts:86`; `CONF_MIN` at
  `perception.ts:14`). Otherwise `source = woz`. Each fallback falls in exactly one class: **no hand** (guess = null);
  **low confidence** (guess but conf < 0.6); **confident but wrong** (conf ≥ 0.6, guess ≠ target).
- **Code.** `fallback()` at `run_all.py:227-233`. Cross-check: the logged `source` field.
- **P01 (worked example, N = 1, not a result).** Fallback on **10/10 = 100 %**: no hand 0, low confidence 2,
  confident but wrong 8. All 10 `QUERY_END.source` values are `woz`.

### 2.13 Calibration accuracy
- **Formula.** For each of the 5 slots, collect up to 20 pointing frames (1.6 s window, after 0.9 s to move the hand).
  The centroid is the component-wise median; the axis scale is the pooled within-slot SD. **calibAcc** = share of those same
  calibration frames whose nearest centroid is their own slot. This is resubstitution (training) accuracy, so it is
  optimistic. Calibration repeats (up to 3×) until it is ≥ 0.8.
- **Code.** `perception.ts:141-177` (accuracy `:176-177`), `fit.ts:15-18, 29`, retry loop `main.ts:193-209`,
  `CALIB_DONE` at `main.ts:213`, median printed at `run_all.py:154-155`.
- **P01 (worked example, N = 1, not a result).** Frames per slot 20, 20, 20, 12, 20 = 92; 84 classified correctly, so
  **84/92 = 91 %**, passed first time. That is 91 % on the training frames against 20 % in the study.

### 2.14 Pointing benchmark
- **Formula.** `?bench=1`: 10 rounds × 5 targets per person; a ring cue for 2.5 s, then the vote (`main.ts:237-255`).
  Accuracy, per-object precision and recall, and the fallback classes are computed the same way (`run_all.py:249-258`).
- **Status.** **No benchmark log exists yet.** The slide's benchmark number stays empty until one is run.

### 2.15 Power table and sensitivity (MDE)
- **Formula.** Paired t, two-sided α = .05: power(n, d_z) = P(|T| > t_crit), with T ~ noncentral t(df = n − 1, ncp = d_z·√n).
  Required N = smallest n with power ≥ .80. **MDE** (minimum detectable effect) = the d_z at which power = .80 for a given N.
- **Code.** `analysis/power.py:9-18`. The MDE values are roots of the same `power()` function.
- **Output** (run 16 Dec): d_z 0.5 → **N = 34**; 0.6 → 24; 0.7 → 19; 0.8 → 15; 1.0 → 10; 1.5 → 6. Power at N = 5:
  .14, .18, .23, **.28**, .40, .71.
  **MDE at 80 % power:** N 5 → **d_z 1.68**; N 8 → **1.16**; N 12 → **0.89**; N 16 → **0.75** (printed by `python analysis/power.py`).
  This is power for a t-test; the Wilcoxon needs roughly 5 % more people (asymptotic relative efficiency ≈ 0.955), so about 36.

---

## 3. How the set-up was built

### 3.1 Stack (versions)
| Layer | What | Version / source |
|---|---|---|
| Participant machine | Windows laptop, Chrome (P01) | `[TEAM: laptop model, Chrome version]` |
| Screen | Participant view fullscreen | `[TEAM: screen size, resolution, seating distance]` |
| Webcam | 640 × 480 requested (`perception.ts:72`) | `[TEAM: webcam model, position]` |
| Room | — | `[TEAM: room, lighting, who sat where]` |
| Hand tracking | MediaPipe HandLandmarker (float16 v1 model), GPU delegate, with CPU fallback | `@mediapipe/tasks-vision` 1.2.3 (lockfile). P01 `CALIB_DONE.delegate = GPU` |
| 3D | three.js primitives (no external model) | `three` 0.187.0 |
| Build / dev server | Vite (also relays wizard messages) | `vite` 8.4.1, `typescript` 7.0.2, Node ≥ 22.18 |
| Speech | Web Speech API, rate 1. Voice preference: Samantha → local en-US → Google US English (`main.ts:44-56`) | P01 `SESSION_START.voice = "Google US English"`. Use the same laptop for every session, because the voice depends on the machine |
| Analysis | Python venv | Python 3.12.16, pandas 3.1.2, scipy 1.18.1, matplotlib 3.11.2, numpy 2.5.5 (requirements.txt sets minimums: pandas ≥ 2.2, scipy ≥ 1.13, matplotlib ≥ 3.9) |

No backend, but **internet is needed at session start**: the MediaPipe WASM comes from jsDelivr and the model from Google
storage (`perception.ts:7-8`). `[TEAM: confirm Wi-Fi in the room]`.

### 3.2 Two-window architecture
- **Participant window** (`index.html`, `main.ts`) owns everything: scene, robot, trial state machine, perception, TTS and
  the logger. Every event is pushed to an array, mirrored to `localStorage` on each event (crash backup), and downloaded as
  JSON at each BLOCK_END and at SESSION_END (`main.ts:25-40, 223, 231`).
- **Wizard window** (`wizard.html`, `wizard.ts`) sends only keys: `SPACE` (question ended), `1–5` (true target), `Y`/`N`,
  `R` (repeat), `E` (end block). Every 200 ms it receives a status message with the state, target, perception guess and
  camera status (`main.ts:124-137`).
- **Transport** (`bus.ts`): BroadcastChannel `aid466` (same browser) plus a Vite websocket relay (`vite.config.ts:8-14`),
  so the wizard can sit on a second laptop or phone on the same Wi-Fi. A per-sender counter drops the duplicate copy.

### 3.3 Robot control loop
```
wizard key ─▶ bus ─▶ main.ts key() ─▶ Trial.key() (trial.ts:59-85)
   IDLE ─SPACE─▶ PROCESSING: log QUERY_END (+ perception guess, source) ─ robot.think 2000 ms
   ─▶ CONFIRM  Verbal: say("Do you mean the X?") ─▶ WAIT_REPLY ─Y─▶ EXPLAIN   (N ─▶ REPAIR)
               Deictic: robot.deixis (gaze 600 ms ∥ point 800 ms) ─▶ HOLD 1000 ms ─▶ EXPLAIN  (N during gesture/hold/explain ─▶ REPAIR)
   EXPLAIN: say(explanation) ∥ resetPose 600 ms (both conditions; EXPLAIN_START at TTS onstart) ─▶ TRIAL_END
```
- All motions resolve on **timers, not animation frames** (`robot.ts:88-97`), so rendering stutter cannot change their
  length. Measured in P01: think 2.00–2.02 s, deixis 0.80–0.82 s.
- Durations live in one place (`config.ts:5-12`). In Verbal the robot stays in a neutral pose (no glance at the object).
  Since 16 Dec both conditions explain from the neutral pose (`trial.ts:144-153`). P01 ran the old version, in which the
  deictic robot kept pointing through the explanation.
- The state machine is pure logic, with side effects injected (`trial.ts:6-15`), so it is unit-tested in Node
  (`trial.test.ts`).

### 3.4 What is Wizard-of-Oz vs autonomous
| Function | Who | Note |
|---|---|---|
| End of question (QUERY_END) | **Wizard** (SPACE) | No voice-activity detection |
| True target | **Wizard** (1–5; pre-filled with the cued object) | Ground truth for accuracy |
| Pointing estimate | **Autonomous, shadow mode** (MediaPipe + nearest centroid) | Logged; **never drives the robot**. `source` records whether it alone would have been confident and right |
| Yes / no answer, objection | **Wizard** (Y/N) | No speech recognition |
| Confirmation (speech or gesture), explanation, timing | **Autonomous, scripted** | The same code path for both conditions |
| Wrong-object trials | **Scripted** (trial 4, neighbour of the cue) | Disclosed in the debrief |

So what participants see is fully determined by the script plus the wizard. Perception is a measured side channel
(Lecture 8 "system study").

### 3.5 Why no ROS (3 lines)
1. **Feasibility:** no physical robot, and ROS 2 + Gazebo on our macOS/Windows laptops needs Docker, where webcam passthrough
   doesn't work. The browser runs on any laptop with nothing to install.
2. **Timing control:** the IV is timing-sensitive (2.0 s think, 0.8 s point, 1.0 s hold). In one browser process these are
   exact and logged on one clock (`performance.now`), with no ROS/sim latency between the two conditions.
3. **Scope:** the research question is about interaction design (confirmation modality), not motion planning or physics.
   The trade-off: weaker generalisation to physical robots (stated as a limitation).

---

## 4. Likely questions per member

Evidence paths are relative to the repo root.

### Deniz: perception, calibration, benchmark, recruitment
1. **"Did you check the success rate of the pointing estimation?"** (the instructor's proposal feedback)
   Yes, and it failed in the pilot: 2/10 in-study = chance (binomial p = .62), although calibration reached 91 %. The
   pipeline was fixed after the pilot `[TEAM: once merged, say what changed]`, and the benchmark result is
   `[TEAM: fill in, or "not run"]`.
   *Evidence:* `docs/06-session-notes.md` (P01), section 2.11–2.14 above.
2. **"Does perception control the robot?"**
   No. It runs in shadow mode: the robot always acts on the wizard-verified target. We report how often perception alone
   would have been confident and right (`source`), and why not when it wasn't.
   *Evidence:* `main.ts:84-92`, report.tex System §Perception.
3. **"Why 91 % in calibration but 20 % in the study?"**
   Calibration accuracy is scored on the same frames the centroids came from (resubstitution), so it is optimistic. In the
   pilot the vote used the last 1 s before SPACE, when the hand is often already lowered. And the "index extended" check
   (tip > 1.03 × PIP distance) also accepts a relaxed hand, so a resting hand landed on the right-most slot: 8/10 predictions
   there, with confidence 1.0. This was a **hypothesis**: the pilot log had no per-frame features to confirm it.
   *Evidence:* `perception.ts:106-107, 176-177`, `fit.ts:34-36`.
4. **"How is confidence computed, and why 0.6?"**
   Vote share over about 30 frames, counting no-hand frames. 0.6 was fixed before data collection and is not tuned. In P01
   it would not have helped: the wrong guesses had confidence 1.0.
   *Evidence:* `fit.ts:39-45`, `perception.ts:14`.
5. **"How often was the WoZ fallback needed, and why?"**
   Pilot: 10/10 trials, with 0 no hand, 2 low confidence and 8 confident but wrong. Study: `[TEAM: from results.md]`.
   *Evidence:* `run_all.py:227-233`; the logged `QUERY_END.source`.
6. **"Why hand pointing, not gaze estimation?"**
   Webcam eye gaze at screen distance is not reliable enough; hand landmarks are. We changed this from the proposal and say so.
   *Evidence:* `docs/00-course-requirements.md` (feedback item 2), report.tex "Changes from the proposal".
7. **"How does the classifier work, and why not map to screen coordinates?"**
   Each frame goes to the nearest median centroid of the 5 calibration slots, with each axis scaled by its within-slot SD.
   An affine screen map was tried first and was ill-conditioned: the features were nearly collinear (commit 35b386c, 7 Dec).
   *Evidence:* `fit.ts:6-18`, `docs/03-system-design.md` §Perception.
8. **"Who took part, and how were they recruited?"**
   Sessions run Fri 18 – Mon 21 Dec under a date-based stopping rule, aiming for ≥ 12. `[TEAM: channels, final N]`.
   People who knew the hypotheses were excluded; field of study and robot experience are recorded.
   *Evidence:* `docs/04-study-protocol.md` §Participants, `materials/recruitment.md`.

### Nihat: scene, robot, gestures, demo video
1. **"How is the robot controlled?"**
   three.js primitives. The head and arms turn by quaternion slerp toward the object's 3D point. Every motion has a fixed
   duration resolved by a timer.
   *Evidence:* `robot.ts:83-120`, `config.ts:5-12`.
2. **"How do you guarantee the conditions differ only in confirmation?"**
   The same think (2.0 s), voice, rate and idle motion run in both conditions; Verbal keeps a neutral pose; and since 16 Dec
   both conditions explain from the same neutral pose. Explanations are 27–28 words in both sets. Measured in P01:
   deixis 0.80–0.82 s, think 2.00–2.02 s.
   *Evidence:* `trial.ts:107-153`, `app/src/study/explanations.json`, P01 log.
3. **"Does the deictic robot keep pointing while it explains?"**
   In the pilot, yes: that was a confound, found in review. It has been fixed: the arm and head return to neutral as the
   explanation starts, so after the confirmation both robots look the same.
   *Evidence:* `trial.ts:144-153`, `docs/03-system-design.md` §Robot ("Changed 16 Dec").
4. **"Which arm points, and can people tell where?"**
   The arm on the object's side (the right arm for the centre slot), and the head turns at the same time.
   `[TEAM: did anyone check legibility of the 5 targets?]` Holladay et al. (2014) show that legibility depends on the pose
   and the viewpoint; ours is not optimised.
   *Evidence:* `robot.ts:104-111`.
5. **"Why a primitive robot and not a known platform (TIAGo/URDF)?"**
   Time and licensing. URDF loading was a stretch goal and wasn't done. Gestures and gaze are visible on the primitive.
   *Evidence:* `docs/03-system-design.md` §Decision.
6. **"What does the demo video show; where is the WoZ fallback?"**
   `?cursor=1` overlays the pointing estimate plus a label: green "✓" when perception alone was right, orange
   "WoZ fallback → target" otherwise. The video needs one verbal and one deictic trial plus one fallback (Appendix A checklist).
   *Evidence:* `main.ts:84-92`, `app/src/style.css:21-22`, `docs/00-course-requirements.md` §Group 5 checklist.
7. **"Did the object sets differ?"**
   The word counts are matched, but in P01 the Set 2 explanations played longer (8.3–9.5 s vs 7.2–8.0 s), and set was tied
   to condition in that sequence. Across participants set × order is counterbalanced, and latency stops at EXPLAIN_START,
   so speech length doesn't enter H2.
8. **"Isn't an on-screen robot too different from a real one?"**
   Yes, that's a limitation. Lecture 8 treats simulation as a valid research tool for interaction design. Huang et al. (2024)
   and Holladay et al. (2014) also tested robot pointing from videos or images. We claim nothing about physical embodiment.

### Sezai: dialogue state machine, wizard, logging, questionnaires, statistics
1. **"Isn't H2 true by design?"**
   Yes. The deictic latency is fixed at about 4.2 s (pilot SD 0.07 s), and Verbal adds a human answer turn. So H2 is now an
   **estimate** of what the extra verbal turn costs: Verbal − Deictic in seconds with a t CI, plus the reply-time
   distribution, with no d_z and no significance claim. (Pilot: +3.71 s; reply median 3.18 s.)
   *Evidence:* section 2.6, `report/figures/trial_timeline.png`, `docs/04-study-protocol.md` H2.
2. **"Why Wilcoxon, what is r_rb, why both r and d_z?"**
   Godspeed means are ordinal-ish and N is tiny, so we use the signed-rank test. r_rb = (W⁺ − W⁻)/(W⁺ + W⁻) is its effect
   size. d_z = mean(d)/SD(d) is the paired-t effect size that the power analysis uses.
   *Evidence:* `run_all.py:89-108`.
3. **"With your N, what could you detect?"**
   At 80 % power the MDE is d_z 1.68 at N 5, 1.16 at 8, 0.89 at 12 and 0.75 at 16. The minimum exact p is 2/2^(effective n).
   So it is a pilot-scale study: report Δ with t CIs and effect sizes; nothing confirmatory.
   *Evidence:* `power.py`, `docs/04-study-protocol.md` §Sample size.
4. **"Why a t CI and not a bootstrap?"**
   At n ≤ 12 the percentile bootstrap has few distinct resamples (126 at n = 5) and undercovers. The t interval is honest
   about the width.
   *Evidence:* `run_all.py:89-97`.
5. **"What does the wizard control, and is the wizard a confound?"**
   The wizard controls the end of the question, the true target, and the yes/no and objection keys. The Y keypress is inside
   the Verbal latency only; its reaction time was not measured separately, which is a limitation.
   docs/04 says the wizard ID is logged in SESSION_START, but **the app on main does not log it yet** (no `wizardId` in
   `app/src`). Add it before P02, or drop the claim.
   *Evidence:* `docs/04-study-protocol.md` §Variables, wizard script.
6. **"Was the protocol pre-registered?"**
   Say only what is true on the day. As of 16 Dec there is **no `prereg-v1` tag**. report.tex now says "froze … (tag
   `prereg-v1`, [date])", so tag before P02 and fill in the date. It is "frozen in the repo after the pilot", not an OSF
   registration.
   *Evidence:* `git tag`, `docs/04-study-protocol.md` Deviations 16 Dec.
7. **"Your manipulation check: wasn't 'it said the name' true in both conditions?"**
   Yes: every explanation starts with the object's name. That was found after the pilot, and the question was reworded to
   "Before explaining, how did the robot check which object you meant?" with a "Both" option; only the condition-specific
   answer counts. **The app's form must still be updated** (`forms.ts:63`), while `run_all.py:20` already uses the new key.
8. **"Why is Artificial–Lifelike asked twice?"**
   The published Godspeed lists it in both Anthropomorphism and Animacy, and Bartneck et al. say this is expected. We kept
   the 24 published items. In the pilot both copies got the same answer in both blocks; with more data, report the ANT4–ANI4
   agreement as a consistency check.
   *Evidence:* `forms.ts:6-8`, Bartneck et al. 2009.

### Whole team
1. **"Justify the number of participants."** (proposal feedback)
   The proposal's "24 for d = 0.5" was wrong: a paired design needs 34. We couldn't reach that by the deadline, so we used
   a date-based stopping rule (18–21 Dec, aim ≥ 12) and report effect sizes with CIs. At N = 12 we can detect only
   d_z ≥ 0.89.
   *Evidence:* `docs/00-course-requirements.md` item 3, `docs/04-study-protocol.md` §Participants, `power.py`.
2. **"What is new compared with related work?"**
   Others use gestures to *direct* attention, make pointing legible, or combine pointing with a question (Whitney). We
   compare gesture **alone** vs a verbal question as **confirmation** of a human-chosen referent, interactively.
   See section 1b.
3. **"Admoni et al. found no Godspeed effect of deictic gestures, and Huang et al. found abstract pointing more humanlike.
   Why expect H1?"**
   Their gestures accompanied robot speech; ours replace a confirmation turn and show the robot's understanding. But the
   prior evidence is mixed, so we treat H1 as a test, not a safe bet. Fix the intro wording (section 1).
4. **"What did you change after the pilot, and did you re-run?"**
   P01 became the pilot (16 Dec, decided before any further data). The fixes: the pointing pipeline (shadow mode +
   diagnostics), the error object now taken from the cue, both conditions explain from a neutral pose, the
   manipulation-check wording, and H2 as an estimate. Re-run: `[TEAM: N run 18–21 Dec]`.
   *Evidence:* `docs/04-study-protocol.md` Deviations, `docs/07-corrections-log.md`.
5. **"Why no ROS?"** See 3.5.
6. **"Ethics, given the deception?"**
   Minimal-risk screen study, not reviewed by an ethics committee. Written consent; no audio or video stored (frames are
   processed in memory only); anonymous IDs; the debrief discloses the WoZ and the deliberate errors and asks for consent
   again; data can be withdrawn until 27 Dec.
   *Check before P02:* the app still says "before 13 December" (`forms.ts:80`).
7. **"Main result?"**
   `[TEAM: fill from results.md on real data]`. Read the direction and size with CIs, never "significant".
8. **"Who did what?"**
   The contribution slide and the report must agree. report.tex still credits perception and calibration to Sezai, while
   the planned team split lists Deniz. Settle this before the talk, because each member is questioned on their own part.
