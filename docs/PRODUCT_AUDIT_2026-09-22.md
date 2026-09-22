# SpeechRelay product and engineering audit — 2026-09-22

Publication update (2026-09-22): the owner authorized publication of the reviewed
implementation. See the [publication receipt](planning/2026-09-22/implementation/PUBLICATION.md),
[integrated review](planning/2026-09-22/implementation/REVIEW.md) and
[current handoff](HANDOFF.md). Original findings below remain dated audit evidence;
live status is in the central queue. Follow-ups #214–#219 cover the shared example,
continuation/retention, credential recovery and print regression.

## Conclusion

SpeechRelay has a credible, distinctive transcript identity and substantial
application foundations. Its largest current-product gaps are the distance
between recording controls and results, unbounded startup, uncertain mutation
outcomes presented as rollback, and an incomplete Quickstart. These matter more
than another visual redesign or a broader feature portfolio.

The primary audience remains self-serve developers evaluating speaker-separated
transcription. The first successful experience is: understand current limits,
sign in, record a two-person conversation, see readable output, finish, and keep
a copy. Returning users should find the playground and allowance quickly;
history becomes the return destination only when its existing release gates are
satisfied. Do not imply that saved history exists today.

Preserve Transcript: paper marketing/docs, ink application, Source Serif output
and headings, Plex Sans UI, Mono technical details, green actions, red capture,
rules and indentation. No new identity, gradients, generic card grid, decorative
animation, model portfolio or unmeasured claims. The differentiation is a clear,
useful transcript experience within existing capabilities.

## Baseline and provenance

The audit read workspace/repository instructions, README, HANDOFF, STANDING,
LESSONS, DELEGATION, relevant DECISIONS, design principles/pinning rules,
reviewer definitions, manifests, CI and application code. It examined the central
queue, comments and relevant closed issues. Three read-only audit lanes examined
control, play/core contracts, and content sites; consequential findings were
checked by the orchestrator against primary code and existing decisions.

| Repository | Inspected baseline | Evidence caveat |
| --- | --- | --- |
| workspace | 813f522 | Handoff was behind concurrent work; planning changes are uncommitted |
| core | eb29c64 | Contracts/auth integration only; no model or infrastructure assessment |
| www | 1ca0fa9 | Public rendered pages and source |
| play | f02dbfd | #151 landed during audit; public entry plus intercepted fixtures |
| control | 8f093a7 then 3b1ba2e | Another session completed #173; no signed-in live inspection |
| docs | 619fb8a | Public pages, content and protocol comparison |
| status | 55abbb1 | Local scaffold only; #182 later claimed by another session |

GitHub was accessible. At the first measured snapshot 45 open issues carried
status:review; this count is historical, not a live tracker. The final planning
start doctor, run with dicon-cpu Python and --probe-github, failed because the
status checkout contained #182's active changes. Other checkout doctors and
GitHub default-branch CI passed. Do not discard dirty work to make the doctor
pass. A later handoff records the final recheck.

Fresh delegated verification: www 226 tests/25 files; docs 170/24; status baseline
87/10; play 232/22 and 43 Chromium e2e; core contract/entitlement subset 17.
The play bundle check measured 183.7 kB gzip under its 200 kB budget. These are
reported lane runs, not invented full-suite receipts. Control's concurrent #173
comment reports 381 tests/47 files and a clean receipt at 3b1ba2e; the audit did
not independently rerun that suite. No model tests or live storage checks ran.

Read-only production GETs returned account signed_in:false, schema level with
expected/applied 15, and fleet:down. The last means no successful bounded probe,
not proof of deliberate shutdown. Initial live playground navigation triggered
its existing automatic attempt-report POST; no form was submitted. Subsequent
fixture visits intercepted application APIs and WebSockets before loading.

## Product and application map

