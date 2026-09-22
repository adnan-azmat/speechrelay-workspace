# Failure states

Adapted from Impeccable `harden.md` and `clarify.md`; see ../ATTRIBUTION.md.
SpeechRelay-specific addition: uncertain mutation outcomes and scope limits.

Apply this to operations already in scope. Choose realistic failures from the
existing flow: invalid input, denied permission, loading, empty data, stale data,
disconnection or server failure. Do not add auth or asynchronous infrastructure
to a static page. Preserve entered values and provide recovery the system can
actually support. Keep state messages accessible without repeatedly announcing
streaming transcript words.

For settings mutations, distinguish a confirmed success, a confirmed rejection,
and an unknown outcome. A timeout or lost response does not prove that the save
failed: the server may have applied it. Do not announce success, roll back as
though rejection were confirmed, or invite a blind duplicate mutation. Explain
that the result could not be confirmed; use an existing authoritative read or
status reconciliation before offering a safe retry. Respect existing idempotency
and concurrency behavior; do not promise it without evidence. If confirmation
remains unavailable, preserve the user's context and state the uncertainty.

Test delayed responses, duplicate submissions and interruption where they
matter to the changed behavior, including the case where a save succeeds but
its response is lost. Keep current authorization and ownership boundaries.
Use controlled fixtures for failure paths; identify them as fixtures. They
prove UI behavior, not live OAuth, credentials, worker integration or storage.
Do not submit production forms or perform destructive live checks without the
existing authorization.
