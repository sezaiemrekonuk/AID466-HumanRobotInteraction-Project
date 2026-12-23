"""All pre-registered analyses (docs/04 §Analysis plan) → results.md + figures.

python analysis/run_all.py --data data/anonymized --out report/figures
python analysis/run_all.py --data data/fake --out /tmp/fake-check     # pipeline test only
"""
import argparse, json
from pathlib import Path

import numpy as np
import pandas as pd
from scipy import stats
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt

CONF_MIN = 0.6  # = app/src/perception/perception.ts
PILOT = {'P01'}  # docs/04 Deviations 2026-12-16: pilot participants are never analysed

SUB = {'ANT': 'Anthropomorphism', 'ANI': 'Animacy', 'LIK': 'Likeability', 'INT': 'Perceived Intelligence', 'SAF': 'Perceived Safety'}
MANIP = {'verbal': 'It asked me a question', 'deictic': 'It looked and pointed at it'}  # docs/04 §Measures (reworded 16 Dec)


def load(folder):
    """One event list per participant: the file with the most events wins (block files are prefixes of the session file)."""
    best = {}
    for f in sorted(Path(folder).glob('*.json')):
        if f.name.endswith('_bench.json'):
            continue
        ev = json.loads(f.read_text())
        if ev and len(ev) > len(best.get(ev[0]['pid'], [])):
            best[ev[0]['pid']] = ev
    return best


def tables(sessions):
    trials, blocks, persons = [], [], []
    for pid, ev in sessions.items():
        df = pd.DataFrame(ev)
        seq = df.seq.iloc[0]
        p = {'pid': pid, 'seq': seq, 'order': seq[:2], 'complete': (df.event == 'SESSION_END').any()}
        for e in ev:
            d = e['data']
            if e['event'] == 'QUESTIONNAIRE_SUBMIT' and d.get('form') in ('demographics', 'final'):
                p.update({k: v for k, v in d.items() if k != 'form'})
            if e['event'] == 'CALIB_DONE':
                p['calibAcc'] = d.get('calibAcc')
                p['calibAccHeldOut'] = d.get('calibAccHeldOut')  # logged from 16 Dec; resubstitution calibAcc is optimistic
        persons.append(p)
        study = df[df.block > 0]
        for (b, t), g in study[study.trial > 0].groupby(['block', 'trial']):
            ev_t = list(g.event)
            if 'QUERY_END' not in ev_t:  # wizard pressed E before the question ended
                trials.append({'pid': pid, 'block': b, 'trial': t, 'condition': g.condition.iloc[0], 'target': None, 'error': False, 'aborted': True})
                continue
            q = g[g.event == 'QUERY_END'].iloc[0]
            end = g[g.event == 'TRIAL_END'].data.iloc[0] if 'TRIAL_END' in ev_t else {'aborted': True}
            ex = g[g.event == 'EXPLAIN_START'].t
            conf = g[g.event == 'CONFIRM_START'].t
            no = g[g.event == 'REPLY_NO'].t
            yes, cend = g[g.event == 'REPLY_YES'].t, g[g.event == 'CONFIRM_END'].t
            trials.append({'pid': pid, 'block': b, 'trial': t, 'condition': g.condition.iloc[0],
                           'target': q.data['wizardTarget'], 'cued': q.data.get('cued'), 'error': q.data['errorTrial'],
                           'repairs': end.get('repairs', 0),
                           'replyRT': (yes.iloc[0] - cend.iloc[0]) / 1000 if len(yes) and len(cend) else np.nan,
                           'guess': q.data.get('perceptionGuess'), 'conf': q.data.get('perceptionConf'),
                           'latency': (ex.iloc[0] - q.t) / 1000 if len(ex) else np.nan,
                           'detected': end.get('detected'), 'aborted': end.get('aborted', False),
                           'detectRT': (no.iloc[0] - conf.iloc[0]) / 1000 if len(no) and len(conf) else np.nan})
        for e in ev:
            if e['event'] == 'QUESTIONNAIRE_SUBMIT' and e['data'].get('form') == 'block':
                d = e['data']
                row = {'pid': pid, 'block': e['block'], 'condition': e['condition'], 'manipOK': d.get('manip') == MANIP[e['condition']]}
                for s in SUB:
                    row.update({k: float(v) for k, v in d.items() if k.startswith(s)})
                    row[s] = np.mean([float(v) for k, v in d.items() if k.startswith(s)])
                row['RTLX'] = np.mean([float(v) for k, v in d.items() if k.startswith('TLX_')])
                blocks.append(row)
    return pd.DataFrame(trials), pd.DataFrame(blocks), pd.DataFrame(persons)


