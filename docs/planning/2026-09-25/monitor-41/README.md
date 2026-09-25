# #41: the free monitor, proved live, 2026-09-25 (session 11)

Cloudflare Worker `speechrelay-monitor` (dicon_serve `deploy/monitor/`), cron
every 5 minutes, free plan. `runs.log` is each run's own summary line from
`wrangler tail` (it carries no address).

| run (Z) | control | api | mail |
| --- | --- | --- | --- |
| 10:50 | ok 200 | ok 200 (window open) | none: a healthy first run is silent |
| 10:55 | **down 404** (`CONTROL_URL` forced to a missing path) | ok 200 | "SpeechRelay monitor: control down", send ok |
| 11:00 | ok 200 (override removed) | ok 200 | "SpeechRelay monitor: control recovered", send ok |
| 11:05–11:40 | ok 200 | ok 200 | none |

| 12:05 | (not captured: the tail had stopped) | inferred **down** | inferred "api down" |
| 12:10 | ok 200 | closed 530 (window closed 12:07Z) | "SpeechRelay monitor: api recovered", send ok |

The owner confirmed the 10:55 and 11:00 mails arrived. The 12:05 run fell
inside the #92 drain check (`../drain-92/`), when the worker tier was at 0 but
ingress was still up, so `/ready` answered an error rather than 530; the
12:10 recovery mail can only follow a stored `down`, so that run mailed "api
down". That is the monitor reporting a real state (window open, no workers).
A normal `fleet.sh close` takes ingress down first, so `api` goes straight to
530 and nothing is sent.

Setup facts: no token in `dicon_serve/.env` can write a Worker (two are
zone-scoped, `cf_t2` reads scripts, `cf_t3` is an account token that reads
scripts and Email Routing); the owner supplied a Workers token. The account's
`workers.dev` subdomain (`speechrelay`) had to be registered before the first
upload; the Worker itself has `workers_dev = false` and no route.
