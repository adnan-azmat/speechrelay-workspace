# Additional visual evaluation

Read-only review on 2026-10-04. No product edits, deployment, account mutation,
model work or cloud action. Reviewed www `bf8541a`, docs `e581f2a` and control
`9651bf7`, the owning AGENTS files, standing rules/handoff, the Transcript
decision of 2026-09-18 and routine UI acceptance decision of 2026-09-22.
Applied the SpeechRelay UI skill's flow planning, responsive adaptation,
copy clarity and screenshot critique references.

Personally inspected the existing production-audit contact sheets for
`docs-home`, `docs-quickstart`, `control-settings`, `control-history`,
`www-pricing` and `www-waitlist`. Each sheet shows 375/768/1440px paper and ink
renderings. These are actual local components; control states are fixtures,
not fresh signed-in integration proof. Contact-sheet scaling must not be
mistaken for small native font sizes, and clipping at a sheet boundary must
not be mistaken for a product overflow defect. Keyboard interaction was not
retested in this lane. The root agent is capturing fresh docs evidence.

Three concrete P3 improvements remain worth considering. They preserve the
approved identity and introduce no new release or owner gate.

## 1. Reduce stacked mobile documentation spacing

**Before.** At 375px, the docs overview and quickstart spend substantial
vertical space between the shared header, the topics disclosure and the article
title. A second broad gap separates the quickstart introduction from its first
task heading. In the inspected screenshot, the conversion command begins near
the bottom of the first screen. The content is legible and functional, but the
reader must scroll through several generous separations before reaching code.

**After.** Retain one collapsed topics disclosure above the article, then use
smaller existing spacing tokens below the sidebar breakpoint for the docs main
padding, disclosure-to-title gap and section separations. Keep an obvious
difference between section and paragraph spacing; do not compress prose
leading, controls, gutters or type to achieve density. The title, access note
and first task should read as one opening sequence with code reached sooner.

**Mechanism and scope.** `speechrelay-docs/src/components/docs-nav.module.css:47`
adds `--space-6` below mobile navigation;
`speechrelay-docs/src/components/article.module.css:11` gives every h2 a
`--space-7` top margin plus `--space-4` padding, on top of the article grid gap.
`speechrelay-www/src/design/base.css:25` supplies main padding through
`--section-gap`. Prefer a docs-local `.docs-shell` override in
`speechrelay-docs/src/app/docs-layout.css` if shared spacing is already right
for marketing pages. Never edit the vendored base CSS. Scope is these docs-local
CSS files, not a site-wide type or token change.

**Acceptance.** Inspect overview, quickstart, streaming and errors at all three
widths in both modes. Measure native title/task/code positions before and after;
the 375px opening should contain more task content without removing access
truth or explanatory prose. Preserve desktop sidebar/68ch article geometry,
collapsed topics behavior, section rules, control height, focus outlines and
absence of page overflow. Keyboard-test disclosure open/close, topic selection,
breakpoint focus restoration, heading fragments, skip link and code copy.
Run the docs repository checks; no new browser dependency or search feature.

**Dedupe.** Closed #229 created the sidebar and collapsed mobile disclosure;
both are present and should remain. Closed #122 established section hierarchy,
anchors and code controls; retain those. Closed #230 shortened caller-facing
copy; this proposal addresses rendered whitespace rather than rewriting it.
Open #300 addresses a different page, the live playground.

## 2. Give confirmed-empty session history a useful next action

**Before.** The inspected loaded, confirmed-empty history fixture says
“No sessions stored yet.” Its next action is “Check again”, followed by the
destination for erasing history. It is truthful but gives a first-time visitor
no explanation of how to create something to read here. The page feels like a
dead end even though recording is available elsewhere.

**After.** In the confirmed-empty state only, add a short invitation next to
the empty message and an “Open the playground” link. Explain that a session
recorded with history on can appear here after processing/upload; use the
existing truthful timing language. Keep Check again available as a secondary
action for someone who has just finished a session. Keep bulk-erasure settings
access later in the page. Do not promise storage when retention is Off or when
storage/sync is unavailable.

**Mechanism and scope.**
`speechrelay-control/src/app/dashboard/history-panel.tsx:205` renders sync text,
then a single empty paragraph at line 206, followed by the check action at
line 209. The playground destination exists already in the separate
storage-unavailable branch at lines 195–201. Reuse the approved destination and
style conventions in this panel and `dashboard.module.css` if needed. No API,
schema, activation or new navigation architecture.

