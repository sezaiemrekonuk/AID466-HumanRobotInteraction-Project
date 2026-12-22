# Report, video and presentation plan

> **Superseded 16 Dec:** presentation Wed 23 Dec; report (course LaTeX template, ≤ 8 pages main text, Response to Presentation Feedback section), slides, code and video due Wed 30 Dec 23:59. Rules and rubric: `docs/00-course-requirements.md` §Final phase. The page budget below was for the old 3-page limit; re-plan it on the template.

## Report — max 3 pages excluding references (PDF)
No official template yet (Piazza @22). Default: 2-column IEEE conference style (LaTeX `IEEEtran`, compiled in Overleaf), which fits the most content into 3 pages. Source lives in `report/`.

Page budget:
| Section | ~Length | Content |
|---|---|---|
| Title, authors, **graphical abstract** (required) | top of p.1, ~⅓ column | One figure: left = Verbal ("Do you mean the gear?"), right = Deictic (look + point); bottom strip = key result (e.g. a paired-dot plot or effect sizes with CIs). Made in `analysis/figures.py` + a simple illustration. |
| 1 Introduction & related work | 0.5 col | Problem, gap (gesture as a *confirmation backchannel*, not an attention initiator), RQs, hypotheses. 3–5 refs (the proposal's [1]–[3] + Bartneck 2009 + Hart 2006). |
| 2 System | 0.6 col | Sim robot, objects, state machine, perception pipeline, WoZ role. **Changes from the proposal** in 2–3 lines (browser sim instead of Gazebo, pointing instead of eye gaze, corrected power analysis, a consent-based ethics statement instead of board approval). |
| 3 Method | 0.8 col | Design, counterbalancing, participants (N, demographics), procedure, measures, analysis plan, ethics (1 line). Preregistered (link). |
| 4 Results | 1 col | Table: descriptives. Fig: paired plots. H1a/H1b/H2 with effect size, CI, p (Holm). Manipulation check. **Pointing accuracy** (answers the feedback). Exploratory items briefly. |
| 5 Discussion & limitations | 0.5 col | What it means for HRI design (gesture-based confirmation vs blocking verbal confirmation). Limitations: N/power, students, screen-based sim, short-term novelty, wizard latency, the H2-by-design issue. |
| **Contributions** (required) | 4 lines | Who did which part (be specific: modules, sessions run, sections written). |
| **Links** (required) | 3 lines | Code repo (with README to replicate) · video location (≤ 50 MB) · presentation link |
| References | not counted | |

Rules: every number in the report comes from `analysis/` outputs on **real data** (never from `data/fake/`). Use Lecture 8 vocabulary (confirmatory, manipulation check, operationalization, counterbalancing, effect size, CI, power). Export to PDF.

## Video — max 50 MB (link in report)
60–90 s, 1080p → compress with `ffmpeg -i in.mov -vcodec libx264 -crf 28 -preset veryfast -vf scale=1280:-2 -acodec aac -b:a 96k out.mp4` to stay under 50 MB.
Shots: the participant setup (no identifiable participant, use a team member) → a Verbal trial → a Deictic trial → perception overlay in demoMode → the wizard panel → 1 results figure.
Host: YouTube (unlisted) or Google Drive (anyone with link); put the URL in the report and slides.

## Presentation — 10 minutes, ≤ 10 MB file
~9 slides (≈ 1 min each):
1. Title + team + one-sentence finding
2. Problem: ambiguous "this one" in situated HRI; why confirmation matters
3. RQs & hypotheses (+ the trade-off: blocking vs non-blocking confirmation)
4. System: sim robot, objects, perception, WoZ (diagram)
5. Demo: a **link** or a short GIF to the video (embedded video breaks the 10 MB limit)
6. Method: within-subjects, counterbalancing, N, measures, manipulation check
7. Results: primary (paired plot + effect sizes + CIs)
8. Results: fluidity + pointing accuracy (+ error trials if any)
9. Discussion, limitations, design guideline, contributions
Make it with the team (e.g. Google Slides) → export PDF/PPTX, check the size, upload with the report.
