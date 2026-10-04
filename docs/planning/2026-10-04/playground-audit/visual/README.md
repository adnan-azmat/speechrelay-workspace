# Website look, feel and experience critique — 2026-10-04

This pass makes the visual recommendations explicit. The earlier audits emphasized functional defects. These five follow-ups concern composition, content hierarchy and navigation within the approved Transcript identity. They are open P3 enhancements, ready for later implementation, rather than new launch gates. No product source or deployment changed.

## Overall judgment

The typography, paper/ink modes, speaker shapes, restrained rules and shared navigation already form a coherent identity. Keep them. The greatest improvement to perceived polish is to make each page support its current task: introduction before starting, conversation while listening, and preservation or review after finishing. More decoration or a new palette would not address the observed problems.

The inspected mobile playground feels crowded when all eight speaker labels are present. Its working heading, controls, status, delay explanation and full speaker key occupy much of the initial viewport before the words. The finished view then restores the fictional example and beginner explanations alongside the user's real result. Those choices dilute the transcript's visual importance and make the page feel less focused.

The recorded-session list and detail have a useful, restrained structure. Preserve their factual rows and readable speaker turns. Improve discovery from the playground and recovery around downloads through the existing issues, rather than adding another history interface. Marketing can explain the product more directly on wide screens by placing its recorded example beside its introduction; mobile should retain a simple reading order. The docs and status screenshots did not establish another concrete visual defect that warrants a new task in this pass.

## Concrete changes to placement and emphasis

| Task | Current observation | Intended experience |
| --- | --- | --- |
| [#300](https://github.com/adnan-azmat/speechrelay/issues/300) | Mobile working header and eight-speaker key push words down | Compact capture controls and a readable speaker key; give the live transcript most of the working space |
| [#301](https://github.com/adnan-azmat/speechrelay/issues/301) | Finished results restore the example and beginner sections | Keep the real result, completeness notes and next actions together; make help reachable without repeating onboarding |
| [#302](https://github.com/adnan-azmat/speechrelay/issues/302) | Clear/start over is visually stronger than saving | Make keeping or viewing the result the main next action; clearing is secondary |
| [#303](https://github.com/adnan-azmat/speechrelay/issues/303) | Signed-in Dashboard navigation first leads through account/API overview | Make existing saved recordings directly discoverable from the playground while retaining account access |
| [#304](https://github.com/adnan-azmat/speechrelay/issues/304) | Wide homepage introduction leaves adjacent space while its example sits below | Pair introduction and recorded example on wide screens; preserve introduction/action/example order on mobile |

The homepage recommendation is an optional composition improvement, not a measured conversion problem. The recordings navigation recommendation follows inspected routing and component source, not a fresh authenticated browser run.

## Content to keep and content to move

Keep privacy and retention disclosures before capture, availability/access limits, microphone state, quota and stopping feedback, speaker identity and unknown labels, unfinished-word and transcript-gap meanings, completeness warnings, saved-copy timing, export controls and legal links. Their truth and accessibility matter more than making the page visually sparse.

Move the fictional replay, How it works and beginner speaker-limit explanation out of the normal finished-result reading path. They remain useful before starting or as reachable help. Make routine working status compact, while exceptions remain conspicuous. Preserve exact transcript text and exports. Do not add unmeasured performance claims, testimonials, extra decorative cards or new consent wording to fill space.

The intended page sequence is:

- Before capture: concise introduction, required disclosures, Start, and the clearly labeled example.
- During capture: compact microphone/time/finish controls, speaker key, prominent words, and secondary technical detail or export actions.
- After capture: truthful outcome, actual conversation, keep/view actions and a secondary start-over action. Optional help stays accessible.

## Evidence and implementation boundaries

The source SHAs and local browser setup are recorded in the parent audit. This critique uses inspected 375/768/1440 screenshots in [the playground evidence](../screenshots/) and [the initial website evidence](../../production-audit/screenshots/), including nine-identities, unconfirmed-result, recordings-history and www-home. Playground fixtures show all eight candidate labels; their status fixture is not evidence for admitted/suppressed transitions. #300 requires correct speaker.update events and all status variants during implementation.

The local browser evidence is not live OAuth, a production recording or a full authenticated control route. No after-change screenshot, improved usability metric or completed redesign is claimed. Each issue names owned paths, relevant UI references, constraints and required responsive, keyboard and state evidence. Any shared component change must originate in speechrelay-www and be re-pinned, never edited in vendored copies.

Existing P1 fixes #281 → #282 → #283 retain priority. Group the later playground layout tasks with the related transcript/result fixes to avoid overlapping edits. Existing owner holds, live-account verification requirements and cloud authorization remain unchanged. The exact task bodies and issue inventory are saved alongside this report.
