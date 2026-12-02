# AID466 plan — 11 days to submission

Today: **Wed 2 Dec**. Due: **Sun 13 Dec 23:59** (report + slides + video link). Presentations from 14 Dec.
Owners: **D** = Deniz · **N** = Nihat · **S** = Sezai · **AGENT** = Claude Code · **ALL**.

## Scope tiers (cut from the bottom if behind)
1. **Must:** browser sim with both conditions (WoZ-driven), logging, in-app questionnaires, ≥ 16 participants, analysis, report + video + slides.
2. **Should:** MediaPipe pointing logged on every trial + pre-study accuracy benchmark (this answers the instructor's feedback, so treat it as near-must).
3. **Could:** error trials (RQ3), TIAGo URDF model, ROS 2 bridge, perception-driven demo mode.

## Wed 2 Dec — kickoff
- [x] **S** Create a GitHub repo (private for now) from this folder, add D and N.
- [x] **AGENT** git init, .gitignore, scaffold `app/` (Vite + TS + three.js) and `analysis/`, README skeleton.

## Thu 3 Dec — build day 1
- [x] **N + AGENT** Scene: room, table, object sets S1/S2/practice at fixed positions; humanoid robot with head (eyes), arm; `gazeAt`, `pointAt`, `think`, `resetPose` with fixed durations.
- [ ] **S + AGENT** Dialogue state machine (both conditions + repair), wizard panel, BroadcastChannel, event logger (schema in 03), session config (PID → sequence + trial order).
- [x] **D + AGENT** MediaPipe HandLandmarker prototype: fingertip → calibrated screen point → object hit; calibration screen.
- [ ] **ALL** Decide: error trials ON/OFF; final object names + explanations (equal length); study language (default English).

## Fri 4 Dec — build day 2 + materials
- [x] **AGENT** In-app questionnaires (Godspeed 24, RTLX 6, manipulation check, final preference, demographics), consent/debrief screens.
- [ ] **AGENT** TTS with a fixed voice and rate; `onstart`/`onend` events logged.
- [ ] **AGENT** `materials/`: consent form, debrief text, experimenter script, wizard script, recruitment message.
- [ ] **AGENT** `analysis/` pipeline tested on `data/fake/` (clearly marked): load → metrics → stats → figures → `results.md`.
- [ ] **D** Pointing benchmark protocol + script (`analysis/benchmark.py`).
- [ ] **S** Print the consent forms and debrief sheets (`materials/`).

## Sat 5 Dec — benchmark, pilot, freeze
- [ ] **D** Benchmark: ≥ 3 people × 5 targets × 10 points → accuracy, confusion matrix.
- [ ] **ALL** Pilot with 2–3 non-team people (data not analysed). Measure wizard reaction time and session length; fix bugs.
- [ ] **S** Freeze the protocol: update 04 → `git tag prereg-v1` (optionally upload to osf.io).
- [ ] **D** Recruitment: book 24 slots, Sun–Wed, ~30 min each (6/day), quiet room, same laptop and webcam position.

## Sun 6 – Wed 9 Dec — data collection
- [ ] **ALL** Run sessions (rotate roles: experimenter / wizard / tech monitor; keep the same wizard if possible). Target 24, minimum 16.
- [ ] **S** After each day: copy the logs to `data/raw/`, run the anonymization + sanity check (`analysis/check_session.py`), back up.
- [ ] **N** Record demo video footage with a team member as the "participant" (both conditions + demoMode perception overlay + wizard panel).
- [ ] **AGENT** Draft the report sections that don't need results (intro, system, method) in `report/`.

## Thu 10 Dec — analysis
- [ ] **S + AGENT** `run_all.py` on real data → descriptives, H1a/H1b (Holm), H2, manipulation check, pointing accuracy, exploratory; figures; `report/results.md`.
- [ ] **ALL** Cross-check: someone who didn't write the script re-runs it and spot-checks 2 participants by hand.
- [ ] **N** Edit the video (60–90 s, ≤ 50 MB) → upload (unlisted) → link.

## Fri 11 Dec — writing
- [ ] **S + AGENT** Results + discussion + limitations; graphical abstract; contributions; links. Fit 3 pages.
- [ ] **D + N** Slides (9 slides, ≤ 10 MB, video as a link/GIF). Rehearse once (10:00 min).

## Sat 12 Dec — polish
- [ ] **ALL** Read the report end to end; check every number against `results.md`; check the page count; references; PDF export.
- [ ] **AGENT** Final consistency check: report vs protocol vs code (deviations listed); README lets someone replicate.
- [ ] **S** Make the repo public (or share the link), with anonymized data only.

## Sun 13 Dec — submit (buffer day)
- [ ] **S** Upload report PDF + slides to HADİ **before 23:59** (aim for the afternoon). Download the upload back to check it.

## Mon 14 Dec → presentations (10 min). Rehearse with a timer.
