# Session scripts (experimenter + wizard)

## Setup (before each participant, 5 min)
- Same laptop, same webcam position, same room lighting, sound on at a fixed volume.
- `cd app && npm run dev`. In **Chrome**: window 1 = `http://localhost:5173/` (participant, full screen with Ctrl+Cmd+F, on the participant screen); window 2 = `http://localhost:5173/wizard.html` (wizard, out of the participant's view). Both windows in the same Chrome profile, both visible (a fully covered window is throttled by Chrome).
- Wizard on another laptop or a phone instead: same Wi-Fi (a phone hotspot if the university Wi-Fi blocks device-to-device traffic), open the `Network:` address that `npm run dev` prints + `/wizard.html`. The participant window stays on `localhost` (camera).
- Wizard panel must say a PID / "start" screen (not "not connected").
- Never edit code files while a session runs: the dev server reloads the page and the session is lost.
- Chrome must allow the camera for localhost and automatic downloads (first download asks once: allow).
- Next free PID from the session sheet (P01, P02, …, never reuse).

## Experimenter (reads aloud)
1. "Thanks for coming. You'll talk to a robot on this screen about some objects on a table. Please read this consent sheet and sign if you agree." → signed sheet, write the PID on it.
2. Type the PID, click **Begin**. Let the participant fill the consent + "about you" screens.
3. "Now we calibrate the camera. Point at the ball with the yellow ring with your index finger until the ring moves." (sit at the marked distance, pointing hand clearly visible in the top-right preview)
4. "Now a short practice. When a yellow ring shows an object, point at it and ask the robot about it, for example: *What does this one do?* Then wait for the robot."
5. Before each block: "Same task with this robot. If it asks you something, answer out loud."
6. Questionnaires: "Please rate your impression of the robot you just talked to. There are no right answers."
7. At the end, read `debrief.md`. Answer questions. Thank them.
8. After the participant leaves: check that `P??_session.json` is in Downloads → move to `data/raw/`. If it is missing, use **Download all log backups** in the wizard panel.

## Wizard (hidden, same person for every session if possible)
| Key | When |
|---|---|
| `1`–`5` | As soon as you see which object they point at (before Space if possible). Pre-filled with the ringed object; press only if they point elsewhere. The panel line says **perception OK** (the webcam estimate will be used) or **WoZ fallback: check target** (your target will be used — make sure it is right). |
| `Space` | The instant their question ends. |
| `Y` | Verbal robot asked "Do you mean…?" → the instant they start answering yes. |
| `N` | They say no / object ("no, the other one") — in verbal while it waits, in deictic while it points or explains. Then, when they point again, press `1`–`5` (or Space if the target is already right). |
| `R` | They didn't hear the robot's question → repeat it. |
| `E` | Emergency: end the block (technical failure). |
Never press keys while the robot is speaking unless the participant objects. Stay silent and out of sight. The panel's yellow hint line always says the next action; on trial 4 of each block a purple notice says which wrong object the robot will confirm on purpose.

## Roles (3 people)
Experimenter (talks to participant) · Wizard (keys) · Tech monitor (watches the wizard panel, notes problems with time + PID in the session sheet).

## Demo video (60–90 s; instructor's must-show list)
Open `http://localhost:5173/?cursor=1` (participant, PID **P99** — not a real participant, delete its logs) + `wizard.html`. Screen-record both windows side by side, with a phone/webcam shot of the team member pointing.
1. Calibration: ring under each ball, red cursor follows the estimate (≈10 s).
2. **Verbal** trial: team member points + "What does this one do?" → robot "Do you mean the …?" → "Yes" → explanation. Bottom-left label green: *Pointing: … ✓*.
3. **Deictic** trial: same question → head turn + arm point → explanation.
4. **WoZ fallback**: point vaguely between two objects or drop the hand → label turns orange *WoZ fallback → …*; show the wizard panel line at the same moment.
5. Error trial (optional): robot confirms the neighbour, participant says "No, the other one" → repair.
Captions: condition name, "pointing estimate", "WoZ fallback".
