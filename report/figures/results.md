# Results (data/anonymized)

## Sample
- Sessions loaded: 11; excluded: 1 {'P01': 'pilot (docs/04 Deviations)'}; analysed N = **10**
- Sequences: {'AB-S1': 3, 'BA-S1': 3, 'AB-S2': 3, 'BA-S2': 1}
- age: {'21-23': 4, '18-20': 3, '24-26': 2, '36+': 1}
- robotExp: {'1': 4, '3': 2, '2': 2, '4': 1, '5': 1}
- Calibration training accuracy: median 97%; held-out (half/half split): median 75% (n = 10)
- Manipulation check correct: 91% of blocks (all sessions, before exclusions)

## Descriptives (per-participant means)

| Measure | Verbal M (SD) | Deictic M (SD) | α (both conditions pooled; n.a. < 10 rows) |
|---|---|---|---|
| Anthropomorphism | 2.80 (0.76) | 2.22 (0.62) | 0.67 |
| Animacy | 2.90 (0.49) | 2.30 (0.75) | 0.73 |
| Likeability | 4.10 (0.58) | 3.18 (0.92) | 0.73 |
| Perceived Intelligence | 3.96 (0.44) | 3.48 (0.60) | 0.44 |
| Perceived Safety | 3.67 (1.04) | 3.03 (1.00) | 0.75 |
| RTLX (0–100) | 24.17 (18.32) | 32.42 (10.26) | n.a. |
| Latency (s) | 7.11 (1.93) | 4.14 (0.21) | |

## Confirmatory tests (Deictic − Verbal)
- **H1a Anthropomorphism:** n = 10 (effective 8), Δ = -0.58 [95% t CI -1.05, -0.11], W = 1.5, p = 0.023, r_rb = -0.92, d_z = -0.87, Holm p = 0.039
- **H1b Perceived Intelligence:** n = 10 (effective 10), Δ = -0.48 [95% t CI -0.84, -0.12], W = 5.5, p = 0.020, r_rb = -0.80, d_z = -0.94, Holm p = 0.039
- Sensitivity without undetected deictic errors (1 excluded): Anthropomorphism n = 9 (effective 7), Δ = -0.67 [95% t CI -1.16, -0.17], W = 0.0, p = 0.016, r_rb = -1.00, d_z = -1.04; Perceived Intelligence n = 9 (effective 9), Δ = -0.60 [95% t CI -0.88, -0.32], W = 0.0, p = 0.004, r_rb = -1.00, d_z = -1.66

## H2 — time cost of the verbal turn (estimation, Verbal − Deictic)
- all normal trials: Δ = 2.97 s [95% t CI 1.69, 4.25], n = 10
- without trial 1: Δ = 3.06 s [95% t CI 1.50, 4.62], n = 10
- without unscripted repairs: Δ = 2.25 s [95% t CI 1.48, 3.02], n = 10
- Verbal reply time (CONFIRM_END → REPLY_YES): median 1.61 s, IQR 0.99–3.35, n = 40 trials
- Deictic latency is fixed by design: SD across trials 0.21 s

## Order / carry-over check
- Anthropomorphism difference, AB vs BA: U = 14.5, p = 0.669 (n = 6/4)
- Perceived Intelligence difference, AB vs BA: U = 10.5, p = 0.829 (n = 6/4)

## Exploratory (uncorrected)
- Animacy: n = 10 (effective 10), Δ = -0.60 [95% t CI -1.11, -0.09], W = 7.5, p = 0.037, r_rb = -0.73, d_z = -0.84
- Likeability: n = 10 (effective 8), Δ = -0.92 [95% t CI -1.58, -0.26], W = 0.0, p = 0.008, r_rb = -1.00, d_z = -0.99
- Perceived Safety: n = 10 (effective 9), Δ = -0.63 [95% t CI -1.10, -0.16], W = 3.0, p = 0.016, r_rb = -0.87, d_z = -0.96
- RTLX: n = 10 (effective 9), Δ = 8.25 [95% t CI -0.31, 16.81], W = 6.0, p = 0.051, r_rb = 0.73, d_z = 0.69
- Preference: {'Name': 7, 'Look & point': 3}
  - Binomial test (Look & point vs Name, excl. no preference): 3/10, p = 0.344

## RQ3 error trials (descriptive)
| Condition | Detected | Detection RT (s) median |
|---|---|---|
| deictic | 9/10 | 3.74 |
| verbal | 9/10 | 3.38 |

## Pointing accuracy and WoZ fallback (in-study)
- Wizard target = cued object on 90% of 80 normal trials (ground-truth check)
- Accuracy: 33% of 33 trials with a prediction; no prediction on 67% of trials
- vs chance (1/5): 11/33, binomial p = 0.051 (one-sided)
- Perception used on 7% of 100; **WoZ fallback on 93%** (no hand 67%, low confidence 9%, confident but wrong 17%); accuracy when confident 29%
