# Always-on multi-talker ASR: hosting options

Prepared 2026-09-27. Recommendation only; no always-on resources or autoscaling
changes are deployed by this review. Budget and main user region remain open.

## Recommendation

Start with one warm, regular x86 CPU worker on the existing Azure VM scale-set
architecture, after benchmarking a smaller F4/F8 worker with the new N3/800 ms
profile. Scale additional regular workers from zero as demand rises. One warm
worker is economical but is a single point of failure; two warm workers across
failure domains, redundant ingress and spare capacity improve availability.
Neither arrangement migrates an active ASR session after a failed host.

The existing int8 ASR is a CPU service. Buying GPUs is not a prerequisite.
Kubernetes is not required for automatic scaling. At this expected low traffic,
my assessment is that operating AKS adds more complexity than it saves.

## Prices checked today

USD, worker compute only, before tax and discounts. Azure monthly figures use
730 hours; DigitalOcean and Hetzner figures are their listed monthly prices.
These are **not equal-capacity benchmarks**: CPU generation, physical cores
versus hardware threads, quantized kernels and memory all affect throughput.

| Worker candidate | Monthly compute | Assessment |
|---|---:|---|
| Azure F4als_v6, Central India, regular | $113.88 | First small-worker candidate; capacity unmeasured with N3 |
| Azure F8als_v6, Central India, regular | $228.49 | More headroom; capacity unmeasured with N3 |
| Current Azure F16als_v6, regular | $456.98 | Existing deployment size; historical SF session limits are not N3 capacity proof |
| Azure F4 / F8 / F16 Spot, same region | $21.05 / $42.22 / $84.45 | Price snapshot only; availability and uninterrupted operation are not guaranteed |
| DigitalOcean CPU-Optimized, 4 dedicated vCPU / 8 GiB | $84 | Strong alternative to benchmark; custom safe scale-in still needed |
| DigitalOcean CPU-Optimized, 8 dedicated vCPU / 16 GiB | $168 | Compare sustained lag and cost per concurrent session |
| Hetzner CCX23, Europe / Singapore | $101.49 / $127.99 | Dedicated CPU option; quoted new-order prices, excludes IPv4 and VAT |
| Hetzner CCX33, Europe / Singapore | $162.99 / $205.99 | Candidate for more simultaneous sessions; benchmark first |

Azure's present B2ts_v2 ingress VM adds $8.18/month in compute. Add load
balancing/networking, disks, registry, storage, monitoring, egress and existing
website/account services to obtain a whole-system budget. For example one F4
plus that ingress is $122.06/month **before** those other charges.

