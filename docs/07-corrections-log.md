# Corrections after the pilot (P01) and the review — what changed and why
Presentation-ready: one row per fix. "Evidence" is what triggered it; numbers come from the P01 log or the internal review.

| # | Problem (evidence) | Fix | Commit / branch |
|---|---|---|---|
| C1 | Protocol never frozen; P01 ran before `prereg-v1`; slides already claimed pre-registration (review blocker) | P01 classified as the pilot, not analysed; pre-freeze fixes listed in the Deviations log; slides say "frozen after the pilot" | `b9ab336`, `216e695` |
| C2 | Deictic robot kept looking + pointing at the object through the whole explanation, Verbal robot looked at the participant → conditions differed beyond the confirmation (review major) | Both conditions reset to the neutral pose as the explanation starts; trial length still identical (unit test) | `c3f3bca` |
| C3 | P01 verbal error trial: wizard pressed pulley instead of gear → deliberate error landed 2 slots away | Error object = neighbour of the **cued** object (unit test with the P01 mis-key) | `c3f3bca` |
| C4 | An objection ("no") during the gesture or the verbal question was ignored (review minor) | `N` also counts during the confirmation; ignored while the robot asks "which one?" (unit test) | `c3f3bca` |
| C5 | H2 "deictic is faster" cannot fail: deictic latency is fixed at ≈ 4.2 s (P01 SD 0.07 s) | H2 reframed as an estimate of the verbal turn's time cost (Δ s with CI, reply-time distribution, sensitivity without trial 1 / repairs) | `b9ab336`, `35b9dfa` |
| C6 | Manipulation-check option "It said the object's name" was also true in Deictic (every explanation starts with the name) | Reworded: "Before explaining, how did the robot check which object you meant?" asked a question / looked and pointed / both / didn't notice | `b9ab336`, `35b9dfa`, merged `bdc0f29` |
| C7 | Small-N statistics: percentile bootstrap CI under-covers (collapses at n = 1), zero differences silently dropped, α negative on test data, pilot not excluded, an un-registered "incomplete session" exclusion | t-based CIs, effective n, pooled α (n.a. < 10 rows), `PILOT = {P01}`, pairwise missing data, Holm keeps NaN, manipulation rate before exclusions | `35b9dfa` |
| C8 | An undetected deictic error can lower deictic ratings; the blocking verbal robot can't make that error (review major) | Pre-registered H1 sensitivity analysis without undetected deictic errors | `b9ab336`, `35b9dfa` |
| C9 | Instructor's question "success rate?": no test against chance; ground truth = wizard key, never checked | In-study accuracy vs 1/5 chance (binomial); wizard-vs-cue agreement reported | `35b9dfa` |
| C10 | Withdrawal deadline "13 Dec" already expired for new participants (review blocker) | Moved to 27 Dec; debrief asks for consent again after disclosing WoZ + deliberate errors | `b9ab336`, merged `bdc0f29` |
| C11 | Team student numbers in `docs/00` (instructor: no personal data in any file) | Removed | `2865f5f` |
| C12 | Report/slides over-claimed "perception first, WoZ fallback": perception never changes what the robot does | Described honestly as **shadow mode** | `2865f5f`, `216e695` |
| C13 | Slides: no pilot slide, no proposal-feedback slide, unequal speaker times (N 3:40, S 3:30, D 2:50), video only 0:50 | Two new slides; 3 × 3:20; video 1:00–1:20 | `216e695` |
| C14 | Report ethics line omitted "not reviewed by an ethics committee"; sample-size text assumed N = 5 | Fixed; date-based stopping rule (18–21 Dec) + sensitivity table (MDE d_z 1.68 / 1.16 / 0.89 / 0.75 at N 5 / 8 / 12 / 16) | `2865f5f`, `b9ab336` |
| C15 | Survey shows Artificial–Lifelike twice (Sezai's question) | Kept: the original Godspeed has it in both Anthropomorphism and Animacy; P01 answered both copies identically | — |
| C16 | Pointing at chance in-study (2/10; 8/10 = right-most slot, vote share 1.0) | Per-trial diagnostics, robust pointing window, rejection distance, held-out calibration accuracy | merged `80e1c80` (46de177, bf6a7f9) |
| C17 | Wizard slips, 7 s first verbal reply, RTLX wording shortened, missing wizard ID / pointing hand, wall-clock times + gender in public data | Wizard warnings, condition-neutral instruction, official TLX wording, new fields, privacy in `prep.py`, QA warnings | merged `bdc0f29` (14 commits) |

| C18 | Report intro claimed "gaze and pointing make interactions feel more human-like"; the checked papers don't support it (Huang 2024 found *abstract* pointing more humanlike; Admoni 2016 no Godspeed effect) | Intro rewritten to what the evidence shows | `8bb93a2` |
| C19 | Docs printed MDE d_z 1.69 at N = 5; nobody could reproduce it | `power.py` prints the sensitivity table (1.68 / 1.16 / 0.89 / 0.75) | `8bb93a2` |
| C20 | Quality problems in P01 were found by hand, days later | `prep.py` prints per-session warnings (target ≠ cue, unscripted "no", slow first reply, pointing stuck on one slot); on P01 it flags all four | `bdc0f29` |
| C21 | The pilot log was only on one laptop, so nobody could re-check the P01 numbers | Anonymized P01 log published in `data/anonymized/` (consent allows it; private fields checked). Re-check: pointing named the right-most slot on 10/10 trials; the 2 hits are the 2 trials where that was the target | this commit |
| C22 | 22 Dec: D01 renamed to P11; sessions P81, P82 and P83 added | Re-ran `run_all.py` on the eight participant sessions P11, P21–P24, P81–P83 (N = 8, P01 excluded). Ratings lean towards the asking robot (human-likeness Δ −0.70, intelligence −0.45), not significant after Holm correction; 6 of 8 prefer it; asking costs 3.2 s. Slides (`report/slides/Group05_Slides_v3.pptx`) still show older numbers | this commit |
| C23 | Report still held red placeholders, said "N = 5" and claimed a `prereg-v1` freeze; no such tag was found on GitHub | `report/report.tex` filled from `results.md` (N = 8), figures regenerated, freeze claim replaced by the dated deviations list, H1 reported as not supported | not a git repo here |
| C24 | 23 Dec: P51–P55 confirmed as mock data by the team (already removed in `e150e47`); older slides still used them. Rounding noise broke ties in `paired()` ranks | No result uses P51–P55. Sessions P70 and P71 added (N = 10), differences rounded before ranking, results, figures, `report.tex` and the slides updated | this commit |

**Demo for the talk:** run `python analysis/prep.py` on the pilot log: it prints the four P01 warnings in one second. That is the "corrections" story in one screen.

**Still open (human):** pointing benchmark with 3 people (Thu 17; check how many pointing frames the 3-SD rejection drops, else `?rej=5`) · `git tag prereg-v1` before P02 · demo video · port the report to the course LaTeX template · agree the contribution statement (perception listed under Deniz in the planned team split, under Sezai in the report draft).

