## Visual review and recommendation

The current homepage puts the narrow, large heading and introduction above the recorded transcript example in a single stack. The inspected 1440px home screenshot has unused space beside the introduction while the strongest product demonstration sits below it. The serif document identity, colors and primary Try the free playground action are coherent; this is an optional hierarchy improvement, not a failed accessibility check or a conversion claim.

Source: www src/app/page.tsx .heroIntro followed by RecordedTranscriptReplay; page.module.css .hero has one grid column and heroIntro is limited to 48ch. [Current inspected home](https://github.com/adnan-azmat/speechrelay-workspace/blob/main/docs/planning/2026-10-04/production-audit/screenshots/www-home.jpg), www SHA bf8541a6dce18a52dc27c8d5774237c9c5348862.

## Intended composition/content

At wide widths, let the real recorded example support the heading/short explanation beside it instead of below all introductory chrome. Keep one primary playground CTA, secondary documentation, clear sign-in/limited-availability expectations, and the explicit closed-API/waitlist message. At narrow widths retain a readable introduction → primary action → example order. Do not add a hero image, fake metrics/testimonials, a pricing sales card, animation spectacle or a new visual identity. Keep the sample visibly an example, not this visitor's recording.

## Owned paths and acceptance

www src/app/page.tsx and page.module.css, existing homepage/layout/browser checks. Shared replay/design changes only if justified, supplier-first with re-pinning. Render and critique before/after at 375/768/1440 and zoom; demonstrate clear heading/CTA/example hierarchy, readable lanes, no overflow, no lost capacity/access messaging and no inaccessible playback controls. Preserve DOM/keyboard reading order, reduced motion and the real recorded fixture; do not claim measured engagement or conversion. The new wide layout must improve the rendered composition, not just increase the number of columns. Run owning normal checks.

P3 visual enhancement, status:ready, no owner blocker. The approved Transcript brand and all legal/product promises stay authoritative; no new asset, spending or public capability is required.


Applicable SpeechRelay UI references: flow-planning.md, responsive-adaptation.md and screenshot-critique.md; use copy-clarity.md for changed labels and failure-states.md for capture/result/navigation state changes. Read them under `.agents/skills/speechrelay-ui/references/` in the workspace.
