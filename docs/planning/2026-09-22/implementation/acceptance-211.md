# Acceptance review for #211 — 2026-09-22

Read-only delegated review. Only this report is an owned workspace delta.
No application or canonical planning edits, commits, deployments, queue mutations,
network, sockets, installations or live-account actions were performed.
The orchestrator decides and publishes queue actions below.

## Evidence boundary and method

Read the complete supplied #211 specification and preflight snapshot, scoped issue
bodies/comments (153, 181, 121, 122, 179, 177, 167, 193, 180, 151; optional 173
and 182), workspace/site instructions, canonical DELEGATION, reviewer and security
reviewer definitions, the UI skill and its five references, Transcript principles,
and the 2026-09-22 acceptance/product decisions. Read canonical [REVIEW.md](REVIEW.md).
Inspected actual images using `view_image`: **all 34 public images and all 12
local docs-209 images** listed below. These are personal visual observations;
browser actions and historic test results are attributed to their supplied records,
not claimed as runs by this lane. No application checks were repeated, per scope.

Public browser provenance: [script](verification/public-review.cjs) and
[results](verification/public-review-results.json). Chromium, desktop viewport
emulation at 375/768/1440 × 950, reduced motion requested. GET/HEAD allowed;
other methods aborted. Play home records one blocked mutation at each width.
The script captures `/` and `/audit-missing-page` on www, docs, play and app.
It does not log final redirect URLs, response deployment SHAs, full tab order,
all request origins, or actual device behavior. Therefore these are public-site
captures under a deliberately restricted request policy, not unmodified live
session/fleet integration proof. The play menu captures occur after a second
`domcontentloaded` navigation and visibly show Start microphone with an empty
account slot; home captures waited for networkidle and show signed-out/offline
state. Do not classify those menu images as settled signed-in evidence.

Snapshot implementation revisions: docs #153/#181 `7275cb2`, #121 `c2cecef`,
#122/#180 `e9e09c6`; shared #179/#177 supplier `2e89e87` and consumer pins
control `ad25c61`, play `e26484f`, docs `fd83de4`, status `57aa7f1`;
#167/#193 supplier `8889b95`/www `1ca0fa9`, docs `619fb8a`, play `e385a5d`,
control `8f093a7`, status `55abbb1`; #151 play `f02dbfd`.
These are historical implementation/deployment claims from the issue snapshots,
not freshly matched response-to-SHA receipts. Main must attach that match before
final queue closure. Canonical #208/#209 changes are dirty and **not deployed**.
No final implementation SHA exists for those changes yet.

## Per-issue decisions

“Met (historical)” means supported by the named implementation comment/source,
not freshly exercised by this reviewer. An unverified item is not a failure of
implementation, but prevents an unconditional acceptance claim.

### #153 — implemented; final targeted rendered packet incomplete

- Real waitlist anchors on Quickstart/Limits/Pricing and live target 200: met
  historically in the 2026-09-21 completion comment; current source shares
  `WAITLIST_NOTICE` and `WAITLIST_URL`. Public home and local Quickstart images
  visibly carry the underlined waitlist link. Current public packet omits Limits
  and Pricing, and does not revisit the target.
- General inline mechanism and origin-policy failure: met historically, with
  the bad-origin mutation recorded. Source `article.tsx` accepts relative/https
  syntax and rejects protocol-relative forms; the content-policy test, rather
  than a runtime allowlist, owns absolute-origin enforcement as specified.
- Shared notice and exact “API access is not open yet” wording: met by source
  and local Quickstart image. No new access claim is accepted.
- Proposed comment/action: retain review briefly; attach 375/768/1440 captures
  of `/quickstart`, `/limits`, `/pricing`, keyboard-focus/Enter the waitlist link,
  and record the canonical target's final URL/200. Then accept without another
  owner visual gate. No new implementation ticket is justified.

### #181 — original implementation supported; finish link keyboard evidence

