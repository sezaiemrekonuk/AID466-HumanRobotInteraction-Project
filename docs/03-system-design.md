# System design

## What we're building, in one paragraph
A participant sits in front of a screen showing a simulated humanoid robot behind a table with 5 objects. They point at an object with their hand and ask "What does this one do?". The robot has to show which object it thinks was meant before explaining it. In the **Verbal** condition it asks "Do you mean the gear?" and waits for "yes". In the **Deictic** condition it turns its head and points its arm at the object, then starts explaining. We compare how human-like and intelligent the robot seems (Godspeed) and how fluid the exchange is (timings from logs). A webcam hand-tracking module estimates which object the person points at; we measure how often it is right. A hidden experimenter ("wizard") confirms the true target and the speech turns, so the robot always behaves as the condition requires.

## Decision: Path A (browser simulation), with ROS 2 optional
No physical robot is available, and the report and slides are due **13 Dec**.

| | **Path A — browser sim (recommended)** | Path B — ROS 2 + Gazebo (proposal) |
|---|---|---|
| Stack | Vite + TypeScript + three.js, MediaPipe Tasks (JS), Web Speech TTS, all in Chrome | ROS 2 (Docker on macOS), Gazebo, TIAGo model, rosbag |
| Runs on | Any laptop, no install for participants | Heavy; webcam passthrough into Docker on macOS doesn't work; GPU/GUI issues |
| Timing control | Exact (performance.now(), scripted animations) | Harder (sim + ROS latency) |
| Risk in 11 days | Low | High |
| Course link | Lecture 8: simulation vs real; the robot is a research tool | Matches the proposal wording (ROS 2, tf2, rosbag) |

**Use Path A** unless Deniz/Nihat *already* have a working ROS 2 + Gazebo setup with head/arm control by **4 Dec**. Either way, the study logic (conditions, timings, logs) is identical. In the report, a short "Changes from the proposal" note justifies the switch: feasibility on our hardware, precise timing control, and the fact that the research question is about interaction design rather than physics. *Stretch:* load the TIAGo URDF (Apache-2.0, pal-robotics/tiago_robot) into three.js with `urdf-loader`, so the robot is a recognised research platform.

## Architecture (Path A)
```
app/  (Vite + TS, served on localhost)
├── index.html        PARTICIPANT VIEW (fullscreen 3D scene, webcam on, questionnaires)
├── wizard.html       EXPERIMENTER PANEL (second window / external monitor)
└── src/
    ├── scene/        three.js world: room, table, 2 object sets × 5 objects (fixed positions), lighting, camera
    ├── robot/        humanoid: torso, head (pan/tilt + eyes = visible gaze), right arm (shoulder 2-DOF + elbow) + animations
    │                 gazeAt(obj), pointAt(obj), idle(), think(), resetPose()   (fixed durations)
    ├── perception/   MediaPipe HandLandmarker → pointing ray → screen point (calibrated) → raycast → object + confidence
    ├── dialogue/     state machine per trial; condition logic; fixed 2.0 s processing delay; TTS (fixed voice, rate)
    ├── study/        session config (participant ID → sequence), trial lists, questionnaire pages, consent/debrief screens
    ├── main.ts       session flow + event logger → JSON download (per block + end of session) + localStorage backup
    └── bus.ts        participant ↔ wizard messages: BroadcastChannel (same browser) + Vite dev-server relay (wizard on another device, same Wi-Fi)
analysis/  (Python 3.11+: pandas, scipy, matplotlib)
├── run_all.py (load → metrics → tests → figures → results.md, incl. benchmark)  prep.py (check + anonymize)  power.py  fake.py
data/      raw/ (gitignored until anonymized) · anonymized/ · fake/ (synthetic, ONLY for testing scripts)
```

## Robot (on-screen)
- Built from primitives (no licensing issues): torso, head with two emissive "eyes" (gaze direction must be visible), right arm. Neutral grey/white, friendly but clearly a robot.
- Animations with **fixed durations** so they're identical across trials: `think()` (subtle head tilt + pulsing light) during the 2.0 s processing delay; `gazeAt(obj)` 600 ms; `pointAt(obj)` 800 ms (shoulder aims at the object, elbow straight); hold 1000 ms; `resetPose()` 600 ms after the explanation.
- In the Verbal condition the robot **keeps a neutral pose** (no gaze shift toward the object) while asking. This is critical for the manipulation: the only difference between conditions is the confirmation modality.
- During the explanation, both conditions use the same idle animation.

## Objects
Two matched sets of 5 "science-museum" objects with distinct shapes and colours, plus 1 practice set (2 objects) for familiarization. Proposal (adjust): **Set 1:** gear, pulley, spring, lever, valve. **Set 2:** battery, magnet, lens, bulb, compass. **Practice:** cube, ball.
Fixed positions on an arc, ~equal spacing, close enough that pointing is genuinely ambiguous. Each object has a 2-sentence explanation (~8–10 s of speech; equal word count ±2) in `study/explanations.json`.

