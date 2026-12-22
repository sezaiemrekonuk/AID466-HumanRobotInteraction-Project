# Results (data/anonymized)

## Sample
- Sessions loaded: 9; excluded: 1 {'P01': 'pilot (docs/04 Deviations)'}; analysed N = **8**
- Sequences: {'AB-S1': 3, 'BA-S1': 2, 'AB-S2': 2, 'BA-S2': 1}
- age: {'21-23': 4, '24-26': 2, '18-20': 1, '36+': 1}
- robotExp: {'1': 3, '2': 2, '3': 1, '4': 1, '5': 1}
- Calibration training accuracy: median 98%; held-out (half/half split): median 76% (n = 8)
- Manipulation check correct: 89% of blocks (all sessions, before exclusions)

## Descriptives (per-participant means)

| Measure | Verbal M (SD) | Deictic M (SD) | α (both conditions pooled; n.a. < 10 rows) |
|---|---|---|---|
| Anthropomorphism | 3.10 (0.43) | 2.40 (0.49) | 0.35 |
| Animacy | 3.02 (0.46) | 2.27 (0.82) | 0.75 |
| Likeability | 4.20 (0.59) | 3.10 (0.99) | 0.79 |
| Perceived Intelligence | 4.05 (0.40) | 3.60 (0.44) | 0.21 |
| Perceived Safety | 3.96 (0.52) | 3.25 (0.79) | 0.49 |
| RTLX (0–100) | 16.56 (8.65) | 28.02 (4.98) | n.a. |
| Latency (s) | 7.30 (2.12) | 4.13 (0.24) | |

## Confirmatory tests (Deictic − Verbal)
- **H1a Anthropomorphism:** n = 8 (effective 7), Δ = -0.70 [95% t CI -1.28, -0.12], W = 1.0, p = 0.031, r_rb = -0.93, d_z = -1.01, Holm p = 0.062
- **H1b Perceived Intelligence:** n = 8 (effective 8), Δ = -0.45 [95% t CI -0.89, -0.01], W = 5.0, p = 0.070, r_rb = -0.72, d_z = -0.85, Holm p = 0.070
- Sensitivity without undetected deictic errors (1 excluded): Anthropomorphism n = 7 (effective 6), Δ = -0.83 [95% t CI -1.42, -0.24], W = 0.0, p = 0.031, r_rb = -1.00, d_z = -1.30; Perceived Intelligence n = 7 (effective 7), Δ = -0.60 [95% t CI -0.92, -0.28], W = 0.0, p = 0.016, r_rb = -1.00, d_z = -1.73

## H2 — time cost of the verbal turn (estimation, Verbal − Deictic)
- all normal trials: Δ = 3.17 s [95% t CI 1.55, 4.80], n = 8
- without trial 1: Δ = 3.33 s [95% t CI 1.33, 5.32], n = 8
- without unscripted repairs: Δ = 2.28 s [95% t CI 1.28, 3.27], n = 8
- Verbal reply time (CONFIRM_END → REPLY_YES): median 2.29 s, IQR 0.95–3.73, n = 32 trials
- Deictic latency is fixed by design: SD across trials 0.23 s

## Order / carry-over check
- Anthropomorphism difference, AB vs BA: U = 10.0, p = 0.571 (n = 5/3)
- Perceived Intelligence difference, AB vs BA: U = 9.0, p = 0.763 (n = 5/3)

## Exploratory (uncorrected)
- Animacy: n = 8 (effective 8), Δ = -0.75 [95% t CI -1.35, -0.15], W = 3.0, p = 0.031, r_rb = -0.83, d_z = -1.04
- Likeability: n = 8 (effective 7), Δ = -1.10 [95% t CI -1.90, -0.30], W = 0.0, p = 0.016, r_rb = -1.00, d_z = -1.15
- Perceived Safety: n = 8 (effective 8), Δ = -0.71 [95% t CI -1.29, -0.12], W = 3.0, p = 0.039, r_rb = -0.83, d_z = -1.01
- RTLX: n = 8 (effective 7), Δ = 11.46 [95% t CI 2.96, 19.96], W = 1.0, p = 0.031, r_rb = 0.93, d_z = 1.13
- Preference: {'Name': 6, 'Look & point': 2}
  - Binomial test (Look & point vs Name, excl. no preference): 2/8, p = 0.289

## RQ3 error trials (descriptive)
| Condition | Detected | Detection RT (s) median |
|---|---|---|
| deictic | 7/8 | 3.50 |
| verbal | 7/8 | 3.38 |

## Pointing accuracy and WoZ fallback (in-study)
- Wizard target = cued object on 88% of 64 normal trials (ground-truth check)
- Accuracy: 37% of 27 trials with a prediction; no prediction on 66% of trials
- vs chance (1/5): 10/27, binomial p = 0.030 (one-sided)
- Perception used on 8% of 80; **WoZ fallback on 92%** (no hand 66%, low confidence 9%, confident but wrong 18%); accuracy when confident 30%
