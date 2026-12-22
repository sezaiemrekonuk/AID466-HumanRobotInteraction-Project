# AID466 plan — final phase (presentation Wed 23 Dec, report Wed 30 Dec)

## New schedule (16 Dec, after the instructor's final-project post; rules in docs/00 §Final phase)
Owners: **D** = Deniz · **N** = Nihat · **S** = Sezai · **ALL**.
- [x] Wed 16: P01 (run 13 Dec) moved to `data/raw/`, checked and analysed → findings in `docs/06-session-notes.md`.
- [ ] **ALL** Wed 16: attend the full Week 1 session (+1 pt); note every question the instructor asks (feeds `report/qa-prep.md`).
- [ ] **S** Wed 16: decide P01 = pilot or study data (see docs/06); download the LaTeX report template + Beamer example from Piazza into `report/template/`.
- [ ] **S** Thu 17: merge the perception fix (per-trial feature logging + robust pointing window), re-check with `?simcam=1` and a real camera.
- [ ] **D** Thu 17: pointing benchmark P81–P83 (`?bench=1`) on the session laptop, at the study distance → success rate for the instructor's question.
- [ ] **ALL** Thu 17: `git tag prereg-v1 && git push --tags` before the next real participant; Deviations log updated.
- [ ] **D** Book participants Fri 18 – Mon 21 (aim ≥ 12 = 3 per sequence; stop on Mon 21 whatever N is: a date-based stopping rule, decided before seeing results).
- [ ] **ALL** Fri 18 – Mon 21: sessions (experimenter / wizard / tech monitor), `python analysis/prep.py` after each day, read its warnings.
- [ ] **N** By Mon 21: demo video (Group 5 checklist in docs/00), 1–2 min MP4 + ≤ 5 min version; team member as participant.
- [ ] **S** Tue 22: `run_all.py` on real data → slides (contribution slide, pilot → corrections → re-run, ROS justification, backup Q&A slides) → rehearse 3 × 3:20 with a timer.
- [ ] **ALL** Wed 23: present (slot 7); slides + MP4 on USB + second device; write down every question and comment verbatim.
- [ ] **S** Thu 24 – Tue 29: report on the course template (≤ 8 pages) incl. Response to Presentation Feedback; contribution statement = contribution slide.
- [ ] **S** Wed 30 (aim Tue 29): upload Group05_Report.pdf, Group05_Slides, Group05_Code.zip (or GitHub link), Group05_Video.mp4 (or Drive link).

---
# Earlier plan (kept for reference)

## Sat 12 Dec — readiness pass
- [x] Merged PR #1 (calibration/perception hardening); TTS watchdog; camera loads during consent; per-run backups.
- [x] Wizard on a second device (phone/laptop, same Wi-Fi, via `npm run dev`); panel buttons, next-step hints, error-trial notice.
- [x] End-to-end check with simulated camera (`?simcam=1`) in both browsers + real MediaPipe load with Chrome's fake camera; analysis run on app-made logs.
- [ ] **ALL** Tonight: pilot with friends (test PIDs P93–P96, roles rotated) → `git tag prereg-v1 && git push --tags`
- [ ] **ALL** Sun 13: benchmark P81–P83 → P01–P05 → `prep.py` → `run_all.py` → report/slides → HADİ before 23:59

## Revised schedule (7 Dec) — N = 5, deadline unchanged
Code is done (app + wizard + perception + questionnaires + analysis). Remaining work is human: see the checklist below.
- [ ] **S** Mon 7 / Tue 8: 1 pilot (non-team, not analysed) → fix blockers → `git tag prereg-v1 && git push --tags`
- [ ] **D** Book 5 participants (Tue 8 – Thu 10), 30 min slots, same room/laptop/webcam
- [ ] **D** Benchmark: 3 people × `?bench=1` (≈2 min each)
- [ ] **ALL** Run P01–P05 (experimenter / wizard / tech monitor), `python analysis/prep.py` after each day
- [ ] **N** Record demo video with `?cursor=1` (+ wizard panel; shot list in materials/scripts.md), edit to 60–90 s, upload unlisted
- [ ] **S** Fri 11: `python analysis/run_all.py` on real data → report (pilot/feasibility framing) + slides
- [ ] **S** Sun 13: upload to HADİ before 23:59

Original plan (kept for reference):

Today: **Wed 2 Dec**. Due: **Sun 13 Dec 23:59** (report + slides + video link). Presentations from 14 Dec.
Owners: **D** = Deniz · **N** = Nihat · **S** = Sezai · **ALL**.

