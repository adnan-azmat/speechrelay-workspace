# Legal rewrite — draft for the owner (#46, #47)

Status: **approved and published 2026-09-24** as speechrelay-www `e2fda34`; the live text in `legal.ts` is authoritative. Before approval the owner edited and approved every word; it
then lands in `speechrelay-www/src/lib/legal.ts` as the storage release's last
commit (DECISIONS 2026-09-24). Replaces the three documents on `/privacy`,
`/terms` and `/dpa`.

Brief (owner, 2026-09-24): short and to the point, all the important
information, easy to read. It must carry the consent language, since #49 is not
a launch gate and this text is the only place consent is addressed (DECISIONS
2026-09-07).

Items marked **[CHECK]** are facts the agent could not verify from the code or
the Azure account. Confirm or correct each before approval.

Facts used, and where they come from:

- Audio and transcript are stored when history is on. Audio is in Azure Blob
  Storage (account in Central India, read 2026-09-24); the transcript is copied
  into the control database (`stored_sessions.transcript_jsonl`).
- Playground history is on by default at 30 days; choices Off, 7, 30 or 90
  days (DECISIONS: retention cap 90 days). API storage is off per project; the
  API is not open yet.
- Users can download and delete sessions and delete their account; account
  erasure removes playground history (#104). Audio downloads use a link that
  lasts 60 seconds.
- Expired content is deleted by a daily job and by storage lifecycle rules.
- Failed-request limits use a salted hash of the caller's address, kept one
  hour (#73).
- No voiceprints; target-speaker enrollment audio is not kept (enrollment
  cache is off).
- Providers: Microsoft Azure (processing, storage), Cloudflare (network, DNS,
  email routing), Vercel (hosting the websites and the account app), Neon (the
  account database), GitHub and Google (sign-in). Stripe is not active; the
  playground is free and payments start later (DECISIONS 2026-09-24), so it is
  left out until then.

---

## Privacy Policy

Effective date: [CHECK: the publication date].

This policy explains what Speech Relay collects, why, how long we keep it, and
how you control it.

### What we collect

- **Your account.** When you sign in with GitHub or Google, we receive your
  email address, your name and an account identifier from that provider. A
  cookie keeps you signed in.
- **Your sessions.** The audio you stream and the transcript we produce.
- **Usage records.** How many seconds of audio each account and project
  processed. These contain no audio and no transcript text.
- **Security records.** Operational logs and metrics to run and protect the
  service. To limit abuse we keep a salted hash of the caller's network
  address for one hour; we do not keep the address itself.
- **The API waitlist.** If you join, your name, email address and, if you give
  one, your organization. We use them only to contact you when API access
  opens.

### Stored sessions

- **Playground:** saving is on by default. Audio and transcript are kept in
  your account for 30 days, then deleted automatically. You can choose 7, 30
  or 90 days, or turn saving off, in your dashboard at any time.
- **API:** saving is off unless you turn it on for a project.
- You can listen to, download and delete any saved session yourself. A
  deleted session is removed from our storage; it may take up to [CHECK: a
  stated maximum, e.g. 30 days] to leave backups.
- When saving is off, audio and transcript are used only to run the session
  and are not kept.

### Other people in your recording

A recording can include people other than you. Before you record someone,
tell them that the session is transcribed and, if saving is on, stored, and get
their consent where the law requires it. If you cannot, turn saving off first.

### Voice data

We do not create voiceprints or other biometric identifiers from your audio,
we do not use it to identify anyone, and we never use your audio or
transcripts to train models. Enrollment audio for target-speaker mode is used
for that session only.

### Who processes your data

- Microsoft Azure: runs the speech service and stores saved sessions.
- Neon: hosts our account database, including saved transcripts.
- Vercel: hosts our websites and account app.
- Cloudflare: network, DNS and email routing.
- GitHub and Google: sign-in.

Your data may be processed in India, the United States and other countries
where these providers operate [CHECK: the Neon and Vercel regions]. We do not
offer a choice of region. We will update this list before a new provider
starts handling your content.

### Your choices and requests

You can change retention, download your sessions, delete sessions and delete
your account from the dashboard. Deleting your account deletes your saved
sessions and account details; usage records are kept for billing. For anything
else, including access, correction or deletion requests, write to
privacy@speechrelay.online.

### Security

Data is encrypted in transit. Saved sessions are private to your account, and
download links expire after one minute. If a security incident affects your
data, we will tell you without undue delay.

### Age and changes

The service is not for anyone under 18. If we change this policy we will update
the date above, and tell account holders of any material change before it
takes effect. Questions: contact@speechrelay.online.

---

## Terms of Service

Effective date: [CHECK].

These terms apply when you use Speech Relay. By signing in you agree to them
and to the Privacy Policy.

### The service

Speech Relay turns speech into text as you speak, and can separate several
speakers. Today it is available as a free playground; API access opens later
under these terms and published prices. [CHECK: keep the paid-API sentence, or
add payment terms only when payments start.]

### Your account

Keep your sign-in secure; you are responsible for activity on your account. We
may limit how much you use the free playground.

### Your content and consent

You keep all rights in your audio and transcripts. You give us permission to
process them only to provide the service to you. You must have the right to
record and submit the audio, and you must tell the people in it, and get their
consent, where the law requires it. You are responsible for claims that arise
because you did not.

### What you must not do

Do not submit unlawful content, use the service to identify or track people
without their consent, try to break, overload or get around the limits of the
service, or resell it without our permission.

### Saving and deleting

Saving, retention and deletion work as described in the Privacy Policy. You
can turn saving off and delete saved sessions yourself at any time.

### Transcripts can be wrong

Transcripts come from machine learning and can contain errors, especially with
overlapping speech, noise, accents or poor recordings. Check anything that
matters. The service is provided as is, without a promise that it will always
be available or error-free.

### Liability

To the extent the law allows, Speech Relay is not liable for indirect or
consequential loss, lost data, lost profits or business interruption.
(A cap on direct liability is decided with the merchant of record; owner,
2026-09-24.)

### Ending use

You can stop at any time and delete your account from the dashboard. We may
suspend or close an account that breaks these terms.

### Changes and contact

We may update these terms; we will change the date above and give notice of
material changes. Continuing to use the service after that means you accept
them. Questions: contact@speechrelay.online.
(Governing law is added with the merchant of record's terms; owner,
2026-09-24. The rewrite ships without it.)

---

## Data Processing Addendum

Effective date: [CHECK].

This addendum applies when a customer uses Speech Relay to process personal
data on its own behalf, such as recordings of other people.

- **Roles.** The customer is the controller; Speech Relay processes the data
  only on the customer's instructions, which are these terms and the settings
  the customer chooses.
- **Data.** Audio, transcripts, account and project identifiers, and usage
  records. The people involved are the customer's users and anyone who speaks
  in the audio.
- **Purpose.** To transcribe audio, keep saved sessions where saving is on,
  and bill for use.
- **Retention.** Saved sessions are deleted at the end of the chosen period
  (7, 30 or 90 days), when the customer deletes them, or when the account is
  deleted. Usage records are kept for billing.
- **Customer duties.** The customer has a lawful basis for the audio it
  submits and informs speakers or obtains their consent where required.
- **Security.** Encryption in transit, access limited to the owning account,
  revocable per-project credentials, and short-lived download links.
- **Sub-processors.** Microsoft Azure, Neon, Vercel, Cloudflare, and GitHub
  and Google for sign-in. We give notice before adding one that handles
  customer content.
- **Incidents.** We notify the customer without undue delay after becoming
  aware of a breach affecting its data.
- **Requests.** We help the customer answer requests from the people in its
  data; customers can export and delete saved sessions themselves.
- **Voice data and location.** No voiceprints or biometric identifiers are
  created, and no customer data is used for training. We do not offer a
  choice of region.
- **Contact.** privacy@speechrelay.online.

This addendum is provided for transparency and is not legal advice.

---

## Consent copy outside the legal pages (#49, for the same commit)

- Sign-in page, under the buttons: "By continuing you agree to the
  [Terms](https://www.speechrelay.online/terms) and
  [Privacy Policy](https://www.speechrelay.online/privacy)."
- Playground, beside Start microphone (the approved line stays): "…kept in
  your account for 30 days unless you choose a different period or turn
  storage off in your dashboard…", plus: "Tell anyone else you record."

## What changes in code when approved

- `speechrelay-www/src/lib/legal.ts`: replace the three documents;
  delete `STORAGE_NOT_YET_AVAILABLE` and its test expectations.
- `speechrelay-control` sign-in page: the agreement line and its test (#49).
- `speechrelay-play`: the extra consent sentence, if approved.
