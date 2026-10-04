## Observed experience

A returning signed-in visitor has Dashboard in the playground header/footer. That destination opens the control Overview, whose content is organization/project selection and API keys even while API access is closed. Sessions is one step farther inside the control nav. The direct View in session history link appears only after a recorded playground result. This adds a detour to the active free-playground workflow and makes previous recordings less discoverable.

Source: play src/app/header-account.tsx points AccountSignedIn and footer access to /dashboard; playground.tsx offers /dashboard/sessions only in recorded finished results; control src/app/dashboard/page.tsx renders scopes/keys; dashboard-nav.tsx has the existing Sessions route. This is source/flow review, not a fresh authenticated route screenshot. #189's completed result handoff stays intact.

## Desired flow and owned scope

Expose the existing session-history destination clearly to signed-in playground visitors before/during/after a session, while retaining account/settings/sign-out access and truthful sign-in state. Use an existing named destination, not a new recording feature or a misleading generic dashboard shortcut. Preserve the navigation warning/capture lifetime behavior when leaving an active session; do not automatically interrupt capture. Owned paths: play header-account.tsx and appropriate local header/footer composition/tests; supplier site-chrome only if its API actually needs extension, then supplier-first and re-pin under existing rules. Do not arbitrarily redirect the whole control Overview or remove API-account functions.

## Acceptance

A signed-in returning playground user can reach previous recordings directly without traversing keys/organization setup. The destination and active-site/account hierarchy are clear at 375/768/1440, mobile menu and keyboard focus work, signed-out/unverified states remain truthful, and recording-off/empty history do not promise saved content. Existing result-history and account links remain functional. Capture navigation and unsaved protection must still behave as designed. Inspect actual rendered local account states and later required live-account proof under the existing skill, not a fixture presented as production integration.

P3 enhancement, status:ready, no new owner decision or spending/activation dependency. Preserve Transcript tokens, all current privacy/auth boundaries, host-only cookies and in-memory playground token.


Applicable SpeechRelay UI references: flow-planning.md, responsive-adaptation.md and screenshot-critique.md; use copy-clarity.md for changed labels and failure-states.md for capture/result/navigation state changes. Read them under `.agents/skills/speechrelay-ui/references/` in the workspace.
