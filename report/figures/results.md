# Results (data/anonymized)

## Sample
- Sessions loaded: 11; excluded: 1 {'P01': 'pilot (docs/04 Deviations)'}; analysed N = **10**
- Sequences: {'AB-S1': 3, 'AB-S2': 3, 'BA-S1': 2, 'BA-S2': 2}
- age: {'21-23': 5, '18-20': 2, '24-26': 1, '27-35': 1, '36+': 1}
- robotExp: {'1': 4, '2': 4, '3': 1, '4': 1}
- Calibration training accuracy: median 93%; held-out (half/half split): median 81% (n = 10)
- Manipulation check correct: 82% of blocks (all sessions, before exclusions)

## Descriptives (per-participant means)

| Measure | Verbal M (SD) | Deictic M (SD) | α (both conditions pooled; n.a. < 10 rows) |
|---|---|---|---|
| Anthropomorphism | 2.64 (0.58) | 2.62 (0.71) | 0.45 |
| Animacy | 2.67 (0.57) | 2.62 (0.91) | 0.83 |
| Likeability | 3.64 (0.95) | 3.48 (1.02) | 0.88 |
| Perceived Intelligence | 3.80 (0.66) | 3.68 (0.39) | 0.42 |
| Perceived Safety | 3.53 (0.74) | 3.50 (0.74) | 0.54 |
| RTLX (0–100) | 14.17 (6.10) | 21.82 (7.92) | n.a. |
| Latency (s) | 7.70 (1.41) | 4.38 (0.30) | |

## Confirmatory tests (Deictic − Verbal)
- **H1a Anthropomorphism:** n = 10 (effective 9), Δ = -0.02 [95% t CI -0.86, 0.82], W = 21.0, p = 0.859, r_rb = -0.07, d_z = -0.02, Holm p = 1.000
- **H1b Perceived Intelligence:** n = 10 (effective 10), Δ = -0.12 [95% t CI -0.62, 0.38], W = 22.0, p = 0.625, r_rb = -0.20, d_z = -0.17, Holm p = 1.000
- Sensitivity without undetected deictic errors (1 excluded): Anthropomorphism n = 9 (effective 8), Δ = -0.04 [95% t CI -1.00, 0.91], W = 16.0, p = 0.779, r_rb = -0.11, d_z = -0.04; Perceived Intelligence n = 9 (effective 9), Δ = -0.20 [95% t CI -0.73, 0.33], W = 14.0, p = 0.359, r_rb = -0.38, d_z = -0.29

## H2 — time cost of the verbal turn (estimation, Verbal − Deictic)
- all normal trials: Δ = 3.32 s [95% t CI 2.25, 4.40], n = 10
- without trial 1: Δ = 3.42 s [95% t CI 2.04, 4.80], n = 10
- without unscripted repairs: Δ = 2.61 s [95% t CI 1.97, 3.25], n = 10
- Verbal reply time (CONFIRM_END → REPLY_YES): median 2.73 s, IQR 1.54–3.55, n = 40 trials
- Deictic latency is fixed by design: SD across trials 0.64 s

## Order / carry-over check
- Anthropomorphism difference, AB vs BA: U = 17.0, p = 0.352 (n = 6/4)
- Perceived Intelligence difference, AB vs BA: U = 14.5, p = 0.667 (n = 6/4)

## Exploratory (uncorrected)
- Animacy: n = 10 (effective 9), Δ = -0.05 [95% t CI -0.81, 0.71], W = 22.0, p = 0.953, r_rb = -0.02, d_z = -0.05
- Likeability: n = 10 (effective 9), Δ = -0.16 [95% t CI -1.22, 0.90], W = 19.5, p = 0.722, r_rb = -0.13, d_z = -0.11
- Perceived Safety: n = 10 (effective 10), Δ = -0.03 [95% t CI -0.64, 0.58], W = 23.5, p = 0.695, r_rb = -0.15, d_z = -0.04
- RTLX: n = 10 (effective 9), Δ = 7.65 [95% t CI -0.39, 15.69], W = 8.5, p = 0.097, r_rb = 0.62, d_z = 0.68
- Preference: {'Name': 7, 'Look & point': 3}
  - Binomial test (Look & point vs Name, excl. no preference): 3/10, p = 0.344

## RQ3 error trials (descriptive)
| Condition | Detected | Detection RT (s) median |
|---|---|---|
| deictic | 9/10 | 6.10 |
| verbal | 9/10 | 4.73 |

## Pointing accuracy and WoZ fallback (in-study)
- Wizard target = cued object on 90% of 80 normal trials (ground-truth check)
- Accuracy: 59% of 54 trials with a prediction; no prediction on 46% of trials
- vs chance (1/5): 32/54, binomial p = 0.000 (one-sided)
- Perception used on 22% of 100; **WoZ fallback on 78%** (no hand 46%, low confidence 14%, confident but wrong 18%); accuracy when confident 55%
