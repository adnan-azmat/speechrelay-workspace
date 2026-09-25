import sys, importlib.util, numpy as np
sys.path.insert(0, '.')
from dicon_serve.service.speaker import SpeakerCountSelector as New
spec = importlib.util.spec_from_file_location('speaker_old', sys.argv[1])
m = importlib.util.module_from_spec(spec); sys.modules['speaker_old'] = m; spec.loader.exec_module(m)
Old = m.SpeakerCountSelector

def replay(cls, p, expected):
    sel, prev, changes, covered = cls(expected), None, [], 0
    act = p >= 0.5
    for start in range(0, len(p), 4):  # the engine updates in 0.32 s blocks
        cur = sel.update(p[start:start + 4])
        if cur: covered += act[start:start + 4][:, list(cur)].sum()
        if cur != prev: changes.append((round(start / 12.5, 1), cur)); prev = cur
    return changes, covered / max(1, act.sum())

if __name__ == '__main__':
    p = np.load(sys.argv[2]).astype(np.float32)
    for name, cls in (('old', Old), ('new', New)):
        changes, cov = replay(cls, p, 2)
        print(name, 'changes', changes, 'covered %.3f' % cov)