def alpha(items):
    """Cronbach's alpha; n.a. below 10 rows (meaningless at tiny N)."""
    items = items.dropna()
    k = items.shape[1]
    if len(items) < 10 or k < 2:
        return np.nan
    return k / (k - 1) * (1 - items.var(ddof=1).sum() / items.sum(axis=1).var(ddof=1))


def paired(x, y):
    """x − y: Wilcoxon (zeros dropped → effective n), rank-biserial r, mean diff + 95% t CI, d_z.
    t CI instead of a percentile bootstrap: the bootstrap under-covers at n <= 12 (docs/04, 16 Dec)."""
    d = (x - y).dropna().round(9)  # float noise (4.2 - 3.6 != 3.8 - 3.2) would break ties in the ranks
    n = len(d)
    sd = d.std(ddof=1) if n > 1 else np.nan
    out = {'n': n, 'mean_diff': d.mean(), 'd_z': d.mean() / sd if n > 1 and sd > 0 else np.nan}
    half = stats.t.ppf(.975, n - 1) * sd / np.sqrt(n) if n > 1 else np.nan
    out['ci'] = (out['mean_diff'] - half, out['mean_diff'] + half)
    nz = d[d != 0]
    out['n_eff'] = len(nz)
    if len(nz):
        ranks = stats.rankdata(nz.abs())
        wp, wm = ranks[nz > 0].sum(), ranks[nz < 0].sum()
        out['r_rb'] = (wp - wm) / (wp + wm)
        w = stats.wilcoxon(d, zero_method='wilcox')
        out['W'], out['p'] = w.statistic, w.pvalue
    else:
        out.update(r_rb=np.nan, W=np.nan, p=np.nan)
    return out


def holm(ps):
    """Holm adjustment; a NaN p (no non-zero difference) stays NaN instead of silently becoming 1."""
    ps = np.asarray(ps, float)
    if np.isnan(ps).any():
        return np.full(len(ps), np.nan)
    order = np.argsort(ps)
    adj, m, run = np.empty(len(ps)), len(ps), 0
    for rank, i in enumerate(order):
        run = max(run, min(1, (m - rank) * ps[i]))
        adj[i] = run
    return adj


def fmt(r):
    return (f"n = {r['n']} (effective {r['n_eff']}), Δ = {r['mean_diff']:.2f} [95% t CI {r['ci'][0]:.2f}, {r['ci'][1]:.2f}], "
            f"W = {r['W']}, p = {r['p']:.3f}, r_rb = {r['r_rb']:.2f}, d_z = {r['d_z']:.2f}")