## Scope tiers (cut from the bottom if behind)
1. **Must:** browser sim with both conditions (WoZ-driven), logging, in-app questionnaires, ≥ 16 participants, analysis, report + video + slides.
2. **Should:** MediaPipe pointing logged on every trial + pre-study accuracy benchmark (this answers the instructor's feedback, so treat it as near-must).
3. **Could:** error trials (RQ3), TIAGo URDF model, ROS 2 bridge, perception-driven demo mode.

## Wed 2 Dec — kickoff
- [ ] **S** Create a GitHub repo (private for now) from this folder, add D and N.
- [x] **S** git init, .gitignore, scaffold `app/` (Vite + TS + three.js) and `analysis/`, README skeleton.

## Thu 3 Dec — build day 1
- [x] **S** Scene: room, table, object sets S1/S2/practice at fixed positions; humanoid robot with head (eyes), arm; `gazeAt`, `pointAt`, `think`, `resetPose` with fixed durations.
- [x] **S** Dialogue state machine (both conditions + repair), wizard panel, BroadcastChannel, event logger (schema in 03), session config (PID → sequence + trial order).
- [x] **S** MediaPipe HandLandmarker prototype: fingertip → calibrated screen point → object hit; calibration screen.
- [x] **S** Decide: error trials ON/OFF; final object names + explanations (equal length); study language (default English).

## Fri 4 Dec — build day 2 + materials
- [x] **S** In-app questionnaires (Godspeed 24, RTLX 6, manipulation check, final preference, demographics), consent/debrief screens.
- [x] **S** TTS with a fixed voice and rate; `onstart`/`onend` events logged.
- [x] **S** `materials/`: consent form, debrief text, experimenter script, wizard script, recruitment message.
- [x] **S** `analysis/` pipeline tested on `data/fake/` (clearly marked): load → metrics → stats → figures → `results.md`.
- [x] **S** Pointing benchmark protocol + script (`?bench=1` mode; analysed in `analysis/run_all.py`).
- [ ] **S** Print the consent forms and debrief sheets (`materials/`).

## Sat 5 Dec — benchmark, pilot, freeze
- [ ] **D** Benchmark: ≥ 3 people × 5 targets × 10 points → accuracy, confusion matrix.
- [ ] **ALL** Pilot with 2–3 non-team people (data not analysed). Measure wizard reaction time and session length; fix bugs.
- [ ] **S** Freeze the protocol: update 04 → `git tag prereg-v1` (optionally upload to osf.io).
- [ ] **D** Recruitment: book 24 slots, Sun–Wed, ~30 min each (6/day), quiet room, same laptop and webcam position.

## Sun 6 – Wed 9 Dec — data collection
- [ ] **ALL** Run sessions (rotate roles: experimenter / wizard / tech monitor; keep the same wizard if possible). Target 24, minimum 16.
- [ ] **S** After each day: copy the logs to `data/raw/`, run the anonymization + sanity check (`analysis/check_session.py`), back up.
- [ ] **N** Record demo video footage with a team member as the "participant" (both conditions + `?cursor=1` overlay incl. a WoZ fallback moment + wizard panel).
- [x] **S** Draft the report sections that don't need results (intro, system, method) in `report/`.

## Thu 10 Dec — analysis
- [ ] **S** `run_all.py` on real data → descriptives, H1a/H1b (Holm), H2, manipulation check, pointing accuracy, exploratory; figures; `report/results.md`.
- [ ] **ALL** Cross-check: someone who didn't write the script re-runs it and spot-checks 2 participants by hand.
- [ ] **N** Edit the video (60–90 s, ≤ 50 MB) → upload (unlisted) → link.

## Fri 11 Dec — writing
- [ ] **S** Results + discussion + limitations; graphical abstract; contributions; links. Fit 3 pages.
- [ ] **D + N** Slides (9 slides, ≤ 10 MB, video as a link/GIF). Rehearse once (10:00 min).

## Sat 12 Dec — polish
- [ ] **ALL** Read the report end to end; check every number against `results.md`; check the page count; references; PDF export.
- [ ] Final consistency check: report vs protocol vs code (deviations listed); README lets someone replicate.
- [ ] **S** Make the repo public (or share the link), with anonymized data only.

## Sun 13 Dec — submit (buffer day)
- [ ] **S** Upload report PDF + slides to HADİ **before 23:59** (aim for the afternoon). Download the upload back to check it.

## Mon 14 Dec → presentations (10 min). Rehearse with a timer.
