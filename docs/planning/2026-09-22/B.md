## Outcome

A visitor can recover from a stalled start and cancel it without leaving microphone capture running.

## Evidence and reconciliation

Audit date: 2026-09-22. Repository baseline: `f02dbfd`.

`src/lib/account.ts:fetchAccount`, `src/lib/fleet.ts:fetchFleetStatus` and `playground.tsx:fetchTokenAndConnect` have no abort/deadline. `beginCapture` waits on account/fleet/imports; token fetching follows microphone setup. `StreamSession` has no acceptance watchdog. Follow-up to #129/#174/#151; #201 already bounds finishing and must not be rebuilt.

## Scope and owned paths

Owner: `speechrelay-play`. `src/lib/account.ts`, `src/lib/fleet.ts`, `src/lib/session.ts`, `src/app/playground.tsx`, `src/lib/messages.ts`, focused `tests/` and `e2e/`; a small local bounded-request helper if needed.

No model, inference, GPU, serving architecture, Azure arrangement, deployment, storage/access activation, or legal publication work. Do not claim another session's paths or broaden its active issue.

## Implementation specification

- Use a shared 10-second first-party fetch deadline, including body reading, with AbortController cleanup. Preserve injected-fetch test interfaces. Bound capture-time imports as part of the preflight wait too; late imports cannot resume cancelled work.
- Start a 15-second socket-open/session.accepted watchdog when constructing the session; clear it on acceptance or every terminal/dispose path. These are client recovery bounds, not published latency claims.
- Account timeout stays unknown, not signed out. Unknown account stops before microphone with “We could not check whether you are signed in. Try again.” Signed-out state uses the existing sign-in path. Unknown fleet remains an uncertain probe and may proceed after confirmed account.
- Add “Cancel start” during checking, permission waiting and connecting. It aborts requests, invalidates the generation, cleans resources and returns idle. Browser permission itself cannot be cancelled; any later granted stream must immediately stop all tracks.
- Use existing generation/disposal/cleanup helpers. Revoke worklet Blob URLs in finally, close audio contexts, detach worklet handlers, clear tokens, and stop tracks on every timeout, cancel, unmount or failure. Late worklet completion cannot construct another session.
- Timeout copy: “We could not finish starting the session. Check your connection and try again.” Retry returns to a state requiring a fresh Start gesture; no automatic token retry. Keep existing attempt caps, grant accounting, and transcript-preserving terminal behaviour. Never promise an aborted grant was refunded.

### Fixed implementation interfaces and state transitions

Use an internal `withDeadline<T>(operation: (signal: AbortSignal) => Promise<T>, timeoutMs: number, parentSignal?: AbortSignal): Promise<T>` helper. Its timer races the whole operation, including JSON consumption; timeout rejects with a named TimeoutError, explicit cancellation with AbortError. It aborts its controller and clears timer/listeners in finally. Keep fetchAccount/fetchFleetStatus returning their current public unions, mapping timeout to unknown; no wire shape change. Dynamic imports cannot be aborted: race the preflight aggregate against the10-second bound and drop late results using generationRef.

In Playground, own controllers and the startup timer in refs, not React render state. Name and reuse `generationRef`, `cleanupAudio`, `clearFinishTimeout`, `sessionRef`, `streamRef`, `contextRef`, and `tokenRef`. Centralize startup cancellation in a helper invoked by cancel/timeout/unmount: increment generationRef BEFORE cleanup, abort its controllers, clear startup timer, dispose/clear sessionRef, clear tokenRef, call cleanupAudio. A callback only mutates state when its captured generation equals generationRef.current. A local stream granted before streamRef assignment must be explicitly stopped on a stale-generation branch.

Unknown account after preflight enters existing phase error with the specified account-check message, no token request and no microphone. Its Try again resets to idle and requires Start again. Unknown fleet plus confirmed sign-in may proceed under existing policy. Signed-out enters sign in. Cancel start enters idle and restores focus to Start (or the sign-in action if account became signed out). Timeout enters error and focuses the error heading. Keep existing reservation reconciliation: a timed-out POST may have minted a grant, and unused-grant expiry rules decide later release; neither immediate consumption nor immediate refund may be invented.

Use observable fixture counters/track.readyState/socket disposal and pending-timer assertions, not screenshots, to prove cleanup. Do not add auto-retry or override MAX_TOKEN_ATTEMPTS.

## Acceptance criteria

- Account/fleet/import/token hangs reach a recoverable state within their bound; socket open without acceptance times out.
- Mic is never requested before confirmed current sign-in; cancellation during a pending permission prompt stops a later stream.
- Timeout/cancel/unmount leave no active track, audio graph, socket or watchdog; stale callbacks cannot mutate the next attempt.
- Double clicks cannot mint concurrent grants. Successful capture still sends audio only after acceptance; existing finish timeout remains.
- Screenshots: checking/cancel, permission waiting, connecting, timeout, sign-in required and recovered success at all widths. Focus moves to result heading or restored Start, not body.

## Design and visual evidence

Read `speechrelay-www/src/design/DESIGN_PRINCIPLES.md` (or its byte-identical vendored copy). Use repository frontend-design guidance; once the scoped SpeechRelay UI skill exists, use its flow/content/adaptation/critique references as appropriate. Preserve Transcript identity, tokens, existing components, and reduced-motion behaviour. No consumer edits to `src/design/`. Any necessary shared change must be separately specified in www, committed there first, then re-pinned once in consumers after producer work finishes.

Attach and personally inspect screenshots at 375, 768, and 1440px for the states listed below. Record keyboard order, visible focus, relevant Escape/confirmation behaviour, no page overflow, and reduced motion when animated. Label each artifact local, fixture, or live. Static markup does not prove keyboard behaviour.

## Verification

Run in the owning site: `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm text-hygiene`, `pnpm doctor`. In control use `DATABASE_URL=postgresql://replace-me pnpm build`. Run `pnpm check-bundle` after build where available; control currently measures no dynamic dashboard routes, so its empty result is not a dashboard performance pass. Playground interaction changes also run `pnpm test:e2e`.

Extend request tests with fake timers and never-resolving bodies; browser fixtures with stalled API routes, open-but-silent fake sockets, late permission results and successful second attempt. Include an observable track-stop assertion; source regex alone is insufficient.

Local/fake-store/browser-fixture proof does not discharge real OAuth, live credentials, worker integration, or storage gates. No new production account, form submission, or destructive live check without its existing authorization.

## Dependencies and execution guidance

No hard dependency or owner input. Recheck shared-path ownership before claiming.

Medium/high; strong lifecycle implementer. Owning reviewer plus security review for microphone/token lifecycle.

Priority `P1` uses the existing queue meanings (P0 ship-blocker, P1 needed for launch, P2 needed to scale, P3 later). This issue does not silently amend #93's owner-approved release bar.

## Completion evidence

Attach final SHA, exact owned-path diff, actual command results, acceptance-by-acceptance reviewer findings, behavioural regression evidence, screenshots where required, and deployed versus local status. State unknowns explicitly. Recheck current issue comments and `git log -- <owned paths>` before editing and before completion. Keep live task status in this central issue; preserve linked issues' historical evidence and gates.
