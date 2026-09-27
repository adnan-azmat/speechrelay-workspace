"""Pre-quantized HEAT4 int8 (15895-15897) against load-time int8 (15841/15851/15852), 24 held-out windows."""
import json
from pathlib import Path
import numpy as np
old = Path('/home3/adnan/exp/heat4-integration-20260927'); new = Path('/home3/adnan/exp/heat4-int8-artifact-20260927')
arms = {'load_time_int8': [old / f'quality-heat4-{j}.json' for j in (15841, 15851, 15852)],
        'prequant_int8': [new / f'quality-heat4-{j}.json' for j in (15895, 15896, 15897)]}
rows, result = {}, {}
for arm, paths in arms.items():
    reports = [json.loads(p.read_text()) for p in paths]
    assert all(r['status'] == 'passed' for r in reports)
    rows[arm] = [row for r in reports for row in r['rows']]
    assert len({x['id'] for x in rows[arm]}) == 24
    result[arm] = {'jobs': [r['job_id'] for r in reports], 'git': sorted({r['git_revision'][:7] + ('' if r['git_diff_sha256'].startswith('e3b0c442') else '+dirty') for r in reports})}
    for m in ('cp', 'tcp'):
        e = sum(x['metrics'][m + '_errors'] for x in rows[arm]); w = sum(x['metrics'][m + '_length'] for x in rows[arm])
        result[arm][m + 'WER_percent'] = round(100 * e / w, 3)
    result[arm]['rtf_mean'] = round(float(np.mean([x['rtf'] for x in rows[arm]])), 3)
    if 'load_asr_s' in reports[0]:
        result[arm]['load_asr_s'] = [round(r['load_asr_s'], 2) for r in reports]
        result[arm]['rss_after_load_gb'] = [round(r['rss_after_load_gb'], 2) for r in reports]
assert [x['id'] for x in sorted(rows['load_time_int8'], key=lambda x: x['id'])] == [x['id'] for x in sorted(rows['prequant_int8'], key=lambda x: x['id'])]
words = lambda row: [{k: v for k, v in h.items() if k != 'committed_at'} for h in row['hypotheses']]  # committed_at is wall-clock
identical = sum(words(a) == words(b) for a, b in zip(sorted(rows['load_time_int8'], key=lambda x: x['id']), sorted(rows['prequant_int8'], key=lambda x: x['id'])))
result['windows_with_identical_hypotheses'] = f'{identical}/24'
groups = sorted({x['meeting'] for x in rows['prequant_int8']}); rng = np.random.default_rng(20260927); idx = rng.integers(0, len(groups), (10000, len(groups)))
for m in ('cp', 'tcp'):
    vals = []
    for arm in arms:
        e = np.array([sum(x['metrics'][m + '_errors'] for x in rows[arm] if x['meeting'] == g) for g in groups]); w = np.array([sum(x['metrics'][m + '_length'] for x in rows[arm] if x['meeting'] == g) for g in groups])
        vals.append(e[idx].sum(1) / w[idx].sum(1))
    result[m + '_prequant_minus_load_time_ci95_pp'] = [round(v, 3) for v in np.percentile(100 * (vals[1] - vals[0]), [2.5, 97.5])]
Path('summary.json').write_text(json.dumps(result, indent=2) + '\n'); print(json.dumps(result, indent=2))
