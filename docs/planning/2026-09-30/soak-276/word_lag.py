"""#276: when was each word of the clip published, and did any arrive in pieces?

    python word_lag.py <soak.json> <clip-sidecar.json>

The clip's turns are LibriSpeech test-clean utterances placed at `start_s`;
the LibriSpeech forced alignments give each word's end inside its utterance,
so a word ends in the clip at `start_s + end`. The soak records every partial's
appended words with the partial's `audio_end_s` (session time, core `71a65bf`).

Per reference turn, the published words of each speaker label between the
turn's start and 20 s after its end (or the speaker's next turn) are aligned to the turn's words
(difflib); the label with the most matches owns the turn. A match that is a
single word shorter than four letters, alone between mismatches, is not used. A matched word's
lag is `audio_end_s` minus the word's end: how much later audio the worker had
consumed when it published the word. A split word is a reference word the
alignment replaces with two or more consecutive published tokens that join
to it (the #274 failure mode).
"""

import ast
import difflib
import json
import re
import sys
from collections import defaultdict

ALIGN = "/home3/adnan/data/LibriSpeech/test-clean/{0}/{1}/{0}-{1}.alignments.txt"
AFTER_S = 20.0


def norm(word):
    return re.sub(r"[^a-z0-9']", "", word.lower())


def reference_turns(sidecar):
    cache = {}
    turns = []
    for turn in sidecar["turns"]:
        speaker, chapter, name = turn["source"].split("/")
        if (speaker, chapter) not in cache:
            rows = {}
            for line in open(ALIGN.format(speaker, chapter)):
                utt, tokens, ends = line.strip().split("$")
                rows[utt] = (ast.literal_eval(tokens), ast.literal_eval(ends))
            cache[speaker, chapter] = rows
        tokens, ends = cache[speaker, chapter][name.removesuffix(".flac")]
        words = [(norm(t), turn["start_s"] + e) for t, e in zip(tokens, ends) if t != "?"]
        # The clip is cut at its length; words past it were never streamed.
        words = [w for w in words if w[1] <= sidecar["seconds"]]
        if words:
            turns.append({"index": turn["speaker_index"], "start": turn["start_s"], "words": words})
    # A speaker's next turn bounds the search: its words cannot be published
    # before it starts (the first word ends later still, and HEAT4 publishes
    # about 2 s after a word ends), so words published past that point may be
    # the next turn's, and a common word there is a false match.
    for i, turn in enumerate(turns):
        later = [t["start"] for t in turns[i + 1 :] if t["index"] == turn["index"]]
        turn["until"] = min([turn["words"][-1][1] + AFTER_S] + [t + 1.0 for t in later[:1]])
    return turns


def published_streams(session):
    streams = defaultdict(list)  # label -> [(word, audio_end_s)]
    for label, audio_end, appended in session["partial_words"]:
        for word in appended:
            if norm(word):
                streams[label].append((norm(word), audio_end))
    return streams


def score(session, turns):
    streams = published_streams(session)
    lags, splits, last_unmatched, unmatched_turns, total = [], [], [], 0, 0
    for turn in turns:
        ref = [w for w, _ in turn["words"]]
        total += len(ref)
        best = None
        for label, stream in streams.items():
            window = [(w, t) for w, t in stream if turn["start"] <= t <= turn["until"]]
            hyp = [w for w, _ in window]
            matcher = difflib.SequenceMatcher(a=ref, b=hyp, autojunk=False)
            matched = sum(block.size for block in matcher.get_matching_blocks())
            if best is None or matched > best[0]:
                best = (matched, label, window, matcher)
        if best is None or best[0] == 0:
            unmatched_turns += 1
            continue
        _, label, window, matcher = best
        last_matched = False
        for op, i1, i2, j1, j2 in matcher.get_opcodes():
            # A lone short word ("to", "his") matches a later turn of the same
            # label too easily; the replays showed such false 17 s lags.
            if op == "equal" and (i2 - i1 > 1 or len(ref[i1]) >= 4):
                for k in range(i2 - i1):
                    word, word_end = turn["words"][i1 + k]
                    at = window[j1 + k][1]
                    lags.append((round(at - word_end, 2), word, round(word_end, 2), label))
                    last_matched |= i1 + k == len(ref) - 1
            elif op == "replace" and j2 - j1 > i2 - i1:
                # Look for one reference word spelled by consecutive tokens.
                for i in range(i1, i2):
                    target = ref[i]
                    for j in range(j1, j2):
                        joined = ""
                        for k in range(j, j2):
                            joined += window[k][0]
                            if joined == target and k > j:
                                splits.append(
                                    {
                                        "word": target,
                                        "end_s": round(turn["words"][i][1], 2),
                                        "pieces": [w for w, _ in window[j : k + 1]],
                                        "label": label,
                                    }
                                )
                            if len(joined) >= len(target):
                                break
        if not last_matched:
            last_unmatched.append({"word": ref[-1], "end_s": round(turn["words"][-1][1], 2)})
    values = sorted(x[0] for x in lags)

    def q(p):
        return values[min(len(values) - 1, int(p * len(values)))]

    late = sorted((x for x in lags if x[0] > 3.0), reverse=True)
    return {
        "reference_words": total,
        "matched_words": len(values),
        "unmatched_turns": unmatched_turns,
        "lag_p50_s": q(0.5),
        "lag_p95_s": q(0.95),
        "lag_p99_s": q(0.99),
        "lag_max_s": values[-1],
        "over_3s": len(late),
        "late_words": [
            {"lag_s": a, "word": b, "word_end_s": c, "label": d} for a, b, c, d in late[:20]
        ],
        "split_words": splits,
        # A word held past the speaker's next turn (#274) shows up here, not as a lag.
        "turns_last_word_unmatched": len(last_unmatched),
        "last_words_unmatched": last_unmatched[:20],
    }


if __name__ == "__main__":
    soak = json.load(open(sys.argv[1]))
    sidecar = json.load(open(sys.argv[2]))
    turns = reference_turns(sidecar)
    for session in soak["session_results"]:
        if session.get("partial_words"):
            print(json.dumps({"session_index": session["session_index"], **score(session, turns)}, indent=1))