Sources: live query of [Azure Retail Prices API](https://learn.microsoft.com/en-us/rest/api/cost-management/retail-prices/azure-retail-prices)
(saved as `retail-prices.json`), [DigitalOcean pricing](https://www.digitalocean.com/pricing/droplets),
and [Hetzner new-order prices](https://docs.hetzner.com/general/infrastructure-and-availability/price-adjustment/).
Avoid old $25–35/month CCX recommendations: current new-order pricing differs.

## Which platform fits

| Option | Suitability for this service |
|---|---|
| Existing Azure VM scale sets | Best first implementation: retain working image, model artifact, identity, storage and routing; add session-aware autoscaling and recovery |
| DigitalOcean dedicated-CPU Droplets | Best alternative to benchmark for lower fixed cost. Native autoscale pools exist, but their 60-second shutdown grace cannot preserve an hour-long session |
| Hetzner dedicated-CPU cloud or dedicated server | Worth comparing for a predictable base load. API-based worker provisioning is possible; elastic session routing and safe removal need engineering. Fixed bare metal is slower to add/remove than cloud workers |
| AKS with managed Karpenter/NAP | Valid when a larger fleet or multiple workloads justify Kubernetes. NAP creates nodes for pending pods; another layer must turn ASR demand into replicas. Spot eviction still loses live state |
| Azure Container Apps | Managed alternative worth a proof if reducing operations is the priority. Supports WebSockets, but model warm-up, CPU allocation, long connections and termination behavior must be validated; a warm minimum still costs money |

[Azure VMSS autoscale](https://learn.microsoft.com/en-us/azure/virtual-machine-scale-sets/virtual-machine-scale-sets-autoscale-overview),
[DigitalOcean autoscale behavior](https://docs.digitalocean.com/products/droplets/concepts/autoscale-pools/),
[AKS NAP](https://learn.microsoft.com/en-us/azure/aks/node-auto-provisioning),
[NAP Spot/on-demand pools](https://learn.microsoft.com/en-us/azure/aks/node-auto-provisioning-node-pools),
[Container Apps ingress](https://learn.microsoft.com/en-us/azure/container-apps/ingress-overview).

## Why not Spot-only

Azure Spot can be evicted with roughly 30 seconds' notice and has no availability
SLA. Our ASR decoder state, diarizer speaker cache and active socket live on one
worker; replacing its VM cannot resume the same conversation. The existing
45-second drain also ends a running session rather than migrating it.

Use regular instances for the reliable baseline. Initially use Spot for offline
ASR, evaluation or explicitly interruptible demo sessions. Even with a regular
fallback, an already-running session on Spot is still at risk. Transparent
recovery would need buffered audio, ordered acknowledgements, replay/state
restoration and stable speaker identity, plus failure-injection tests.

Azure can mix regular and Spot capacity without Kubernetes via Flexible VMSS
Spot Priority Mix, or separate worker pools. The current fleet was checked: it uses Uniform orchestration, so Flexible
Spot Priority Mix would require a deployment migration; a separate Spot pool
is another option. [Spot behavior](https://learn.microsoft.com/en-us/azure/virtual-machines/spot-vms),
[Spot Priority Mix](https://learn.microsoft.com/en-us/azure/virtual-machine-scale-sets/spot-priority-mix).

## Safe scaling design

1. Keep the website/control service and at least one loaded, warmed ASR worker
   available. Scale-to-zero saves the minimum bill but adds cold-start delay.
2. Benchmark N3/800 ms for sustained single-session and concurrent-session lag,
   RSS and CPU on each candidate. Historical SF counts cannot set N3 limits.
3. Route new sessions using free admitted ASR/diarizer slots, speaker count and
   worker health. Keep an established WebSocket on its worker. Do not count
   webpage visitors or HTTP requests as inference load.
4. Scale out before slots fill, using occupied/free slots, admission queue and
   inference lag; CPU is a supporting signal. Warm a replacement completely
   before routing. Existing fleet startup has taken about 95–155 seconds, so
   sudden bursts need spare capacity or a bounded user-visible waiting queue.
5. Scale in only idle workers. Mark one draining, stop new assignments, wait
   until its sessions end, and then remove it. Current 45-second termination
   grace is insufficient for this promise. Use scale-in protection plus an
   explicit session-aware controller; protection does not prevent Spot eviction.
6. Fix global admission before adding worker VMs: the existing one-session-per-
   quota-key lock is shared across containers on one host, not across hosts
   ([#246 residual](https://github.com/adnan-azmat/speechrelay/issues/246)). A
   distributed lease must prevent the same grant being spent concurrently on
   different VMs.
7. Add process health/restart, VM repair, deployment draining, monitoring,
   a hard maximum worker count, and spend alerts. Worker automatic repairs are
   currently disabled, as confirmed on the existing VMSS. Make one-worker failure and
   overload visible to users; never promise uninterrupted sessions from one VM.

[VMSS scale-in protection](https://learn.microsoft.com/en-us/azure/virtual-machine-scale-sets/virtual-machine-scale-sets-instance-protection).

## Subscription

If the current subscription is the Visual Studio monthly-credit benefit,
Microsoft limits it to development/testing and says production needs a paid
subscription. It also reserves the right to suspend continuously running
instances after 120 hours. The published Spot offer list also does not list the Visual Studio monthly-credit
benefit; do not assume Spot can be allocated on that offer. Plan the production move before launching an
always-on public service; do not assume removing a spending cap alone settles
production eligibility. [Microsoft's Visual Studio Azure FAQ](https://learn.microsoft.com/en-us/visualstudio/subscriptions/faq/subscriber/azure/).

Next decision: monthly ceiling, primary user geography, acceptable cold-start
wait, and whether a single-worker outage is acceptable. Then benchmark F4/F8
against one dedicated-CPU alternative and choose based on measured cost per
session with flat lag, not advertised vCPU count.