| Site/routes | Responsibility | Services and boundary |
| --- | --- | --- |
| www /, /pricing, /waitlist, /privacy, /terms, /dpa | Value, access, conversion, trust | Static content except approved waitlist POST to control; no personalized auth fetch |
| play / | Evaluation, capture, stream, transcript and export | Credentialed control account/token requests, public status probe, best-effort attempt POST, worker WebSocket |
| control /signin, /signout, /playground | Authentication and fixed return path | Auth.js database sessions; /playground returns to intended playground without arbitrary redirect input |
| control /dashboard, /dashboard/usage, /dashboard/settings | Account, allowance, usage, settings | Authenticated database reads and origin-checked mutations |
| control /dashboard/sessions and /dashboard/sessions/[sessionId] | History and detail when available | Ownership/expiry SQL predicates, application sync, authorized download handlers |
| docs / and ten topic routes | Developer onboarding and reference | Static content transcribed from core API.md; route-aware nav and code copy |
| status / | Explicit scaffold | Static typed data; not deployed, no live monitoring feed |

Application endpoints inspected include playground account/status/token/attempts,
settings retention GET/PUT, account erasure GET/POST, account deletion POST,
sessions list/detail/delete/download, project key issuance/revocation, waitlist,
health and retention cron. Source anchors: control src/app/api, src/lib/auth,
src/lib/playground-ledger.ts, src/lib/sessions.ts, src/lib/session-sync.ts,
src/lib/content-deletion.ts and src/lib/account-deletion.ts.

Ownership and data flow:

- Auth.js cookies are host-only; server handlers validate database sessions.
  Cross-origin playground reads use the narrow configured origin and credentials.
  Read-only account checks mint no grant; token issuance is a separate mutation.
- Provider-account grants carry lifetime/daily allowance and playground ownership.
  SQL serialization and reservations prevent simple concurrent grant overspend;
  unused expired grants are released under existing semantics. This is not a
  strict fleet-wide metering guarantee.
- API sessions belong to authorized projects; membership predicates protect
  project/key/session/usage reads. Raw key material is returned only at issuance.
- PostgreSQL owns application records; external key-store projections are read
  by the worker. Blob content and transcript materialization are application
  integrations, not authorization to enable storage.
- Durable deletion intents hide content and retry physical removal; tombstones
  protect against late-upload resurrection. Account deletion revokes credentials
  before final deletion and keeps the anti-abuse usage ledger.
- www owns shared design bytes; consumers re-pin after the producer commit.
  Core contracts/v1 owns credential fixtures; consumer bytes must match pins.
  Docs protocol transcription remains manual and must cite API.md.

## Journey coverage and findings

Definitions: **verified** means the named environment was exercised;
**implemented** means source/test evidence exists but relevant live proof is
missing; **known issue** is reconciled with the queue; **new gap** has primary
source or rendered evidence; **hypothesis** needs bounded investigation;
**unavailable** is deliberate or outside scope.

| Journey | Classification and evidence | Action |
| --- | --- | --- |
| First visit to understanding | Verified public www at all widths; coherent identity, replay and limits | Preserve identity; improve pricing next action |
| Pricing to current access | New rendered gap: available section has no local playground CTA | Specification I |
| Playground sign-in and return | Implemented fixed control /playground return; signed-out browser verified; actual OAuth not tested | Preserve #129/#130 explicit live-account gates |
| Prepare/start | Implemented account-before-mic normal path; requests can hang indefinitely; unknown account can still reach mic | Specification B |
| Recording progress to result | New rendered fixture gap: static explanation separates controls and transcript | Specification C |
| Permission denial/no speech | Existing fixture paths and tests; no physical-mic proof | Retain checks; expand late permission cancellation in B |
| Service unavailable/disconnect | Existing terminal distinctions; new unsupported stopped-fleet claim | Specification D |
| Timeout/quota/auth retry | Finishing timeout implemented #201; startup not bounded; no automatic reconnect | B; retain #201 live gate and allowance tests |
| Copy/export/unsaved | Implemented and browser-fixture visible, including failed session results and explicit clear label | Preserve #146/#161/#176/#187; do not add storage |
| Return to history/detail | Implemented source and ownership tests; storage deliberately unavailable | Existing #107/#108/#172 holds; K discovery |
| Retention/erase/delete | Durable backend implemented; new false rollback claims on lost response | E and F; no live destructive checks |
| Docs to example | New executable diagnostic: final text ignored; helper setup/input incomplete | G |
| Docs route discovery | Verified clipped mobile topic strip; working ordinary links and current marker | H; preserve #121/#181 implemented work |
| Status/trust | Local baseline claims Operational despite placeholder warning; known #182 | Preserve active owner; no new status deployment |
| Support | Existing published contact/privacy routes; error guidance exists but no live support response measured | No invented support SLA or new channel |

