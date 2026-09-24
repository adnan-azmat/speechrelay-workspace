# #235: the header's Sign out button

2026-09-24. Fixture evidence, not a live check (the issue does not require
one). A www worktree at `a08a0c5` whose layout, uncommitted, rendered
`AccountSignedIn` with a no-op server action, built with
`next build --webpack` and served by `next start`. `signout.mjs` drives
headless Chromium; output in `signout.log`, images in `shots/`.

- At 375, 768 and 1440 px, in both paper and ink, the Sign out button has the
  same computed colour, size, family and underline as the Dashboard link, with
  no background or border. At 1440 px it sits on the link's baseline. At 375
  and 768 px it is the last item in the open Menu panel.
- The form's method is `post`. Tabbing reaches the button, which shows the
  solid 3 px focus ring.
- Forced colours: the button renders as `LinkText`, like the links
  (`shots/forced-colors-1440.png`).

Seen in passing, not investigated: in the forced-colours capture the header
row sits centred rather than spanning the page.
