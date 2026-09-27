# Lane: integrate HEAT4 serving end to end (N3 fp32, up to 8 speakers, at most 4 at once)

You are implementing, in isolated worktrees, the owner's goal recorded in
`/home3/adnan/repos/SpeechRelay/dicon_serve/docs/DECISIONS.md` (top two entries,
2026-09-27, `9ebdea7` and `42b742d`): **a playground session with up to eight
speakers, at most four speaking at once, using the released Nemotron-3-Diarization
(N3) in fp32 and the trained HEAT4 ASR; fp32 ASR if one session runs in real time,
otherwise int8.** The owner asked for this to be done properly. The orchestrator
(Claude) will review, re-test and commit your work; **you never commit**.

Read first, fully: `/home3/adnan/repos/SpeechRelay/AGENTS.md`,
`/home3/adnan/repos/SpeechRelay/docs/planning/2026-09-27/astra-review/REPORT.md`
(your own earlier review; its findings are requirements here),
`dicon_serve/AGENTS.md`, `speechrelay-play/AGENTS.md`, `speechrelay-control/AGENTS.md`
and `docs/TRAPS.md` there, `dicon_serve/docs/reviews/N3_800MS_REVIEW.md`,
dicon_serve branch `research/heat4-serving-20260924` (`docs/research/HEAT_SERVING.md`,
`scripts/heat/`, its engine and tests: `git -C <core worktree> diff main...research/heat4-serving-20260924`),
DiCoN_NTU branch `research/heat-sot-refine-20260925`
(`docs/HEAT_SOT_REFINEMENT_20260925.md`, `reports/refine/selection.json`), and the
HEAT4 export `/home3/adnan/exp/DiCoN_refine20260925/artifacts/heat4/{manifest.json,heat4.nemo}`.

## Worktrees you own (write only here, plus your scratch dir)

| repo | worktree | branch, base |
|---|---|---|
| dicon_serve (core) | `/home3/adnan/repos/SpeechRelay-lanes/heat4-core` | `lane/heat4-integration` from `42b742d` |
| speechrelay-play | `/home3/adnan/repos/SpeechRelay-lanes/heat4-play` | from `5bb56eb` (node_modules symlinked) |
| speechrelay-control | `/home3/adnan/repos/SpeechRelay-lanes/heat4-control` | from `d8a153a` (node_modules symlinked) |

Scratch and report: `/tmp/claude-1079/-home3-adnan-repos-SpeechRelay/b05c6d8a-c79a-4136-86f4-ecaa094ad9b5/scratchpad/heat4-lane/`.
Slurm outputs: under `/home3/adnan/exp/heat4-integration-20260927/` (create it).
Touch nothing else. Never edit the main checkouts under `/home3/adnan/repos/SpeechRelay/`.

## Hard limits

- **Do not commit, push, merge, deploy, or change GitHub, Vercel, Azure, Neon, the key
  Table or Blob.** Do not touch the Azure fleet: a demo window is open on it until 03:02Z.
- Never read `.env` files; never print tokens, credentials, HF token, subscription or tenant IDs.
- Models, benchmarks and containers run only through Slurm (`sbatch`,
  `dicon_serve/slurm/` patterns; core Python `/home3/adnan/conda-envs/dicon-cpu/bin/python`),
  never on the login node. Commit-free runs must record the worktree's `git diff` hash so
  results are traceable; the fast test tier is fine on the login node.
- **Default behaviour does not change.** Every new capability is off unless configured.
  Public copy, public protocol defaults, the published capacity and the playground's
  two-speaker default stay as they are.
- If you find that an existing file must change beyond this spec, or a decision below is
  wrong, stop that part and say so in the report with the evidence.

## Decided design

1. **Play: accept all eight speaker labels (ships independently; this is a live bug today).**
   `speechrelay-play/src/lib/transcript.ts` (`validSpeaker`, `/^speaker_[0-3]$/`, line 152)
   and `src/app/playground.tsx` (legend filter, line 993) accept `speaker_0`–`speaker_7`.
   Colours come from the existing `--color-speaker-1`…`-8` tokens (eight per mode already in
   `src/design/tokens.css`; never edit `src/design/`). Update play's obsolete four-slot
   invariant wherever it is asserted. Tests: finals for `speaker_4` and `speaker_7` are kept,
   rendered in the legend and included in copy/download exports; a late replacement into
   slot 5 keeps its words. Each test must fail against today's filter.
2. **Core: a configured ASR engine `heat4`, default the current engine.** Port the HEAT
   serving engine from `research/heat4-serving-20260924` into main's service, adapted to
   main's in-process N3 (main already runs N3 in-process via its private pinned inference
   code; do not bring back the research branch's separate NeMo process unless HEAT4's ASR
   cannot load in the pinned runtime — if so, stop and report). Config: a new
   `ServiceConfig` field and env var following the existing naming in
   `dicon_serve/service/config.py` (for example `DICON_ASR_ENGINE=heat4`) plus the HEAT4
   artifact path; the model must match `manifest.json`'s sha256 (strict load, as N3 does).
   With `heat4`: up to **8 speaker identities** per session, at most **4 ASR rows**
   (`max_asr_batch_rows = 2` unchanged), least-recent routing and full word-span attribution
   with 1.28 s lookback as the manifest specifies; overflow beyond four active speakers is
   visible (an `unknown`/overflow attribution the protocol already allows, or report what
   is needed), never silently dropped. Without `heat4` every current limit and behaviour
   is byte-for-byte the same (1..4 speakers).
