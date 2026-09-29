# #266 worker log capture: offline stub check (2026-09-29)

`stub/az` runs each run-command script locally and, like Azure, returns only
the last 4096 bytes of stdout. `stub/docker` lists `dicon-serve-0` and
`dicon-serve-1` and prints 3434 log lines per container, 3006 of which pass the
capture filter.

- Old script (dicon_serve `e5a7064`): 42 lines per instance, **0** from
  `dicon-serve-0`, 34 from `dicon-serve-1` — the #261 symptom reproduced.
- New script: `3006 of 3006 kept lines` for all four containers, exit 0.
- `stub/az-no-totals-for-serve-0` returns nothing for serve-0: serve-1 is still
  captured and the script exits 1.

This is an offline check. The live acceptance (both containers complete,
counts equal to `docker logs | wc -l` on the VM, and a forced multi-piece
fetch) is in `../window-265/README.md`.
