"""Daily check + anonymize: data/raw/*.json → data/anonymized/ (docs/04 §Ethics).

python analysis/prep.py            # after each session day
Prints completeness per participant and the sequence balance so far. Free text (why/comments/field)
and the browser user agent are moved to data/raw/open_text.csv (private) and removed from the public copy.
"""
import csv, json
from collections import Counter
from pathlib import Path

RAW, ANON = Path('data/raw'), Path('data/anonymized')
PRIVATE = {'why', 'comments', 'field', 'ua'}


def main():
    ANON.mkdir(parents=True, exist_ok=True)
    best = {}
    for f in sorted(RAW.glob('*.json')):
        ev = json.loads(f.read_text())
        key = (ev[0]['pid'], f.name.endswith('_bench.json')) if ev else None
        if ev and ev[0]['data'].get('simcam'):
            print(f'SKIPPED {f.name}: simulated camera (?simcam=1), test run only')
            continue
        if key and len(ev) > len(best.get(key, [])):
            best[key] = ev
    text, seqs = [], Counter()
    for (pid, is_bench), ev in sorted(best.items()):
        for e in ev:
            for k in PRIVATE & e['data'].keys():
                text.append({'pid': pid, 'field': k, 'text': e['data'].pop(k)})
        (ANON / f"{pid}_{'bench' if is_bench else 'session'}.json").write_text(json.dumps(ev))
        if is_bench:
            print(f'{pid}: benchmark, {sum(e["event"] == "BENCH" for e in ev)} points')
            continue
        names = [e['event'] for e in ev]
        trials = Counter(e['block'] for e in ev if e['event'] == 'TRIAL_END' and e['block'] > 0)
        aborted = sum(1 for e in ev if e['event'] == 'TRIAL_END' and e['data'].get('aborted'))
        calib = next((e['data'] for e in ev if e['event'] == 'CALIB_DONE'), {})
        seqs[ev[0]['seq']] += 1
        flags = [w for w, bad in [('INCOMPLETE', 'SESSION_END' not in names), ('missing trials', trials != Counter({1: 5, 2: 5})),
                                  (f'{aborted} aborted', aborted > 0), ('no camera', calib.get('skipped'))] if bad]
        print(f"{pid} {ev[0]['seq']}: trials {dict(trials)}, questionnaires {names.count('QUESTIONNAIRE_SUBMIT')}, "
              f"calib acc {calib.get('calibAcc')}  {' | '.join(flags) or 'OK'}")
    with open(RAW / 'open_text.csv', 'w', newline='') as f:
        w = csv.DictWriter(f, ['pid', 'field', 'text'])
        w.writeheader()
        w.writerows(text)
    print('sequence balance:', dict(seqs))


if __name__ == '__main__':
    main()