- Every home topic linked, exact parity with nav: met visually at all three
  public widths and historically by the missing/extra-route mutation. Current
  `tests/nav.test.tsx` compares the topic-map slice with NAV_ITEMS minus home,
  avoiding the new #209 entry links/pager masking a missing map link.
- Playground/dashboard/waitlist first-party links and policy coverage: met
  historically and supported by `tests/links.test.tsx`; public home shows
  playground/waitlist, public errors print shows playground/dashboard URLs.
- No search/versioning: met in the reviewed surface; neither was added.
- Proposed comment/action: original content/link work is acceptable on the
  evidence; retain review until main appends a short keyboard pass through the
  home topic map and `/errors` cross-references. The current script only tabs to
  the skip link, so it cannot supply that pass. Do not reopen implementation.
- Separate product weakness: public home mixes operator credentials with first
  use before reaching its topic map. #209's local “Try the playground / Integrate
  with the API / Operator reference” separation addresses this observed problem;
  it is not a reason to call #181's original link implementation missing.

### #121 — partial deployed acceptance; #209 improves the remaining usability

- Styled nav/no bullets or inherited indent: met visually on public home at all
  widths. Active Overview visually marked; grouped labels visible at 768/1440.
- Data-driven grouping, consistent internal link conventions, exactly one route
  marker test: met historically; source/history corroborate docs-local ownership.
- Compact 375px/no page scroll: the public header is compact and checker records
  no page overflow, but the topic strip visibly clips Authentication and hides
  later groups with no obvious disclosure. Compactness alone is not useful
  topic discovery. This is the already-owned #209 weakness, not a new scope.
- Local #209: all 12 images personally inspected. Closed 375px header exposes
  current topic in a clear disclosure; open panel shows every group and all 11
  links without clipping. At 768/1440, groups and current marker remain clear.
  Visible keyboard ring is distinct from current-page underline/weight.
- Local checks: supplied `docs-209-browser.cjs` and results report 18 combinations
  (three routes × three widths × JS on/off), 11 links, one marker, no overflow.
  Enter/first Tab/Escape verified with JS; no-JS native Enter toggle verified.
  They do **not** tab through all 11 links, verify the current marker's href, or
  cover `/streaming`, which #121 explicitly named.
- Proposed comment/action: retain review, link #209 as the correction. Main adds
  `/streaming` at all widths plus full topic tab/activation pass and exact marker
  href, then publishes/rechecks #209 before claiming the deployed defect fixed.
  A tall deliberately opened mobile panel is not the old default-tall-header bug.

### #122 — implementation supported; incomplete durable route/state coverage

- Every h2 anchor, contents on more than four headings, NAV_ITEMS-derived pager
  with correct ends: met by source and historic falsifications. Public home
  shows next-only; errors print shows contents and a prev/next pair.
- Section boundaries/code distinction: met in inspected home, errors print and
  local endpoints images. Rules, serif headings and bounded code surfaces are
  clear; no observed page clipping.
- 375px code scroll/copy/fragment scroll and focus: historically exercised at
  all widths. Main's #208 local result separately verifies exact helper bytes
  through a stub clipboard and keyboard-scrollable code, not native clipboard
  permission or live API. Screenshot/source alone cannot certify focus transfer.
- Proposed comment/action: retain review until durable captures cover `/streaming`
  and `/errors` in normal screen media at all widths, with Enter on “Message
  fields” recording hash, scroll and active heading; record Quickstart pager,
  retention last-page end, Copy success and unavailable-clipboard fallback.
  Reuse existing successful evidence where main can recover exact artifacts;
  no full build rerun is requested. Keep protocol correction with #208.

### #179 — routine public chrome substantially passes; settled account gap

- Desktop product/access grouping: met in all four 1440px public images.
- Labelled compact menu and keyboard Enter/Escape/focus return: met at 375/768
  in paper and ink. Actual open-menu images show the ring and clear link order;
  provided script asserts expansion, closure and focus return on all four sites.
- Supplier-first/pinning and current marker: met historically with exact commits
  and pin checks. Public Product/Docs/Playground markers visually corroborate it.
