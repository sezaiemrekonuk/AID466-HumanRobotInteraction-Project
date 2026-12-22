# Session notes (data-quality log)

One entry per real session: what went right, what went wrong, what we changed. Facts come from the logs
(`analysis/prep.py`, `analysis/run_all.py`, the event timeline). No names, no free text, no demographics here.

## P01 — Sun 13 Dec 2026, 18:31–18:56 local (analysed 16 Dec)
Sequence AB-S1 (Verbal · S1 first, then Deictic · S2). Windows laptop, Chrome, GPU hand tracker, voice "Google US English".
Not covered by a protocol freeze: no `prereg-v1` tag, no pilot or benchmark logs existed before this session.

**Went well**
- Complete session: consent → calibration → practice (2) → 5 + 5 trials → 3 questionnaires → final page, 24.3 min, no aborted trials, no crash.
- Manipulation check correct in both blocks.
- Timing matches the design. Deictic query→explanation 4.16–4.32 s (designed 2.0 s think + 0.8 s gesture + 1.0 s hold = 3.8 s, + 0.3–0.5 s TTS start).
  Verbal 6.1–11.2 s (the extra turn: the participant's reply).
- Both error trials (trial 4) were detected and repaired.

**Went wrong**
1. **Pointing estimate failed in the study.** Calibration training accuracy 91 %, but in-study 2/10 correct (chance = 20 %).
   8/10 predictions were the right-most slot (valve in S1, compass in S2) with vote share 1.0; the practice trial too (ball, 1.0).
   Perception used on 0/10 trials → **WoZ fallback 10/10** (low confidence 2, confident but wrong 8).
   Participants never saw this (the robot always acts on the wizard-verified target), so the Godspeed blocks ran as designed.
   *Likely cause (hypothesis, not yet verified):* the vote uses the last 1 s before SPACE, and SPACE comes at the end of the question,
   when the hand is often already lowered; the "index extended" check (tip > 1.03 × PIP distance from the wrist) also accepts a relaxed
   hand, so a resting right hand lands on the right-most slot. The log has no per-trial pointing features, so this cannot be confirmed
   from P01. Calibration accuracy is measured on the same frames the centroids came from (resubstitution), so it overstates in-study accuracy.
2. **Verbal error trial off by one slot.** The wizard selected pulley while the cue was gear (key 2 instead of 1), so the robot's
   deliberate "wrong" object (spring) was two slots from the intended gear. The participant still said no; the repair ended on gear.
3. **Unscripted repair on a normal trial.** Verbal trial 2 (spring): after "yes" and during the explanation, a `REPLY_NO` was logged
   (participant objection or a mis-key), so the robot repaired a correct confirmation. Latency for H2 uses the first explanation start, so it is unaffected.
4. First verbal trial: the reply came 7.1 s after the robot's question (later normal trials 2.1–4.2 s). The participant seemed unsure that an
   answer was expected: check the experimenter instruction is condition-neutral but says "the robot may ask you something; answer it".
5. Questionnaire 1 took 8.0 min, questionnaire 2 2.8 min (same items). First-time learning; no action.

**Numbers (N = 1, descriptive only, not a result):** Godspeed Anthropomorphism V 3.00 / D 2.80, Perceived Intelligence 3.80 / 3.80,
RTLX 13.3 / 5.8, mean normal-trial latency 7.96 s / 4.25 s, preference Look & point.

**Decision (16 Dec): P01 = pilot, not analysed.** Procedural reasons, decided before any further data: protocol not yet frozen;
pointing pipeline, wizard procedure, explanation pose and manipulation check all changed after it (Deviations log, `04-study-protocol.md`).
Corrections and commits: `docs/07-corrections-log.md` §Corrections after the pilot.

**Published 22 Dec:** `data/anonymized/P01_session.json` (no wall-clock times, free text, gender or browser string; the consent sheet
signed on 13 Dec allows public sharing). Re-running `prep.py` on the raw log reproduces the file byte for byte. `run_all.py` excludes P01
(`PILOT`), so the analysed human N is **0** until P02.
Re-check of the pointing failure: the estimate named the right-most slot on **10/10** trials. The two "correct" trials are exactly the two whose
target was the right-most object (vote share 0.39 and 0.22), so the 2/10 is a constant answer hitting by position, not a weak signal.
