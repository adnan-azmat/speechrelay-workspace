# Reviewed implementation publication — 2026-09-22

The owner explicitly authorized “go ahead push and publish it”. This supersedes
the original planning-only publication restriction for the reviewed work.
No application code changed during publication. Product-file hashes matched the
final local review inventory before committing; remote branches had not moved.
The standing routine UI acceptance delegation applies. All existing storage,
commercial API, legal wording, real-account and serving release gates remain.

## Published commits

| Repository | Final product revision | Outcome |
| --- | --- | --- |
| dicon_serve | `a3b29256ac8c8c0812786c7db8d88204bc58eeac` | API event documentation and owner authorizations; no serving deployment |
| speechrelay-www | `d56efdae49caf718886478a82ac3be6da06c1e02` | Free-playground-first pricing, #210 |
| speechrelay-docs | `21541a289b033a9c7be2fa70b5e7ba34be121e9a` | Executable helper, useful entry and mobile topics, #208/#209 |
| speechrelay-play | `419f0cccc0b464d18d9f2eda6071efac0b97b163` | Bounded startup, contiguous workflow, honest failures, #203–#205 |
| speechrelay-control | `bc3d92f0660c07dbb7c0f888cf84b64a366a873c` | Settings reconciliation and storage-off clarity, #206/#207; #212/#213 documents only |
| workspace | `6f24664` | Portable UI skill, #202; subsequent evidence commit carries this report |

[All individual product commits](publication/commits.json).
Core documentation was pushed before the docs consumer. GitHub deployment
records identify successful **Production** environments at each of the four
site SHAs; [deployment evidence](publication/deployments.json) and
[CI/status evidence](publication/remote-status.json) record the results.
Status remains unchanged and undeployed.

## Verification

All four changed sites ran `node scripts/session-doctor.mjs --write-evidence`
on their clean committed trees: format, lint, typecheck, tests and build passed.
Control used the placeholder DATABASE_URL; no production database test was run.
Core ran its clean receipt with dicon-cpu Python on PATH. Logs are in
[publication/](publication/). Captured text logs normalize terminal carriage
returns, trailing spaces and final blank lines; command outcomes are unchanged. The earlier [review](REVIEW.md) records the detailed
behavioral/security review, bundle checks, 53 playground fixture e2e tests,
404 control tests, 264 playground tests, 227 www tests and 187 docs tests.
No fake socket, component fixture or local database substitutes for live proof.

Workspace `python -m pytest tests -q`: **32 passed**. GitHub-probing doctor:
**OVERALL ok**, all six repository CI checks successful and next issues open. The final GitHub-probing
workspace doctor is preserved alongside the receipts. Product checkouts were
clean before their receipts and pushes. No untracked environment files were
staged; only explicitly named product paths and reviewed planning directories.
The standing routine-acceptance section in STANDING.md was preserved.

## Public browser evidence

Main personally inspected fresh Chromium screenshots at 375, 768 and 1440px for
[pricing](https://www.speechrelay.online/pricing),
[docs overview](https://docs.speechrelay.online/),
[Quickstart](https://docs.speechrelay.online/quickstart) and
[playground](https://play.speechrelay.online/). All twelve captures returned 200,
contained the expected new content and had no page horizontal overflow. Pricing
puts the available free offer before planned access. Docs puts evaluation and
integration before operator material, keeps narrow-screen topics discoverable,
and contains long code within its own scroll area. Playground's unavailable
state remains readable; the old shared animated example is explicitly #214,
not part of this publication. Captures can show its transient partial text.

The skip link was the first keyboard focus at all widths. The Quickstart native
helper disclosure opened by Enter. A separate live read-only check traversed all
11 documentation topics in order, verified the Streaming current-page href,
activated Quickstart and compared its full served helper **byte for byte** with
the tested committed source at every width. See
[browser results](publication/browser-results.json),
[served-helper results](publication/docs-served-results.json) and adjacent scripts
and screenshots. Earlier local evidence covers additional states and no-JS/copy
fallbacks; this narrower deployment smoke check does not replace that coverage.

The browser allowed GET/HEAD only. Playground attempted POST /api/playground/attempts;
these were blocked, so attempt-accounting delivery was not tested publicly.
The public playground reported the service unavailable. No microphone, socket
session, sign-in, account creation or form submission was started. Control health
returned 200, status ok, expected/applied schema **15**, including a fresh read
after its deployment; the prior handoff's schema 0014 observation is stale.
This session did not migrate production. Settings remain fixture-verified;
production deployment plus health is not a live signed-in settings acceptance.

## Queue and remaining scope

The nine implementation outcomes #202–#210 and #212's bounded design deliverable
are accepted with the evidence above and in REVIEW.md. #180's outstanding
publication/served-helper prerequisite is resolved by #208. Queue updates link
this report and retain historical evidence. #211 remains an incomplete broader
review sweep; #213 remains an incomplete recovery discovery. Their implementation
follow-ups are not silently activated. Live task status belongs in GitHub.

Next: finish #213's unresolved interfaces, complete the bounded #211 evidence,
then shared example #214 and print regression #219 with producer-first changes
and one consumer re-pin sequence. #215 is ready continuation implementation;
#216 depends on it. #217/#218 retain their engineering dependencies. No model,
serving, storage activation, API activation, legal text or cloud-resource change
was performed. Real OAuth, physical devices, Firefox/WebKit and live inference
remain unverified under the existing release gates.