Principal new evidence:

1. play f02dbfd: page.tsx supplies staticSections; playground.tsx renders it
   before SessionStrip/results. Active fixture at 375px: Finish y≈535,
   transcript heading y≈1677. At 768/1440 the same separation exists. Completed
   results are also below the example. These are layout measurements, not speech
   performance measurements.
2. account.ts/fleet.ts and token fetch have no abort/deadline; session.ts has no
   acceptance watchdog. A generation check after getUserMedia can return without
   stopping a late stream. B specifies cleanup and meaningful regressions.
3. control requests.ts loses distinction between HTTP rejection and post-commit
   response loss. All three settings mutation panels claim no change. Existing
   GET retention/erasure endpoints enable partial reconciliation; account
   deletion requires honest reload/retry rather than an invented status API.
4. docs quickstart.ts ignores message.text on transcript.final. Executing its
   reducer with partial hello and final hello world retained only hello. Its
   gap marker changes the committed count and future partial handling. G uses
   the displayed source in executable tests, not string-presence assertions.
5. control session-sync caps first-directory enumeration at500 and insertion at 25,
   without continuation. retention-sweep uses ownerKey>cursor after saving failed
   owner and has no inner directory deadline. K is a bounded design task because
   safe cursor/schema/SDK paging choices need more evidence.

Known risks deliberately not relabelled as new vulnerabilities:

- #87: issuer still emits asr,surface_playground; target policy includes mode_mt
  and speakers_2. DECISIONS explicitly distinguishes target from current fixture
  pending deployed worker support. Keep blocked; no duplicate entitlement ticket.
- CONTENT_STORAGE_LIVE documents a dashboard capability gate, not an established
  security kill switch. Owned stored-row API reads while off are a release-policy
  question, not proven cross-account access. Legacy deletion must remain usable.
- #199 deliberately reports schema unknown with HTTP200. Do not reverse that
  known diagnostic choice through generic health cleanup.
- Key projection can disagree with SQL after commit failure; API access is off.
  L must distinguish orphan bookkeeping from a usable leaked credential.
- Multiple linked providers and membership roles need product decisions before
  those features expand. Current onboarding is Personal organization; no new
  account-linking/invitation feature or owner question is invented here.

## Visual evidence

[Captured screenshots](planning/2026-09-22/screenshots/) are durable copies of
images inspected during the audit, at 375/768/1440. Names distinguish public,
fixture-active, fixture-done and local status captures. The initial play images
are early-load captures; use fixture images for active/result conclusions.

Public home/pricing/waitlist/sign-in/docs/quickstart, playground entry, and local
status were inspected at all widths. Public mobile-menu Escape/focus restoration
was checked on www, docs, signin and play; a 3px focus ring was observed. No page
horizontal overflow was observed on the inspected ordinary public states.

Fixtures used the existing fake account/WebSocket/audio approach with every
application API intercepted. They exercise real deployed UI with invented Ada
account/transcript data, not real OAuth, quota issuance, CORS or inference.
No authenticated dashboard screenshots were obtained. No physical mobile,
Firefox/WebKit campaign, screenreader user test or storage-on integration was
performed. Full-page screenshots are not evidence for those missing checks.

## Competitor benchmark — public inspection on 2026-09-22

Public entry pages, pricing, documentation and available demos were inspected.
No authenticated console was inspected; signup entry visibility is not completed
onboarding. Marketing claims are not independently verified product results.

