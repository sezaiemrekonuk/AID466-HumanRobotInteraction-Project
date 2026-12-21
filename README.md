# Deictic Gesture vs. Verbal Confirmation — AID466 HRI term project (Group 5)

A participant points at one of 5 objects in front of an on-screen robot and asks "What does this one do?".
Before explaining, the robot confirms which object it inferred: **Verbal** ("Do you mean the gear?") or
**Deictic** (looks and points at it). Within-subjects user study (Godspeed, latency) + a webcam pointing
module evaluated for accuracy. Design: `docs/03-system-design.md`. Protocol: `docs/04-study-protocol.md`.

## Run the app (Chrome, no backend)
Needs Node ≥ 22.18.
```bash
cd app && npm install && npm run dev
```
- Participant view: http://localhost:5173/ (fullscreen on the participant's screen; needs `localhost` or https for the camera)
- Wizard panel: http://localhost:5173/wizard.html (separate **window** on a second monitor; same Chrome profile), **or** on another laptop/phone on the same Wi-Fi: the `Network:` address `npm run dev` prints + `/wizard.html` (messages go through the dev server; the static build supports the same-browser setup only)
- Camera through the `Network:` address (participant view on another device, or opened via the LAN IP): run `npm run dev:https` instead. Browsers block the webcam on plain `http://` except `localhost`. It uses a self-signed certificate: on **every** device (participant and wizard) open the `https://` Network address once and accept the warning (Chrome: *Advanced → Proceed*), otherwise the camera or the wizard relay fails.
- Tests: `npm test`
- URL flags: `?demo=1` perception drives the robot and keys work in the participant window (video) · `?bench=1` pointing benchmark · `?cursor=1` show the pointing cursor · `?debug=1` robot animation keys · `?k=0.5` pointing extrapolation · `?simcam=1` no webcam: the mouse plays the fingertip (rehearsal/testing only; such logs are flagged and `prep.py` skips them)
- Session scripts and wizard keys: `materials/scripts.md`

Online copy (same-browser setup only): https://sezaiemrekonuk.github.io/AID466-HumanRobotInteraction-Project/ (built with `npx vite build --base ./`, served from the `gh-pages` branch).

## Run the analysis (Python 3.11+)
```bash
python3.12 -m venv analysis/.venv && source analysis/.venv/bin/activate && pip install -r analysis/requirements.txt
python analysis/fake.py --n 5                                            # synthetic FAKE_ logs (testing only)
python analysis/prep.py                                                  # check + anonymize data/raw → data/anonymized
python analysis/power.py                                                 # sample-size table
python analysis/run_all.py --data data/fake --out /tmp/fake-check        # pipeline check on synthetic data
python analysis/run_all.py --data data/anonymized --out report/figures   # real results
```

## Layout
`app/` study app · `analysis/` stats + figures · `data/` (`raw/` private, `anonymized/` public, `fake/` synthetic test data only) ·
`materials/` consent, debrief, scripts · `report/` report + slides · `docs/` design and pre-registration.

## Team
Deniz Güran (perception, benchmark, recruitment) · Nihat Guliyev (scene, robot, video) · Sezai Emre Konuk (dialogue, wizard, logging, questionnaires, statistics, report).
