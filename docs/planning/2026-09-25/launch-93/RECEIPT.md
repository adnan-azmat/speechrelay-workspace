# #93 release receipt

What production runs, read on 2026-09-24 between 16:32Z and 17:31Z (session
7). No subscription, tenant or client ID and no environment value appears
here. Each row says how it was read.

## Sites (Vercel, team `speech-relay`)

| project | host | commit | deployed | how read |
| --- | --- | --- | --- | --- |
| `speechrelay-app` | app.speechrelay.online | control `965b86f` | 17:15:15Z | GitHub deployment record (Vercel Git integration), status `success`; equals `origin/main` |
| `speechrelay-play` | play.speechrelay.online | play `b1c86a2` | 16:39:03Z | same |
| `speechrelay-www` | www.speechrelay.online | www `e2fda34` | 12:44:05Z | same |
| `speechrelay-docs` | docs.speechrelay.online | docs `5ee7b16` | 07:51:14Z | same |
| — | status | status `ccf2c00` | not deployed | — |

Every production deployment equals its repository's `main`, and CI is green
on each (`workspace_doctor.py --probe-github`).

## Worker fleet (`speechrelay-dev`, `centralindia`)

| item | value | how read |
| --- | --- | --- |
| image | `speechrelayacr.azurecr.io/dicon-serve@sha256:9517c8220fcc778dde92ebe102194bf446f913f6a6723f2a04a0adfa9018a0a4` (ACR `cuh`) | CI run 36027665978 receipt; `docker inspect` on both worker containers during the 16:45Z window |
| image source | dicon_serve `b10a2cf` | the CI receipt's `source_revision` |
| deployment | `sr239-image-cuh`, 16:41:18Z, Succeeded | `az deployment group list` |
| parameters | `vmSku` Standard_F16als_v6, `workersPerVm` 2, `workerCores` 8, `maxSpeakersPerSession` 2, `ingressVmSku` Standard_B2ts_v2, `enableWorkerAutomaticRepairs` false, `enableIngressAutomaticRepairs` true, `modelVersion` dicon-serve/2026-08-19-amd64, `instanceCount` 0, `ingressInstanceCount` 0 | `az deployment group show … properties.parameters` |
| capacity now | both scale sets 0, 0 instances; `api` `/ready` 530 | `az vmss list-instances`, curl, 17:30Z |
| template pin | `deploy/azure/main.bicep` default = the image above | dicon_serve `41200ab` |

## Contract

`contracts/v1/metadata.json` and `speechrelay-contracts.json` are
byte-identical in dicon_serve, control and play (`cmp`): `contract_version`
1.0, `fixture_sha256` `ace21103…`, `supplier_git_revision` `d802aefe…`
(last changed in dicon_serve `5c0a762`).

## Database

Production Neon: `{"state":"level","expected":16,"applied":16}` from
`https://app.speechrelay.online/api/health` at 17:05:57Z and again after the
control deploy.

## Vercel environment variable names (production)

- `speechrelay-app`: AUTH_GITHUB_ID, AUTH_GITHUB_SECRET, AUTH_GOOGLE_ID,
  AUTH_GOOGLE_SECRET, AUTH_SECRET, AUTH_URL, AZURE_CONTENT_ACCOUNT,
  AZURE_CONTENT_CLIENT_ID, AZURE_CONTENT_CLIENT_SECRET,
  AZURE_CONTENT_CONTAINER, AZURE_CONTENT_TENANT_ID, CONTENT_STORAGE_LIVE,
  CRON_SECRET, DATABASE_URL, KEYSTORE_BACKEND, KEYSTORE_TABLE_ENDPOINT,
  KEYSTORE_TABLE_NAME, PLAYGROUND_GRANTS_PER_DAY, PLAYGROUND_ORIGIN,
  PLAYGROUND_UNLIMITED_ACCOUNTS, TEST_LOGIN_SECRET, WORKER_HEALTH_URL
- `speechrelay-play`: NEXT_PUBLIC_API_WAITLIST_URL, NEXT_PUBLIC_APP_ORIGIN,
  NEXT_PUBLIC_WORKER_WS_URL
- `speechrelay-www`, `speechrelay-docs`: none

Read with `vercel env ls production` in throwaway linked folders; the
`.env.local` files `vercel link` wrote were deleted afterwards.
