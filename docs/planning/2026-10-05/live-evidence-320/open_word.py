"""#320 item 4a: find a returning speaker's open word in the rendered turns.

A case is a snapshot whose turn i belongs to speaker X, shows only an open
word (no committed words), follows a turn of another speaker, and X already
had an earlier turn. It passes if a later snapshot shows turn i still X's
with committed words, and no extra X turn was added after it meanwhile.
Usage: python open_word.py long-snaps.json.gz
"""
import gzip, json, sys

snaps = json.load(gzip.open(sys.argv[1]) if sys.argv[1].endswith(".gz") else open(sys.argv[1]))
cases = []
for k, snap in enumerate(snaps):
    turns = snap["turns"]
    for i, t in enumerate(turns):
        if i == 0 or t["n"] or not t["open"] or turns[i - 1]["s"] == t["s"]:
            continue
        if not any(u["s"] == t["s"] for u in turns[:i]):
            continue
        if any(c["first_t"] <= snap["t"] <= c["last_t"] and c["i"] == i for c in cases):
            continue
        filled = None
        for later in snaps[k + 1:]:
            lt = later["turns"]
            if len(lt) <= i or lt[0] != turns[0]:
                break
            if lt[i]["s"] != t["s"]:
                break
            if lt[i]["n"]:
                filled = {"after_s": round((later["t"] - snap["t"]) / 1000, 1), "words": lt[i]["n"],
                          "extra_turn_for_speaker": any(u["s"] == t["s"] for u in lt[i + 1:])}
                break
        cases.append({"i": i, "speaker": t["s"], "open": t["open"], "first_t": snap["t"], "last_t": later["t"] if filled else snap["t"], "filled": filled})
ok = [c for c in cases if c["filled"] and not c["filled"]["extra_turn_for_speaker"]]
print(json.dumps({"snapshots": len(snaps), "cases": len(cases), "filled_in_place": len(ok),
                  "examples": [{k: c[k] for k in ("i", "speaker", "open", "filled")} for c in cases[:5]]}, indent=1))