- Residual: current packet's play menu is an early loading capture with no access
  link. It is not evidence that settled access is broken, nor that it passes.
  Complete menu-link tab/activation and settled signed-out play capture; verify
  `/pricing` marker and signed-in account slot with existing authorized account
  evidence. No account mutation is required. Include undeployed status locally
  if accepting all consumer coverage.
- Proposed comment/action: record routine menu acceptance now; retain review
  until these bounded state/provenance gaps are attached. No redesign needed.

### #177 — footer layout passes; strict URL-policy criterion needs adjudication

- Visible Privacy/Terms in play, docs and control footers at 375px: met in the
  inspected images. All widths remain readable. Historic comment records both
  links reached by Tab with a 3px ring; current script does not reach footers.
- Published canonical destinations/no legal copy changes: met historically;
  public privacy capture confirms that route exists. Terms status was not
  checked by this packet. Control capture is sign-in, not a live dashboard.
- “Content-policy URL-origin tests ... exactly those first-party URLs”: partial
  under the literal wording. Completion comment explicitly says docs allows the
  first-party origin, play/status tests omit layout, control has no URL-policy
  test; supplier pins the two exact URLs. That is useful coverage but not the
  specified per-consumer content-policy check. Do not silently call it exact.
- Proposed comment/action: main may explicitly accept the supplier exact-link
  test plus unchanged consumer origin policy as the engineering interpretation,
  or request a narrow rendered-layout assertion follow-up. Add a recorded footer
  keyboard pass/target status and preserve any existing signed-in dashboard gate.
  Legal wording approval is neither requested nor discharged by footer review.

### #167 — routine 404 acceptance passes; mixed issue remains open

- Branded 404 inside chrome/way back: met on all four origins, all three widths;
  all 12 images inspected, checker records real 404 responses/no page overflow.
  Clear explanation, one recovery action and readable footer; no stock body.
- Duration/easing, single reduced-motion guard, restrained interaction states:
  met by source and historical computed-style checks. Current packet only sets
  reduced motion; it does not measure active animation or the on/off comparison.
- All hover/active/focus/disabled variants: partial. First skip focus and menu
  ring are measured/visible; historic hover checked, disabled live gap retained.
- Branded error boundaries/retry: partial. Historic local control forced boundary
  exists; no current all-site boundary/retry captures. Dashboard boundary/load
  and no-shift requirement are unverified live; source/render tests cannot prove
  the pending-to-ready transition does not shift content.
- Design-system tests/pins: met historically, not rerun here.
- Proposed comment/action: accept the routine 404 subset, retain review and the
  #107 signed-in dashboard gate. Main supplies three-width local forced-error
  captures/retry and control state matrix; authorized signed-in throttled load
  records placeholder-to-ready geometry. Do not substitute a fixture for the
  specified live-account criterion. Keep the #193 print defect linked.

### #193 — partial; concrete print regression blocks complete acceptance

- Matching theme meta on four deployed origins: met by public JSON (paper
  `#f4f2ec`/light; ink `#1a1a18`/dark). Root color-scheme is in token CSS and
  historically tested. Undeployed status is not a fifth live origin.
- Forced-colors border/focus: met historically and supported by source; current
  script measures only focus outline style/width, not all border visibility.
- Print light/no chrome/external URLs: literal properties pass in JSON and the
  docs errors image visibly prints sibling URLs. **Usable legal printing fails:**
  [privacy print](screenshots/public-www-print.png) starts at Contents, with no
  document title or effective date. `src/design/base.css` print rule hides all
  `header` elements; `src/components/legal-document.tsx` wraps h1/date in an
  article header. This is directly observed and source-traced, not speculative.
- Focused follow-up: change print selectors in the www supplier to hide site
  chrome only, preserving article headers; add an assertion for visible legal
  title/date while site header/footer stay hidden, then re-pin once. Inspect
  `/privacy`, `/terms`, `/dpa` print and docs `/errors`; no legal text edit needed.
  Printable docs still contain Copy buttons; hiding those is optional polish,
  not a prerequisite invented for the original issue.