def main(data, out):
    out = Path(out); out.mkdir(parents=True, exist_ok=True)
    sessions = load(data)
    T, B, P = tables(sessions)
    md = [f'# Results ({data})', '']
    if 'fake' in str(data).lower():
        md += ['> **SYNTHETIC DATA — pipeline test only. Do not report these numbers.**', '']

    # exclusions (pre-registered, docs/04); the manipulation-check rate is reported before exclusions
    manip_all = B.manipOK.mean() if len(B) else np.nan
    excl = {p: 'pilot (docs/04 Deviations)' for p in P.pid if p in PILOT}
    for pid, g in B.groupby('pid'):
        if not g.manipOK.any():
            excl.setdefault(pid, 'manipulation check wrong in both blocks')
    for (pid, b), g in T.groupby(['pid', 'block']):
        if g.aborted.sum() > 2:
            excl.setdefault(pid, f'>2 aborted trials in block {b}')
    keep = [p for p in P.pid if p not in excl]
    T, B = T[T.pid.isin(keep)], B[B.pid.isin(keep)]
    n = len(keep)
    md += ['## Sample', f'- Sessions loaded: {len(P)}; excluded: {len(excl)} {excl or ""}; analysed N = **{n}**',
           f"- Sequences: {P[P.pid.isin(keep)].seq.value_counts().to_dict()}"]
    for col in ['age', 'gender', 'robotExp']:
        if col in P:
            md.append(f'- {col}: {P[P.pid.isin(keep)][col].value_counts().to_dict()}')
    if 'calibAcc' in P:
        ho = pd.to_numeric(P.calibAccHeldOut, errors='coerce').dropna()
        md.append(f"- Calibration training accuracy: median {pd.to_numeric(P.calibAcc, errors='coerce').median():.0%}; "
                  f"held-out (half/half split): " + (f"median {ho.median():.0%} (n = {len(ho)})" if len(ho) else 'not logged'))
    md.append(f"- Manipulation check correct: {manip_all:.0%} of blocks (all sessions, before exclusions)")
    if n < 6:
        md += ['', f'> **Power note:** with N = {n}, the smallest possible exact two-sided Wilcoxon p is {2 / 2 ** max(n, 1):.4f}, '
               'so p < .05 is impossible (fewer non-zero differences = higher; see "effective n"). Treat all tests as descriptive; report effect sizes and CIs.']

    if not n:  # e.g. only the pilot so far
        (out / 'results.md').write_text('\n'.join(md + ['', 'No analysable participants yet.']) + '\n')
        print('\n'.join(md)); return

    # descriptives
    lat = T[~T.error & ~T.aborted.astype(bool)].groupby(['pid', 'condition']).latency.mean().unstack()
    W = B.pivot_table(index='pid', columns='condition', values=list(SUB) + ['RTLX'])
    md += ['', '## Descriptives (per-participant means)', '', '| Measure | Verbal M (SD) | Deictic M (SD) | α (both conditions pooled; n.a. < 10 rows) |', '|---|---|---|---|']
    for s, name in list(SUB.items()) + [('RTLX', 'RTLX (0–100)')]:
        a = alpha(B.filter(regex=f'^{s}\\d')) if s in SUB else np.nan
        v, d = W[s].get('verbal', pd.Series(dtype=float)), W[s].get('deictic', pd.Series(dtype=float))
        md.append(f'| {name} | {v.mean():.2f} ({v.std():.2f}) | {d.mean():.2f} ({d.std():.2f}) | {"n.a." if np.isnan(a) else f"{a:.2f}"} |')
    md.append(f"| Latency (s) | {lat.verbal.mean():.2f} ({lat.verbal.std():.2f}) | {lat.deictic.mean():.2f} ({lat.deictic.std():.2f}) | |")

    # H1a / H1b with Holm
    h1 = {s: paired(W[s].deictic, W[s].verbal) for s in ('ANT', 'INT')}
    adj = holm(np.array([h1['ANT']['p'], h1['INT']['p']]))
    md += ['', '## Confirmatory tests (Deictic − Verbal)',
           f"- **H1a Anthropomorphism:** {fmt(h1['ANT'])}, Holm p = {adj[0]:.3f}",
           f"- **H1b Perceived Intelligence:** {fmt(h1['INT'])}, Holm p = {adj[1]:.3f}"]
    # sensitivity: an undetected deictic error can lower deictic ratings (the blocking verbal robot can't make it)
    miss = set(T[T.error & (T.condition == 'deictic') & (T.detected == False)].pid)  # noqa: E712
    md.append(f"- Sensitivity without undetected deictic errors ({len(miss)} excluded): "
              + '; '.join(f"{SUB[s]} {fmt(paired(W[s].deictic.drop(miss, errors='ignore'), W[s].verbal.drop(miss, errors='ignore')))}" for s in ('ANT', 'INT')))
    # H2 (reframed 16 Dec): estimate the time cost of the verbal turn; deictic latency is fixed by design, so no test/d_z
    def cost(t):
        l = t.groupby(['pid', 'condition']).latency.mean().unstack()
        return paired(l.verbal, l.deictic) if {'verbal', 'deictic'} <= set(l) else None
    normal_t = T[~T.error & ~T.aborted.astype(bool)]
    md += ['', '## H2 — time cost of the verbal turn (estimation, Verbal − Deictic)']
    for label, t in [('all normal trials', normal_t), ('without trial 1', normal_t[normal_t.trial > 1]),
                     ('without unscripted repairs', normal_t[normal_t.repairs == 0])]:
        r = cost(t)
        if r:
            md.append(f"- {label}: Δ = {r['mean_diff']:.2f} s [95% t CI {r['ci'][0]:.2f}, {r['ci'][1]:.2f}], n = {r['n']}")
    rr = normal_t[normal_t.condition == 'verbal'].replyRT.dropna()
    if len(rr):
        md.append(f'- Verbal reply time (CONFIRM_END → REPLY_YES): median {rr.median():.2f} s, IQR {rr.quantile(.25):.2f}–{rr.quantile(.75):.2f}, n = {len(rr)} trials')
    md.append(f"- Deictic latency is fixed by design: SD across trials {normal_t[normal_t.condition == 'deictic'].latency.std():.2f} s")

    # order check
    order = P.set_index('pid').order
    md += ['', '## Order / carry-over check']
    for s in ('ANT', 'INT'):
        diff = (W[s].deictic - W[s].verbal).dropna()
        g = [diff[order[diff.index] == o] for o in ('AB', 'BA')]
        if all(len(x) for x in g):
            u = stats.mannwhitneyu(*g)
            md.append(f'- {SUB[s]} difference, AB vs BA: U = {u.statistic}, p = {u.pvalue:.3f} (n = {len(g[0])}/{len(g[1])})')

    # exploratory
    md += ['', '## Exploratory (uncorrected)']
    for s in ('ANI', 'LIK', 'SAF', 'RTLX'):
        md.append(f"- {SUB.get(s, s)}: {fmt(paired(W[s].deictic, W[s].verbal))}")
    pref = P[P.pid.isin(keep)].get('preference', pd.Series(dtype=str)).value_counts()
    md.append(f'- Preference: {pref.to_dict()}')
    k, m = pref.get('Look & point', 0), pref.get('Look & point', 0) + pref.get('Name', 0)
    if m:
        md.append(f'  - Binomial test (Look & point vs Name, excl. no preference): {k}/{m}, p = {stats.binomtest(k, m).pvalue:.3f}')
    err = T[T.error]
    if len(err):
        md += ['', '## RQ3 error trials (descriptive)', '| Condition | Detected | Detection RT (s) median |', '|---|---|---|']
        for c, g in err.groupby('condition'):
            md.append(f'| {c} | {g.detected.fillna(False).astype(bool).sum()}/{len(g)} | {g.detectRT.median():.2f} |')

    # perception accuracy + WoZ fallback (app CONF_MIN: perception used only if vote share >= 0.6 and it matches the wizard)
    def fallback(d):
        conf = pd.to_numeric(d.conf, errors='coerce').fillna(0)
        ok = (d.guess == d.target) & (conf >= CONF_MIN)
        hi = d.guess.notna() & (conf >= CONF_MIN)
        return (f'- Perception used on {ok.mean():.0%} of {len(d)}; **WoZ fallback on {1 - ok.mean():.0%}** '
                f'(no hand {d.guess.isna().mean():.0%}, low confidence {(d.guess.notna() & ~hi).mean():.0%}, confident but wrong {(hi & ~ok).mean():.0%}); '
                f'accuracy when confident {ok[hi].mean() if hi.any() else float("nan"):.0%}')
    pv = T.dropna(subset=['target'])
    valid = pv[pv.guess.notna()]
    md += ['', '## Pointing accuracy and WoZ fallback (in-study)']
    if 'cued' in pv:
        nn = pv[~pv.error]
        md.append(f"- Wizard target = cued object on {(nn.target == nn.cued).mean():.0%} of {len(nn)} normal trials (ground-truth check)")
    if len(valid):
        md.append(f'- Accuracy: {(valid.guess == valid.target).mean():.0%} of {len(valid)} trials with a prediction; '
                  f'no prediction on {pv.guess.isna().mean():.0%} of trials')
        k = int((valid.guess == valid.target).sum())
        md.append(f'- vs chance (1/5): {k}/{len(valid)}, binomial p = {stats.binomtest(k, len(valid), 0.2, alternative="greater").pvalue:.3f} (one-sided)')
        confusion(valid.target, valid.guess, out / 'confusion_study.png', 'In-study pointing')
        md.append(fallback(pv))
    else:
        md.append('- No perception predictions logged.')
    bench = [e for f in Path(data).glob('*_bench.json') for e in json.loads(f.read_text()) if e['event'] == 'BENCH']
    if bench:
        b = pd.DataFrame([e['data'] for e in bench])
        bv = b[b.guess.notna()]
        md += ['', '## Pointing benchmark', f"- People: {len({e['pid'] for e in bench})}; points: {len(b)}; no prediction: {b.guess.isna().mean():.0%}",
               f'- Accuracy (with prediction): {(bv.guess == bv.target).mean():.0%}', fallback(b), '', '| Object | Precision | Recall |', '|---|---|---|']
        for o in sorted(b.target.unique()):
            tp = ((bv.guess == o) & (bv.target == o)).sum()
            md.append(f'| {o} | {tp / max((bv.guess == o).sum(), 1):.2f} | {tp / max((bv.target == o).sum(), 1):.2f} |')
        confusion(bv.target, bv.guess, out / 'confusion_benchmark.png', 'Benchmark pointing')

    # figures
    fig, ax = plt.subplots(1, 3, figsize=(10, 3.4))
    for a, s in zip(ax, ('ANT', 'INT')):
        for _, r in W[s].iterrows():
            a.plot([0, 1], [r.verbal, r.deictic], 'o-', color='grey', alpha=.6)
        a.plot([0, 1], [W[s].verbal.mean(), W[s].deictic.mean()], 'o-', color='C0', lw=3)
        a.set(xticks=[0, 1], xticklabels=['Verbal', 'Deictic'], ylim=(1, 5), title=SUB[s], xlim=(-.3, 1.3))
    ax[2].boxplot([lat.verbal.dropna(), lat.deictic.dropna()], tick_labels=['Verbal', 'Deictic'])
    ax[2].set(title='Query → explanation (s)')
    fig.tight_layout(); fig.savefig(out / 'primary.png', dpi=200); plt.close(fig)

    T.to_csv(out / 'trials.csv', index=False); B.to_csv(out / 'blocks.csv', index=False)
    (out / 'results.md').write_text('\n'.join(md) + '\n')
    print('\n'.join(md))


def confusion(true, pred, path, title):
    labels = sorted(set(true) | set(pred))
    m = pd.crosstab(pd.Categorical(true, labels), pd.Categorical(pred, labels), dropna=False)
    fig, ax = plt.subplots(figsize=(4.2, 3.8))
    ax.imshow(m.values, cmap='Blues')
    ax.set(xticks=range(len(labels)), yticks=range(len(labels)), xticklabels=labels, yticklabels=labels, xlabel='Predicted', ylabel='True', title=title)
    plt.setp(ax.get_xticklabels(), rotation=45, ha='right')
    for (i, j), v in np.ndenumerate(m.values):
        ax.text(j, i, v, ha='center', va='center', color='white' if v > m.values.max() / 2 else 'black')
    fig.tight_layout(); fig.savefig(path, dpi=200); plt.close(fig)


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('--data', default='data/anonymized')
    ap.add_argument('--out', default='report/figures')
    a = ap.parse_args()
    main(a.data, a.out)
