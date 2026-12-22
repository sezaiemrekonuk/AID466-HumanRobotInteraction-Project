# Slides — 11 slides, 10 min, 3 speakers × 3:20 (N: 1,2,4,5 · S: 3,6,6b,7 · D: 8,8b,9) (≤ 10 MB; link the video, don't embed it)

Red `[…]` = fill from `report/figures/results.md` (real data only). Speakers: **S** = Sezai, **D** = Deniz, **N** = Nihat (swap as you like).

---
### 1. Title (N · 0:20)
**Deictic Gesture vs. Verbal Confirmation for Resolving "This One" in HRI — a pilot study**
Group 5 · Deniz Güran · Sezai Emre Konuk · Nihat Guliyev. Visual: graphical abstract (top half).
> Notes: "When you point and say *this one*, how should a robot show what it understood — by asking, or by pointing back? We tested both with 5 people. In one sentence: [finding]."

### 2. Problem + closest work (N · 0:50)
- "This one" is ambiguous; a wrong guess = a confident answer about the wrong thing.
- Robot must *confirm* before acting. Two ways: ask ("Do you mean the gear?") or show (look + point).
- Prior work: gaze/pointing feels more human-like (Maniscalco 2024; Huang 2024) — but used to *direct* attention, not to *confirm* understanding.
> Notes: stress the gap — gesture as a confirmation backchannel.

### 3. Research questions & hypotheses (S · 0:40)
- RQ1 → **H1a** Anthropomorphism, **H1b** Perceived Intelligence: Deictic > Verbal (Godspeed).
- RQ2 → **H2** (estimate): how many seconds does the extra verbal turn cost? Deictic latency is fixed by design.
- RQ3 (exploratory): wrong-object trials — who catches the error?
- Trade-off: verbal **blocks** until you answer; deictic **proceeds unless interrupted**.
> Notes: H2 cannot fail by design, so we report it as an estimate, not a test; we say so up front.

### 4. System + how the robot is controlled (N · 0:50)
Diagram: participant ↔ webcam (MediaPipe hand → nearest-centroid pointing classifier) → logs; wizard panel → state machine → robot (three.js) + TTS.
- Browser sim (no robot available; exact timing). Identical robot, voice, 2.0 s "thinking", equal-length explanations — only the confirmation differs.
- Control: wizard panel → trial state machine → robot animations + TTS (no ROS: browser-only, exact timing, no robot available). Perception runs in **shadow mode**: the robot always acts on the wizard-verified target; every trial logs whether perception alone would have been confident and right → WoZ fallback rate. Wizard also marks end of question and yes/no.
- Changes from proposal: browser sim instead of Gazebo; hand pointing instead of eye gaze; corrected power analysis; consent-based ethics.

### 5. Demo video (N · 1:20, video 1:00–1:20)
Video link + 1 GIF/screenshot pair (verbal / deictic). [video URL]
> Notes: narrate one verbal trial, one deictic trial, the pointing overlay (green ✓ = perception used), one WoZ fallback (orange label + wizard panel).

### 6. Method (S · 1:00)
- Within-subjects, 2 blocks × 5 trials; order × object set counterbalanced (4 sequences); random trial order.
- N = [ ] ([age], [fields], robot experience [median]/5). Consent → calibration → practice → block → questionnaire ×2 → preference → debrief (WoZ + deliberate errors disclosed).
- Measures: Godspeed (24 items), RTLX, manipulation check, latency from logs, preference.
- Protocol frozen after the pilot (tag `prereg-v1`, [date]); deviations listed in the repo.
- **Why this N:** date-based stopping rule (all sessions 18–21 Dec), decided before data; within-subjects = both conditions per person.
- **Power:** d_z = 0.5 needs N = 34 (≈ 36 for Wilcoxon). Smallest detectable d_z at 80 %: 1.16 (N 8), 0.89 (N 12) → descriptive: effect sizes + CIs.

### 6b. Pilot → corrections → re-run (S · 0:50)  *(new, rubric P3/R3)*
Table from `docs/07-corrections-log.md` + `docs/06-session-notes.md`: what the pilot (P01, 13 Dec, not analysed) showed → what we changed → re-run.
- Pointing at chance in-study (2/10, WoZ fallback 10/10) → per-trial diagnostics + robust pointing window, re-benchmarked.
- Wizard mis-key moved an error trial → error object from the cue, wizard warning.
- Deictic robot kept pointing while explaining → both explain from the neutral pose.
- Manipulation-check option true in both conditions → reworded.
> Notes: say the review was partly done with AI agents; humans decided every change; no data generated or edited.