- Proposed comment/action: retain review with linked print correction. Preserve
  the physical-phone address-bar check named in the latest comment: desktop
  viewport emulation/meta inspection does not complete it. Print-media screenshot
  is not a paper/PDF pagination test; attach print-preview evidence if required.

### #180 — local implementation acceptable from main evidence; publication held

- Start-here access/protocol/audio/partial/final/finish path: present historically;
  old deployed helper's final-text behavior is a substantive known failure.
- Complete example and authoritative event fields: local #208 report plus main
  REVIEW records executed displayed-source tests and full docs checks. It fixes
  final replacement/gap accounting with documented parameters and the core
  documentation prerequisite. This is local engineering acceptance, not a claim
  the public API was contacted or opened.
- Label/copy/containment: main inspected six top/code images; browser result
  confirms exact displayed bytes copied with stub clipboard at all three widths,
  no unexpected requests, and code scroll widths 842 versus 341/678/678.
  This lane additionally inspected local Quickstart top/navigation images.
- Proposed comment/action: retain review until #208's core-doc prerequisite and
  docs correction are committed/published, then verify served helper bytes and
  keyboard copy/scroll. Do not close #180 while #208 is unresolved. No live API,
  credential, native assistive-technology or native clipboard permission proof
  is asserted.

### #151 — original raw-size criterion NOT MET; revised acceptance recommended

The original <10 kB raw route target fails: snapshot measurement at `f02dbfd`
reports **31,127 bytes raw**, down from contemporaneous **38,387**, rather than
from the stale 18.2 kB issue baseline. The reported route gzip is 10,548 bytes;
first-load JS changes **598.6 → 591.6 kB raw; 185.8 → 183.7 kB gzip**.
These are recorded local webpack/WASM measurements, not fresh measurements here
or proof of native-SWC CI output. No fabricated current bundle figure is given.

Criterion assessment: server-owned static hero/notice and client island met
(source at f02dbfd inspected); capture-triggered audio/session dynamic imports
met (imports inside start flow, type-only module reference); static strings absent
from client chunks and lazy chunks absent from served script tags met historically;
terminal copy not duplicated met historically; first-load reduction met against
contemporaneous measured baseline; <10 kB raw **not met**; unchanged session and
accessibility behavior supported by historical 232 unit/43 fixture e2e passes.
Those tests do not prove live worker integration. #204 owns subsequent layout work.

Proposed explicit replacement criterion for main to adopt, not silently applied:
“Against the immediate pre-split revision built with the same toolchain, static
hero/notice strings remain server-owned and absent from client chunks; session
and audio code remain outside initial scripts and load only on capture; initial
route and total first-load JS both decrease; total gzip remains within the
existing 200 kB budget; capture, import-failure recovery and accessibility journeys
pass. Report raw and gzip values; impose no <10 kB raw route target.”

The recorded f02dbfd evidence supports this engineering criterion. Accepting it
fulfills the original avoid-unneeded-hydration purpose without repeating a split
already landed. Proposed action: retain review until main explicitly records the
criterion revision and adopts the historical receipt; then close #151 against
that revised criterion with the original failure preserved. Re-measure integrated
#203/#204 changes under their own final checks, not against an invented unchanged
31,127-byte baseline.

### Optional #173 / #182

#173: implementation and three-width long-label fixture evidence are recorded
at control `3b1ba2e`; row-local actions and reuse of #157 are supported historically.
This packet contains no signed-in key inventory. Retain review/live #107 gate;
no create/revoke test or one-time secret handling was exercised here. Do not
replace the requested signed-in look with component fixtures.

#182: snapshot records status `0fba1fe`, explicit no-source states, incident-copy
separation and tests/three-width render. It belongs to another session; this lane
makes no acceptance or queue recommendation beyond preserving undeployed status
and that session's ownership. No status artifact was personally inspected here.

## Precise remaining product findings

1. **Should fix; blocks complete #193 acceptance:** legal print loses title/date,
   with the selector-level remedy above. Preserve legal wording and supplier-first
   pinning. This is the only newly identified implementation follow-up here.