## Trial state machine (`dialogue/`)
```
IDLE ──(participant points + asks; wizard presses SPACE at utterance end = QUERY_END, t0)──▶ PROCESSING (robot.think, exactly 2000 ms)
PROCESSING ──▶ CONFIRM
   Verbal:  TTS "Do you mean the {name}?" ──▶ WAIT_REPLY ──(wizard Y)──▶ EXPLAIN
                                                       └─(wizard N)──▶ REPAIR
   Deictic: gazeAt+pointAt(target) ──▶ HOLD 1000 ms ──▶ EXPLAIN (no reply needed)
                                   └─(participant objects → wizard N during hold/explain)──▶ REPAIR
REPAIR: TTS "Sorry, which one did you mean?" ──(participant points again; wizard selects target 1–5)──▶ CONFIRM again (same condition)
EXPLAIN: TTS explanation (t_explain_start = TTS onstart) ──(onend)──▶ DONE → next trial
```
- **Trial cue:** at trial start a ring under the object to ask about shows for 2.5 s (`T.CUE`), so the per-PID random order is enforced. The wizard target is pre-filled with the cued object; the wizard overrides it (1–5) if the participant points elsewhere. *To confirm at the pilot.*
- **Deictic timing:** gaze (600 ms) and point (800 ms) start together, then hold 1000 ms → EXPLAIN_START − QUERY_END = 3.8 s + TTS start latency. The robot points with the arm on the object's side. `resetPose()` runs after every explanation in every condition (no-op motion when already neutral), so trial length matches.
- **Target used by the robot** = the wizard's selection (keys 1–5), which is the ground truth. The robot always confirms the correct object, except on scripted **error trials** (if enabled), where it uses an adjacent object.
- **Perception prediction** is logged at QUERY_END (majority vote over the last 1 s of frames). It is **used** when confident (vote share ≥ `CONF_MIN` = 0.6) and it matches the wizard's check; otherwise the wizard's target is used (**WoZ fallback**). QUERY_END logs `source: perception|woz`, so the fallback rate comes straight from the logs. Either way the robot acts on a wizard-verified target, so participants never see an unscripted perception error. `?cursor=1` shows the estimate and the source on screen (video); `?demo=1` lets perception drive without a wizard.
- Wizard keys (or the same on-screen buttons): `SPACE` query end · `1–5` ground-truth target · `Y`/`N` reply · `R` repeat the last utterance · `E` end block. The panel shows the state, a one-line hint for the next wizard action, the condition, the trial number, the perception guess, the camera status, an error-trial notice, and a big warning if the wizard hasn't selected a target.

## Perception (answers "did you check the success rate?")
1. MediaPipe **HandLandmarker** (`@mediapipe/tasks-vision`, runs in the browser, GPU delegate), 30 fps, frames never stored.
2. Pointing feature = index fingertip (landmark 8), with the MCP (5) → TIP (8) direction extrapolated by k × length (default k = 0.25, `?k=` to tune in the pilot). Frames where the index finger is not extended (wrist→tip not longer than wrist→PIP, in 3D) count as no hand.
3. **Calibration** (before practice): a ring appears under 5 markers at the study's object slots; the participant points at each for ~2 s while a mirrored live camera preview (top right, never stored) and a progress banner show whether the hand is seen. The component-wise median feature per slot is stored (centroid; robust to frames caught mid-movement). *Changed 7 Dec:* a screen-space affine map was ill-conditioned with webcam pointing (features nearly collinear → the cursor slid along a diagonal), so we classify directly.
4. Each frame → the slot whose centroid is nearest, with each axis divided by its pooled within-slot SD (vertical pointing is noisier, so horizontal position decides). Quality metric: calibration training accuracy (`calibAcc`); calibration repeats (max 3×) until it is ≥ 80 %. Prediction at QUERY_END = majority vote over the last 1 s; confidence = vote share.
5. **Metrics:** accuracy vs wizard ground truth; per-object precision/recall; confusion matrix; accuracy by object position (edges vs centre); median calibration accuracy. **Pre-study benchmark:** ≥ 3 people × 5 targets × 10 points each, at the study distance and lighting.
6. **WoZ fallback rate** = share of trials with `source = woz`, split into no hand / low confidence / confident but wrong (`run_all.py`). Reported for the study and the benchmark.

## Event log schema (one JSON object per event)
```json
{"pid":"P07","seq":"BA-S2","block":1,"condition":"deictic","objectSet":"S2","trial":3,
 "event":"QUERY_END","t":123456.78,"wall":"2026-12-07T10:31:02.123Z",
 "data":{"wizardTarget":"magnet","perceptionGuess":"magnet","perceptionConf":0.82}}
```
Events: SESSION_START, CONSENT, CALIB_POINT, CALIB_DONE, BLOCK_START, QUERY_END, PROCESSING_END, CONFIRM_START, CONFIRM_END, REPLY_YES, REPLY_NO, REPAIR_START, EXPLAIN_START, EXPLAIN_END, TRIAL_END, QUESTIONNAIRE_SUBMIT, BLOCK_END, SESSION_END.
Also `REPEAT` (wizard `R`). Key data: QUERY_END `{wizardTarget, cued, wizardPressed, errorTrial}` · CONFIRM_START `{robotTarget, wizardTarget}` · REPLY_NO `{during}` · EXPLAIN_START `{object}` · TRIAL_END `{wizardTarget, errorTrial, detected, repairs, aborted}`.
**Latency (secondary DV):** `EXPLAIN_START.t − QUERY_END.t` per trial (error trials excluded from H2). The log is downloaded automatically at each BLOCK_END and SESSION_END, and also kept in localStorage (wizard panel → "Download all log backups"). `TTS_START`/`TTS_END` mark every utterance; `BENCH {target, guess, conf}` is the benchmark mode (`?bench=1`).

## Questionnaires (in-app, saved in the same log)
Godspeed (all 5 subscales, 24 items, 5-point semantic differential, randomized item order) + Raw NASA-TLX (6 items, 0–100) + manipulation check, after each block. At the end: preference (Verbal / Deictic / No preference) + open "Why?" + demographics (age range, gender optional, field of study, prior robot experience 1–5). Full item list in 04-study-protocol.md.

## Privacy by design
Webcam frames are processed in memory only and never saved. No audio is captured (speech turns are marked by the wizard). Participant IDs are P01…P24, and the consent sheet with names is kept on paper and separately.
