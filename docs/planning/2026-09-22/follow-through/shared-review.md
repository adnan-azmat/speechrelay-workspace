# Shared illustration and print review (#214/#219)

Independent read-only source review found no blocker: exact authored text,
stable turn ids, speaker-identity colours, grouped overlap and one accessible
utterance copy. Static content adds no focus stop and avoids no-JS/motion timing.
Explicit site-chrome markers preserve article-scoped headers/footers in print.
No legal source, dependency, network, entitlement or capture behavior changed.

Reviewer inspected all 27 producer screenshots: three legal routes × screen/
print × 375/768/1440; six paper conversation JS/no-JS screenshots; three ink
conversation screenshots. No visible defect. Next dev badge is capture tooling.
Main also inspected representative screenshots and all PDF first-page renders.
PDFs: Privacy 2 pages, Terms 3, DPA 2; title/date once, no Menu/Sign in; pdftotext
bounding boxes have zero out-of-page words. Browser compares each legal article's
rendered text exactly with its existing published version. No legal wording or
date change. Browser results/log and PDF files are adjacent.

Review found one test weakness: every() on an empty chrome selector could pass.
Main added an exactly-two marker browser assertion and a server-rendered marker
regression. Existing print-contract assertion rejects the old broad selector.
Producer source was unchanged by that test hardening.

Producer verification, consumer pins/checks, playground state captures and public
publication evidence are recorded separately when complete. This review does
not claim real accounts, inference, storage, physical devices or native AT.


## Consumer review

A separate reviewer verified all four pins against committed producer
02d05f65ea6bd5e7fb7df82b57a2274c0f88f539, including independent byte comparisons.
Docs, control and status change only the six expected vendor files. Play also
selects its two-person variant and updates caption assertions while retaining
visibility, order and content-policy predicates. No session/audio/token or
entitlement path changes. Independent play suite: 264/264 in 23 files, 33.15s,
no skips. All consumer diff whitespace checks pass.


## Browser verification

Local browser scripts passed at all three required widths: play idle/completed/
signed-out fixtures, no-JS full illustration and microphone-button focus;
normal shared menu Enter/Escape and footer keyboard activation; nonempty chrome
marker checks and legal title/date in print; docs Quickstart code and Limits lists
in print. Docs has no table element to inspect. Source legal text is unchanged.
The standard Chromium e2e suite passed 53/53 in 15.0s on its required port 3100.
The earlier custom-port run was 50/53: callback-origin and clipboard-permission
assertions hardcode 3100. No product/test behavior was altered to bypass them.
Capture harness corrections used actual footer labels and existing sequential
seedTranscript fixture; an initial same-task final/completed injection batched
React state unlike the separate message events used by the established suite.


## Consumer screenshot critique

Independent reviewer inspected all nine playground state screenshots and six docs
print screenshots. Playground passes: two stable named speakers, grouped overlap,
contained narrow text, earned results/actions before the illustration. Docs titles,
prose/lists and URL suffixes remain readable and chrome is hidden. However, long
Quickstart preformatted lines clip at 375/768 and the full helper stays collapsed.
The shared selector does not alter those existing code/disclosure rules; this is
not proof of complete printable-code readability. #219's legal selector outcome
is verified, but its broader docs-code criterion remains unfulfilled. Preserve
that exact qualification rather than closing #219 on legal screenshots alone.


## Published visual verification

A separate reviewer personally inspected all 15 fresh public screenshots:
www/play conversation and Privacy/Terms/DPA print at all three widths. They match
the accepted local visual behavior; no new defect found. Main also inspected
representative public mobile play, wide marketing and printed Privacy. Public play
health state varied with capture timing (unavailable at 1440, initial Start
microphone at smaller widths); this is not fleet-availability proof. No session
was started. Final handoff/standing-record review found no dropped acceptance or
authorization gate; #213 and #219 residuals remain explicit.