**Acceptance.** Show the invitation only after a complete successful empty
scan. Loading, failed, partial, delayed-upload and storage-unavailable states
must retain their distinct explanations. Verify the invitation never masks
an uncertain scan and does not imply an available saved copy. Inspect empty
history at 375/768/1440 and tab through invitation, refresh and settings in
visual order with visible focus. Test the state predicate meaningfully and run
control checks. Reuse fixtures for presentation; any required live-account
proof remains separate.

**Dedupe.** Open #303 concerns reaching existing recordings from playground
navigation; this is the reverse first-use path from empty history into capture.
#291 handles stalled requests and #292 delayed-response deletion races; neither
defines an empty-state invitation. Closed #108 established truthful empty and
recovery states and #267 reviewed the journey; this adds useful hierarchy
without reopening their fulfilled correctness criteria. #224 addressed crowded
populated rows, which are unrelated.

## 3. Put retention choices ahead of optional refresh

**Before.** In the inspected loaded settings fixture, “Check current settings”
is the first bold control under the retention explanation, while the actual
Playground retention choice appears beneath it. Refreshing verified data leads
the composition even though changing how long content is kept is the section's
job. This is a hierarchy refinement, not a claim that autosave or recovery fails.

**After.** Place loaded retention names/selectors and their save feedback before
the optional check action. Keep the refresh control visually secondary and
close to its relevant feedback. Add concise interface copy identifying the
existing automatic save behavior if the rendered flow otherwise leaves it
unclear. In unconfirmed/error states, keep “Check current settings” alongside
the warning where recovery needs prominence; do not conceal or demote it to
an unavailable hover action.

**Mechanism and scope.**
`speechrelay-control/src/app/dashboard/retention-panel.tsx:211` renders status
and warning, lines 216–231 render the check button, and lines 232–255 render the
retention selectors. `dashboard.module.css:345` applies the same bold secondary
button weight to all panel buttons. Reorder/group this panel only; reuse current
tokens and button states. No new Save button, debounce protocol, retention
semantics, legal language or destructive confirmation redesign.

**Acceptance.** Inspect loaded, saving, saved, rejected and unconfirmed settings
at three widths, including multiple long organization/project names and
storage unavailable. A reader should identify the editable choice before
routine refresh and see whether the change saved. Preserve pending guards,
focus retention, save announcements, recovery and Off/7/30/90 behavior. Keyboard
navigation follows the visual sequence; asynchronous status does not reorder a
focused control. Run focused component checks and normal control checks.

**Dedupe.** Closed #108 established retention progress/failure/persisted truth,
not this action order. Closed #267 reviewed behavior and control boundaries;
the loaded panel still renders check before select. Open #287 is account
deletion retry work and #283 allowance arithmetic, neither owns this visual
hierarchy. If the implementation touches shared dashboard CSS, coordinate
with history work rather than altering every control's emphasis.

## Rejected or insufficiently evidenced ideas

- Shared typography, contrast and overall Transcript identity are coherent in
  the inspected sheets. Do not reopen #113/#166/#168 or propose new fonts,
  colours, rounded cards, decoration or animation to create activity.
- Wide homepage composition already belongs to #304. Playground compact live
  chrome, finished-result separation and save emphasis belong to #300–#302.
- The fixture repeats “Session history” as an h1 and h2. Production
  `sessions/page.tsx:19` instead says “Sessions”; the repeated fixture title is
  not evidence of a production defect and should not become an issue.
- Settings erasure/delete triggers look neutral. Source shows the final
  confirmation controls also omit the existing danger class, but this lane
  has no rendered confirmation evidence. No destructive-style issue proposed;
  a confirming-state capture would be needed before treating that as a strong
  candidate, and neutral triggers may be deliberate.
- Pricing and waitlist have clear readable hierarchy, one primary action,
  stable labels and honest planned/open availability. No additional aesthetic
  issue is justified from these screenshots. Waitlist timeout/input recovery
  already belongs to #293.

No implementation acceptance is claimed by this evaluation. The parent should
inspect its fresh native captures and decide whether these refinements merit
queue entries; this lane neither writes nor closes GitHub issues.
