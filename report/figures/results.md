# Results (data/anonymized)

## Sample
- Sessions loaded: 8; excluded: 1 {'P01': 'pilot (docs/04 Deviations)'}; analysed N = **7**
- Sequences: {'AB-S1': 3, 'BA-S1': 2, 'AB-S2': 1, 'BA-S2': 1}
- age: {'21-23': 4, '24-26': 2, '18-20': 1}
- robotExp: {'1': 2, '2': 2, '3': 1, '4': 1, '5': 1}
- Calibration training accuracy: median 98%; held-out (half/half split): median 77% (n = 7)
- Manipulation check correct: 88% of blocks (all sessions, before exclusions)

## Descriptives (per-participant means)

| Measure | Verbal M (SD) | Deictic M (SD) | α (both conditions pooled; n.a. < 10 rows) |
|---|---|---|---|
| Anthropomorphism | 3.06 (0.44) | 2.37 (0.52) | 0.41 |
| Animacy | 3.05 (0.49) | 2.26 (0.88) | 0.80 |
| Likeability | 4.17 (0.63) | 3.11 (1.06) | 0.79 |
| Perceived Intelligence | 4.11 (0.38) | 3.71 (0.32) | -0.12 |
| Perceived Safety | 3.90 (0.53) | 3.33 (0.82) | 0.44 |
| RTLX (0–100) | 16.79 (9.32) | 28.57 (5.11) | n.a. |
| Latency (s) | 7.49 (2.21) | 4.17 (0.22) | |

## Confirmatory tests (Deictic − Verbal)
- **H1a Anthropomorphism:** n = 7 (effective 6), Δ = -0.69 [95% t CI -1.38, 0.01], W = 1.0, p = 0.062, r_rb = -0.90, d_z = -0.92, Holm p = 0.125
- **H1b Perceived Intelligence:** n = 7 (effective 7), Δ = -0.40 [95% t CI -0.91, 0.11], W = 5.0, p = 0.141, r_rb = -0.64, d_z = -0.72, Holm p = 0.141
- Sensitivity without undetected deictic errors (1 excluded): Anthropomorphism n = 6 (effective 5), Δ = -0.83 [95% t CI -1.57, -0.10], W = 0.0, p = 0.062, r_rb = -1.00, d_z = -1.19; Perceived Intelligence n = 6 (effective 6), Δ = -0.57 [95% t CI -0.95, -0.18], W = 0.0, p = 0.031, r_rb = -1.00, d_z = -1.54

## H2 — time cost of the verbal turn (estimation, Verbal − Deictic)
- all normal trials: Δ = 3.32 s [95% t CI 1.43, 5.22], n = 7
- without trial 1: Δ = 3.42 s [95% t CI 1.05, 5.79], n = 7
- without unscripted repairs: Δ = 2.30 s [95% t CI 1.11, 3.49], n = 7
- Verbal reply time (CONFIRM_END → REPLY_YES): median 1.77 s, IQR 0.95–3.92, n = 28 trials
- Deictic latency is fixed by design: SD across trials 0.22 s

## Order / carry-over check
- Anthropomorphism difference, AB vs BA: U = 8.0, p = 0.629 (n = 4/3)
- Perceived Intelligence difference, AB vs BA: U = 8.0, p = 0.589 (n = 4/3)

## Exploratory (uncorrected)
- Animacy: n = 7 (effective 7), Δ = -0.79 [95% t CI -1.50, -0.08], W = 3.0, p = 0.078, r_rb = -0.79, d_z = -1.02
- Likeability: n = 7 (effective 6), Δ = -1.06 [95% t CI -2.00, -0.11], W = 0.0, p = 0.031, r_rb = -1.00, d_z = -1.03
- Perceived Safety: n = 7 (effective 7), Δ = -0.57 [95% t CI -1.15, 0.01], W = 3.0, p = 0.078, r_rb = -0.79, d_z = -0.91
- RTLX: n = 7 (effective 6), Δ = 11.79 [95% t CI 1.67, 21.90], W = 1.0, p = 0.062, r_rb = 0.90, d_z = 1.08
- Preference: {'Name': 5, 'Look & point': 2}
  - Binomial test (Look & point vs Name, excl. no preference): 2/7, p = 0.453

## RQ3 error trials (descriptive)
| Condition | Detected | Detection RT (s) median |
|---|---|---|
| deictic | 6/7 | 3.31 |
| verbal | 6/7 | 3.15 |

## Pointing accuracy and WoZ fallback (in-study)
- Wizard target = cued object on 86% of 56 normal trials (ground-truth check)
- Accuracy: 37% of 27 trials with a prediction; no prediction on 61% of trials
- vs chance (1/5): 10/27, binomial p = 0.030 (one-sided)
- Perception used on 9% of 70; **WoZ fallback on 91%** (no hand 61%, low confidence 10%, confident but wrong 20%); accuracy when confident 30%
