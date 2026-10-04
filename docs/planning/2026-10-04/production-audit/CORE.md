# Core/runtime and delivery audit — 2026-10-04

Read-only audit of core revision `3194b967d404bb977109b3e442cafea82773c939`. No model inference, container build, production action, secret read, commit or GitHub write was performed. Findings below are candidates for engineering issues, not claims about measured production occurrence. The queue snapshot `/tmp/speechrelay-deep-audit-open.json` was checked; these do not duplicate #278/#279 or the excluded owner/dependency holds.

## Verified finding C1 — Preserve processed-audio accounting when queued audio is discarded (P1)

**Trigger/impact.** A cancellation/shutdown command reaches an AUDIO cohort before inference, or `engine.process()` fails before consuming its input. Both paths clear the queued count, turning submitted-but-unprocessed audio into processed audio. This overstates the terminal usage journal and the same terminal quota writeback, potentially spending a playground allowance on discarded/failed work. `session.completed.audio_seconds` intentionally describes submitted audio and should retain that meaning.

**Source at the audited SHA.** `dicon_serve/service/session.py:133` derives processed samples as submitted minus queued. `service/scheduler.py:1219` discards cohort audio without preserving this accounting; `_cancel` clears queued at `:1237`, then emits terminal at `:1253`. Failed inference clears queued at `:1151`, then emits terminal at `:1159`. Terminal emission journals at `:1371` and flushes quota at `:1378`; `_flush_quota` reads the affected processed counter at `:1349`. `_stop_sessions` calls discard then cancel (`:759`). Controls may join an audio cohort (`:798`).

**Measured negative probe.** A model-free session with 32,000 submitted samples and 16,000 queued samples was passed to real `Scheduler._cancel` with an EchoEngine and journal spy. Before: 16,000 processed. After: 32,000 processed; the terminal journal spy received 32,000. A second probe used an engine whose process raises before consuming any input, with one second queued; the failed batch was incorrectly journaled as 16,000 processed samples. No production billing amount or occurrence rate was measured.

**Smallest owned scope.** Core `service/session.py`, `service/scheduler.py`, and focused tests in `tests/test_usage.py` / `tests/test_service_units.py`. Keep accepted audio and successfully consumed audio separate across terminal transitions, or preserve the unconsumed count when dropping work. Do not fix the tests by redefining processed as submitted. Preserve cumulative monotonic, idempotent usage and submitted wire totals.

**Acceptance.** Drive real scheduler terminal paths with deterministic cohort ordering: one AUDIO then CANCEL; shutdown after admission before process; an engine raising before consumption; normal completion. Journal and quota callback must receive only successfully consumed samples, and exactly the remaining delta after a previous checkpoint. Prove submitted totals stay unchanged and the worker recovers/fails closed as designed. Run `/home3/adnan/conda-envs/dicon-cpu/bin/python -m pytest tests/test_usage.py tests/test_service_units.py -q`, then core fast tier, lint and format. No owner decision or cloud action is needed for implementation.

## Verified finding C2 — Expire completed local recordings before retry shipping (P1)

**Trigger/impact.** Blob upload is unavailable longer than a recording's retention tier while the VM/local disk survives. Completed spool directories have no expiry path: the local reaper explicitly excludes every manifest-bearing directory, and the shipper ignores its supplied current time and uploads expired recordings after recovery. Azure blob lifecycle cannot erase recordings still on the worker disk. The delay also starts newly uploaded blob lifecycle age late. This concerns completed local spool content, not #263's historical blob-version cleanup observation.

**Source at the audited SHA.** `service/content_reap.py:228-241` only removes old incomplete directories. `service/content_ship.py:170` discards `now`; `:187-203` uploads every completed session without consulting `ended_utc` or `retention_seconds`. The production CLI has no hidden expiry guard: `dicon_serve/cli.py:208-216` calls ship_once directly; `:272-275` calls the same incomplete-only local reaper after blob reaping. The existing `content_reap.expired` at `:141` already defines manifest expiry semantics.

