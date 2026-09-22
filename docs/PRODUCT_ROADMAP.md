# SpeechRelay product roadmap

Publication update (2026-09-22): the owner authorized publication of the reviewed
implementation. See the [publication receipt](planning/2026-09-22/implementation/PUBLICATION.md),
[integrated review](planning/2026-09-22/implementation/REVIEW.md) and
[current handoff](HANDOFF.md). Original findings below remain dated audit evidence;
live status is in the central queue. Follow-ups #214–#219 cover the shared example,
continuation/retention, credential recovery and print regression.

Planning baseline: 2026-09-22. [Audit and evidence](PRODUCT_AUDIT_2026-09-22.md).
Live task status belongs only to the [central queue](https://github.com/adnan-azmat/speechrelay/issues).
Issue links below are specifications and sequencing, not a second status tracker.

## Direction

Serve self-serve developers evaluating speaker-separated transcription. Make the
first result useful: understand the two-speaker/free/sign-in constraints, record,
see progress beside output, finish, copy/download. Returning users reach current
allowance and account settings; saved history is a future return experience
under existing storage authorization. Preserve the owner-approved Transcript
identity and planned commercial terms.

www owns positioning/access, play owns evaluation and output, control owns
identity/ownership/allowance/settings/history, docs owns developer guidance, and
status remains an honest undeployed scaffold. Shared design changes originate
in www and consumers re-pin once after producer work; core owns wire/credential
contracts. No serving architecture, models, inference optimization, GPU,
autoscaling, migration of Azure arrangements or new commercial activation.

## Implementation queue

| Specification | Priority | Outcome | Sequencing |
| --- | --- | --- | --- |
| [A · #202](https://github.com/adnan-azmat/speechrelay/issues/202) | P2 | Portable scoped design skills, with existing authorities intact | Before review sweep; no product changes |
| [B · #203](https://github.com/adnan-azmat/speechrelay/issues/203) | P1 | Bounded/cancellable startup and microphone cleanup | First product task |
| [C · #204](https://github.com/adnan-azmat/speechrelay/issues/204) | P2 | Controls, progress and results together | Prefer after B; serialize play paths |
| [D · #205](https://github.com/adnan-azmat/speechrelay/issues/205) | P2 | Truthful unavailable state and bounded attempt reporting | Prefer after C; serialize play paths |
| [E · #206](https://github.com/adnan-azmat/speechrelay/issues/206) | P1 | Honest mutation uncertainty, readback and auth recovery | First control task |
| [F · #207](https://github.com/adnan-azmat/speechrelay/issues/207) | P2 | Storage-off settings without disabling cleanup | Prefer after E |
| [G · #208](https://github.com/adnan-azmat/speechrelay/issues/208) | P2 | Executable protocol-correct Quickstart helper | Core documentation clarification before docs if needed |
| [H · #209](https://github.com/adnan-azmat/speechrelay/issues/209) | P2 | Clear developer entry and mobile topic navigation | Prefer after G |
| [I · #210](https://github.com/adnan-azmat/speechrelay/issues/210) | P2 | Pricing leads to the current playground | Independent www task |
| [J · #211](https://github.com/adnan-azmat/speechrelay/issues/211) | P2 | Durable routine UI acceptance packets | Depends on A; preserve explicit live gates |
| [K · #212](https://github.com/adnan-azmat/speechrelay/issues/212) | P2 | Continuation-safe content design and regression evidence | Discovery only; storage implementation separately specified |
| [L · #213](https://github.com/adnan-azmat/speechrelay/issues/213) | P2 | Key projection recovery design | Later commercial-readiness discovery |

Priority follows queue definitions: P0 ship-blocker, P1 needed for launch,
P2 needed to scale, P3 later. B and E address loss of control and false data-state
assurances. C/D/G/H/I improve frequently encountered evaluation paths with bounded
effort. A/J reduce demonstrated recurring review cost. K/L need stronger design
capability; they must not be handed to a small model as speculative implementation.
No new P0 or unapproved change to #93's release bar is introduced.

Each issue includes SHA/path evidence, outcome, owned paths, concrete behaviour,
negative cases, exact verification commands, dependencies, capability/reviewer
requirements and completion artifacts. All UI tasks name design guidance and
375/768/1440px screenshot scenarios. Sequence preferences are not semantic
blockers: independently ready tasks can run when their owned paths are free.
J is blocked on A's deliverable; its owner approval is already resolved.

## Milestones and exit criteria

1. **Reliable current playground — B/C/D.** Startup always resolves or cancels;
   stale capture cannot survive cancellation; output is adjacent to controls;
   availability messages match probe evidence. Existing fixture suite plus
   screenshot/keyboard acceptance passes. Real worker proof remains distinct.
2. **Trustworthy account experience — E/F.** Lost mutation responses never claim
   rollback, expired sessions have a valid return path, retention can be checked,
   and settings never claim unavailable recording storage is active.
3. **Clear evaluation and developer path — G/H/I.** Current pricing leads to
   evaluation; displayed helper executes against its documented fake transport;
   topic navigation works at all widths and integration access is explicit.
4. **Sustainable delivery — A/J.** Skills are portable, routine acceptance has
   durable artifacts, and closures reflect every criterion without losing live
   or owner-reserved gates.
5. **Held storage readiness — K plus existing #99/#107 work.** Review continuation
   and migration design, then implement separately. Storage activation/legal
   publication stay under their existing ordering and owner hold. #109 calls
   growth continuation work a non-launch-gate; preserve that distinction.
6. **Later commercial readiness — L and existing commercial queue.** Resolve
   projection repair and ownership/access decisions before opening API access.

Recommended first sequence: **B → E → A → C → D** (five tasks, fewer if large).
This incorporates the concurrent implementation handoff’s P1-first ordering;
both P1 tasks use the existing documented design-principles fallback until A.
Work consecutive play tasks without unrelated shared-file edits. Do not start a
later task until the current one is verified and handed off.

Safe alternate if play/control paths are occupied: **A → G → H → I**, then J
once A is accepted. No owner answer is required for either initial sequence.
Recheck the queue immediately before claiming; another implementation session
was active throughout this audit.

## Existing work and release boundaries

- #151 is implemented at play f02dbfd; the original raw sub-10 kB target remains
  unmet. Review its stated purpose and measurements explicitly, not reimplement
  the split. #173 landed at control 3b1ba2e during the audit and is in review.
- #182 was completed by the concurrent session at status 0fba1fe and moved to
  review. Preserve its issue evidence; do not repeat implementation. Status stays
  undeployed. The audit screenshots cover the older scaffold, not this result.
- #87 remains P0/blocked: current issuance is asr,surface_playground while target
  grants add mode_mt/speakers_2. The contract intentionally records current and
  target separately. Worker support must be verified deployed first. This
  roadmap does not perform that excluded serving work.
- After #87's prerequisite is discharged, existing issuer scope changes and
  producer/consumer contract pins must preserve TTL, quota, surface ownership
  and no-store_content. Test mode/speaker/auto/content negatives, transport
  semantics and cross-principal ownership. Never silently weaken legacy rules.
- #107/#99/#46/#47 keep storage/legal/access holds. Production schema level15 was
  observed, but schema presence is not storage integration proof. Preserve
  #108/#172/#132 and related live-session acceptance requirements.
- #201/#189 real Finish/handoff checks wait for a separately authorized live
  opportunity; do not start resources solely to close a review item.
- #199 health unknown semantics are deliberate. API-off application read
  behaviour and membership roles are not grounds to invent a new security gate
  without investigating the actual contract.
- #162's static bundle budget does not measure dynamic control routes. Keep the
  known blind spot explicit; do not graft website CI work onto core publish #43.

## Owner decisions and deliberate omissions

Owner approved delegated routine UI acceptance with screenshots at 375/768/1440
and keyboard checks, while preserving brand/legal/storage/access and explicit
live-account gates. Recorded in core DECISIONS and workspace STANDING. A's skill
integration uses Impeccable guidance pinned to inspected source, with licence,
without its runtime downloader or competing product/design records.

No owner input needed for the next session. The current audience, identity,
free-playground scope, planned price and storage hold are settled; do not ask
again. Commercial provider-linking/role questions belong to later proposed
features, not today's small-model tasks.

Deliberately omitted: training/accuracy, inference/serving/GPU/cloud changes,
meeting bots, summaries, collaboration, new audio-upload product, search/docs
versioning, analytics, and a deployed monitoring service. Helpful current work
must not become a disguised dependency on those excluded capabilities.