### 7. Results — perception of the robot (S · 0:50)
Visual: `primary.png` (paired dots).
- Manipulation check: [x/10] correct.
- Anthropomorphism: Δ = [ ] [CI], r = [ ], d_z = [ ].
- Perceived Intelligence: Δ = [ ] [CI], r = [ ], d_z = [ ].
- Preference: [k/5] look & point.
> Notes: read effect sizes and CIs, not p. "Direction is [..], CIs are wide — consistent with [..]."

### 8. Results — fluidity & pointing (D · 1:20)
Visual: latency box plot + confusion matrix (`confusion_benchmark.png`) + `trial_timeline.png` (how latency is measured).
- Time cost of the verbal turn: Δ = [ ] s [95 % CI]; verbal reply time median [ ] s.
- Error trials: detected [x/5] verbal vs [y/5] deictic.
- **Pointing accuracy** (answers the proposal feedback): benchmark [ ]% (3 people × 50 points), in-study [ ]%; most confused: neighbouring objects [ ].
- **WoZ fallback needed:** [ ]% of trials (no hand [ ]%, low confidence [ ]%, wrong [ ]%).

### 8b. Response to the proposal feedback (D · 0:40)  *(new, must-present)*
- "Did you check the success rate?" → benchmark [ ]% and in-study [ ]% vs 20 % chance; WoZ fallback [ ]%.
- "How many participants?" → proposal's N = 24 was wrong (needs 34); our N and its sensitivity (slide 6).
- "Provide PDF" → report and slides as PDF.

### 9. Discussion, limitations, contributions (D · 1:20)
- Takeaway: [ ]. Design guideline: gesture by default, verbal when perception confidence is low.
- Limitations: small N (inconclusive ≠ no effect); an undetected deictic error can lower deictic ratings (sensitivity analysis); students, mostly CS/AI; on-screen sim, one short session (novelty); wizard reaction time only in Verbal latency; order not fully balanced.
- Next: N ≥ 34, physical robot, perception-driven (no wizard) condition.
- Contributions: S — [ ]; D — [ ]; N — [ ]. Code: [repo URL].

---
## Likely questions (short answers)
1. **Why so few participants? Can you conclude anything?** Date-based stopping rule set before data; we report effect sizes + CIs, nothing confirmatory. Power analysis: N = 34 for d_z = 0.5; smallest detectable d_z at our N on slide 6.
2. **Isn't H2 trivially true?** Yes — deictic latency is fixed (≈ 4.2 s). So we report H2 as an estimate of the verbal turn's cost (Δ in s with CI, reply times), not a test.
3. **What did the wizard control, and is that a confound?** End of question, true target, yes/no. Same wizard script in both conditions; wizard key latency enters only Verbal latency (stated as a limitation).
4. **Did you check the success rate of the pointing estimation? How often was the WoZ fallback needed?** Benchmark [ ]%, in-study [ ]% against wizard ground truth, confusion matrix; fallback on [ ]% of trials, logged per trial with the reason. Perception runs in shadow mode (the robot always uses the wizard-verified target), so perception errors never reached participants.
5. **Why a simulated robot?** No physical robot; the browser gives exact timing control; the question is about interaction design. Limitation: generalisation to physical robots.
6. **Why within-subjects, and how did you handle order effects?** Less noise with few people; order × set counterbalanced; order check reported.
7. **Ethics, given deception?** Minimal-risk course study: written consent, no audio/video stored, anonymous IDs, full debrief of WoZ and deliberate errors, right to withdraw.
8. **Did participants notice the manipulation?** Manipulation check: [x/10] blocks correct; exclusion rule pre-registered.
9. **Why is Artificial–Lifelike asked twice?** The original Godspeed lists it in both Anthropomorphism and Animacy; we kept all 24 published items.
10. **Why did you drop the pilot participant?** Pre-registered: pilots are never analysed; P01 ran before the freeze and exposed 4 procedural problems (slide 6b). Decided before any further data.