| Product | Inspected sources and observations | Useful for SpeechRelay |
| --- | --- | --- |
| Deepgram | [STT](https://deepgram.com/product/speech-to-text), [pricing](https://deepgram.com/pricing), [playground](https://playground.deepgram.com/), [support](https://developers.deepgram.com/support): distinct evaluation/access paths, usage units, support request identifiers; playground root initially leads to TTS, other STT entries are separate | Make current access and troubleshooting explicit, not adopt its portfolio |
| AssemblyAI | [playground](https://www.assemblyai.com/playground), [pricing](https://www.assemblyai.com/pricing), [streaming product](https://www.assemblyai.com/products/streaming-speech-to-text), [getting started](https://www.assemblyai.com/docs/pre-recorded-audio/getting-started/transcribe-an-audio-file): Samples/Upload/URL and recognizable example categories; public signup offers email/Google | Label examples clearly and organize evaluation around obtaining output |
| Speechmatics | [STT](https://www.speechmatics.com/speech-to-text), [pricing](https://www.speechmatics.com/pricing), [docs](https://docs.speechmatics.com/): demo/integrations/code; task-based live/file paths; branded provider signup entry | Connect demonstration and integration prerequisites without presenting operator setup as first task |
| Gladia | [pricing](https://www.gladia.io/pricing), [getting started](https://docs.gladia.io/chapters/introduction/getting-started), [playground guide](https://docs.gladia.io/chapters/how-to-use-gladia/playground), [app entry](https://app.gladia.io): access and async/live descriptions separate; app redirects to sign-in | Separate currently available evaluation from future commercial terms |
| ElevenLabs | [STT](https://elevenlabs.io/speech-to-text), [pricing](https://elevenlabs.io/pricing), [capability docs](https://elevenlabs.io/docs/overview/capabilities/speech-to-text): output-oriented captions/edit/export and structured transcript documentation | Make result usefulness central; no need to copy its editing/product suite |

ElevenLabs signup rendered no inspectable application body in this browser;
its authenticated onboarding and security page were not verified. Do not infer
those experiences from marketing prose. SpeechRelay does not need competitor
upload/batch/voice-agent features to deliver an excellent current playground.

## Autonomous workflow findings

- Review accumulation is demonstrated, not hypothetical. Owner explicitly
  delegated routine UI acceptance; A/J make it portable and reproducible.
- #151's original sub-10 kB raw target was not met despite useful client splitting.
  The queue records that honestly. A fresh engineering acceptance review must
  revise or retain the criterion explicitly, not silently rubber-stamp it.
- #109's closure checked bounded work but missed continuation past the cap.
  Add adversarial stateful fixtures rather than more implementation-mirroring
  assertions. Similar Quickstart string tests missed authoritative final output.
- Keep mutable release state in HANDOFF/issues, historical evidence dated, and
  current decisions in DECISIONS. Do not copy stale migration/deployment facts
  from TRAPS over measured schema evidence.
- Impeccable can improve planning/critique, but its launcher downloads tooling and
  can introduce competing design records. A pins/adapts useful prose, preserves
  licence and existing authorities, and requires no runtime installer.

See [roadmap](PRODUCT_ROADMAP.md) for priorities, issue links and sequencing.
No product implementation, deployment, account creation, storage activation,
paid access, migration or infrastructure work was performed by this audit.

## Planning publication and final recheck

The plan is now published as [#202–#213](https://github.com/adnan-azmat/speechrelay/issues?q=is%3Aissue+sort%3Acreated-desc).
The roadmap links every issue individually. An independent specification review
challenged timer ownership, mutation result types, callback semantics and discovery
boundaries; the orchestrator tightened B/E/F/G/K/L and compared all twelve remote
bodies with their local snapshots. Eleven issues are ready (including two
explicitly bounded discoveries); #211 is blocked on #202, not on an owner answer.
Five existing issues received reconciliation comments; none was closed by audit.

The concurrent implementation session completed #182 at 0fba1fe, with its own
91-test and rendered-review evidence. Its new implementation was not re-audited;
the screenshot baseline in this audit remains 55abbb1. That session also updated
HANDOFF/STANDING/LESSONS. The final handoff merges its implementation evidence
with this audit’s tasks and authorization, preserving the P1-first next sequence.
The audit did not author its application or LESSONS edits.

Final planning verification: workspace 32 tests passed in 1.19s; core governance
17 tests passed in 1.00s and decision text hygiene passed; workspace doctor
with --probe-github reported OVERALL:ok, all repository doctors and default-branch
CI passing. Core DECISIONS is intentionally dirty for the owner answer; no new
receipt was fabricated. Local planning artifacts and the decision remain for
review without an audit commit or push. GitHub publication was authorized and
succeeded; it is not pending synchronization.

Concurrent workspace HEAD advanced to 46b49f9 at the end; this was the other
session's implementation handoff commit. The audit preserved it and left its
remaining planning changes for review. Final GitHub-probed doctor checked next
issues 203/206/202/204/205 open and again reported OVERALL:ok.