2. **Existing #209:** public 375px topic discovery clips at Authentication; local
   disclosure improves it. Publish and verify the existing work, do not duplicate.
3. **Existing #208:** published Quickstart final text loss must be corrected before
   #180 closure. Local copy proof is not live protocol proof.
4. **Existing shared-example follow-up:** both public www and play still show only
   Mara once/Jon once under “Recorded example”, with no overlap despite the hero's
   overlap promise. Use the already recorded owner direction for repeat turns and
   simultaneous speech, with names plus colors, producer first. This does not
   invalidate #151's server/client boundary or justify consumer-only edits.

## Additional checks for main, consolidated

- Attach capture timestamp, exact response/deployment revision and final URL;
  preserve issue bodies/comments and browser scripts/results durably. Current
  browser JSON lacks SHA correlation. No remote recheck was permitted here.
- Docs: targeted waitlist routes/targets; home topic-map and errors-link keyboard
  activation; Streaming normal-media 375/768/1440 + fragment focus; pager ends;
  clipboard-unavailable selection. Reuse #208 exact-copy evidence explicitly as
  local/stub. Reuse #209 18 combinations but add full-link traversal, Streaming
  and marker href. Do not run another full build just for these browser gaps.
- Chrome: settled play account state; tab/activate menu and legal footer links;
  pricing marker. Preserve signed-in account verification where required.
- Route states: error/retry at each site, reduced motion on/off and deliberate
  interaction variants; authorized throttled dashboard geometry/live states.
- Browser contracts: legal article header/date print regression, forced-color
  control/code/table boundaries, physical phone address-bar colors.

## #211 criterion result and handoff

Durable per-issue evidence: **partial**; 46 images inspected and linked, but exact
additional route/state evidence is listed above. Mixed/live gates preserved:
**met by this report**. Reproducible sampled packet: **partial**, scripts exist
but response-SHA metadata and several scoped states are missing. Workspace/queue
agreement: **not performed**, main owns synchronization. No product edits:
**met**. #202 guidance is present locally, not declared published by this lane.
No issue is closed or marked fully accepted merely from this audit.

Separate security review pass: report-only delta introduces no runtime, network,
secret, ownership, persistence, dependency or legal-copy change. Captures are
public or explicitly local; no credential is included. No full security approval
of unrelated application changes is claimed. Full builds, workspace tests/doctor,
CI, publication, phone and live-account checks remain main's responsibility.

## Personally inspected artifact inventory

All links below are relative to this report and resolve in the supplied workspace
packet. Public images are deployed-site captures under the restricted browser
policy described above. Local images are dirty #209 docs captures, not production.

### Public

- [public-control-404-1440](screenshots/public-control-404-1440.png)
- [public-control-404-375](screenshots/public-control-404-375.png)
- [public-control-404-768](screenshots/public-control-404-768.png)
- [public-control-home-1440](screenshots/public-control-home-1440.png)
- [public-control-home-375](screenshots/public-control-home-375.png)
- [public-control-home-768](screenshots/public-control-home-768.png)
- [public-control-menu-375](screenshots/public-control-menu-375.png)
- [public-control-menu-768](screenshots/public-control-menu-768.png)
- [public-docs-404-1440](screenshots/public-docs-404-1440.png)
- [public-docs-404-375](screenshots/public-docs-404-375.png)
- [public-docs-404-768](screenshots/public-docs-404-768.png)
- [public-docs-home-1440](screenshots/public-docs-home-1440.png)
- [public-docs-home-375](screenshots/public-docs-home-375.png)
- [public-docs-home-768](screenshots/public-docs-home-768.png)
- [public-docs-menu-375](screenshots/public-docs-menu-375.png)
- [public-docs-menu-768](screenshots/public-docs-menu-768.png)
- [public-docs-print](screenshots/public-docs-print.png)
- [public-play-404-1440](screenshots/public-play-404-1440.png)
- [public-play-404-375](screenshots/public-play-404-375.png)
- [public-play-404-768](screenshots/public-play-404-768.png)
- [public-play-home-1440](screenshots/public-play-home-1440.png)
- [public-play-home-375](screenshots/public-play-home-375.png)
- [public-play-home-768](screenshots/public-play-home-768.png)
- [public-play-menu-375](screenshots/public-play-menu-375.png)
- [public-play-menu-768](screenshots/public-play-menu-768.png)
- [public-www-404-1440](screenshots/public-www-404-1440.png)
- [public-www-404-375](screenshots/public-www-404-375.png)
- [public-www-404-768](screenshots/public-www-404-768.png)
- [public-www-home-1440](screenshots/public-www-home-1440.png)
- [public-www-home-375](screenshots/public-www-home-375.png)
- [public-www-home-768](screenshots/public-www-home-768.png)
- [public-www-menu-375](screenshots/public-www-menu-375.png)
- [public-www-menu-768](screenshots/public-www-menu-768.png)
- [public-www-print](screenshots/public-www-print.png)