**Measured negative probe.** Temporary spool held a complete recording ending 2026-09-01 with seven-day retention. With `now=2026-10-04`, `expired(manifest, now)` returned true; `reap_spool(..., max_age_seconds=1)` deleted zero directories, and the directory remained. The real `ship_once` called a recording uploader three times and reported one shipped session. No real bytes were uploaded. The exact synthetic output was:

```text
expired_manifest= True reaped_completed= 0 still_present= True
expired_upload_calls= 3 shipped= 1
```

**Smallest owned scope.** Core `service/content_ship.py`, `service/content_reap.py`, their focused tests, and CLI wiring only if needed. Reuse manifest expiry semantics; ensure expired completed local sessions are deleted under coordination with shipping and never uploaded, including the shutdown `--wait` path. Do not delete active recordings or usage journals. Local expiry must remain available when blob listing fails; currently the CLI's local reaper follows the network operation.

**Acceptance.** Seven-, 30- and 90-day exact-boundary tests: just before remains eligible, at/after expiry produces zero uploader calls and removes expired local customer content. Include upload outage/recovery, reaper/shipper concurrency, invalid manifest handling, active incomplete session protection, and usage isolation. Run `/home3/adnan/conda-envs/dicon-cpu/bin/python -m pytest tests/test_content_ship.py tests/test_content_reap.py -q`, then fast tier and deploy-asset checks if unit wiring changes. Implement/test offline now; any rollout/live proof must follow existing fleet authorization separately.

## Verified finding C3 — Keep deletion retryable after a partial blob-delete failure (P2)

**Trigger/impact.** The core `content delete` command deletes a recording manifest successfully, then deleting its transcript or audio fails. A retry lists only manifests, so it never revisits the surviving customer content. For a newly recorded 90-day session explicitly deleted early, the remaining current blobs can wait for tier lifecycle rather than successful explicit deletion. This is a recovery defect in an existing operator command; it is not the future cleanup observation #263. The control application's separate deletion path requires its own audit.

**Source at the audited SHA.** `service/content_reap.py:163-170` filters listing to manifest names; `:193` iterates only those. `:211-219` deletes manifest first; `:220-223` records a failure without a durable retry target. CLI `dicon_serve/cli.py:264-271` uses this implementation for both reap and explicit delete.

**Measured negative probe.** In-memory BlobLister/BlobDeleter contained manifest, transcript and audio. On explicit deletion, it deleted manifest then raised a synthetic one-time OSError on transcript. Repeated exactly the same selected delete with the store recovered. Output:

```text
first_failed= 1 second_scanned= 0 remaining_leaves= ['audio.wav', 'transcript.jsonl']
```

The helper therefore demonstrably loses its retry discovery; no Azure failure/cleanup duration was measured.

**Smallest owned scope.** Core `service/content_reap.py` and `tests/test_content_reap.py`; preserve ownership/location validation and usage-prefix isolation. Keep a validated durable deletion target until every content leaf is deleted, or otherwise discover and safely retry orphan content. Merely swallowing errors or changing the reported status is insufficient. Avoid making a partially deleted recording appear healthy during recovery.

**Acceptance.** Inject one-time failure independently for every deletion step, persist fake store mutations between invocations, and retry to zero remaining recording leaves with no other owner's or usage blob touched. Repeated deletion of an already deleted recording must be harmless. Run `/home3/adnan/conda-envs/dicon-cpu/bin/python -m pytest tests/test_content_reap.py -q`, then fast tier and lint/format. No new product decision is needed. Implementation does not authorize deletion of production content.

## Verified finding C4 — Align repository quickstart and Compose with the served engine (P2)

**Trigger/impact.** A new operator follows README's Run service commands or the repository Compose example on a clean environment. Those examples configure only the old dicon/Sortformer artifacts, but server defaults to HEAT4 and immediately refuses startup without its artifact. Compose also sets four sessions per worker, which HEAT4 rejects even after its artifact is supplied. These are local reproducibility/support defects, not authorization blockers or observed production downtime.

**Source at the audited SHA.** `README.md:166-173` exports PREQUANT/SORTFORMER paths without selecting dicon. `compose.yaml:25-26` likewise supplies only those old paths and `:38` sets MAX_SESSIONS=4. `service/server.py:39-43` defaults heat4 and requires its artifact; `:72-78` rejects any heat4 max sessions other than one. `docs/API.md:193-205` already distinguishes served HEAT4 versus dicon rollback accurately.

