# Improvement log: AI agents and sessions (for the presentation)

We used Claude Code agents as reviewers and as parallel "pivot" sessions after the first participant (P01).
Each entry: why it was started, what it found or changed, where the result is. Humans decided what was merged.
The study data were never generated or edited by an agent (synthetic data only in `data/fake/`, never reported).

| # | Started | Agent / session | Trigger (evidence) | Goal | Result | Merged? |
|---|---|---|---|---|---|---|
| 1 | 16 Dec | Main session (Claude Code) | P01 logs (13 Dec) + instructor's final-project post | Move logs, run `prep.py` + `run_all.py`, read the event timeline, update deadlines | P01 findings in `docs/06-session-notes.md`; docs moved to the 23 Dec / 30 Dec dates | yes |
| 2 | 16 Dec | Reviewer agent (Claude Opus 5.5, high effort, read-only) | Instructor's rubric (docs/00 §Final phase) | General audit: manipulation validity, questionnaires vs published instruments, statistics, perception, logging, ethics, rubric gaps, likely exam questions | → `docs/reviews/2026-12-16-opus-review.md`: 4 blockers, 13 major, 11 minor findings | review only (fixes below) |
| 3 | 16 Dec | Session `perception-fix` (branch `perception-p01-fix`) | P01: pointing 2/10 in-study vs 91 % calibration; 8/10 guesses = right-most slot | Root cause; per-trial pointing diagnostics in the log; robust pointing window; held-out calibration accuracy | Pointing votes on the last stable pointing run (≤ 3 s before SPACE), relaxed hands rejected, frames far from every slot rejected; P01's resting-hand case now gives no prediction (unit test) | yes, `80e1c80` |
| 4 | 16 Dec | Session `procedure-survey` (branch `procedure-survey-p01`) | P01: wizard picked the wrong base object on an error trial; unscripted repair; 7 s first verbal reply | Wizard-panel safeguards, condition-neutral instruction, questionnaire usability, automatic QA warnings in `prep.py` | 14 commits; re-run on P01 the new `prep.py` flags all four pilot problems automatically | yes, `bdc0f29` |
| 5 | 16 Dec | Session `qa-prep` (branch `qa-prep`) | Instructor's Week 1 questions: what did related work do, how were the numbers computed, how was the set-up built | `report/qa-prep.md` (verified related-work table, number provenance, set-up, per-member Q&A) + real-data trial-timeline figure | Huang 2024 checked against the full text (it does not support "pointing = more human-like"; intro fixed); Holladay 2014 + Sauppé 2014 added; 5 most dangerous questions listed | yes, `25dcdd9` |

## How to show this in the talk (suggestion)
One backup slide: "Pilot → corrections → re-run". Left: what P01 revealed (numbers from `docs/06-session-notes.md`). Middle: the parallel fixes (rows 3–5) with the evidence that triggered each. Right: what we re-checked before the next participant (benchmark, `prep.py` warnings, prereg-v1 tag). Say clearly: the agents wrote code and drafts; the team reviewed and decided every merge; no data were generated or changed.

## Corrections after the pilot (P01) and the review — what changed and why
Presentation-ready: one row per fix. "Evidence" is what triggered it; numbers come from the P01 log or the review file.