### Local #209

- [docs-209-endpoints-1440](screenshots/docs-209-endpoints-1440.png)
- [docs-209-endpoints-768](screenshots/docs-209-endpoints-768.png)
- [docs-209-endpoints-closed-375](screenshots/docs-209-endpoints-closed-375.png)
- [docs-209-endpoints-open-375](screenshots/docs-209-endpoints-open-375.png)
- [docs-209-overview-1440](screenshots/docs-209-overview-1440.png)
- [docs-209-overview-768](screenshots/docs-209-overview-768.png)
- [docs-209-overview-closed-375](screenshots/docs-209-overview-closed-375.png)
- [docs-209-overview-open-375](screenshots/docs-209-overview-open-375.png)
- [docs-209-quickstart-1440](screenshots/docs-209-quickstart-1440.png)
- [docs-209-quickstart-768](screenshots/docs-209-quickstart-768.png)
- [docs-209-quickstart-closed-375](screenshots/docs-209-quickstart-closed-375.png)
- [docs-209-quickstart-open-375](screenshots/docs-209-quickstart-open-375.png)

## Lane completion checks

- SHA-256 comparison against supplied baseline: 244 existing files checked, zero
  missing or changed baseline files. The owned acceptance report is new.
- Report link validation: 50 relative links checked, zero unresolved paths.
- Screenshot inventory: all 34 public and 12 docs-209 images personally opened
  with view_image, not inferred from JSON.
- `git diff --check`: exit 0. Report final newline verified.
- Owned-path git history checked before writing and at completion; no existing
  committed acceptance report history.
- No app tests, lint, typecheck, build, doctor or browser runner executed by this
  lane: report-only review, with main's evidence reused as instructed. An earlier
  optional filename-glob search exited 2 because no matching print-test filename
  existed; this is not counted as a test or a pass.

## Main adjudication after lane handoff

All twelve requested lanes returned. This packet remains deliberately partial:
unknown public SHA correlation, missing targeted original browser states and
reserved live/phone checks are not inferred from passing local builds. Main
added full eleven-topic keyboard traversal/current-href checks on Streaming and
helper JS/no-JS/clipboard-fallback checks at 375/768/1440; see verification/README.md
and docs-final-browser-results.json. Main personally inspected the new overview
and helper layouts. No-JS Copy itself is not claimed functional; code is present.

Main independently confirmed legal-print title/date loss from the rendered image
and selector/LegalDocument source, filed #219 and linked #193. Main explicitly
revised #151's stale raw-size criterion with its measured purpose-based acceptance,
preserved the unmet original target, and closed #151 after review. The revision
is preserved in verification/151-acceptance.md and the issue body/comment. No
other sampled old issue was closed. Nine sampled issues received residual-evidence
comments. #180 remains dependent on #208 publication; #173 retains its live gate.

The report satisfies a durable sampled pass/fail/unknown packet, not the claim
that the entire old review queue has been accepted. Continue the bounded missing
checks under #211; implementation defects get linked follow-ups. No additional
owner product question is needed. All new application work is local/uncommitted.
