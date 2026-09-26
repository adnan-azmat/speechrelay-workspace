# Independent review for the owner: is the goal being applied correctly, and did quality degrade?

You are reviewing work done by another agent (Claude, "session 17", 2026-09-26/27 UTC) in the
SpeechRelay workspace `/home3/adnan/repos/SpeechRelay`. The owner asked for this review because
they "see a lot of degradation compared to what was there before". Be direct and evidence-based.
Read before you judge: `AGENTS.md`, `docs/HANDOFF.md`, `docs/STANDING.md`, `docs/LESSONS.md`,
`dicon_serve/AGENTS.md`, `dicon_serve/docs/DECISIONS.md` (newest entries are at the TOP, plus the
three 2026-09-27 #249 entries near the END), and each repository's `AGENTS.md` you touch.

## Hard limits (production is live right now)

- **Review only.** Do not commit, push, merge, deploy, change Vercel/Azure/Neon/Table/Blob state,
  change GitHub issues, or scale/restart the fleet. A demo window is open for the owner's friends
  until about 03:02Z 2026-09-27 on worker instance 26; do not touch it or open sessions on it.
- Never print tokens, credentials, connection strings, subscription/tenant IDs or env values.
  Never read `.env` files.
- Models, benchmarks and containers run through Slurm (`sbatch`, `dicon_serve/slurm/`), never on
  the login node. If a measurement is needed to answer a question, you may submit one small,
  bounded Slurm job from a clean commit or a scratch copy; say exactly what it measured.
  Otherwise, reason from the code and the recorded evidence and say what is unmeasured.
- Write only inside `docs/planning/2026-09-27/astra-review/` (your report) and a scratch dir.

## The owner's goal, in their words (2026-09-27)

1. "ideally i want this low latency setting with new diarizer" (the #249 N3 + 800 ms defaults).
2. For the N3 diarizer: "use N3 fp32 with HEAT4 model . so max 8 spm [speakers per meeting] but
   max 4 overlap. heat4 already trained ... maybe you can test if we can run it in realtime .
   backend frontend works . see if fp32 fits for each otherwise int8 for heat4 asr".
3. "for choosing quant and getting resource usage and accuracy no need to use azure . can do here"
   (on the cluster).
4. Pick a quantized N3 from https://huggingface.co/models?other=base_model:quantized:nvidia/Nemotron-3-Diarization
   "which works for our hardware ... the correct quant vs accuracy tradeoff ... also memory".
5. A demo for friends on the fleet, with N3 fp32, backend and frontend checked first.

## What the agent did (verify each claim; do not trust it)

- dicon_serve `64ef09e`: `TableKeyStore` issues with `create_entity`; `_decode` returns None for a
  row without salt/digest; `list_keys` uses `query_entities`; new `tests/test_table_keystore_sdk.py`.
  Control `f30c159` re-vendored it; control `3a628b9` (continuation markers), `d8a153a` (test budget).
- #217 cutover step 3a on Vercel (env scopes, two preview deployments deleted); one production key
  scan (`docs/planning/2026-09-26/cutover-217/`).
- #249 itself (N3 + 800 ms, core `2b88060`, PR #250) was merged by a DIFFERENT parallel session;
  review it too: `dicon_serve/docs/reviews/N3_800MS_REVIEW.md`, `n3_azure_e2e.json`, the diff
  `git -C dicon_serve diff 64ef09e 2b88060`, workspace `docs/planning/2026-09-27/n3-249/`.
- The demo: N3 fp32 staged on the live worker from core `9ebdea7` (`docs/planning/2026-09-27/n3-demo/`,
  with `stage.sh`, `activate.sh`, `backend-result.txt`, `ui-result.json`, `ui-text.txt`, screenshots).
- Its answers to the owner: 8 speakers not possible tonight (ASR serves at most 4 per session;
  playground pinned to `speakers_2` in control); HEAT4 prototype not wired into the service and not
  real-time on Slurm (dicon_serve branch `research/heat4-serving-20260924`,
  `docs/research/HEAT_SERVING.md`; training in `/home3/adnan/DiCoN_NTU`, branch
  `research/heat-sot-refine-20260925`, `docs/HEAT_SOT_REFINEMENT_20260925.md`); HF pick: measure our
  own PyTorch int8 first, then only `s0undy/nemotron-3-diarization-onnx-int8` (streaming step),
  GGUF/MLX/CoreML/LiteRT ruled out; memory ~400 MB fp32 vs ~110-120 MB int8 per process.
- Recorded in `dicon_serve/docs/DECISIONS.md` (`9ebdea7`, `42b742d`), `docs/HANDOFF.md`, issue #251.

## Questions to answer

1. **Degradation.** Compare transcript quality and behaviour before and after: the Sortformer v2.1 /
   `[70,13]` fleet (e.g. `docs/planning/2026-09-24/rollout/`, `fleet-pass-6/`,
   `docs/planning/2026-09-25/soak-53/`, `long-session-245/`, `rollout-245-246/`) against the N3 /
   800 ms runs (`n3-249/ui-text.txt`, `n3-demo/ui-text.txt`, backend results). Is there a real
   regression (fragmented one-word finals, speaker swaps, word errors, latency)? What is the most
   likely cause: the ASR context cut from `[70,13]` to `[70,9]`, N3 at chunk 8 / right 2, the
   private N3 adaptation (80 ms grid reduction, 8 internal slots → 4 served), the blank bias, or
   the test clip? Was any accuracy (cpWER/DER) measured for N3 + 800 ms against the old defaults?
   If not, say so plainly and name the exact measurement that would settle it.
2. **Goal fit.** Is the recorded plan (DECISIONS `42b742d`, #251, HANDOFF tasks 3-4) the correct way
   to reach the owner's goals 1-4? Are the agent's claims right: the 4-speaker served cap, the
   `speakers_2` playground limit, HEAT4 status and real-time evidence, the HEAT4 checkpoint
   (job 14673), the HF model analysis and memory numbers? What is wrong or missing?
3. **Correctness of the code the agent changed** (the keystore and control commits above): bugs,
   missing tests, invariants broken (`dicon_serve/AGENTS.md`, `speechrelay-control/AGENTS.md`).
4. **Anything unsafe or unrecorded** in the live actions (Vercel, the scan, the demo staging, the
   account-key blob uploads).

## Output

Write `docs/planning/2026-09-27/astra-review/REPORT.md`: a verdict per question (correct /
partly / wrong), each finding with file:line or evidence path, severity, and the concrete fix or
measurement you recommend, most important first. Mark anything you could not verify. Keep it
plain and under about 250 lines.