| # | Problem (evidence) | Fix | Who | Commit / branch |
|---|---|---|---|---|
| C1 | Protocol never frozen; P01 ran before `prereg-v1`; slides already claimed pre-registration (review blocker) | P01 classified as the pilot, not analysed; pre-freeze fixes listed in the Deviations log; slides say "frozen after the pilot" | main session | `b9ab336`, `216e695` |
| C2 | Deictic robot kept looking + pointing at the object through the whole explanation, Verbal robot looked at the participant → conditions differed beyond the confirmation (review major) | Both conditions reset to the neutral pose as the explanation starts; trial length still identical (unit test) | main session | `c3f3bca` |
| C3 | P01 verbal error trial: wizard pressed pulley instead of gear → deliberate error landed 2 slots away | Error object = neighbour of the **cued** object (unit test with the P01 mis-key) | main session | `c3f3bca` |
| C4 | An objection ("no") during the gesture or the verbal question was ignored (review minor) | `N` also counts during the confirmation; ignored while the robot asks "which one?" (unit test) | main session | `c3f3bca` |
| C5 | H2 "deictic is faster" cannot fail: deictic latency is fixed at ≈ 4.2 s (P01 SD 0.07 s) | H2 reframed as an estimate of the verbal turn's time cost (Δ s with CI, reply-time distribution, sensitivity without trial 1 / repairs) | main session | `b9ab336`, `35b9dfa` |
| C6 | Manipulation-check option "It said the object's name" was also true in Deictic (every explanation starts with the name) | Reworded: "Before explaining, how did the robot check which object you meant?" asked a question / looked and pointed / both / didn't notice | main session (protocol, analysis) + `procedure-survey` (app) | `b9ab336`, `35b9dfa`, merged `bdc0f29` |
| C7 | Small-N statistics: percentile bootstrap CI under-covers (collapses at n = 1), zero differences silently dropped, α negative on test data, pilot not excluded, an un-registered "incomplete session" exclusion | t-based CIs, effective n, pooled α (n.a. < 10 rows), `PILOT = {P01}`, pairwise missing data, Holm keeps NaN, manipulation rate before exclusions | main session | `35b9dfa` |
| C8 | An undetected deictic error can lower deictic ratings; the blocking verbal robot can't make that error (review major) | Pre-registered H1 sensitivity analysis without undetected deictic errors | main session | `b9ab336`, `35b9dfa` |
| C9 | Instructor's question "success rate?": no test against chance; ground truth = wizard key, never checked | In-study accuracy vs 1/5 chance (binomial); wizard-vs-cue agreement reported | main session | `35b9dfa` |
| C10 | Withdrawal deadline "13 Dec" already expired for new participants (review blocker) | Moved to 27 Dec; debrief asks for consent again after disclosing WoZ + deliberate errors | main session (protocol) + `procedure-survey` (consent, debrief, app) | `b9ab336`, merged `bdc0f29` |
| C11 | Team student numbers in `docs/00` (instructor: no personal data in any file) | Removed | main session | `2865f5f` |
| C12 | Report/slides over-claimed "perception first, WoZ fallback": perception never changes what the robot does | Described honestly as **shadow mode** | main session | `2865f5f`, `216e695` |
| C13 | Slides: no pilot slide, no proposal-feedback slide, unequal speaker times (N 3:40, S 3:30, D 2:50), video only 0:50 | Two new slides; 3 × 3:20; video 1:00–1:20 | main session | `216e695` |
| C14 | Report ethics line omitted "not reviewed by an ethics committee"; sample-size text assumed N = 5 | Fixed; date-based stopping rule (18–21 Dec) + sensitivity table (MDE d_z 1.68 / 1.16 / 0.89 / 0.75 at N 5 / 8 / 12 / 16) | main session | `2865f5f`, `b9ab336` |
| C15 | Survey shows Artificial–Lifelike twice (Sezai's question) | Kept: the original Godspeed has it in both Anthropomorphism and Animacy; P01 answered both copies identically | decision, no code change | — |
| C16 | Pointing at chance in-study (2/10; 8/10 = right-most slot, vote share 1.0) | Per-trial diagnostics, robust pointing window, rejection distance, held-out calibration accuracy | `perception-fix` | merged `80e1c80` (46de177, bf6a7f9) |
| C17 | Wizard slips, 7 s first verbal reply, RTLX wording shortened, missing wizard ID / pointing hand, wall-clock times + gender in public data | Wizard warnings, condition-neutral instruction, official TLX wording, new fields, privacy in `prep.py`, QA warnings | `procedure-survey` | merged `bdc0f29` (14 commits) |

| C18 | Report intro claimed "gaze and pointing make interactions feel more human-like"; the checked papers don't support it (Huang 2024 found *abstract* pointing more humanlike; Admoni 2016 no Godspeed effect) | Intro rewritten to what the evidence shows | `qa-prep` finding, main session | `8bb93a2` |
| C19 | Docs printed MDE d_z 1.69 at N = 5; nobody could reproduce it | `power.py` prints the sensitivity table (1.68 / 1.16 / 0.89 / 0.75) | main session | `8bb93a2` |
| C20 | Quality problems in P01 were found by hand, days later | `prep.py` prints per-session warnings (target ≠ cue, unscripted "no", slow first reply, pointing stuck on one slot); on P01 it flags all four | `procedure-survey` | `bdc0f29` |
| C21 | The pilot log was only on one laptop, so nobody could re-check the P01 numbers | Anonymized P01 log published in `data/anonymized/` (consent allows it; private fields checked). Re-check: pointing named the right-most slot on 10/10 trials; the 2 hits are the 2 trials where that was the target | main session, 22 Dec | this commit |
| C22 | 22 Dec: five new sessions (P51–P55) arrived after the v2 slides; D01 renamed to P11 | Re-ran `run_all.py` (N = 10, P01 excluded) and updated every result on the slides (`report/slides/Group05_Slides_v3.pptx`). Ratings now show no clear difference (human-likeness Δ −0.02, intelligence −0.12); 7 of 10 prefer the asking robot; asking costs 3.3 s | main session | not a git repo here |
| C23 | Report still held red placeholders, said "N = 5" and claimed a `prereg-v1` freeze; no such tag was found on GitHub | `report/report.tex` filled from `results.md` (N = 10), figures regenerated, freeze claim replaced by the dated deviations list, H1 reported as not supported | main session | not a git repo here |

**Demo for the talk:** run `python analysis/prep.py` on the pilot log: it prints the four P01 warnings in one second. That is the "corrections" story in one screen.

**Still open (human):** pointing benchmark with 3 people (Thu 17; check how many pointing frames the 3-SD rejection drops, else `?rej=5`) · `git tag prereg-v1` before P02 · demo video · port the report to the course LaTeX template · agree the contribution statement (perception listed under Deniz in CLAUDE.md, under Sezai in the report draft).