**Measured negative probe.** Called real `build_app_from_env` with a synthetic clean environment containing exactly the documented PREQUANT/SORTFORMER/THREADS values. It failed before loading models: `RuntimeError: DICON_HEAT4_ARTIFACT is required`. Source proves the additional Compose session-count refusal; no container was built or run.

**Smallest owned scope.** Core README, compose.yaml, docker/README.md or Dockerfile comment examples where the same obsolete invocation occurs, and a focused configuration smoke test. Present a runnable HEAT4 setup with the already-approved artifacts/N3 settings and one session per worker; label any retained dicon/TS setup explicitly with `DICON_ASR_ENGINE=dicon`. Preserve auth/bind fencing and all model defaults.

**Acceptance.** Documented clean-environment HEAT4 and explicit rollback config reach valid application configuration with a model factory stub; Compose maps the selected artifact paths and supported session/thread layout correctly. TS instructions name the rollback engine. Do not load models or run containers on the login node; any actual container smoke goes through Slurm or existing authorized build host. Run focused server/config tests and deploy-asset checks plus lint/format. No owner decision is needed to align instructions with existing decisions.

## Reproduction command and measured output

Durable script available for independent review: `/home3/adnan/conda-envs/dicon-cpu/bin/python docs/planning/2026-10-04/production-audit/repros/core-negative-probes.py` from the workspace. It imports service code but performs no model inference, network call or source edit. Temporary spool content and key/project identifiers are synthetic. The script covers C1 cancel and failed process, C2 expiry, C3 partial deletion, and C4 clean-env configuration. These probes exit zero to report current behaviour; future regression tests should assert the intended opposite invariants.

```text
C2 expired_manifest= True reaped_completed= 0 still_present= True
C2 expired_upload_calls= 3 shipped= 1
C3 first_failed= 1 second_scanned= 0 remaining_leaves= ['audio.wav', 'transcript.jsonl']
C1 before_cancel_processed= 16000
C1 after_cancel_processed= 32000 terminal_record_processed= 32000
C1 failed_batch_processed_samples= 16000 terminal_record_processed= 16000
C4 RuntimeError: DICON_HEAT4_ARTIFACT is required
```

## Verification and coverage

Focused existing suite run at this SHA: `/home3/adnan/conda-envs/dicon-cpu/bin/python -m pytest tests/test_usage.py tests/test_content_ship.py tests/test_content_reap.py -q` → **33 passed in 5.67s**. This establishes existing deterministic tests pass while the above negative probes fail their intended invariants. The probes use standard temporary directories and in-memory boundaries, never a fake store presented as live integration.

Read source for HTTP and WebSocket creation/attach ownership, authorizer/entitlement/quota gates, bounded receive/command/event queues, coalescing, same-instance resume and tombstone cleanup, model-owner failure/shutdown, journal/recorder, ship/reap, key consumption writes, container Dockerfile, ACR task/wrapper, core CI, worker units, ingress timeouts, and core README/API quickstart protocol and engine instructions. Confirmed current source supersedes the security-reviewer file's historical claim that customer key issuance does not exist. Read core AGENTS plus workspace STANDING/LESSONS and relevant decisions on current serving defaults, quota accounting, storage/retention and shutdown shipping. The approved HEAT4/N3 defaults were treated as invariants.

Coverage limits: no public API handshake/network fault test, live user entitlement/quota replay, Azure disk/cloud lifecycle or scale-in, container/image reproduction, model quality/capacity/memory soak, actual Azure SDK failure content, deploy what-if, or independent CI execution was performed. Current fleet/image identity comes from parent session context, not this audit's measurement. Delivery build/CI assets were reviewed statically; the local quickstart defect C4 was verified through real config parsing. Dirty-context image build provenance is a candidate for future investigation (`scripts/acr_build.sh` uploads the working directory and has no clean-tree gate), but this report does not elevate it without a tracked-source reproduction. #280's matched quality/all-eight identity evidence, #264's second-host quota fence, #248's hosted observability and #93/#9 launch gates remain excluded dependencies, not newly filed findings.
