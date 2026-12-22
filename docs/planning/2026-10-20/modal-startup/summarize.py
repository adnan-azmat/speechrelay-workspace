"""Summarize only completed observations; keep failed attempts visible."""
import json
from pathlib import Path

root = Path(__file__).parent
summary = {'sdk_fresh_s': [], 'sdk_warm_s': [], 'startup': [], 'streams': [], 'websocket': [], 'excluded_attempts': []}
for path in sorted(root.glob('results*.json')):
    data = json.loads(path.read_text())
    if data['status'] != 'passed':
        summary['excluded_attempts'].append({'file': path.name, 'status': data['status'], 'failure_type': data.get('failure_type')})
        continue
    for call in data.get('calls', []):
        if call['kind'] == 'ready_after_idle':
            result = call['result']
            summary['sdk_fresh_s'].append(call['client_wall_s'])
            summary['startup'].append({'instance': result['instance'], **result['startup'],
                'after_server_response_s': call['client_end_utc_s'] - result['served_utc_s'],
                'before_model_load_s': result['startup']['load_start_utc_s'] - call['client_start_utc_s']})
        if call['kind'] == 'ready_warm':
            summary['sdk_warm_s'].append(call['client_wall_s'])
        if call['kind'] == 'stream':
            summary['streams'].append({k:v for k,v in call['result']['stream'].items() if k != 'timeline'})
    for trial in data.get('trials', []):
        summary['websocket'].append({'file': path.name,
            'condition': 'verified fresh worker' if data.get('verified_cold') else ('partially prewarmed by earlier probe' if trial['round'] == 0 else 'warm repeat'),
            **{k:v for k,v in trial.items() if k not in ['partial_lag_s', 'ready']},
            'instance': trial['ready']['instance'], 'startup': trial['ready']['startup'],
            'unauthenticated_http_status': data.get('unauthenticated_http_status')})
assert len(set(s['instance'] for s in summary['startup'])) == len(summary['startup'])
original = json.loads((root.parent / 'modal-experiments/summary.json').read_text())
expected = original['arms']['L4']['streams'][0]['per_session'][0]['transcript_sha256']
for stream in summary['streams']:
    assert stream['per_session'][0]['transcript_sha256'] == expected
for ws in summary['websocket']:
    assert ws['completed'] == 1 and ws['transcript_sha256'] == expected
summary['transcript_comparison'] = 'Every completed optimized stream matches original L4 word-sequence SHA256 on this one clip.'
(root/'summary.json').write_text(json.dumps(summary, indent=2) + '\n')
print(json.dumps({k:v for k,v in summary.items() if k in ['sdk_fresh_s','sdk_warm_s','transcript_comparison','excluded_attempts']},indent=2))