3. **Protocol and entitlements.** `expected_num_speakers` accepts 1..8 and `auto` only when
   the engine is `heat4`; otherwise 5..8 are refused exactly as today's out-of-range values.
   The worker accepts scopes `speakers_5`…`speakers_8` only under `heat4`; unknown or
   malformed scopes still fail closed. Update `contracts/v1/` through
   `tests/test_contract_fixtures.py` and copy `metadata.json` and
   `speechrelay-contracts.json` byte-identically into play and control (dicon_serve AGENTS:
   regenerate, then copy two files; `supplier_git_revision` rule in `docs/STANDING.md`).
   Metadata reports the engine and the speaker limits so a client can tell.
4. **Control:** the playground token's speaker scope comes from a new env var
   `PLAYGROUND_SPEAKERS` (integer 1..8, default 2, invalid values fail closed to the
   default with a log line, never an error to the user); add it to
   `.speechrelay/manifest.json` env names. `src/app/api/playground/token/route.ts` line 51
   is where `speakers_2` is written today. No other control change.
5. **Play:** the requested `expected_num_speakers` comes from
   `NEXT_PUBLIC_PLAYGROUND_MAX_SPEAKERS` (1..8, default 2, `PLAYGROUND_MAX_SPEAKERS` in
   `src/lib/session.ts`). No copy change.
6. **Keystore file-store fence (your report §8).** `FileKeyStore` issue refuses a key id
   that already exists in the raw file, fence rows included, atomically inside `_mutate`;
   forced-collision regression test that fails against today's code. This changes
   `keystore.py`: update `PINNED_KEYSTORE_SHA256` in core and re-vendor into the control
   worktree with `scripts/revendor-keystore.sh` (the header will name the base commit;
   the orchestrator re-vendors after committing). Table behaviour unchanged.

## Measurements (Slurm; results decide fp32 vs int8 — do not choose a default yourself)

- **M1, the quality gate you specified:** four arms on identical PCM, ASR artifact, blank
  bias 0.5 and selector: (A) SF v2.1 12:4/left1/cache188/update144 + `[70,13]`; (B) SF +
  `[70,9]`; (C) N3 8:2/left0/cache264/update222 + `[70,13]`; (D) N3 + `[70,9]`. Set every old
  parameter explicitly. Data: the demo clip (`/home3/adnan/data/TS_ASR/long_session_245/clip/mix_2spk_120s.wav`
  and its references from the sidecar) plus fixed AMI-SDM and NOTSOFAR subsets
  (≤4 speakers) the repo's harnesses already use. cpWER, speaker-attributed tcpWER, DER,
  committed-word delay, RTF, peak RSS; paired intervals by recording.
- **M2, HEAT4 real time:** N3 fp32 + HEAT4 fp32 (the exact export and attribution policy),
  one session, on a pinned 8-core and a 16-core allocation (the fleet worker is
  Standard_F16als_v6, two containers): RTF, partial/final lag over ≥120 s, peak RSS/PSS of
  the whole process. Data with up to 8 speakers and ≤4 overlapping (build a documented
  synthetic mix if no held-out set has 8), plus the 24 HEAT4 test windows for tcpWER against
  ordinary DiCoN (31.23%) on the same windows.
- **M3, only if M2's fp32 does not keep real time on 8 cores:** HEAT4 per-channel int8
  (ASR only; the diarizer stays fp32), same runs, including accuracy after quantization.
- Smoke with `--limit 8` first. Keep jobs bounded; cancel only your own jobs.

## Verification you run

- Core fast tier: `/home3/adnan/conda-envs/dicon-cpu/bin/python -m pytest tests -q`
  (baseline on `main` after #249: 801 passed, 16 skipped); `ruff check .`, `ruff format --check .`.
  The Azure SDK tests need `PYTHONPATH=/tmp/claude-1079/-home3-adnan-repos-SpeechRelay/b05c6d8a-c79a-4136-86f4-ecaa094ad9b5/scratchpad/azsdk`.
- Play: `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`
  (baseline not measured by the orchestrator; measure it on the untouched base first).
- Control: the same five (`DATABASE_URL=postgresql://replace-me pnpm build`); baseline
  58 files / 529 tests with `--testTimeout=60000`.
- Every new test must be shown to fail against the old code or a compiling mutation.
- Real-model tests through Slurm: one MT session with the `heat4` engine end to end through
  the service's WebSocket on the Slurm node (localhost only), 8 identities, and the same with
  the default engine to prove it is unchanged.

## Report

Write `REPORT.md` in the scratch dir: what changed per repository (files, why), every test
added and its failing-first proof, M1–M3 tables with job ids and paths, the recommendation
on fp32 vs int8 and whether the quality gate passes, what you could not verify, and anything
you stopped on. Plain English, under about 250 lines.
