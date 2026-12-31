<!--
Source: aws-crash-course.html
Title: AWS Crash Course | TechToday
Description: AWS crash course in 30 topics: Basic covers the AWS mental model, Regions/AZs, IAM, VPC, security groups, EC2/EBS, ELB/Auto Scaling, Lambda, S3, RDS/Aurora, DynamoDB, SQS/SNS, Route 53/CloudFront, CloudWatch and pricing; Advanced covers policy evaluation, Organizations, KMS/secrets, PrivateLink/Transit Gateway, API Gateway/WAF, ECS/EKS, Lambda internals, S3 at scale, DynamoDB/ElastiCache, EventBridge/Step Functions/Kinesis, analytics/Bedrock, IaC/CI-CD, observability, DR, cost optimisation and a complete cheat sheet.
Theme-color: #0b0d10
Stylesheets: aws-study.css, ../../site-header.css
Scripts: aws-crash-diagrams.js, aws-crash-viz.js, aws-study.js
Back-href: aws-courses.html
Back-label: AWS Courses
Footer: AWS Crash Course
-->

Navigation: [TechToday](../../index.html) · [← AWS Courses](aws-courses.html)

<a id="aws-crash-course"></a>

# AWS

Updated on 31 Dec 2026

Amazon Web Services (AWS) rents compute, storage, databases, networks, and over 200 managed services over the internet on a pay-as-you-go basis. This crash course covers the entire subject quickly in **30 topics** — **15 Basic** for everyday mental models, IAM, VPCs, servers, serverless, storage, databases, queues, DNS, monitoring, and billing, and **15 Advanced** for policy evaluation, encryption, private networking, containers, Lambda internals, S3 at scale, caching, event-driven architectures, analytics, Bedrock AI, infrastructure as code, observability, disaster recovery, cost optimisation, and a complete cheat sheet — built around one running example, **Kitepost**, a parcel-delivery company moving 40,000 parcels on a normal day and 200,000 in peak season, verified against official AWS documentation (December 2026) and Node.js 22. Want every option, edge case, and deep case study? Pair any topic with the full [AWS Course](aws-course.html).

<a id="table-of-contents"></a>

## Table of Contents

**Basic**

*Unit 1 — Foundations, Identity & Access*

1. [AWS in One Picture](#1-aws-in-one-picture)
2. [Global Infrastructure: Regions, Availability Zones & the Edge](#2-regions-azs-edge)
3. [Accounts, Root User, IAM & Credentials](#3-accounts-iam-credentials)

*Unit 2 — Networking & Compute*

4. [VPC Fundamentals: Subnets, Route Tables & Gateways](#4-vpc-fundamentals)
5. [Security Groups & Network ACLs](#5-security-groups-nacls)
6. [EC2 & EBS: Virtual Servers and Block Storage](#6-ec2-ebs)
7. [Elastic Load Balancing & Auto Scaling](#7-elb-auto-scaling)
8. [AWS Lambda: Serverless Functions](#8-lambda-basics)

*Unit 3 — Storage, Databases, Messaging, Edge & Operations*

9. [Amazon S3: Object Storage](#9-s3-basics)
10. [Amazon RDS & Aurora: Managed Relational Databases](#10-rds-aurora)
11. [Amazon DynamoDB: Serverless NoSQL](#11-dynamodb-basics)
12. [SQS & SNS: Decoupling with Queues and Topics](#12-sqs-sns)
13. [Route 53 & CloudFront: DNS and Global CDN](#13-route53-cloudfront)
14. [CloudWatch: Metrics, Logs & Alarms](#14-cloudwatch)
15. [AWS Pricing, Billing & Budgets](#15-pricing-billing)

**Advanced**

*Unit 4 — Security, Governance & Advanced Networking*

16. [IAM Policy Evaluation, Roles & Organizations](#16-iam-policy-organizations)
17. [Encryption, Secrets & Threat Detection](#17-kms-secrets-audit)
18. [Private Networking & Hybrid Connectivity](#18-private-hybrid-networking)
19. [Edge Security & API Front Doors (API Gateway, WAF, Shield)](#19-api-gateway-waf)

*Unit 5 — Modern Compute, Data & Event Architectures*

20. [Containers on AWS: ECR, ECS, Fargate & EKS](#20-containers-ecs-eks)
21. [Lambda Internals: Cold Starts, Concurrency & Failure Handling](#21-lambda-internals)
22. [S3 at Scale: Lifecycle, Versioning, Security & Performance](#22-s3-advanced)
23. [DynamoDB Deep Dive & Caching with ElastiCache](#23-dynamodb-caching)
24. [Event-Driven & Streaming Architectures (EventBridge, Step Functions, Kinesis)](#24-events-workflows-streaming)
25. [Analytics & AI on AWS (Athena, Glue, Redshift, Bedrock)](#25-analytics-ai)

*Unit 6 — IaC, Reliability, Cost Optimisation & Cheat Sheet*

26. [Infrastructure as Code & CI/CD (CloudFormation, CDK, SAM)](#26-iac-cicd)
27. [Observability & Operations (X-Ray, Systems Manager)](#27-observability-ops)
28. [Reliability, Multi-AZ & Disaster Recovery](#28-reliability-dr)
29. [Cost Optimisation & Compute Purchasing](#29-cost-optimisation)
30. [Cheat Sheet](#30-cheat-sheet)

---

<a id="basic"></a>

## Basic

The everyday foundation: how AWS works as a signed API platform, global infrastructure, accounts and IAM, VPC networking, servers and serverless compute, S3, RDS, DynamoDB, queues, DNS/CDN, monitoring, and billing.

<a id="unit-1"></a>

## Unit 1 — Foundations, Identity & Access

Where AWS runs, how every tool talks to it, and how you prove who you are and what you are allowed to do. Every service in the rest of the course sits inside these three rules.

---

<a id="1-aws-in-one-picture"></a>

## 1. AWS in One Picture

### Theory

- **Services** `200+` <!-- great -->
- **Under every tool** `SigV4-signed HTTPS API` <!-- great -->
- **Billing** `pay-as-you-go` <!-- good -->
- **Verified on** `AWS Docs Dec 2026 / Node 22` <!-- ok -->

**Amazon Web Services (AWS)** rents IT infrastructure and managed services over the internet so you create resources in seconds and delete them when you finish. There is no hidden back door: the Web Console, the `aws` CLI, the SDKs, and Infrastructure as Code all send **Signature Version 4 (SigV4)** signed HTTPS requests to regional endpoints such as `sqs.us-east-1.amazonaws.com`.

This course follows **Kitepost**, a parcel-delivery company moving 40,000 parcels on a normal day and 200,000 in peak season (Maya leads platform, Tomas writes backend, Priya watches the bill). All 200+ AWS services collapse into **seven core families**:

1. **Compute** runs code: EC2 (virtual servers), ECS/EKS (containers), Lambda (serverless functions).
2. **Storage** holds files and disks: S3 (object storage), EBS (block disks), EFS (shared file system).
3. **Databases** store queryable records: RDS and Aurora (SQL), DynamoDB (NoSQL key-value), ElastiCache (in-memory cache).
4. **Networking & Edge** connects and delivers: VPC (private network), ALB/NLB (load balancers), Route 53 (DNS), CloudFront (CDN), API Gateway.
5. **Security & Identity** controls access: IAM (who can do what), KMS (encryption keys), Secrets Manager, CloudTrail.
6. **Integration & Data** connects services: SQS (queues), SNS (pub/sub), EventBridge (events), Step Functions (workflows), Kinesis, Athena, Bedrock.
7. **Operations & IaC** watches and deploys: CloudWatch (metrics/logs/alarms), X-Ray (traces), Systems Manager, CloudFormation/CDK.

> **Diagram:** `c01-aws-map` — Every AWS Tool Sends Signed HTTPS Calls Into Seven Service Families. Console, CLI, SDK, and IaC all sign requests with SigV4 and hit regional AWS service endpoints powering Kitepost's four workloads.

#### Shared Responsibility & Service Models

1. **Shared Responsibility Model:** AWS secures **of** the cloud (data centres, power, physical hardware, hypervisor). You secure **in** the cloud (IAM permissions, encryption settings, network firewalls, OS patches on EC2, and your data).
2. **IaaS (EC2):** You manage the guest OS, runtime, patches, and scaling; you pay per hour running, busy or idle.
3. **Managed (RDS, ElastiCache):** AWS patches the OS and runs backups; you choose instance size and maintenance windows.
4. **Serverless (Lambda, S3, DynamoDB on-demand):** AWS manages servers and scaling; you pay per request, GB-second, or GB stored.

> **Analogy** 🎬
>
> **Picture it — renting a van vs hiring a courier**
>
> Buying servers is owning a fleet sized for December peak while 9 vans sit idle all summer. EC2 is renting vans by the hour; RDS is renting a van with a mechanic; Lambda is paying per parcel delivered with zero idle cost.

> **Interactive animation:** `c01-signed-call`

#### When to Use It & How to Approach Problems with It

1. **Start from the workload shape**, not from a favourite service: bursty event work fits serverless; steady stateful software fits managed or containers; custom OS kernels need EC2.
2. **Always check the shared responsibility line** — AWS never writes your IAM policy or closes your open security group.

```javascript
// First working result: compare fixed peak servers vs elastic scaling for Kitepost
// EC2 m7g.large in us-east-1 = $0.0816/hr; peak = 4 weeks (672 hours)
const rate = 0.0816;
const fixedPeak = 12 * 8760 * rate;                       // 12 servers all year
const elastic = (3 * 8760 + 9 * 672) * rate;              // 3 base + 9 peak only

console.log(`Fixed:   $${fixedPeak.toFixed(2)}`);         // Fixed:   $8577.79
console.log(`Elastic: $${elastic.toFixed(2)}`);           // Elastic: $2637.96
console.log(`Saved:   ${Math.round((1 - elastic / fixedPeak) * 100)}%`);  // Saved:   69%
```

- **Strength — Elastic capacity.** Scale from 3 to 12 servers in minutes and pay 69% less than buying for peak.
- **Weakness — Variable bills and misconfiguration risk.** Leaving resources running or policies wide open costs money or leaks data immediately.

> **Warning**
>
> Check the AWS service lifecycle before copying old tutorials: services in maintenance (such as AWS App Runner or CodeCommit) no longer accept new customers.

Go deeper: [What AWS Is and How You Talk to It](aws-course.html#1-what-aws-is) in the full course.

### Questions

1. Kitepost runs its merchant portal on EC2 (`m7g.large`) and its billing database on RDS PostgreSQL. Who patches the operating system on each, and who configures IAM and encryption?

#### 1. Apply the Shared Responsibility Line **OS differs, data always yours**

1. On **EC2** (IaaS), AWS secures the physical host and Nitro hypervisor; **Kitepost** patches the Linux OS, installs security updates, and secures the app.
2. On **RDS** (Managed), **AWS** patches the OS and database engine during your maintenance window; **Kitepost** still owns IAM access, security groups, schema, and encryption settings.

```javascript
const responsibility = {
    EC2: { osPatching: "Customer (Kitepost)", iamAndData: "Customer (Kitepost)" },
    RDS: { osPatching: "AWS (managed)", iamAndData: "Customer (Kitepost)" },
    Lambda: { osPatching: "AWS (serverless)", iamAndData: "Customer (Kitepost)" },
};
console.log(responsibility.EC2.osPatching);  // Customer (Kitepost)
console.log(responsibility.RDS.osPatching);  // AWS (managed)
```

---

<a id="2-regions-azs-edge"></a>

## 2. Global Infrastructure: Regions, Availability Zones & the Edge

### Theory

- **Region** `isolated geographic area` <!-- great -->
- **Availability Zone (AZ)** `independent power & network` <!-- great -->
- **Minimum AZs per Region** `3+ in modern Regions` <!-- good -->
- **Edge Location** `caching & DNS near users` <!-- good -->

AWS divides the world into three nested layers so you can place data close to users and isolate failures. A **Region** (like `us-east-1` in Northern Virginia or `eu-west-1` in Ireland) is a completely independent geographic cluster. Inside each Region sit **Availability Zones (AZs)** — physically separated data centres connected by low-latency private fibre, each with independent power, cooling, and networking. Outside Regions sit **Edge Locations** (Points of Presence) that run CloudFront caching and Route 53 DNS close to end users.

1. **Data never leaves a Region unless you move it.** Choose a Region by four criteria: legal compliance (data residency), latency to users, service availability, and price (`us-east-1` is often cheapest).
2. **AZ names are randomised per account.** Your `us-east-1a` may be a different physical building than another account's `us-east-1a`; compare physical buildings using the **AZ ID** (`use1-az1`).
3. **Regional vs Global vs Zonal scope:** IAM, Route 53, and CloudFront are global control planes; S3 buckets, DynamoDB tables, and VPCs are regional; EC2 instances, EBS volumes, and subnets are zonal (tied to one AZ).

> **Diagram:** `c02-global-infra` — Regions Isolate Geography, AZs Isolate Buildings, Edge Cuts User Latency. Inside us-east-1, three independent AZs run Kitepost's app and DB while an Edge Location caches tracking pages near European shoppers.

> **Analogy** 🎬
>
> **Picture it — regional depots vs local parcel lockers**
>
> A Region is a country's sorting network; AZs are three separate warehouses in different suburbs with their own power grids; Edge Locations are neighbourhood lockers that hand out popular parcels without driving back to the depot.

> **Interactive animation:** `c02-az-failover`

#### When to Use It & How to Approach Problems with It

1. **Always deploy across at least 2 AZs** (3 for quorum systems) inside one Region for high availability.
2. **Add a second Region** only when your Recovery Time/Point Objectives (RTO/RPO) or global latency require it — multi-Region adds replication lag, complexity, and cost.

```javascript
// Scope check: which resource survives losing one AZ vs one Region?
const scopes = [
    { resource: "EC2 / EBS", scope: "Zonal", survivesAzLoss: false },
    { resource: "S3 Standard / DynamoDB", scope: "Regional", survivesAzLoss: true },
    { resource: "Route 53 / CloudFront", scope: "Global", survivesAzLoss: true },
];
for (const r of scopes) {
    console.log(`${r.resource} (${r.scope}) -> survives 1 AZ outage: ${r.survivesAzLoss}`);
}
// EC2 / EBS (Zonal) -> survives 1 AZ outage: false
// S3 Standard / DynamoDB (Regional) -> survives 1 AZ outage: true
// Route 53 / CloudFront (Global) -> survives 1 AZ outage: true
```

- **Strength — Built-in fault isolation.** Spreading across AZs survives a building power or fibre cut automatically.
- **Weakness — Cross-AZ traffic costs money.** Sending data between AZs costs `$0.01/GB` in each direction (`$0.02/GB` round-trip).

> **Warning**
>
> Launching two EC2 instances in the same subnet puts both in the same AZ — one power event takes both down.

Go deeper: [Regions, Availability Zones and the Edge](aws-course.html#2-regions-zones-edge) in the full course.

### Questions

1. Kitepost wants 99.95% uptime for its US merchant portal and fast tracking page loads for shoppers in London. Should it deploy the whole portal in two Regions?

#### 1. Multi-AZ in One Region + CloudFront Edge **Lower cost & complexity**

1. Run the portal across **2–3 AZs** in `us-east-1` for high availability against building outages.
2. Put **CloudFront** in front of the tracking site so London shoppers hit a nearby Edge Location without paying for a second Region's servers and database replication.

```javascript
const plan = {
    availability: "Multi-AZ in us-east-1 (EC2 ASG + RDS Multi-AZ)",
    globalReads: "CloudFront Edge Locations for London shoppers",
    multiRegionNeeded: false,
};
console.log(JSON.stringify(plan));
// {"availability":"Multi-AZ in us-east-1 (EC2 ASG + RDS Multi-AZ)","globalReads":"CloudFront Edge Locations for London shoppers","multiRegionNeeded":false}
```

---

<a id="3-accounts-iam-credentials"></a>

## 3. Accounts, Root User, IAM & Credentials

### Theory

- **Isolation boundary** `AWS Account` <!-- great -->
- **Default permission** `Implicit Deny` <!-- great -->
- **Golden rule** `Roles > long-lived keys` <!-- great -->
- **Credential check** `aws sts get-caller-identity` <!-- good -->

An **AWS Account** is your hard blast-radius and billing boundary (teams use separate accounts for dev, staging, and prod). Every account begins with a **Root User** that has unrestricted power over the account, including closing it. **AWS Identity and Access Management (IAM)** lets you create identities and attach JSON **policies** granting least-privilege access.

1. **Lock down the Root User on day one:** enable hardware or authenticator MFA, create **no** root access keys, and never use root for daily work.
2. **IAM Users vs IAM Roles:** An **IAM User** is a permanent identity with a password or long-lived access keys (`AKIA...`). An **IAM Role** has no permanent keys — a human (via IAM Identity Center / SSO) or a service (EC2, Lambda) assumes it via **STS** and receives **short-lived temporary credentials** (`ASIA...` + session token).
3. **IAM Policy Anatomy:** Every statement has `Effect` (`Allow` or `Deny`), `Action` (`s3:GetObject`), `Resource` (an **ARN** like `arn:aws:s3:::kitepost-labels/*`), and optional `Condition`.
4. **SDK Credential Chain:** The AWS CLI and SDK look for credentials in order: environment variables → shared config/SSO profile → ECS/EKS task role → EC2 instance metadata role (IMDSv2). Never hardcode keys in source code.

> **Diagram:** `c03-iam-role-flow` — Roles Issue Short-Lived Credentials Instead of Static Keys. An EC2 instance assumes the portal-role via STS and receives auto-rotating temporary credentials to read S3.

> **Analogy** 🎬
>
> **Picture it — hotel keycard vs master metal key**
>
> An IAM access key is a metal key that works forever if stolen. An IAM role is a visitor badge issued at the front desk (STS) that expires after an hour and opens only one room.

> **Interactive animation:** `c03-credential-chain`

#### When to Use It & How to Approach Problems with It

1. **For humans:** use **IAM Identity Center** (SSO) with permission sets, not IAM users.
2. **For code on AWS (EC2, ECS, Lambda):** attach an **IAM Role** — zero keys to rotate or leak.
3. **For CI/CD (GitHub Actions):** use **OIDC federation** to assume a role instead of storing `AWS_SECRET_ACCESS_KEY` in repo secrets.

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "ReadOnlyParcelLabels",
      "Effect": "Allow",
      "Action": ["s3:GetObject"],
      "Resource": "arn:aws:s3:::kitepost-labels-123456789012/*"
    }
  ]
}
```

```bash
# Always verify which identity and account your terminal is using before running changes
aws sts get-caller-identity
# {"UserId":"AROA...:maya","Account":"123456789012","Arn":"arn:aws:sts::123456789012:assumed-role/PlatformAdmin/maya"}
```

- **Strength — Zero static secrets.** Roles rotate credentials automatically and limit blast radius to specific ARNs.
- **Weakness — Over-broad policies (`"Action": "*"`).** Granting admin rights "just to make it work" turns any app bug into a full account compromise.

> **Warning**
>
> Pushing an `AKIA...` access key to a public GitHub repo triggers automated bots within seconds — revoke it immediately and switch to IAM roles.

Go deeper: [IAM Basics: Users, Roles and Policies](aws-course.html#4-iam-basics) in the full course.

### Questions

1. Tomas's Node.js app on EC2 needs to upload PDF labels to `kitepost-labels-123456789012`. Should he put an IAM user's access key in `.env` or attach an IAM Instance Profile?

#### 1. Attach an IAM Instance Profile (Role) **Zero static secrets**

1. Create an IAM Role trusting `ec2.amazonaws.com` with `s3:PutObject` scoped to `arn:aws:s3:::kitepost-labels-123456789012/*`.
2. Attach it to the EC2 instance. The AWS SDK v3 automatically fetches and refreshes temporary credentials from IMDSv2 with no `.env` secrets.

```javascript
// Simulating the AWS SDK default credential provider order on EC2
function resolveCreds(env, instanceProfile) {
    if (env.AWS_ACCESS_KEY_ID) return "env-static-key (avoid on EC2)";
    if (instanceProfile) return `IMDSv2 temporary creds for ${instanceProfile}`;
    return "CredentialsProviderError";
}
console.log(resolveCreds({}, "kitepost-portal-role"));
// IMDSv2 temporary creds for kitepost-portal-role
```

---

<a id="unit-2"></a>

## Unit 2 — Networking & Compute

How you carve out a private network in AWS, control traffic at the firewall, and run your code on virtual servers, load-balanced fleets, or serverless functions.

---

<a id="4-vpc-fundamentals"></a>

## 4. VPC Fundamentals: Subnets, Route Tables & Gateways

### Theory

- **VPC CIDR size** `/16` to `/28` <!-- great -->
- **Reserved IPs per subnet** `5` <!-- ok -->
- **Public subnet rule** `route to IGW + public IP` <!-- great -->
- **Private outbound** `NAT Gateway` <!-- good -->

An **Amazon Virtual Private Cloud (VPC)** is your isolated virtual network inside one AWS Region (for example, `10.0.0.0/16` giving 65,536 private IPs). You divide a VPC into **subnets** — each subnet lives inside a single Availability Zone, and AWS reserves **5 IP addresses** in every subnet (first 4 and last 1), so a `/24` has 251 usable IPs.

1. **Route Tables decide where packets go.** Every subnet is associated with one route table, which always has a `local` route for intra-VPC traffic and evaluates the **most specific CIDR match** first.
2. **Public Subnet:** Its route table sends `0.0.0.0/0` to an **Internet Gateway (IGW)**, and instances inside it have a public IPv4 (or Elastic IP) so traffic can flow both ways.
3. **Private Subnet:** No direct route to the IGW. Application servers and databases live here so they are unreachable from the internet.
4. **NAT Gateway:** Sits in a *public* subnet with an Elastic IP. Private subnets route `0.0.0.0/0` to the NAT Gateway so private servers can initiate outbound calls (OS updates, third-party APIs) while blocking unsolicited inbound connections.

> **Diagram:** `c04-vpc-tiers` — Public Subnets Route to an IGW, Private Subnets Reach Out Through a NAT Gateway. Kitepost places ALBs and NAT Gateways in public subnets, app servers in private app subnets, and RDS in isolated data subnets with zero internet route.

> **Analogy** 🎬
>
> **Picture it — office reception vs inner vault**
>
> The public subnet is the lobby with a front door to the street (IGW). The private app subnet is the back office that can phone out via the switchboard (NAT Gateway), and the data subnet is the vault with no outside phone line at all.

> **Interactive animation:** `c04-packet-routing`

#### When to Use It & How to Approach Problems with It

1. **Use a 3-tier subnet design across at least 2 AZs:** Public (ALB, NAT), Private App (EC2/ECS/Lambda), Isolated Data (RDS/ElastiCache).
2. **Put one NAT Gateway per AZ** in production so an AZ outage does not sever outbound internet for healthy AZs — and add a free S3/DynamoDB Gateway Endpoint ([topic 18](#18-private-hybrid-networking)) to avoid paying NAT per-GB fees.

```javascript
// Calculate usable IPv4 addresses in an AWS VPC subnet (AWS reserves 5 IPs per subnet)
function usableIps(prefix) {
    if (prefix < 16 || prefix > 28) throw new Error("AWS VPC/subnet CIDR must be /16 to /28");
    return (2 ** (32 - prefix)) - 5;
}
console.log("/24 subnet:", usableIps(24));  // /24 subnet: 251
console.log("/28 subnet:", usableIps(28));  // /28 subnet: 11
```

- **Strength — Complete network isolation.** Databases never get public IPs and cannot be scanned from the internet.
- **Weakness — NAT Gateway costs add up.** `$0.045/hr` (`~$32.85/month` per AZ) plus `$0.045/GB` processed.

> **Warning**
>
> A subnet is only public if **both** its route table targets the IGW **and** the resource has a public IPv4 address. Missing either causes silent timeouts.

Go deeper: [VPC Basics: Subnets, Routes and Gateways](aws-course.html#8-vpc-basics) in the full course.

### Questions

1. A private EC2 server in `10.0.10.15` tries to download a package from `registry.npmjs.org` and hangs until timeout. What two things should you check first?

#### 1. Check the Private Route Table and NAT Gateway **Outbound path check**

1. Verify the private subnet's route table has `0.0.0.0/0 -> nat-xxxx`.
2. Verify the NAT Gateway itself sits in a **public** subnet whose route table has `0.0.0.0/0 -> igw-xxxx`, and that the EC2 security group allows outbound TCP 443.

```javascript
// Longest-prefix route lookup in a private subnet route table
const routes = [
    { cidr: "10.0.0.0/16", prefix: 16, target: "local" },
    { cidr: "0.0.0.0/0", prefix: 0, target: "nat-0a1b2c3d" },
];
function matchRoute(destIp) {
    return destIp.startsWith("10.0.") ? routes[0].target : routes[1].target;
}
console.log("To RDS (10.0.20.8):", matchRoute("10.0.20.8"));        // To RDS (10.0.20.8): local
console.log("To npm (104.16.1.35):", matchRoute("104.16.1.35"));    // To npm (104.16.1.35): nat-0a1b2c3d
```

---

<a id="5-security-groups-nacls"></a>

## 5. Security Groups & Network ACLs

### Theory

- **Security Group** `Stateful, ENI-level, Allow only` <!-- great -->
- **Network ACL** `Stateless, Subnet-level, Allow & Deny` <!-- good -->
- **SG rules default** `60 inbound / 60 outbound` <!-- ok -->
- **SG chaining** `Reference SG ID, not IPs` <!-- great -->

AWS provides two layers of VPC firewall. A **Security Group (SG)** wraps an individual network interface (ENI) on an EC2 instance, ALB, RDS instance, or Lambda function. A **Network ACL (NACL)** sits at the boundary of an entire subnet.

1. **Stateful vs Stateless:** Security Groups are **stateful** — if an inbound request on port 443 is allowed, the return traffic is automatically allowed regardless of outbound rules. NACLs are **stateless** — you must explicitly allow both the inbound request **and** the outbound reply on ephemeral ports (`1024–65535`).
2. **Allow-only vs Allow-and-Deny:** Security Groups only support `Allow` rules (everything not allowed is implicitly denied). NACLs support numbered `Allow` and `Deny` rules evaluated in ascending order (lowest rule number wins).
3. **Security Group Chaining:** Instead of hardcoding changing private IPs, allow the App SG to accept port 3000 from `sg-alb`, and allow the DB SG to accept port 5432 from `sg-app`.

> **Diagram:** `c05-sg-vs-nacl` — Security Groups Follow Instances Statefully; NACLs Filter Subnets Statelessly. A request from the ALB flows through sg-alb -> sg-app -> sg-rds using SG-ID references, with return traffic permitted automatically by SG state tracking.

> **Analogy** 🎬
>
> **Picture it — bodyguard vs building gatekeeper**
>
> A Security Group is a bodyguard standing right beside your server who remembers everyone they let in so they can walk back out. A NACL is a gatekeeper at the street entrance who checks a numbered guest list every time someone crosses in either direction.

> **Interactive animation:** `c05-sg-nacl-eval`

#### When to Use It & How to Approach Problems with It

1. **Do 99% of your firewall work with Security Groups** and chain them by SG ID across tiers (`ALB -> App -> DB`).
2. **Leave the default NACL as Allow All** unless you specifically need an explicit IP blocklist (e.g., blocking a single abusive IP before it reaches the ALB) or strict compliance subnet isolation.

```javascript
// Evaluate NACL (first numbered match wins) vs Security Group (union of Allow rules)
const nacl = [
    { rule: 50, action: "DENY", ip: "203.0.113.9" },
    { rule: 100, action: "ALLOW", ip: "*" },
];
function evalNacl(ip) {
    for (const r of nacl) {
        if (r.ip === ip || r.ip === "*") return r.action;
    }
    return "DENY";
}
console.log("Blocked IP:", evalNacl("203.0.113.9"));  // Blocked IP: DENY
console.log("Normal IP: ", evalNacl("198.51.100.4")); // Normal IP:  ALLOW
```

- **Strength — Dynamic SG chaining.** Auto Scaling adds and removes instances without ever editing IP firewall rules.
- **Weakness — Easy to break replies with custom NACLs.** Forgetting outbound ephemeral ports `1024–65535` drops every TCP response silently.

> **Warning**
>
> Never open SSH (`22`) or RDP (`3389`) to `0.0.0.0/0` — use AWS Systems Manager Session Manager ([topic 27](#27-observability-ops)) with zero open inbound ports.

Go deeper: [Security Groups and Network ACLs](aws-course.html#9-security-groups-nacls) in the full course.

### Questions

1. Kitepost's portal on EC2 cannot connect to RDS PostgreSQL on port 5432; the connection hangs until timeout. What is the clean SG rule to fix it?

#### 1. Allow Port 5432 From the App Security Group ID **Zero IP hardcoding**

1. On `sg-rds`, add an inbound rule: `TCP 5432`, source = `sg-portal-app` (not `0.0.0.0/0`, and not individual instance IPs).
2. Confirm `sg-portal-app` allows outbound `TCP 5432` to `sg-rds` (or default outbound all).

```javascript
const sgRdsInbound = [{ protocol: "tcp", port: 5432, sourceSg: "sg-portal-app" }];
const allowed = sgRdsInbound.some((r) => r.port === 5432 && r.sourceSg === "sg-portal-app");
console.log("Portal -> RDS allowed:", allowed);  // Portal -> RDS allowed: true
```

---

<a id="6-ec2-ebs"></a>

## 6. EC2 & EBS: Virtual Servers and Block Storage

### Theory

- **EC2 launch template** `AMI + instance type + SG + Role` <!-- great -->
- **Default EBS volume** `gp3 (3,000 IOPS, 125 MiB/s)` <!-- great -->
- **EBS scope** `Single AZ (network-attached)` <!-- ok -->
- **Metadata** `Require IMDSv2` <!-- great -->

**Amazon EC2 (Elastic Compute Cloud)** rents virtual machines called **instances** running on AWS's Nitro hardware. Each instance boots from an **AMI (Amazon Machine Image)** — a snapshot of the OS and pre-installed software — and attaches block disks from **Amazon EBS (Elastic Block Store)**.

1. **Instance Family Naming:** `m7g.large` breaks down as: `m` = general purpose (`c` compute, `r` memory, `t` burstable, `g`/`p` GPU), `7` = generation, `g` = AWS Graviton ARM64 processor (~20% cheaper than x86), `large` = size (2 vCPUs, 8 GiB RAM).
2. **EBS Volumes (`gp3` vs `io2`):** EBS is a network-attached virtual disk that survives instance stop/start and lives inside **one AZ**. Always default to **`gp3`** (`$0.08/GB-month`), which includes 3,000 IOPS and 125 MiB/s baseline and lets you scale IOPS and throughput independently of disk size.
3. **EBS Snapshots & Instance Store:** Snapshots are incremental backups stored in S3 (so you can copy them across AZs or Regions to create new volumes). **Instance Store** is local NVMe attached directly to the physical host — ultra-fast, but wiped when the instance stops or fails.
4. **User Data & IMDSv2:** User Data (max 16 KB) runs a boot script once at first launch. Always enforce **IMDSv2** (session-token based metadata at `169.254.169.254`) to block SSRF attacks from stealing the instance's IAM role credentials.

> **Diagram:** `c06-ec2-ebs` — EC2 Instances Attach Zonal EBS Volumes and Back Up Incrementally to S3. An m7g.large instance in us-east-1a attaches a gp3 volume in the same AZ; incremental EBS snapshots store changed blocks in regional S3 for cross-AZ recovery.

> **Analogy** 🎬
>
> **Picture it — a desktop computer and an external SSD**
>
> The EC2 instance is the CPU and RAM box; the EBS volume is a removable SSD plugged in via a cable in the same room (AZ). If the PC dies, unplug the SSD or restore a snapshot onto a new PC.

> **Interactive animation:** `c06-ec2-lifecycle`

#### When to Use It & How to Approach Problems with It

1. **Use EC2** when you need full OS control, legacy binaries, specialised GPUs, or long-running processes that do not fit Lambda's 30-minute limit.
2. **Prefer Graviton (`m7g`, `c7g`, `t4g`) and `gp3`** unless a dependency strictly requires x86 or extreme `io2` IOPS (>16,000).

```javascript
// Estimate monthly cost for Kitepost's 3 portal servers (m7g.large + 50 GB gp3 each)
const instances = 3;
const computeMonthly = instances * 0.0816 * 730;       // $0.0816/hr * 730 hrs
const ebsMonthly = instances * 50 * 0.08;              // $0.08/GB-mo for gp3
console.log(`Compute: $${computeMonthly.toFixed(2)}`); // Compute: $178.70
console.log(`EBS gp3: $${ebsMonthly.toFixed(2)}`);     // EBS gp3: $12.00
console.log(`Total:   $${(computeMonthly + ebsMonthly).toFixed(2)}`);  // Total:   $190.70
```

- **Strength — Full control and predictable hourly pricing.** Run any Linux/Windows workload with custom kernels or persistent memory state.
- **Weakness — You own patching and idle cost.** Stopped instances stop billing compute, but their EBS volumes and Elastic IPs still bill every month.

> **Warning**
>
> Stopping an EC2 instance releases its non-Elastic public IP and wipes any Instance Store NVMe data.

Go deeper: [EC2: Virtual Servers](aws-course.html#6-ec2) and [EBS: Disks for Your Servers](aws-course.html#7-ebs) in the full course.

### Questions

1. An EC2 instance in `us-east-1a` fails hardware checks, and Tomas wants to attach its EBS data volume to a replacement instance in `us-east-1b`. Can he attach it directly?

#### 1. Snapshot and Restore Into the Target AZ **EBS is zonal**

1. You **cannot** attach an EBS volume across Availability Zones directly.
2. Take an **EBS Snapshot** (stored regionally in S3), create a new EBS volume from that snapshot in `us-east-1b`, and attach it to the new instance.

```javascript
function canAttachDirectly(volumeAz, instanceAz) {
    return volumeAz === instanceAz;
}
console.log("Same AZ (1a -> 1a):", canAttachDirectly("us-east-1a", "us-east-1a"));   // Same AZ (1a -> 1a): true
console.log("Cross AZ (1a -> 1b):", canAttachDirectly("us-east-1a", "us-east-1b"));  // Cross AZ (1a -> 1b): false
```

---

<a id="7-elb-auto-scaling"></a>

## 7. Elastic Load Balancing & Auto Scaling

### Theory

- **ALB (Layer 7)** `HTTP/HTTPS path & host routing` <!-- great -->
- **NLB (Layer 4)** `TCP/UDP, static IP per AZ, ultra-low latency` <!-- great -->
- **ALB idle timeout** `60 s default` <!-- ok -->
- **ASG health check** `Use ELB, not EC2 only` <!-- great -->

A single EC2 instance is a single point of failure and cannot absorb Kitepost's 5x peak-season traffic spike. **Elastic Load Balancing (ELB)** spreads incoming requests across healthy targets in multiple AZs, while an **Auto Scaling Group (ASG)** automatically adds or replaces instances based on demand and health.

1. **ALB vs NLB:** Use an **Application Load Balancer (ALB)** for HTTP/HTTPS traffic — it terminates TLS, routes by URL path (`/api/*` vs `/static/*`) or hostname, and returns `502`/`503`/`504` on target problems. Use a **Network Load Balancer (NLB)** when you need raw TCP/UDP, millions of requests per second, or **static IP addresses** per AZ.
2. **Target Groups & Health Checks:** An ALB forwards traffic to a **Target Group** and polls a health endpoint (e.g., `GET /healthz` every 30 s). Unhealthy targets stop receiving traffic automatically; healthy deregistering targets drain in-flight requests during the **deregistration delay** (default 300 s).
3. **Auto Scaling Group (ASG):** Configured with **Min**, **Desired**, and **Max** capacity plus a **Launch Template**. **Target Tracking** (e.g., keep average CPU at 50% or ALB requests per target at 500) scales out in minutes and scales in gently.
4. **EC2 vs ELB Health Checks:** By default an ASG only checks whether the VM is running (`EC2`). Always enable **`ELB` health checks** with an adequate **health check grace period** (e.g., 300 s) so a hung Node.js process on a running Linux box gets replaced automatically.

> **Diagram:** `c07-alb-asg` — An ALB Routes Across Zones While an Auto Scaling Group Replaces Failed Servers. Users hit the ALB in public subnets; it distributes HTTPS requests to healthy portal instances across us-east-1a and us-east-1b while the ASG scales from 3 to 12 in peak season.

> **Analogy** 🎬
>
> **Picture it — a restaurant host and an on-call shift manager**
>
> The ALB is the host at the door sending guests only to open tables; the ASG is the manager who calls in extra waiters when the queue grows and replaces anyone who calls in sick.

> **Interactive animation:** `c07-alb-health-scale`

#### When to Use It & How to Approach Problems with It

1. **Always pair an ASG with a Launch Template across at least 2 AZs** and keep app instances **stateless** (store sessions in DynamoDB or ElastiCache, not local disk).
2. **Read ALB status codes as a diagnostic map:** `502` = target crashed or reset connection; `503` = zero healthy targets registered; `504` = target took longer than the 60 s idle timeout.

```javascript
// Target-tracking scaling calculation: keep <= 500 req/s per instance, min 3, max 12
function desiredInstances(totalRps, targetRps = 500, min = 3, max = 12) {
    const needed = Math.ceil(totalRps / targetRps);
    return Math.min(max, Math.max(min, needed));
}
console.log("Normal (900 rps):", desiredInstances(900));     // Normal (900 rps): 3
console.log("Peak (4200 rps): ", desiredInstances(4200));    // Peak (4200 rps):  9
console.log("Spike (9000 rps):", desiredInstances(9000));    // Spike (9000 rps): 12
```

- **Strength — Self-healing and elastic.** Survives a crashed app or full AZ outage with zero manual intervention.
- **Weakness — Scaling takes 2–5 minutes.** Cold EC2 boots are slower than serverless; pre-warm with Scheduled Scaling before known peaks like Black Friday.

> **Warning**
>
> If your backend HTTP keep-alive timeout is shorter than the ALB's 60 s idle timeout, the backend closes a connection just as the ALB reuses it, causing intermittent `502 Bad Gateway` errors. Set app keep-alive > 65 s.

Go deeper: [Load Balancers and Auto Scaling](aws-course.html#10-load-balancing-auto-scaling) in the full course.

### Questions

1. Kitepost's portal app crashes with an uncaught exception, returning HTTP 500 on `/healthz`, yet the ASG never replaces the EC2 instance. Why?

#### 1. Switch ASG Health Check Type From EC2 to ELB **Detect app crashes**

1. The EC2 hypervisor still sees the Linux VM as healthy, so `HealthCheckType=EC2` takes no action.
2. Set `HealthCheckType=ELB` on the Auto Scaling Group so failed ALB target health checks trigger automatic termination and replacement.

```javascript
function asgAction(vmAlive, httpHealthOk, healthCheckType) {
    if (!vmAlive) return "REPLACE";
    if (healthCheckType === "ELB" && !httpHealthOk) return "REPLACE";
    return "KEEP";
}
console.log("Type EC2:", asgAction(true, false, "EC2"));  // Type EC2: KEEP
console.log("Type ELB:", asgAction(true, false, "ELB"));  // Type ELB: REPLACE
```

---

<a id="8-lambda-basics"></a>

## 8. AWS Lambda: Serverless Functions

### Theory

- **Memory (scales CPU)** `128 MB – 10,240 MB` <!-- great -->
- **Max timeout** `1,800 s (30 min), default 3 s` <!-- great -->
- **Pricing** `$0.20/M req + GB-seconds` <!-- great -->
- **Default concurrency** `1,000 per Region` <!-- ok -->

**AWS Lambda** runs your code in isolated microVMs (Firecracker) only when an **event** triggers it — an HTTP call from API Gateway, a message in SQS, an object upload in S3, or a schedule in EventBridge. You upload a zip or container image, set memory and timeout, and pay zero when idle.

1. **Memory Controls CPU:** You do not pick vCPUs directly. CPU scales linearly with memory: **1,769 MB gives 1 full vCPU**, and 10,240 MB gives 6 vCPUs. Raising memory often makes CPU-bound functions finish faster for the *same or lower* total cost.
2. **Two Separate IAM Policies:** The **Execution Role** grants what the function is allowed to call (e.g., `dynamodb:PutItem`). The **Resource-Based Policy** controls *who* is allowed to invoke the function (e.g., `apigateway.amazonaws.com` or `s3.amazonaws.com`).
3. **Three Invocation Models:**
   - **Synchronous** (API Gateway, ALB): caller waits for the response (6 MB payload max).
   - **Asynchronous** (S3, SNS, EventBridge): Lambda queues the event (1 MB max) and retries twice on error.
   - **Event Source Mapping** (SQS, Kinesis, DynamoDB Streams): Lambda polls batches for you.
4. **Stateless Execution:** Never store durable state in memory or `/tmp` (512 MB–10 GB ephemeral disk); persist to DynamoDB, S3, or RDS.

> **Diagram:** `c08-lambda-model` — Events Trigger Stateless Lambda MicroVMs Governed by Two IAM Policies. Resource policy permits API Gateway or SQS to invoke the function; the execution role permits the function to write DynamoDB and CloudWatch Logs.

> **Analogy** 🎬
>
> **Picture it — on-demand freelancers paid by the millisecond**
>
> Instead of keeping 10 salaried clerks sitting at desks overnight, Lambda calls in exactly as many clerks as parcels arrive, pays them for the milliseconds they work, and sends them home when the bin is empty.

> **Interactive animation:** `c08-lambda-invoke`

#### When to Use It & How to Approach Problems with It

1. **Use Lambda** for event-driven APIs, queue workers, S3 file processors, and cron jobs with bursty or unpredictable traffic.
2. **Avoid Lambda** for continuous 24/7 high-CPU workloads (Fargate/EC2 is cheaper) or jobs exceeding 30 minutes (use ECS/Fargate or AWS Batch).

```javascript
// Lambda cost for Kitepost's 1.6M peak-day scan events (512 MB arm64, 50 ms avg)
const requests = 1_600_000;
const reqCost = (requests / 1_000_000) * 0.20;
const gbSeconds = requests * (512 / 1024) * 0.05;
const computeCost = gbSeconds * 0.0000133334;           // arm64 Graviton2 rate
console.log(`Requests: $${reqCost.toFixed(2)}`);        // Requests: $0.32
console.log(`Compute:  $${computeCost.toFixed(2)}`);    // Compute:  $0.53
console.log(`Total:    $${(reqCost + computeCost).toFixed(2)}/day`);  // Total:    $0.85/day
```

- **Strength — Zero idle cost and instant scaling.** Handles 1.6 million peak-day parcel scans for under `$1/day`.
- **Weakness — Cold starts and DB connection storms.** Scaling to 500 concurrent functions can exhaust RDS connection limits unless you use DynamoDB or RDS Proxy.

> **Warning**
>
> A Lambda function defaults to a **3-second timeout** and **128 MB RAM** — always tune both before shipping to production.

Go deeper: [Lambda: Functions Without Servers](aws-course.html#14-lambda) in the full course.

### Questions

1. Kitepost's `scan-ingest` Lambda function runs for 120 ms at 256 MB and gets throttled during a burst. Should Tomas leave the function talking directly to RDS PostgreSQL at 500 concurrency?

#### 1. Put RDS Proxy in Front or Use DynamoDB **Avoid connection exhaustion**

1. Each concurrent Lambda execution opens its own TCP database connection; 500 functions will overwhelm a small RDS instance's `max_connections`.
2. Either switch high-burst ingest to **DynamoDB** (HTTPS, no persistent connection pool) or place **Amazon RDS Proxy** between Lambda and RDS to pool connections.

```javascript
// Check if concurrent Lambda functions exceed RDS max_connections
const lambdaConcurrency = 500;
const rdsMaxConnections = 180;
console.log("Direct safe?", lambdaConcurrency <= rdsMaxConnections);  // Direct safe? false
```

---

<a id="unit-3"></a>

## Unit 3 — Storage, Databases, Messaging, Edge & Operations

Where Kitepost keeps files, relational billing rows, high-speed parcel scans, and decoupled messages — plus how users reach the site fast, how you monitor it, and how you control the bill.

---

<a id="9-s3-basics"></a>

## 9. Amazon S3: Object Storage

### Theory

- **Durability (Standard)** `99.999999999% (11 nines)` <!-- great -->
- **Max object size** `50 TB (5 GB single PUT)` <!-- great -->
- **Consistency** `Strong read-after-write` <!-- great -->
- **Standard price** `$0.023 / GB-month` <!-- good -->

**Amazon S3 (Simple Storage Service)** stores arbitrary files — called **objects** — inside globally uniquely named containers called **buckets**. Every object is addressed by a flat **key** (like `M-1042/KP-7F3K9Q.pdf`; slashes only look like folders in the console) and stored redundantly across at least three Availability Zones in its Region.

1. **Strong Read-After-Write Consistency:** Immediately after a `PUT` or `DELETE` succeeds, any subsequent `GET` or `LIST` sees the new result everywhere.
2. **Block Public Access (On by Default):** S3 buckets start completely private. Never disable Block Public Access just to serve a website — serve private bucket objects through **CloudFront Origin Access Control (OAC)** ([topic 13](#13-route53-cloudfront)).
3. **Presigned URLs:** Instead of proxying large uploads/downloads through your API server, your backend uses its IAM role to sign a temporary URL (valid up to 7 days) so the driver's phone uploads a delivery photo directly to S3.
4. **Storage Classes at a Glance:** `S3 Standard` (frequent access), `Intelligent-Tiering` (auto-moves unknown patterns), `Standard-IA` (infrequent, min 30 days), `Glacier Instant / Flexible / Deep Archive` (cheapest long-term archive, down to ~$0.00099/GB-mo).

> **Diagram:** `c09-s3-presigned` — Presigned URLs Let Clients Upload Directly to S3 Without Making the Bucket Public. The driver app requests a short-lived signed URL from Kitepost's API, then PUTs the proof-of-delivery photo straight into the private S3 bucket.

> **Analogy** 🎬
>
> **Picture it — a numbered coat check with claim tickets**
>
> S3 is not a file cabinet you mount on a laptop; it is a giant warehouse where every item gets a barcode (key) and is photocopied across three buildings so it never gets lost.

> **Interactive animation:** `c09-presigned-upload`

#### When to Use It & How to Approach Problems with It

1. **Put every binary asset, backup, log archive, and static web bundle in S3** — never store user uploads on EC2 local disks or inside SQL blobs.
2. **Use Multipart Upload** for objects over 100 MB (required over 5 GB; parts 5 MiB–5 GiB, up to 10,000 parts).

```javascript
// Compare S3 Standard vs Glacier Deep Archive monthly cost for 10 TB of delivery photos
const gb = 10_000;
const standard = gb * 0.023;
const deepArchive = gb * 0.00099;
console.log(`S3 Standard:     $${standard.toFixed(2)}/mo`);     // S3 Standard:     $230.00/mo
console.log(`Deep Archive:    $${deepArchive.toFixed(2)}/mo`);  // Deep Archive:    $9.90/mo
```

- **Strength — Virtually unlimited scale and 11 nines durability.** Zero disks to resize, strong consistency, and `$0.023/GB-mo` starting price.
- **Weakness — Not a POSIX filesystem.** You cannot edit bytes in the middle of an object; updating overwrites the entire object.

> **Warning**
>
> S3 bucket names are globally unique across all AWS accounts — include your account ID (e.g., `kitepost-pod-photos-123456789012`) to prevent collisions.

Go deeper: [S3: Object Storage](aws-course.html#11-s3) in the full course.

### Questions

1. Kitepost's driver app uploads 4 MB delivery photos through an API Gateway + Lambda backend, hitting timeouts and extra transfer costs. How should Tomas redesign the upload?

#### 1. Issue a 5-Minute Presigned PUT URL **Direct to S3**

1. Keep the S3 bucket completely private with Block Public Access enabled.
2. Have the Lambda function authenticate the driver, call `getSignedUrl(s3, new PutObjectCommand(...), { expiresIn: 300 })`, and return the URL so the phone uploads straight to S3.

```javascript
// Check if direct presigned upload avoids Lambda payload limit (6 MB sync)
const photoSizeMb = 8;
const lambdaSyncLimitMb = 6;
console.log("Fits through Lambda sync?", photoSizeMb <= lambdaSyncLimitMb);  // Fits through Lambda sync? false
console.log("Fits single S3 PUT (5 GB)?", photoSizeMb <= 5120);            // Fits single S3 PUT (5 GB)? true
```

---

<a id="10-rds-aurora"></a>

## 10. Amazon RDS & Aurora: Managed Relational Databases

### Theory

- **Engines** `PostgreSQL, MySQL, MariaDB, Oracle, SQL Server` <!-- great -->
- **Multi-AZ** `Synchronous HA failover (60–120 s)` <!-- great -->
- **Read Replica** `Async read scaling (up to 15)` <!-- good -->
- **Aurora storage** `6 copies across 3 AZs, auto-grows to 128 TiB` <!-- great -->

**Amazon RDS (Relational Database Service)** runs managed SQL databases so AWS handles hardware provisioning, OS patching, automated backups (1–35 days retention, point-in-time recovery), and failover. **Amazon Aurora** is AWS's cloud-native PostgreSQL/MySQL-compatible engine that decouples compute from a shared, distributed storage layer.

1. **Multi-AZ (High Availability) vs Read Replicas (Scaling):**
   - **Multi-AZ DB Instance:** Synchronously replicates writes to a hidden standby in another AZ. The standby serves **no** reads; on failure, RDS flips the DNS endpoint to the standby in ~60–120 seconds. (A **Multi-AZ DB Cluster** adds two readable semisynchronous standbys across 3 AZs.)
   - **Read Replica:** Asynchronously copies data to offload heavy read queries (reporting, dashboards) or provide a cross-Region recovery copy.
2. **Amazon Aurora:** Stores **6 copies** of every 10 GB chunk across 3 AZs (survives losing 2 copies for writes, 3 for reads), fails over in under 30 seconds, and offers **Aurora Serverless v2**, which scales compute smoothly in **ACUs** (`$0.12/ACU-hour`) without dropping connections.
3. **Network & Connections:** Always place RDS in **isolated private subnets** with `PubliclyAccessible=false` and use **RDS Proxy** when many Lambda functions connect to it.

> **Diagram:** `c10-rds-multiaz-vs-replica` — Multi-AZ Protects Against Zone Failure; Read Replicas Scale Read Traffic. Primary writes synchronously to a standby in AZ-b for automatic failover, while async replication feeds a read replica for analytics queries.

> **Analogy** 🎬
>
> **Picture it — a backup generator vs extra checkout lanes**
>
> Multi-AZ is a backup generator that kicks in automatically when the power fails; Read Replicas are extra checkout lanes that let more customers read the ledger at once.

> **Interactive animation:** `c10-rds-failover`

#### When to Use It & How to Approach Problems with It

1. **Use RDS or Aurora** when your data needs ACID transactions, foreign keys, `JOIN`s, and ad-hoc SQL (like Kitepost's merchant billing and invoices).
2. **Remember: Multi-AZ is NOT a backup.** If someone runs `DROP TABLE invoices;`, synchronous replication deletes it on the standby immediately — rely on automated snapshots and Point-in-Time Recovery (PITR).

```javascript
// Compare RDS Single-AZ vs Multi-AZ monthly cost for db.m7g.large (us-east-1)
const singleAz = 0.168 * 730;
const multiAz = 0.337 * 730;
console.log(`Single-AZ: $${singleAz.toFixed(2)}/mo`);  // Single-AZ: $122.64/mo
console.log(`Multi-AZ:  $${multiAz.toFixed(2)}/mo`);   // Multi-AZ:  $246.01/mo
```

- **Strength — Zero DBA toil for backups and failover.** Automated PITR and one-checkbox Multi-AZ protect critical relational data.
- **Weakness — Vertical write bottleneck.** One writer instance caps peak write throughput; horizontal write sharding belongs in DynamoDB.

> **Warning**
>
> From the AWS CLI/API, RDS backup retention defaults to **1 day** (7 days in the console) — set it explicitly to 7–35 days in IaC.

Go deeper: [RDS: Managed Relational Databases](aws-course.html#12-rds) and [Aurora](aws-course.html#49-aurora) in the full course.

### Questions

1. Kitepost's billing database has Multi-AZ enabled. A developer accidentally deletes 10,000 invoice rows in production. Will failing over to the Multi-AZ standby recover the rows?

#### 1. Restore via Point-in-Time Recovery (PITR) **Multi-AZ replicates mistakes too**

1. No — Multi-AZ synchronously replicated the `DELETE` to the standby milliseconds later.
2. Use **Point-in-Time Recovery** to restore a new DB instance to 1 minute before the accidental delete, then export and re-insert the missing rows.

```javascript
const recoveryTool = {
    azPowerOutage: "Multi-AZ automatic failover",
    accidentalDelete: "Point-in-Time Recovery (PITR) to timestamp before delete",
    heavyReadDashboard: "Read Replica",
};
console.log(recoveryTool.accidentalDelete);
// Point-in-Time Recovery (PITR) to timestamp before delete
```

---

<a id="11-dynamodb-basics"></a>

## 11. Amazon DynamoDB: Serverless NoSQL

### Theory

- **Latency** `Single-digit milliseconds` <!-- great -->
- **Max item size** `400 KB` <!-- ok -->
- **Query vs Scan** `Query = partition lookup; Scan = full table` <!-- great -->
- **Capacity modes** `On-Demand or Provisioned` <!-- good -->

**Amazon DynamoDB** is a fully managed, serverless key-value and document database that delivers single-digit millisecond latency at any scale, accessed over signed HTTPS (no VPC or connection pools required). Data is automatically replicated across three AZs.

1. **Primary Keys Decide Access:** Every table has either a simple **Partition Key (PK)** (e.g., `parcelId`) or a composite **Partition Key + Sort Key (PK + SK)** (e.g., `parcelId` + `scanTimestamp`). DynamoDB hashes the PK to route your request straight to one storage partition (`O(1)` lookup).
2. **Query vs Scan:** `GetItem` fetches one item by exact PK(+SK). `Query` reads all items matching one PK (optionally filtered by SK range). **`Scan` reads every single item in the entire table** and bills you for every byte scanned — avoid `Scan` in production APIs.
3. **Capacity Modes:**
   - **On-Demand:** Pay per request (`$0.625` per million write units, `$0.125` per million read units). Best for spiky, unpredictable workloads like Kitepost's parcel scans.
   - **Provisioned:** Pre-buy RCUs (1 RCU = 1 strongly consistent 4 KB read/s, or 2 eventually consistent) and WCUs (1 WCU = 1 KB write/s) with Auto Scaling for steady, predictable traffic.
4. **Consistency:** Reads default to **Eventually Consistent** (half the cost); pass `ConsistentRead: true` when you must read your own write immediately.

> **Diagram:** `c11-dynamodb-partition` — DynamoDB Hashes the Partition Key to Jump Directly to One Storage Partition. PutItem hashes parcelId KP-7F3K9Q straight to Partition 2 where scan events stay sorted by timestamp, avoiding a full-table Scan.

> **Analogy** 🎬
>
> **Picture it — a numbered locker wall sorted by time**
>
> The Partition Key tells you which locker door to open in one step; the Sort Key keeps the papers inside that locker stacked in chronological order. A `Scan` is opening every locker in the building.

> **Interactive animation:** `c11-ddb-query-vs-scan`

#### When to Use It & How to Approach Problems with It

1. **Design DynamoDB tables from your access patterns first**, not from relational ER diagrams.
2. **Choose high-cardinality partition keys** (like `parcelId`) so traffic spreads evenly across partitions and avoids a hot partition (each partition caps at 3,000 RCU / 1,000 WCU per second).

```javascript
// Compute DynamoDB Read/Write Capacity Units for a 5 KB item
function writeUnits(kb) { return Math.ceil(kb / 1); }
function readUnits(kb, strong = false) {
    const blocks = Math.ceil(kb / 4);
    return strong ? blocks : blocks * 0.5;
}
console.log("5 KB write:", writeUnits(5), "WCU");                      // 5 KB write: 5 WCU
console.log("5 KB eventual read:", readUnits(5, false), "RCU");        // 5 KB eventual read: 1 RCU
console.log("5 KB strong read:  ", readUnits(5, true), "RCU");         // 5 KB strong read:   2 RCU
```

- **Strength — Effortless scale and zero connection limits.** Pairs natively with Lambda and scales to millions of requests per second.
- **Weakness — No ad-hoc SQL joins.** Answering a new query pattern requires adding a secondary index ([topic 23](#23-dynamodb-caching)).

> **Warning**
>
> A `FilterExpression` on a `Query` or `Scan` runs *after* DynamoDB reads and bills you for the items — it reduces network payload, not RCU cost.

Go deeper: [DynamoDB Basics](aws-course.html#13-dynamodb-basics) in the full course.

### Questions

1. Kitepost's `Parcels` table uses `PK = parcelId` and `SK = eventTime`. Why is `PK = "2026-12-20"` (today's date) a dangerous partition key for 1.6 million peak-day scans?

#### 1. Date as Partition Key Creates a Hot Partition **Spread writes by parcelId**

1. Putting today's date as the PK sends 100% of today's writes to a **single partition** (capped at 1,000 WCU/s), causing `ProvisionedThroughputExceededException` throttling while other partitions sit idle.
2. Using `parcelId` as the PK hashes writes evenly across all partitions.

```javascript
// Hash distribution check: 1 key vs 4 distinct parcelIds across 4 partitions
const hash = (s) => [...s].reduce((a, c) => a + c.charCodeAt(0), 0) % 4;
console.log("Same date:", ["2026-12-20", "2026-12-20", "2026-12-20"].map(hash).join(","));  // Same date: 1,1,1
console.log("Parcel IDs:", ["KP-1", "KP-2", "KP-3", "KP-4"].map(hash).join(","));           // Parcel IDs: 1,2,3,0
```

---

<a id="12-sqs-sns"></a>

## 12. SQS & SNS: Decoupling with Queues and Topics

### Theory

- **SQS message limit** `1 MiB (up to 14 days retention)` <!-- great -->
- **SQS visibility timeout** `30 s default (max 12 hr)` <!-- ok -->
- **SQS delivery** `At-least-once (Standard) / Exactly-once (FIFO)` <!-- great -->
- **SNS pattern** `Pub/Sub fan-out to many subscribers` <!-- great -->

When Kitepost's peak-season scanners spike to 5x normal volume, calling downstream services synchronously causes cascading timeouts. **Amazon SQS (Simple Queue Service)** buffers work in a pull-based queue so workers process at their own pace, while **Amazon SNS (Simple Notification Service)** pushes one event simultaneously to many subscribers (fan-out).

1. **SQS Mechanics:** A producer sends a message (up to **1 MiB**, retained 4 days by default, max 14 days). A consumer polls it; the message becomes invisible to other consumers for the **Visibility Timeout** (default 30 s). If the consumer finishes, it calls `DeleteMessage`. If it crashes, the timeout expires and another consumer retries it.
2. **Long Polling & Dead-Letter Queues (DLQ):** Always set `ReceiveMessageWaitTimeSeconds=20` (**Long Polling**) to cut empty-receive costs and latency. Always attach a **Dead-Letter Queue (DLQ)** with `maxReceiveCount` (e.g., 5) so poison messages stop looping forever.
3. **Standard vs FIFO Queues:** **Standard** gives nearly unlimited throughput with *at-least-once* delivery and best-effort ordering. **FIFO** (`.fifo` suffix) guarantees strict order per `MessageGroupId` and 5-minute deduplication.
4. **SNS + SQS Fan-Out:** Publish `parcel-delivered` once to an SNS topic; subscribe separate SQS queues for the billing service, the SMS notifier, and analytics so each team scales and retries independently.

> **Diagram:** `c12-sns-sqs-fanout` — SNS Fans One Event Out to Independent SQS Queues With Dead-Letter Queues. confirm-delivery publishes once to the parcel-delivered SNS topic; billing and SMS each get their own buffered SQS queue and DLQ.

> **Analogy** 🎬
>
> **Picture it — a ticket rail vs a PA announcement**
>
> SQS is a kitchen order rail: each cook pulls one ticket, cooks it, and throws the ticket away. SNS is a loudspeaker announcement heard at once by the kitchen, the bar, and the front desk.

> **Interactive animation:** `c12-sqs-visibility`

#### When to Use It & How to Approach Problems with It

1. **Set Visibility Timeout to at least 6x your Lambda timeout** so a running worker is never double-invoked while still processing.
2. **Make every consumer idempotent** (e.g., DynamoDB `ConditionExpression: "attribute_not_exists(scanId)"`) because Standard SQS *will* deliver duplicates.

```javascript
// Idempotent SQS consumer: duplicate delivery produces the exact same final state
const processed = new Set();
const ledger = [];

function handleScan(msg) {
    if (processed.has(msg.scanId)) return "duplicate-ignored";
    processed.add(msg.scanId);
    ledger.push(msg.parcelId);
    return "processed";
}
console.log(handleScan({ scanId: "S-1", parcelId: "KP-7F3K9Q" }));  // processed
console.log(handleScan({ scanId: "S-1", parcelId: "KP-7F3K9Q" }));  // duplicate-ignored
console.log("Ledger size:", ledger.length);                         // Ledger size: 1
```

- **Strength — Absorbs traffic spikes with zero data loss.** Producers stay fast even if downstream databases slow down.
- **Weakness — Eventual processing and duplicate handling.** Consumers cannot return a synchronous HTTP response to the original caller.

> **Warning**
>
> Without a Dead-Letter Queue, one malformed JSON message will crash your Lambda worker thousands of times until retention expires, inflating your bill and blocking healthy work.

Go deeper: [SQS and SNS: Queues and Notifications](aws-course.html#15-sqs-sns) in the full course.

### Questions

1. Kitepost's `scan-ingest` Lambda takes 40 seconds on large batches, and the SQS queue's Visibility Timeout is left at the 30-second default. What happens?

#### 1. Raise Visibility Timeout Above 6x Lambda Timeout **Stop duplicate runs**

1. After 30 seconds, SQS assumes the first worker died and hands the exact same batch to a second Lambda worker while the first is still running, causing duplicate writes and spurious DLQ moves.
2. Raise `VisibilityTimeout` to at least `240` seconds (6 × 40 s) and keep the handler idempotent.

```javascript
const lambdaTimeoutSec = 40;
const recommendedVisibilitySec = lambdaTimeoutSec * 6;
console.log("Recommended VisibilityTimeout:", recommendedVisibilitySec, "s");
// Recommended VisibilityTimeout: 240 s
```

---

<a id="13-route53-cloudfront"></a>

## 13. Route 53 & CloudFront: DNS and Global CDN

### Theory

- **Route 53 SLA** `100% availability SLA` <!-- great -->
- **Apex records** `Use Alias, not CNAME` <!-- great -->
- **CloudFront OAC** `Keep S3 origin private` <!-- great -->
- **Edge caching** `Cuts origin load & latency` <!-- good -->

**Amazon Route 53** is AWS's globally distributed DNS service that translates human names (`track.kitepost.example`) into AWS endpoints. **Amazon CloudFront** is AWS's global Content Delivery Network (CDN) that caches static and dynamic responses at hundreds of Edge Locations worldwide.

1. **Alias Records vs CNAME:** Standard DNS forbids a `CNAME` at the **zone apex** (`kitepost.example`). Route 53 **Alias records** solve this — they point directly to CloudFront distributions, ALBs, API Gateways, or S3 websites at the apex, update automatically when target IPs change, and incur **no extra query charge** for AWS targets.
2. **Route 53 Routing Policies:** Simple (single target), Weighted (canary 90%/10% split), Latency-based (lowest RTT Region), Failover (active-passive with health checks), and Geolocation (country-based compliance).
3. **CloudFront + S3 via Origin Access Control (OAC):** Keep your S3 bucket completely private (`Block Public Access = ON`), attach a CloudFront distribution with **OAC**, and allow *only* that distribution's ARN in the S3 bucket policy.
4. **Caching & Cache Invalidation:** CloudFront caches objects according to `Cache-Control` headers or Cache Policies. Use versioned asset filenames (`app.9f2a1.js`) with long TTLs rather than frequent `/*` cache invalidations.

> **Diagram:** `c13-route53-cloudfront` — Route 53 Resolves to the Nearest CloudFront Edge, Which Reads Private S3 via OAC. A shopper resolves track.kitepost.example via an Alias record; cache hits return in ~15 ms from the edge, while misses fetch privately from S3.

> **Analogy** 🎬
>
> **Picture it — a phone book and neighbourhood newsstands**
>
> Route 53 is the phone book pointing shoppers to the closest open newsstand; CloudFront is the newsstand keeping copies of today's front page so nobody has to travel to the printing press (origin).

> **Interactive animation:** `c13-cdn-cache-hit`

#### When to Use It & How to Approach Problems with It

1. **Always put CloudFront in front of public S3 websites and global APIs** — it adds free TLS (via ACM in `us-east-1`), edge DDoS absorption, and lower data-transfer cost than raw S3 egress.
2. **Attach an ACM certificate in `us-east-1`:** Because CloudFront is global, its custom-domain TLS certificates *must* be requested in `us-east-1` regardless of where your origin lives.

```javascript
// Cache hit ratio impact on origin S3 requests for 1,000,000 daily tracking views
const totalViews = 1_000_000;
const hitRatio = 0.94;
const originRequests = Math.round(totalViews * (1 - hitRatio));
console.log(`Edge hits:   ${totalViews - originRequests}`);  // Edge hits:   940000
console.log(`Origin hits: ${originRequests}`);               // Origin hits: 60000
```

- **Strength — Millisecond global delivery and huge origin savings.** Offloads 90%+ of static traffic from your origin and blocks direct S3 access.
- **Weakness — Stale content during TTL.** Overwriting `index.html` without invalidating or setting a short TTL serves the old page until TTL expires.

> **Warning**
>
> DNS `NXDOMAIN` ("no such domain") responses are cached too (negative caching) — creating a record right after testing it can still fail until the SOA minimum TTL expires.

Go deeper: [Route 53 and CloudFront Basics](aws-course.html#16-route53-cloudfront) in the full course.

### Questions

1. Kitepost wants `https://kitepost.example` (the zone apex) to point to its CloudFront distribution. Why does creating a `CNAME` record fail, and what should Maya create instead?

#### 1. Create a Route 53 A / AAAA Alias Record **Works at the zone apex**

1. DNS RFC rules forbid a `CNAME` at the zone apex because the apex must also hold `NS` and `SOA` records.
2. Create an **`A` (and `AAAA`) Alias record** targeting the CloudFront distribution — it works at the apex and is free of Route 53 query charges.

```javascript
function validApexRecord(type, isAlias) {
    if (type === "CNAME") return false;
    return type === "A" && isAlias;
}
console.log("CNAME at apex:", validApexRecord("CNAME", false));  // CNAME at apex: false
console.log("A Alias at apex:", validApexRecord("A", true));     // A Alias at apex: true
```

---

<a id="14-cloudwatch"></a>

## 14. CloudWatch: Metrics, Logs & Alarms

### Theory

- **Metrics** `Time-series numbers (1 min or 5 min)` <!-- great -->
- **Logs retention** `Never Expire by default — set it!` <!-- bad -->
- **Alarms** `OK / ALARM / INSUFFICIENT_DATA` <!-- good -->
- **Log ingestion** `$0.50 / GB` <!-- ok -->

**Amazon CloudWatch** is AWS's native monitoring hub for **Metrics** (numeric time-series like CPU, ALB 5xx count, SQS queue age), **Logs** (application and Lambda stdout organized into Log Groups and Log Streams), and **Alarms** (automated alerts or scaling triggers when a metric crosses a threshold).

1. **Metrics & Dimensions:** AWS services emit standard metrics automatically (note: EC2 does *not* emit RAM or disk usage by default — install the **CloudWatch Agent** for OS-level memory/disk metrics). Every unique combination of metric name + dimensions is a separate metric.
2. **Log Groups & Retention:** Lambda automatically writes stdout/stderr to `/aws/lambda/<function-name>`. By default, CloudWatch Log Groups keep logs **forever** (`Never Expire`), quietly growing your storage bill — always set a retention policy (e.g., 14 or 30 days).
3. **Alarms & Composite Alarms:** An alarm evaluates a metric over `N` out of `M` periods and transitions between `OK`, `ALARM`, and `INSUFFICIENT_DATA`, triggering an SNS topic (email/Slack/PagerDuty) or Auto Scaling action. **Composite Alarms** combine multiple alarms with `AND`/`OR` logic to cut alert fatigue.
4. **CloudWatch Logs Insights:** A fast, pay-per-GB-scanned query engine to filter and aggregate structured JSON logs across multiple log groups.

> **Diagram:** `c14-cloudwatch-loop` — Services Emit Metrics and Logs Into CloudWatch, Which Fires Alarms to Humans or Auto Scaling. ALB, Lambda, and SQS feed metrics and log groups; an alarm on ApproximateAgeOfOldestMessage notifies SNS when workers fall behind.

> **Analogy** 🎬
>
> **Picture it — a vehicle dashboard and black-box recorder**
>
> Metrics are the speedometer and temperature gauge; Logs are the dashcam transcript; Alarms are the warning light that beeps when the engine overheats.

> **Interactive animation:** `c14-alarm-eval`

#### When to Use It & How to Approach Problems with It

1. **Alert on symptoms users feel** (ALB 5xx rate, p99 latency, SQS `ApproximateAgeOfOldestMessage`, DLQ message count > 0), not noisy causes like a brief CPU spike.
2. **Log structured JSON** (`{ level, parcelId, latencyMs }`) so Logs Insights can filter and sum fields without brittle regexes.

```javascript
// Alarm evaluator: trigger ALARM if >= 2 of the last 3 periods exceed threshold
function evaluateAlarm(samples, threshold, mOfN = 2) {
    const breaches = samples.filter((v) => v > threshold).length;
    return breaches >= mOfN ? "ALARM" : "OK";
}
console.log("Brief spike [10, 85, 12]:", evaluateAlarm([10, 85, 12], 60));   // Brief spike [10, 85, 12]: OK
console.log("Sustained   [70, 85, 90]:", evaluateAlarm([70, 85, 90], 60));   // Sustained   [70, 85, 90]: ALARM
```

- **Strength — Built into every AWS service out of the box.** Zero agents required for ALB, RDS, Lambda, SQS, and DynamoDB metrics.
- **Weakness — High-cardinality custom metrics and verbose logs get expensive.** `$0.50/GB` log ingestion and `$0.30/custom metric/month` add up fast if you log every debug line.

> **Warning**
>
> CloudWatch does **not** monitor EC2 RAM or disk space by default — if an instance runs out of disk, CPU alarms stay green while the app crashes.

Go deeper: [CloudWatch: Metrics, Logs and Alarms](aws-course.html#17-cloudwatch) in the full course.

### Questions

1. Kitepost wants an alarm that pages Maya whenever *any* message lands in `scan-events-dlq`. When no messages are in the DLQ, SQS emits `0` or sparse data points. What alarm setting prevents false `INSUFFICIENT_DATA` noise?

#### 1. Treat Missing Data as `notBreaching` **Clean DLQ alarm**

1. Configure the alarm on `ApproximateNumberOfMessagesVisible >= 1` for `scan-events-dlq`.
2. Set `TreatMissingData: "notBreaching"` so quiet periods stay `OK` instead of flapping to `INSUFFICIENT_DATA`.

```javascript
function stateOnMissing(treatMissingData) {
    return treatMissingData === "notBreaching" ? "OK" : "INSUFFICIENT_DATA";
}
console.log("Configured:", stateOnMissing("notBreaching"));  // Configured: OK
```

---

<a id="15-pricing-billing"></a>

## 15. AWS Pricing, Billing & Budgets

### Theory

- **Data transfer IN** `$0.00 (free)` <!-- great -->
- **Data transfer OUT** `$0.09 / GB (after 100 GB free)` <!-- bad -->
- **Cross-AZ transfer** `$0.01 / GB each direction` <!-- ok -->
- **First safeguard** `AWS Budgets + Cost Anomaly Detection` <!-- great -->

AWS has no upfront contract — you pay per meter across **compute**, **storage**, and **data transfer**. Most surprise AWS bills come not from compute, but from **network egress**, **NAT Gateway processing**, **forgotten unattached volumes/IPs**, and **infinite log retention**.

1. **The Three Big Meters:**
   - **Compute:** Per second/hour (EC2, RDS, Fargate) or per request + GB-second (Lambda).
   - **Storage:** Per GB-month (S3 `$0.023`, EBS `gp3` `$0.08`, DynamoDB `$0.25`).
   - **Data Transfer:** Ingress from the internet is **free**. Egress to the internet is `$0.09/GB` (after 100 GB/month free). Cross-AZ traffic is `$0.01/GB` each way. Public IPv4 addresses cost `$0.005/hr` (`$3.65/mo`) each, attached or idle.
2. **AWS Free Tier:** Three flavours — **Always Free** (1M Lambda requests/mo, 1M SQS requests/mo, 25 GB DynamoDB), **12-Month Free** (for new accounts), and **Short-Term Trials**.
3. **Billing Controls You Must Turn On Day One:**
   - **AWS Budgets:** Email/SNS alert at 50%, 80%, and 100% of both *actual* and *forecasted* monthly spend.
   - **Cost Allocation Tags:** Tag every resource (`env=prod`, `service=scan-ingest`) so **Cost Explorer** breaks down spend by team and workload.
   - **AWS Cost Anomaly Detection:** ML-based alerts for sudden unexpected daily spikes.

> **Diagram:** `c15-cost-meters` — Compute, Storage, and Data Transfer Drive the AWS Bill—With Hidden Traps in Egress and NAT. Kitepost's normal monthly bill breaks down across EC2/RDS compute, S3/EBS storage, and network/NAT/IPv4 meters guarded by AWS Budgets.

> **Analogy** 🎬
>
> **Picture it — a utility bill with a water meter you forgot to shut off**
>
> Leaving an idle NAT Gateway or unattached EBS volume running is like leaving a garden hose trickling all month — small per hour, shocking on the statement.

> **Interactive animation:** `c15-bill-breakdown`

#### When to Use It & How to Approach Problems with It

1. **Estimate before you deploy** using the **AWS Pricing Calculator** and the rule of 730 hours per month.
2. **Set a `$20` forecasted budget alert** on every personal or dev account before creating your first resource.

```javascript
// Estimate hidden monthly network costs: 3 NAT Gateways + 2 TB S3 traffic through NAT
const natHours = 3 * 0.045 * 730;
const natData = 2000 * 0.045;
console.log(`NAT hourly: $${natHours.toFixed(2)}`);               // NAT hourly: $98.55
console.log(`NAT data:   $${natData.toFixed(2)}`);                // NAT data:   $90.00
console.log(`With S3 Gateway Endpoint: $${natHours.toFixed(2)} (saves $${natData.toFixed(2)}/mo)`);
// With S3 Gateway Endpoint: $98.55 (saves $90.00/mo)
```

- **Strength — Transparent pay-as-you-go pricing.** Turn off dev environments at night and cut non-prod compute bills by 65%.
- **Weakness — No hard automatic spending cap.** Budgets alert you; they do not shut down your account automatically unless you wire an automation action.

> **Warning**
>
> Moving 10 TB/month from private EC2 instances to S3 *through a NAT Gateway* wastes `$450/month` in NAT data processing fees that a free S3 Gateway Endpoint eliminates completely.

Go deeper: [Costs, the Free Tier and Support](aws-course.html#18-costs-support) in the full course.

### Questions

1. Priya sees Kitepost's dev account jumped by `$140` overnight because a test loop hit Lambda and wrote 200 GB of debug logs. Which AWS billing tool catches that within 24 hours?

#### 1. AWS Cost Anomaly Detection + Forecasted Budget **Early spike alert**

1. **AWS Cost Anomaly Detection** flags abnormal daily spend increases automatically and emails/Slacks the team before the end of the month.
2. Pair it with a **forecasted AWS Budget** and a CloudWatch log retention policy so runaway debug loops never silently compound.

```javascript
const dailyNormal = 28;
const dailySpike = 168;
const ratio = dailySpike / dailyNormal;
console.log(`Spend spike: ${ratio}x normal -> Anomaly alert triggered`);
// Spend spike: 6x normal -> Anomaly alert triggered
```

---

<a id="advanced"></a>

## Advanced

How AWS behaves in production at scale: multi-layer policy evaluation, envelope encryption, private/hybrid networks, edge protection, containers, Lambda internals, S3 and DynamoDB at scale, event-driven & streaming pipelines, analytics & Bedrock AI, IaC, observability, disaster recovery, cost optimisation, and the complete cheat sheet.

<a id="unit-4"></a>

## Unit 4 — Security, Governance & Advanced Networking

Hardening Kitepost across multiple accounts: exact IAM evaluation rules, KMS encryption, secrets, audit trails, private service access without the internet, and edge firewalls.

---

<a id="16-iam-policy-organizations"></a>

## 16. IAM Policy Evaluation, Roles & Organizations

### Theory

- **Override rule** `Explicit Deny ALWAYS wins` <!-- great -->
- **Guardrails (no grants)** `SCP, RCP, Permissions Boundary` <!-- great -->
- **STS session max** `12 hr (1 hr when role-chaining)` <!-- ok -->
- **Multi-account SSO** `AWS Organizations + IAM Identity Center` <!-- great -->

When an API call hits AWS, the enforcement engine evaluates up to **seven policy layers**. Understanding the difference between policies that **grant** permissions and policies that only set a **ceiling (guardrail)** explains every mysterious `AccessDenied` error.

1. **The Evaluation Ladder:**
   - Start with **Implicit Deny**.
   - Any **Explicit Deny** in *any* policy (Identity, Resource, SCP, RCP, Boundary, Session) immediately rejects the request — nothing overrides Explicit Deny.
   - Guardrails must allow: **AWS Organizations SCPs** (cap what principals in member accounts can do; never affect the management account) and **RCPs** (Resource Control Policies — cap access to resources in member accounts), plus any **Permissions Boundary** (caps one IAM user/role) and **Session Policy**. None of these grant permissions on their own!
   - Granting policy must allow: an **Identity-Based Policy** or (within the same account) a **Resource-Based Policy** (like an S3 bucket policy). For **cross-account** access, *both* the caller's identity policy and the target's resource policy (or role trust policy) must allow.
2. **Cross-Account Roles & Confused Deputy:** To let a vendor (RouteWatch) assume a role in Kitepost's account, put their account in the role's **Trust Policy** and require a unique `sts:ExternalId` condition so another customer of that vendor cannot trick them into accessing Kitepost's data.
3. **AWS Organizations & IAM Identity Center:** Group accounts into **Organizational Units (OUs)** (`Security`, `Workloads/Prod`, `Sandbox`), apply SCPs (e.g., deny leaving the org or disabling CloudTrail), and map human engineers to accounts via **IAM Identity Center** Permission Sets.

> **Diagram:** `c16-policy-eval` — Every Request Passes Through Guardrails and Must Find an Explicit Allow With Zero Explicit Denies. An explicit deny at any stage stops the request immediately; SCP, RCP, and Permissions Boundary intersect with Identity/Resource policies.

> **Analogy** 🎬
>
> **Picture it — building security gates plus a room key**
>
> An SCP is the building's rulebook ("no one enters the server room after 10 pm") — it never hands you a key, it only blocks you even if you have one. Your IAM policy is the key itself.

> **Interactive animation:** `c16-iam-eval-ladder`

#### When to Use It & How to Approach Problems with It

1. **Use separate AWS accounts per environment** (`dev`, `staging`, `prod`) under AWS Organizations — account boundaries prevent a dev script from touching production data.
2. **Debug `AccessDenied` top-down:** check `sts get-caller-identity`, then search for Explicit Deny, then check SCP/RCP/Boundary, then check Identity + Resource Allow.

```javascript
// Simplified AWS IAM policy evaluation engine (single account)
function evaluateIam({ explicitDeny, scpAllow, boundaryAllow, identityAllow, resourceAllow }) {
    if (explicitDeny) return "DENY (Explicit Deny)";
    if (!scpAllow) return "DENY (Blocked by SCP)";
    if (!boundaryAllow) return "DENY (Outside Permissions Boundary)";
    if (identityAllow || resourceAllow) return "ALLOW";
    return "DENY (Implicit Deny)";
}
console.log(evaluateIam({ explicitDeny: false, scpAllow: true, boundaryAllow: true, identityAllow: true, resourceAllow: false }));
// ALLOW
console.log(evaluateIam({ explicitDeny: false, scpAllow: false, boundaryAllow: true, identityAllow: true, resourceAllow: false }));
// DENY (Blocked by SCP)
```

- **Strength — Centralized multi-account guardrails.** One SCP on the `Workloads` OU prevents every developer and even member-account admins from turning off CloudTrail.
- **Weakness — Complex intersections.** Debugging cross-account calls with SCPs, RCPs, and boundaries requires IAM Policy Simulator or CloudTrail error inspection.

> **Warning**
>
> An SCP attached to the root of AWS Organizations does **not** restrict the **management account** — keep workloads out of the management account entirely.

Go deeper: [IAM Policy Evaluation](aws-course.html#21-policy-evaluation) and [Organizations, SCPs and IAM Identity Center](aws-course.html#23-organizations-identity-center) in the full course.

### Questions

1. Maya grants Tomas's IAM role `AdministratorAccess` (`*:*`), yet Tomas still gets `AccessDenied` when trying to launch an EC2 instance in `ap-southeast-2`. Why?

#### 1. Check the Account's Region-Restriction SCP **SCP caps even AdministratorAccess**

1. An AWS Organizations **Service Control Policy (SCP)** on the `Prod` OU explicitly denies actions where `aws:RequestedRegion` is not `us-east-1` or `us-west-2`.
2. Because effective permissions are the **intersection** of SCP and Identity Policy, `AdministratorAccess` cannot override an SCP.

```javascript
const allowedRegions = new Set(["us-east-1", "us-west-2"]);
const scpAllows = (region) => allowedRegions.has(region);
console.log("us-east-1 allowed by SCP?", scpAllows("us-east-1"));       // us-east-1 allowed by SCP? true
console.log("ap-southeast-2 allowed?", scpAllows("ap-southeast-2"));    // ap-southeast-2 allowed? false
```

---

<a id="17-kms-secrets-audit"></a>

## 17. Encryption, Secrets & Threat Detection

### Theory

- **KMS direct limit** `4,096 bytes (use Envelope Encryption)` <!-- great -->
- **Secrets Manager** `$0.40/secret/mo + auto-rotation` <!-- good -->
- **Parameter Store** `Standard params free (4 KB)` <!-- great -->
- **Audit triad** `CloudTrail / Config / GuardDuty` <!-- great -->

Security in AWS rests on encrypting data at rest and in transit, keeping credentials out of code, and recording every API call so you can detect intrusions.

1. **AWS KMS & Envelope Encryption:** **Key Management Service (KMS)** stores master keys (Customer Managed Keys = `$1/month` + `$0.03/10,000 requests`) that never leave HSMs. Because KMS directly encrypts at most **4 KB**, AWS services use **Envelope Encryption**: KMS generates a plaintext + encrypted **Data Key**; your app (or S3/EBS) encrypts a 5 GB file locally with the plaintext Data Key, discards the plaintext key, and stores the encrypted Data Key beside the ciphertext.
2. **Secrets Manager vs SSM Parameter Store vs ACM:**
   - **Secrets Manager:** Best for database passwords and API keys that need **automatic rotation** (built-in Lambda rotation for RDS/Aurora) and cross-account sharing (`$0.40/secret/mo`).
   - **SSM Parameter Store:** Free for Standard parameters (up to 4 KB, including KMS `SecureString`) — ideal for non-rotating config and feature flags.
   - **AWS Certificate Manager (ACM):** Free, auto-renewing public TLS/SSL certificates for ALB, CloudFront (`us-east-1`), and API Gateway.
3. **The Audit & Threat Detection Triad:**
   - **CloudTrail:** Records *who called which AWS API, when, and from what IP* (management events enabled by default for 90 days; create a Trail to S3 for long-term retention).
   - **AWS Config:** Records *how resources were configured and how configs changed over time* (e.g., flags if an S3 bucket becomes public).
   - **Amazon GuardDuty:** Continuous threat detection analysing CloudTrail, VPC Flow Logs, and DNS logs for compromised keys or crypto-mining.

> **Diagram:** `c17-kms-envelope` — Envelope Encryption Uses KMS to Protect a Data Key That Encrypts Large Files Locally. GenerateDataKey returns a plaintext key to encrypt Kitepost's manifest and an encrypted key stored alongside the ciphertext.

> **Analogy** 🎬
>
> **Picture it — locking a suitcase, then locking the suitcase key in a vault**
>
> Instead of shipping a 5 GB suitcase to the bank vault (KMS), you lock the suitcase with a cheap padlock (Data Key) and lock only that tiny padlock key with the vault's master key.

> **Interactive animation:** `c17-envelope-encrypt`

#### When to Use It & How to Approach Problems with It

1. **Always check both IAM policy and KMS Key Policy:** Unlike most AWS services, a KMS Customer Managed Key does *not* trust IAM policies unless its **Key Policy** explicitly delegates to the account root.
2. **Cache fetched secrets in memory** inside Lambda/ECS (with TTL) instead of calling Secrets Manager on every HTTP request — saves latency and API cost.

```javascript
// Envelope encryption flow check: direct KMS vs GenerateDataKey
function encryptionStrategy(payloadBytes) {
    return payloadBytes <= 4096
        ? "KMS Encrypt directly (<= 4 KB)"
        : "KMS GenerateDataKey + local AES-256-GCM (Envelope Encryption)";
}
console.log("256 B token:", encryptionStrategy(256));       // 256 B token: KMS Encrypt directly (<= 4 KB)
console.log("5 MB PDF:   ", encryptionStrategy(5_000_000)); // 5 MB PDF:    KMS GenerateDataKey + local AES-256-GCM (Envelope Encryption)
```

- **Strength — Seamless encryption everywhere.** One checkbox enables KMS encryption on S3, EBS, RDS, DynamoDB, SQS, and CloudWatch Logs.
- **Weakness — KMS throttling on high-volume S3.** Calling KMS for every S3 object without **S3 Bucket Keys** can throttle and inflate KMS request charges by 99%.

> **Warning**
>
> Never delete a KMS key without checking what still uses it — once the 7–30 day waiting period ends, all data encrypted under that key is permanently unrecoverable.

Go deeper: [KMS and Envelope Encryption](aws-course.html#24-kms) and [Audit and Threat Detection](aws-course.html#26-audit-threat-detection) in the full course.

### Questions

1. Someone deleted Kitepost's `scan-events` SQS queue at 03:14 UTC. Which service tells Maya *who* deleted it, and which tells her *what attributes* the queue had before deletion?

#### 1. CloudTrail for "Who", AWS Config for "What Changed" **Pick by the question**

1. **CloudTrail** logs the exact `DeleteQueue` API call, IAM principal ARN, timestamp, and source IP.
2. **AWS Config** stores the historical resource configuration timeline (if recorded) showing prior attributes and relationships.

```javascript
const toolByQuestion = {
    whoCalledApi: "CloudTrail",
    whatConfigChanged: "AWS Config",
    isAccountCompromised: "GuardDuty",
    isLatencySpiking: "CloudWatch",
};
console.log(toolByQuestion.whoCalledApi, "+", toolByQuestion.whatConfigChanged);
// CloudTrail + AWS Config
```

---

<a id="18-private-hybrid-networking"></a>

## 18. Private Networking & Hybrid Connectivity

### Theory

- **Gateway Endpoint** `Free route to S3 & DynamoDB` <!-- great -->
- **Interface Endpoint** `PrivateLink ENI ($0.01/AZ-hr + $0.01/GB)` <!-- ok -->
- **VPC Peering** `1-to-1, non-transitive, no CIDR overlap` <!-- good -->
- **Transit Gateway** `Hub-and-spoke for many VPCs & VPNs` <!-- great -->

Production workloads should rarely send internal AWS traffic or database calls across the public internet or pay NAT Gateway fees. AWS provides private endpoints for AWS services and dedicated hubs for connecting VPCs and on-premises data centres.

1. **VPC Endpoints (Keep AWS Traffic Off the Internet):**
   - **Gateway Endpoint (Free):** Adds a prefix-list entry in your private route table for **S3** and **DynamoDB** only. Zero hourly fee, zero per-GB fee — always create these in every VPC.
   - **Interface Endpoint (AWS PrivateLink):** Places a private Elastic Network Interface (ENI) inside your subnets for ~100+ other AWS services (SQS, Secrets Manager, ECR, STS, Bedrock) or your own private SaaS services (`$0.01/AZ-hr + $0.01/GB`).
2. **Connecting Multiple VPCs:**
   - **VPC Peering:** Direct 1-to-1 private link between two VPCs (even across accounts or Regions). **Non-transitive** (if A peers with B and B peers with C, A cannot reach C) and requires non-overlapping CIDRs.
   - **AWS Transit Gateway:** Regional cloud router connecting dozens or hundreds of VPCs, Site-to-Site VPNs, and Direct Connect links in a clean hub-and-spoke topology.
3. **Hybrid Cloud (On-Premises to AWS):**
   - **Site-to-Site VPN:** Encrypted IPsec tunnel over the public internet — sets up in minutes, low cost, variable internet latency.
   - **AWS Direct Connect (DX):** Dedicated private physical fibre (1 Gbps–100 Gbps) to an AWS DX location — consistent latency and lower egress cost, takes weeks to provision (add a VPN backup for resilience).

> **Diagram:** `c18-private-networking` — Gateway Endpoints Route S3/DynamoDB for Free While Transit Gateway Connects Many VPCs and Depots. Private subnets reach S3 via a free Gateway Endpoint, Secrets Manager via PrivateLink, and Kitepost's on-prem depot via Transit Gateway + VPN/DX.

> **Analogy** 🎬
>
> **Picture it — a private underground tunnel vs a toll highway**
>
> Going through a NAT Gateway to S3 is driving out onto the public toll highway just to visit the warehouse next door. A Gateway Endpoint is a free private hallway connecting the two buildings directly.

> **Interactive animation:** `c18-endpoint-vs-nat`

#### When to Use It & How to Approach Problems with It

1. **Always create S3 and DynamoDB Gateway Endpoints** on day one — they are free and immediately cut NAT Gateway data charges.
2. **Use VPC Peering** for 2–3 VPCs; switch to **Transit Gateway** once you have 4+ VPCs or need shared VPN/Direct Connect routing.

```javascript
// Count peering links needed for full mesh (n*(n-1)/2) vs Transit Gateway attachments (n)
function meshPeeringLinks(vpcs) { return (vpcs * (vpcs - 1)) / 2; }
console.log("3 VPCs  -> Peering:", meshPeeringLinks(3), "vs TGW:", 3);   // 3 VPCs  -> Peering: 3 vs TGW: 3
console.log("10 VPCs -> Peering:", meshPeeringLinks(10), "vs TGW:", 10); // 10 VPCs -> Peering: 45 vs TGW: 10
```

- **Strength — Private traffic with lower egress cost.** Keeps sensitive traffic entirely on the AWS backbone.
- **Weakness — Non-overlapping CIDRs require planning.** If two acquired companies both picked `10.0.0.0/16`, VPC Peering fails — use **PrivateLink** to expose individual services privately despite overlapping CIDRs.

> **Warning**
>
> Interface Endpoints cost `$0.01/AZ-hour` (`~$22/month` across 3 AZs per service). Creating 15 endpoints in a small dev VPC can cost more than a single NAT Gateway!

Go deeper: [Private Access: VPC Endpoints and PrivateLink](aws-course.html#28-vpc-endpoints) and [Connecting Networks](aws-course.html#29-connecting-networks) in the full course.

### Questions

1. Kitepost acquires a partner company whose VPC uses the exact same `10.0.0.0/16` CIDR block. Kitepost's app needs to call one REST API inside the partner's VPC privately. Should Maya use VPC Peering or AWS PrivateLink?

#### 1. Use AWS PrivateLink (Interface Endpoint) **Works with overlapping CIDRs**

1. VPC Peering and standard Transit Gateway routing fail when both VPCs have identical `10.0.0.0/16` CIDRs.
2. The partner exposes their API behind an NLB as an **Endpoint Service**, and Kitepost creates an **Interface VPC Endpoint** — traffic flows privately on one IP with zero CIDR conflict.

```javascript
const canPeer = (cidrA, cidrB) => cidrA !== cidrB;
console.log("Can peer overlapping 10.0.0.0/16?", canPeer("10.0.0.0/16", "10.0.0.0/16"));
// Can peer overlapping 10.0.0.0/16? false
```

---

<a id="19-api-gateway-waf"></a>

## 19. Edge Security & API Front Doors (API Gateway, WAF, Shield)

### Theory

- **HTTP API vs REST API** `$1.00/M vs $3.50/M requests` <!-- great -->
- **Integration timeout** `29–30 s max` <!-- ok -->
- **AWS WAF** `L7 rules (SQLi, XSS, rate limits)` <!-- great -->
- **AWS Shield** `Standard (free L3/L4 DDoS) / Advanced` <!-- good -->

Exposing APIs to the public internet requires throttling, authentication, and Layer 7 attack filtering before malicious traffic ever hits your Lambda functions or EC2 servers.

1. **Amazon API Gateway:** Managed HTTPS front door for Lambda, HTTP backends, or AWS services.
   - **HTTP API (`$1.00/M`):** Lower latency, 70% cheaper, native JWT/OIDC (Cognito) auth — default choice for modern serverless APIs.
   - **REST API (`$3.50/M`):** Needed when you require **API keys & usage plans**, **request validation/mapping**, **response caching**, **private VPC-only endpoints**, or direct **AWS WAF** attachment.
   - **Hard limit:** Integration timeout is **29 s** (REST default) / **30 s** (HTTP max) and payload limit is **10 MB**. Long jobs must return `202 Accepted` and run asynchronously via SQS or Step Functions.
2. **Amazon Cognito:** Managed user directory (**User Pools** for sign-up/sign-in, MFA, OAuth2/JWT tokens) and **Identity Pools** (exchanging tokens for temporary AWS STS credentials).
3. **AWS WAF (Web Application Firewall):** Attaches to CloudFront, ALB, or API Gateway REST APIs to block SQL injection, XSS, bad bots, geo-blocked countries, and **rate-based IP floods** (e.g., >1,000 requests per 5 minutes).
4. **AWS Shield & Global Accelerator:** **Shield Standard** is automatically on and free for every AWS customer, absorbing volumetric L3/L4 DDoS floods. **AWS Global Accelerator** gives two static Anycast IPs that route TCP/UDP traffic onto the AWS global backbone at the nearest edge for fast, deterministic multi-Region failover.

> **Diagram:** `c19-edge-defense` — Shield, WAF, and API Gateway Filter Attacks Before Requests Reach Compute. Traffic enters through Shield Standard (L3/L4 DDoS) and WAF (L7 rate/SQLi rules), authenticates via Cognito JWT at API Gateway, and invokes Lambda cleanly.

> **Analogy** 🎬
>
> **Picture it — airport perimeter fence, security checkpoint, and boarding gate**
>
> Shield is the perimeter fence stopping crowds from rushing the tarmac; WAF is the X-ray scanner rejecting bad payloads; API Gateway + Cognito is the boarding gate checking your ticket before letting you onto the plane.

> **Interactive animation:** `c19-waf-api-flow`

#### When to Use It & How to Approach Problems with It

1. **Default to HTTP API** for simple Lambda JSON APIs; pick **REST API** only when you need WAF directly on the gateway, usage plans, or caching (or put CloudFront + WAF in front of an HTTP API).
2. **Enable throttling limits on API Gateway** so a buggy client script cannot spin up 1,000 Lambda executions and burn your budget.

```javascript
// Cost comparison for 50M monthly Kitepost tracking API calls: HTTP API vs REST API
const millions = 50;
console.log(`HTTP API: $${(millions * 1.00).toFixed(2)}/mo`);  // HTTP API: $50.00/mo
console.log(`REST API: $${(millions * 3.50).toFixed(2)}/mo`);  // REST API: $175.00/mo
```

- **Strength — Offloads auth, rate limiting, and DDoS defense to managed edge services.**
- **Weakness — 29–30 s integration timeout.** Any synchronous backend call over 30 s returns `504 Gateway Timeout`.

> **Warning**
>
> A `502 Bad Gateway` from API Gateway with Lambda proxy integration almost always means your Lambda threw an uncaught error or returned JSON missing `{ statusCode, body }`.

Go deeper: [API Gateway](aws-course.html#41-api-gateway) and [Protecting the Edge: WAF, Shield and Global Accelerator](aws-course.html#33-waf-shield) in the full course.

### Questions

1. A scraper floods Kitepost's public tracking endpoint with 20,000 requests/minute from a handful of IPs, spiking Lambda bills. What is the fastest way to stop it at the edge?

#### 1. Add an AWS WAF Rate-Based Rule on CloudFront / API Gateway **Block at the edge**

1. Attach an **AWS WAF Web ACL** with a rate-based rule (e.g., block IPs exceeding 500 requests per 5 minutes).
2. Requests are rejected with `403 Forbidden` at the edge before invoking Lambda or hitting DynamoDB.

```javascript
function wafCheck(reqPer5Min, limit = 500) {
    return reqPer5Min > limit ? "403 BLOCK (Rate Limit)" : "200 ALLOW";
}
console.log("Normal shopper (12):", wafCheck(12));      // Normal shopper (12): 200 ALLOW
console.log("Scraper (20000):    ", wafCheck(20000));   // Scraper (20000):     403 BLOCK (Rate Limit)
```

---

<a id="unit-5"></a>

## Unit 5 — Modern Compute, Data & Event Architectures

Going deeper on containers, Lambda internals, high-scale S3 and DynamoDB, caching, event/streaming backbones, analytics data lakes, and generative AI with Bedrock.

---

<a id="20-containers-ecs-eks"></a>

## 20. Containers on AWS: ECR, ECS, Fargate & EKS

### Theory

- **Image registry** `Amazon ECR (private Docker/OCI)` <!-- great -->
- **ECS + Fargate** `Serverless containers, zero EC2 to patch` <!-- great -->
- **EKS control plane** `$0.10/cluster-hr ($0.60 extended)` <!-- ok -->
- **Task IAM** `Task Role (app) vs Execution Role (pull)` <!-- great -->

Containers package your application and its exact runtime dependencies into an immutable OCI/Docker image. AWS stores images in **Amazon ECR (Elastic Container Registry)** and runs them with two orchestrators: **Amazon ECS** (AWS-native, simple) and **Amazon EKS** (managed upstream Kubernetes).

1. **ECS on Fargate vs ECS on EC2:**
   - **Fargate (Serverless Containers):** You define CPU/RAM in a **Task Definition** (e.g., 0.5 vCPU, 1 GB RAM), and AWS runs each task on isolated infrastructure with zero EC2 hosts to patch or bin-pack. Pay per vCPU-hour (`$0.04048` x86 / `$0.03238` arm64) and GB-hour.
   - **ECS on EC2:** You manage an EC2 Auto Scaling Group of container hosts — cheaper at large steady scale or when you need GPUs, but you own host patching and capacity planning.
2. **Two IAM Roles on ECS:** The **Task Execution Role** lets the ECS agent pull images from ECR and push logs to CloudWatch. The **Task Role** is what *your application code* uses to call S3 or DynamoDB.
3. **Amazon EKS (Kubernetes):** Managed Kubernetes control plane (`$0.10/hr`, `$73/mo` per cluster) with worker nodes on EC2, Karpenter/Auto Mode, or Fargate. Pick EKS when your org already standardises on Kubernetes tooling (Helm, ArgoCD, multi-cloud portability); pick **ECS on Fargate** when you want the simplest AWS-native container platform.

> **Diagram:** `c20-ecs-fargate` — ECR Stores Images While ECS on Fargate Runs Isolated Tasks Behind an ALB Across Zones. An ALB routes traffic to Fargate tasks in private subnets; the Execution Role pulls images from ECR and the Task Role grants DynamoDB access.

> **Analogy** 🎬
>
> **Picture it — shipping containers on a managed cargo ship**
>
> ECR is the container yard; ECS Fargate is booking space per container without owning or maintaining the ship; EKS is bringing your own Kubernetes captain and crew conventions.

> **Interactive animation:** `c20-ecs-rolling-deploy`

#### When to Use It & How to Approach Problems with It

1. **Choose Compute in 10 Seconds:** Short event-driven bursts (<30 min) → **Lambda**. Long-running web services/workers packaged as containers → **ECS on Fargate**. Existing Kubernetes ecosystem → **EKS**. Legacy OS/custom kernel/special hardware → **EC2**.
2. **Always set `healthCheckGracePeriodSeconds`** on an ECS Service behind an ALB (default is `0`!), or the ALB kills slow-starting containers in an endless restart loop.

```javascript
// Compute selector helper for Kitepost workloads
function pickCompute({ eventDriven, maxMinutes, hasK8sTeam, needsCustomOs }) {
    if (needsCustomOs) return "EC2 + Auto Scaling";
    if (eventDriven && maxMinutes <= 30) return "AWS Lambda";
    if (hasK8sTeam) return "Amazon EKS";
    return "Amazon ECS on Fargate";
}
console.log("Scan worker:", pickCompute({ eventDriven: true, maxMinutes: 1, hasK8sTeam: false, needsCustomOs: false }));
// Scan worker: AWS Lambda
console.log("Portal API: ", pickCompute({ eventDriven: false, maxMinutes: 999, hasK8sTeam: false, needsCustomOs: false }));
// Portal API:  Amazon ECS on Fargate
```

- **Strength — Fargate removes host patching and cluster bin-packing.** Ideal middle ground between Lambda's limits and raw EC2 management.
- **Weakness — EKS adds Kubernetes operational overhead.** Upgrading Kubernetes versions every year (or paying `$0.60/hr` extended support) is real work.

> **Warning**
>
> When an ECS Fargate task stops immediately on launch, inspect `stopCode` and `stoppedReason` (`aws ecs describe-tasks`) — 9 times out of 10 it is a missing NAT/ECR VPC endpoint or missing Execution Role permission.

Go deeper: [Containers: ECR, ECS and Fargate](aws-course.html#37-ecs-fargate) and [Kubernetes on AWS: EKS](aws-course.html#38-eks) in the full course.

### Questions

1. Kitepost has a 4-person platform team migrating 3 Node.js microservices to containers. They have no Kubernetes experience. Should Maya choose ECS on Fargate or EKS?

#### 1. Choose ECS on Fargate **Lowest operational overhead**

1. ECS has zero cluster control-plane fee, native ALB/IAM/CloudWatch integration, and no annual Kubernetes version-upgrade burden.
2. Pair it with Fargate (`arm64` Graviton) for ~20% savings and zero EC2 patching.

```javascript
const eksControlPlaneMonthly = 0.10 * 730;
console.log(`EKS control plane alone: $${eksControlPlaneMonthly.toFixed(2)}/mo vs ECS: $0.00/mo`);
// EKS control plane alone: $73.00/mo vs ECS: $0.00/mo
```

---

<a id="21-lambda-internals"></a>

## 21. Lambda Internals: Cold Starts, Concurrency & Failure Handling

### Theory

- **Cold start** `Init microVM + runtime + handler code` <!-- ok -->
- **Reserved concurrency** `Caps & guarantees share (free)` <!-- great -->
- **Provisioned concurrency** `Pre-warmed environments (billed)` <!-- good -->
- **SQS partial failure** `ReportBatchItemFailures` <!-- great -->

To run Lambda reliably at high scale, you need to understand its execution lifecycle, how concurrency limits interact, and how each trigger retries failed events.

1. **Cold Starts vs Warm Reuse:** When a request arrives with no idle microVM, Lambda runs **Init** (download code, start runtime, execute top-level imports/DB clients) before **Invoke** — that latency spike is a **cold start**. Keep SDK clients and parsed config *outside* `handler()` so warm invocations reuse them in milliseconds. For strict low-latency APIs, use **Provisioned Concurrency** (pre-warmed, billed continuously) or **SnapStart** (snapshots pre-initialised state for Java/Python/.NET).
2. **Reserved vs Provisioned Concurrency:**
   - **Reserved Concurrency (Free):** Carves a guaranteed slice out of your account's 1,000-concurrency Region pool *and* acts as a hard ceiling (protecting a downstream RDS DB or stopping a runaway loop). Setting it to `0` acts as an instant kill switch.
   - **Provisioned Concurrency (Billed):** Keeps `N` execution environments pre-initialised to eliminate cold starts.
3. **Failure Handling by Trigger:**
   - **Async (S3, SNS, EventBridge):** Lambda retries twice automatically; configure **Lambda Destinations** (OnFailure → SQS/SNS) to capture failed events with error context.
   - **SQS Event Source Mapping:** If one message in a batch of 10 throws an error, Lambda retries the *entire* batch unless you enable **`ReportBatchItemFailures`** and return `{ batchItemFailures: [{ itemIdentifier }] }`.

> **Diagram:** `c21-lambda-lifecycle` — Cold Starts Run Init Once; Warm Invocations Jump Straight to Handler Reuse. Top-level SDK clients initialise during Init and stay warm across subsequent invocations; failed SQS items return via ReportBatchItemFailures.

> **Analogy** 🎬
>
> **Picture it — heating a coffee machine once vs brewing every cup**
>
> A cold start is turning on and warming the espresso machine (Init). Once warm, each cup (Invoke) pours in seconds. Provisioned Concurrency keeps the machine warm before the morning rush arrives.

> **Interactive animation:** `c21-partial-batch`

#### When to Use It & How to Approach Problems with It

1. **Always enable `ReportBatchItemFailures` on SQS-triggered Lambdas** so 1 bad message never forces 9 good messages to be reprocessed.
2. **Keep bundles lean** (tree-shake with esbuild, import only `@aws-sdk/client-dynamodb`, never the entire v2 SDK) to cut cold starts in half.

```javascript
// Lambda SQS handler returning only failed message IDs (ReportBatchItemFailures)
const saved = [];
function saveParcel(body) {
    if (!body.parcelId) throw new Error("missing parcelId");
    saved.push(body.parcelId);
}
function handler(event) {
    const batchItemFailures = [];
    for (const rec of event.Records) {
        try {
            saveParcel(JSON.parse(rec.body));
        } catch {
            batchItemFailures.push({ itemIdentifier: rec.messageId });
        }
    }
    return { batchItemFailures };
}
const out = handler({
    Records: [
        { messageId: "m-1", body: '{"parcelId":"KP-7F3K9Q"}' },
        { messageId: "m-2", body: "{}" },
    ],
});
console.log(JSON.stringify(out), "saved:", saved.join(","));
// {"batchItemFailures":[{"itemIdentifier":"m-2"}]} saved: KP-7F3K9Q
```

- **Strength — Granular concurrency control and zero-waste batch retries.**
- **Weakness — Reserved concurrency shrinks the shared unreserved pool.** Reserving 900 on one function leaves only 100 for every other function in the Region.

> **Warning**
>
> Returning `{ batchItemFailures }` does nothing unless `FunctionResponseTypes: ["ReportBatchItemFailures"]` is enabled on the Event Source Mapping!

Go deeper: [Lambda Execution, Cold Starts and Concurrency](aws-course.html#39-lambda-execution) and [Lambda Event Sources](aws-course.html#40-lambda-events) in the full course.

### Questions

1. Kitepost's `label-maker` function is a background worker that spikes during peak season and throttles the customer-facing `get-parcel` API by consuming all 1,000 Regional concurrent executions. How do you isolate them?

#### 1. Cap `label-maker` With Reserved Concurrency **Protect the shared pool**

1. Set **Reserved Concurrency** on `label-maker` to `100` (or reserve `300` for `get-parcel`).
2. `label-maker` can never consume more than 100 slots, leaving 900 slots safely available for customer-facing APIs.

```javascript
const regionPool = 1000;
const reservedLabelMaker = 100;
console.log("Remaining for get-parcel & others:", regionPool - reservedLabelMaker);
// Remaining for get-parcel & others: 900
```

---

<a id="22-s3-advanced"></a>

## 22. S3 at Scale: Lifecycle, Versioning, Security & Performance

### Theory

- **Prefix throughput** `3,500 writes / 11,000 reads per s` <!-- great -->
- **Encryption** `SSE-S3 (default) or SSE-KMS + Bucket Keys` <!-- great -->
- **Versioning** `Protects against overwrite/delete` <!-- good -->
- **File storage** `EFS (Linux NFS) / FSx (Windows/Lustre)` <!-- ok -->

Once Kitepost stores millions of delivery photos and terabytes of logs in S3, controlling storage costs, enforcing encryption, and avoiding subtle access bugs becomes critical.

1. **Versioning & Lifecycle Rules:** Enabling **Versioning** keeps previous versions of every object (deleting only adds a *delete marker*). Pair it with **Lifecycle Rules** to automatically transition objects after 30 days to `Standard-IA` or `Glacier`, expire noncurrent versions after 90 days, and **abort incomplete multipart uploads** after 7 days (unfinished parts silently bill you forever!).
2. **S3 Security & Bucket Policies:** Always attach an explicit-deny Bucket Policy enforcing **HTTPS only** (`aws:SecureTransport: false`). Default encryption is `SSE-S3` (AES-256, free). If compliance requires KMS (`SSE-KMS`), enable **S3 Bucket Keys** to reduce KMS API costs by up to 99%. Use **S3 Object Lock** (WORM) for regulatory compliance where even root cannot delete records early.
3. **Performance & Events:** S3 automatically partitions prefixes to sustain at least **3,500 PUT/DELETE** and **11,000 GET/HEAD** requests per second per prefix. If you hit `503 Slow Down`, back off and let S3 split the prefix. Use **S3 Event Notifications** (to SQS, SNS, Lambda, or EventBridge) to trigger thumbnails or virus scans on upload.
4. **When You Need a Real Filesystem (EFS & FSx):** S3 is object storage, not POSIX. If multiple EC2/ECS containers must mount the same shared Linux folder simultaneously across AZs, use **Amazon EFS (NFS)**. For Windows SMB shares or high-performance HPC/ML workloads, use **Amazon FSx** (Windows File Server, Lustre, NetApp ONTAP).

> **Diagram:** `c22-s3-lifecycle` — Lifecycle Rules Automatically Move Aging Objects to Cheaper Tiers and Clean Up Orphaned Parts. Delivery photos start in S3 Standard, move to Standard-IA at 30 days, Glacier Deep Archive at 180 days, and expire after 7 years.

> **Analogy** 🎬
>
> **Picture it — desk tray, filing cabinet, and off-site archive boxes**
>
> Lifecycle rules are an office clerk who moves papers from your desk (Standard) to the hallway cabinet (IA) after a month and to cheap basement boxes (Glacier) after six months — automatically.

> **Interactive animation:** `c22-s3-storage-tiers`

#### When to Use It & How to Approach Problems with It

1. **Always add an "Abort Incomplete Multipart Upload after 7 days" rule** to every production bucket.
2. **Choose storage by interface:** Objects/HTTP/backups → **S3**. Block disk for 1 EC2 → **EBS**. Shared Linux NFS across many containers → **EFS**.

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "EnforceHTTPS",
      "Effect": "Deny",
      "Principal": "*",
      "Action": "s3:*",
      "Resource": [
        "arn:aws:s3:::kitepost-pod-photos-123456789012",
        "arn:aws:s3:::kitepost-pod-photos-123456789012/*"
      ],
      "Condition": { "Bool": { "aws:SecureTransport": "false" } }
    }
  ]
}
```

- **Strength — Set-and-forget cost automation and immutable compliance (Object Lock).**
- **Weakness — Minimum storage durations and retrieval fees.** Moving tiny objects (<128 KB) or deleting Glacier Deep Archive objects before 180 days triggers early-deletion charges.

> **Warning**
>
> If an IAM caller lacks `s3:ListBucket` on a bucket, requesting a **missing** object key returns `403 Access Denied` instead of `404 Not Found` — check the key spelling before blaming IAM!

Go deeper: [S3 Data Management](aws-course.html#44-s3-data-management) and [S3 Security](aws-course.html#45-s3-security) in the full course.

### Questions

1. Kitepost's `pod-photos` bucket has Versioning enabled. Priya notices the storage bill keeps rising even though old photos are deleted every month. Why?

#### 1. Add a Lifecycle Rule to Expire Noncurrent Versions **Deletes only add markers**

1. In a versioned bucket, `DeleteObject` inserts a **delete marker** and keeps every previous version billed as a *noncurrent version*.
2. Add a Lifecycle Rule with `NoncurrentVersionExpiration` (e.g., 30 days) and `ExpiredObjectDeleteMarker: true`.

```javascript
// Versioned bucket: deleting current version leaves older versions billed
const versions = [
    { id: "v3", current: true, deleteMarker: true, sizeMb: 0 },
    { id: "v2", current: false, sizeMb: 4.2 },
    { id: "v1", current: false, sizeMb: 4.0 },
];
const billedMb = versions.reduce((sum, v) => sum + v.sizeMb, 0);
console.log("Still billed after delete:", billedMb.toFixed(1), "MB");
// Still billed after delete: 8.2 MB
```

---

<a id="23-dynamodb-caching"></a>

## 23. DynamoDB Deep Dive & Caching with ElastiCache

### Theory

- **GSI vs LSI** `GSI = any PK, add anytime; LSI = same PK, create-only` <!-- great -->
- **DynamoDB Streams** `Ordered change feed -> Lambda` <!-- great -->
- **TTL** `Free automatic item expiry` <!-- good -->
- **ElastiCache** `Sub-ms Valkey/Redis cache-aside` <!-- great -->

Scaling read-heavy and write-heavy systems on AWS means indexing DynamoDB cleanly for multiple access patterns and offloading hot repeated reads into an in-memory cache.

1. **Secondary Indexes (GSI vs LSI):**
   - **Global Secondary Index (GSI):** Can have a completely different Partition Key and Sort Key (e.g., query parcels by `merchantId` + `createdAt`), can be added/deleted anytime, and is **eventually consistent**.
   - **Local Secondary Index (LSI):** Same Partition Key, alternate Sort Key, supports strong consistency, **must be defined at table creation**, and caps each partition key collection at 10 GB.
2. **DynamoDB Power Features:**
   - **Transactions (`TransactWriteItems`):** Atomic all-or-nothing ACID updates across up to **100 items** (costs 2x WCUs).
   - **DynamoDB Streams:** Ordered, 24-hour log of every insert/update/delete — trigger Lambda to update search indexes or send notifications without dual-writes.
   - **TTL (Time to Live):** Automatically deletes expired session items for **free** (zero WCU cost).
   - **Global Tables:** Active-active multi-Region replication with sub-second sync.
3. **Amazon ElastiCache (Valkey / Redis OSS / Memcached):** In-memory microsecond/sub-millisecond key-value store inside your VPC. Use **Valkey** (open-source Redis fork, lower cost on AWS) for **Cache-Aside** (check cache → on miss, read RDS/DynamoDB and populate cache with TTL), session stores, leaderboards, and distributed rate limiters.

> **Diagram:** `c23-cache-aside` — Cache-Aside Checks ElastiCache First and Only Hits the Database on a Miss. Tracking API checks Valkey first; cache hits return in <1 ms, while misses read DynamoDB and populate Valkey with a 60 s TTL.

> **Analogy** 🎬
>
> **Picture it — sticky notes on your monitor vs walking to the archive room**
>
> ElastiCache is the sticky note on your monitor for the 50 tracking numbers everyone is refreshing right now; DynamoDB/RDS is the full ledger in the back room.

> **Interactive animation:** `c23-cache-aside-flow`

#### When to Use It & How to Approach Problems with It

1. **Use a GSI** whenever a second query pattern needs a different lookup key; **project only needed attributes** (`KEYS_ONLY` or `INCLUDE`) to cut GSI storage and write cost.
2. **Prevent Cache Stampedes:** When a hot cached key expires and 500 requests miss simultaneously, add **jitter** to TTLs (`60s + random(0..10s)`) or use request coalescing/locking.

```javascript
// Cache-Aside pattern with TTL check
const cache = new Map();
const db = { "KP-7F3K9Q": { status: "IN_TRANSIT" } };
let dbReads = 0;

function getParcel(id) {
    if (cache.has(id)) return { source: "cache", data: cache.get(id) };
    dbReads += 1;
    const row = db[id];
    cache.set(id, row);
    return { source: "db", data: row };
}
console.log(getParcel("KP-7F3K9Q").source, "dbReads:", dbReads);  // db dbReads: 1
console.log(getParcel("KP-7F3K9Q").source, "dbReads:", dbReads);  // cache dbReads: 1
```

- **Strength — Sub-millisecond reads and effortless secondary access patterns.**
- **Weakness — Cache invalidation and stale reads.** Cached data can be stale up to its TTL; never cache balances or inventory counts that require strict real-time accuracy without explicit invalidation.

> **Warning**
>
> An under-provisioned DynamoDB GSI can **throttle writes on the base table** because every base-table write must also propagate to the GSI.

Go deeper: [DynamoDB Data Modelling and Indexes](aws-course.html#50-dynamodb-modelling) and [Caching with ElastiCache](aws-course.html#53-elasticache) in the full course.

### Questions

1. Kitepost's `Parcels` table has `PK = parcelId`. Now the merchant portal needs "list all parcels for `merchantId = M-1042` sorted by `createdAt`". Should Tomas run a `Scan` with a `FilterExpression` or add a GSI?

#### 1. Add a Global Secondary Index (`PK = merchantId, SK = createdAt`) **O(1) partition query**

1. A `Scan` reads every parcel from every merchant and bills full table RCUs on every page load.
2. Creating a **GSI** with `PK = merchantId` and `SK = createdAt` lets the portal run a fast, targeted `Query` touching only `M-1042`'s parcels.

```javascript
// Compare items read: full-table Scan vs GSI Query for 1 merchant
const totalParcels = 5_000_000;
const merchantParcels = 120;
console.log(`Scan reads: ${totalParcels} items vs GSI Query reads: ${merchantParcels} items`);
// Scan reads: 5000000 items vs GSI Query reads: 120 items
```

---

<a id="24-events-workflows-streaming"></a>

## 24. Event-Driven & Streaming Architectures (EventBridge, Step Functions, Kinesis)

### Theory

- **EventBridge** `Content-based event router (up to 5 targets/rule)` <!-- great -->
- **Step Functions** `Visual state machines (256 KiB payload)` <!-- great -->
- **Kinesis Data Streams** `1 MB/s or 1,000 rec/s per shard` <!-- good -->
- **Firehose** `Zero-admin delivery to S3/Redshift/OpenSearch` <!-- great -->

Beyond simple queues ([topic 12](#12-sqs-sns)), AWS offers three specialised integration services for routing complex domain events, orchestrating multi-step business workflows, and ingesting high-velocity real-time streams.

1. **Amazon EventBridge:** A serverless event bus that routes JSON events by **content-based rules** (e.g., match `detail.status == "DELAYED"` AND `detail.priority == "EXPRESS"`) to up to 5 targets (Lambda, SQS, Step Functions, API Destinations). Includes **EventBridge Scheduler** (millions of one-time or cron schedules) and **EventBridge Pipes** (point-to-point source → filter → enrich → target without glue Lambdas).
2. **AWS Step Functions:** Orchestrates multi-step workflows with built-in retries, exponential backoff, parallel branches, human approval waits, and **Saga compensation** (undoing earlier steps if payment or label creation fails).
   - **Standard Workflows:** Run up to **1 year**, exactly-once execution, full visual audit history (`$0.000025` per state transition).
   - **Express Workflows:** Run up to **5 minutes**, high-volume (>100k/s), cheaper per-execution billing.
3. **Real-Time Streaming (Kinesis vs Firehose vs MSK):**
   - **Kinesis Data Streams:** Ordered, replayable real-time stream (24 hr default retention, up to 365 days) where multiple independent consumers read the same records; each shard accepts **1 MB/s or 1,000 records/s**.
   - **Amazon Data Firehose:** Serverless ingestion pipeline that buffers, converts JSON → Parquet, and delivers directly to S3, Redshift, or OpenSearch with zero shard management.
   - **Amazon MSK:** Managed Apache Kafka when teams already run Kafka ecosystems.

> **Diagram:** `c24-messaging-decision` — Pick the Integration Service by Who Reads and Whether Order or Replay Matters. SQS buffers one worker, SNS fans out to all, EventBridge routes by JSON content, Step Functions coordinates steps, and Kinesis replays ordered streams.

> **Analogy** 🎬
>
> **Picture it — mailroom router, recipe conductor, and conveyor belt**
>
> EventBridge is a smart mailroom sorting letters by envelope contents; Step Functions is a conductor ensuring step 2 runs only after step 1 succeeds (and rolling back if step 3 fails); Kinesis is a moving conveyor belt that multiple inspectors can rewind and replay.

> **Interactive animation:** `c24-step-functions-saga`

#### When to Use It & How to Approach Problems with It

1. **Never write `sleep(3600)` inside a Lambda** to wait for a webhook or timer — use **Step Functions** (`Wait` state or Task Token callback), which bills zero while waiting.
2. **Use Firehose over Kinesis Data Streams** whenever your only goal is landing streaming events into S3/Athena — zero shards to manage.

```javascript
// EventBridge rule matcher: route only delayed express parcels to escalation queue
const rule = { source: "kitepost.scans", status: "DELAYED", priority: "EXPRESS" };
function matches(event) {
    return event.source === rule.source
        && event.detail.status === rule.status
        && event.detail.priority === rule.priority;
}
console.log("Express delayed:", matches({ source: "kitepost.scans", detail: { status: "DELAYED", priority: "EXPRESS" } }));
// Express delayed: true
console.log("Standard delayed:", matches({ source: "kitepost.scans", detail: { status: "DELAYED", priority: "STANDARD" } }));
// Standard delayed: false
```

- **Strength — Decoupled, auditable distributed workflows without custom retry loops.**
- **Weakness — Payload ceilings and shard hotspots.** Step Functions caps state payload at **256 KiB** (pass S3 URIs for large payloads); a hot partition key in Kinesis throttles a single shard.

> **Warning**
>
> Calling a synchronous Lambda inside a loop of 100 steps in Step Functions Standard pays per state transition — use **Express Workflows** or **Distributed Map** for high-volume fan-out.

Go deeper: [EventBridge](aws-course.html#56-eventbridge), [Step Functions](aws-course.html#57-step-functions), and [Streaming](aws-course.html#58-streaming) in the full course.

### Questions

1. Kitepost wants a 3-step shipment workflow: Reserve Inventory → Charge Merchant → Generate Label. If Generate Label fails, it must Refund Merchant and Release Inventory. Should Tomas chain Lambdas via SQS or use Step Functions?

#### 1. Use Step Functions Standard Workflow (Saga Pattern) **Built-in retries & undo**

1. Chaining Lambdas with SQS scatters rollback logic across four codebases with no central view of stuck shipments.
2. **Step Functions** models each step, its `Retry` policy, and its `Catch` compensation branch (`RefundMerchant -> ReleaseInventory`) declaratively with a visual audit trail.

```javascript
// Saga compensation order when step 3 ("GenerateLabel") fails
const completed = ["ReserveInventory", "ChargeMerchant"];
const compensations = [...completed].reverse().map((s) => `Undo(${s})`);
console.log("Rollback order:", compensations.join(" -> "));
// Rollback order: Undo(ChargeMerchant) -> Undo(ReserveInventory)
```

---

<a id="25-analytics-ai"></a>

## 25. Analytics & AI on AWS (Athena, Glue, Redshift, Bedrock)

### Theory

- **Athena pricing** `$5 per TB scanned (compress & partition!)` <!-- great -->
- **Data Lake core** `S3 (Parquet) + Glue Catalog + Athena` <!-- great -->
- **Redshift** `Columnar petabyte SQL data warehouse` <!-- good -->
- **Amazon Bedrock** `Serverless foundation models (Claude, Nova, Llama)` <!-- great -->

Operational databases (RDS, DynamoDB) should never run heavy analytical scans over years of history. AWS separates analytics into a serverless **S3 Data Lake** and provides managed **Generative AI** and **ML** services on top of your data.

1. **The Serverless S3 Data Lake (S3 + Glue + Athena):**
   - Store historical scan logs in **S3** as compressed **Apache Parquet** files partitioned by date (`year=2026/month=12/day=20/`).
   - **AWS Glue** crawls S3 to populate the **Glue Data Catalog** (table schemas) and runs serverless Spark ETL jobs.
   - **Amazon Athena** runs standard SQL directly on S3 with zero servers (`$5/TB scanned`). Converting JSON to columnar Parquet + date partitioning routinely cuts Athena query cost and speed by **90–98%**.
2. **Data Warehousing & Search:** Use **Amazon Redshift** (or Redshift Serverless) for high-concurrency BI dashboards and complex multi-table analytical joins. Use **Amazon OpenSearch Service** for full-text search, autocomplete, and log analytics.
3. **AI on AWS (Bedrock vs SageMaker vs AI Services):**
   - **Amazon Bedrock:** Serverless API to invoke leading foundation models (Anthropic Claude, Amazon Nova, Meta Llama, Mistral) with **Knowledge Bases** (managed RAG over S3), **Guardrails** (PII/topic filtering), and **Agents** — your data is *never* used to train base models.
   - **Amazon SageMaker AI:** End-to-end platform to train, fine-tune, and host your own custom ML models on GPU instances.
   - **Pre-trained AI Services:** Turnkey APIs when you do not need custom models — **Textract** (OCR shipping labels), **Rekognition** (verify delivery photo), **Comprehend** (NLP sentiment), **Transcribe/Polly** (speech).

> **Diagram:** `c25-lake-and-bedrock` — S3 Parquet + Glue + Athena Power Serverless Analytics While Bedrock Adds Managed Generative AI. Historical scans land in partitioned S3 Parquet for cheap Athena SQL, while Kitepost's support assistant queries Bedrock Knowledge Bases privately.

> **Analogy** 🎬
>
> **Picture it — a self-service library vs hiring a specialist researcher**
>
> Athena is paying a librarian only for the exact shelf (partition) they read; Redshift is a dedicated research room for constant team queries; Bedrock is calling an expert consultant over a private phone line without building your own university (SageMaker).

> **Interactive animation:** `c25-athena-partition-scan`

#### When to Use It & How to Approach Problems with It

1. **Always compress to Parquet and partition by date** before running Athena in production.
2. **Pick the highest AI abstraction that solves the task:** Turnkey AI service (Textract) → Bedrock prompt/RAG → Bedrock fine-tuning → SageMaker custom training.

```javascript
// Athena cost savings: 1 TB raw JSON vs 120 GB Parquet partitioned to 1 of 30 days
const rawJsonCost = 1.0 * 5.0;                       // 1 TB * $5/TB
const partitionedParquetTb = (0.12 / 30);            // 4 GB scanned
const optimizedCost = partitionedParquetTb * 5.0;
console.log(`Raw JSON:            $${rawJsonCost.toFixed(2)}`);    // Raw JSON:            $5.00
console.log(`Partitioned Parquet: $${optimizedCost.toFixed(2)}`);  // Partitioned Parquet: $0.02
```

- **Strength — Zero-infrastructure SQL analytics and private, compliant Generative AI.**
- **Weakness — Unpartitioned Athena scans and idle Redshift clusters burn budget quickly.**

> **Warning**
>
> Running `SELECT *` on a 10 TB raw JSON bucket in Athena costs `$50` for a single query — set an **Athena Workgroup per-query data-scanned limit** to prevent accidental runaway queries.

Go deeper: [Analytics: Data Lakes, Athena, Glue, Redshift and OpenSearch](aws-course.html#59-analytics) and [AI on AWS: Bedrock, SageMaker and the AI Services](aws-course.html#60-bedrock-ai) in the full course.

### Questions

1. Kitepost wants a customer-support chatbot that answers questions from 500 internal PDF shipping policies without training a model from scratch or leaking data to public endpoints. Which AWS service fits best?

#### 1. Amazon Bedrock + Knowledge Bases (RAG) **Private, zero GPU ops**

1. Store the 500 PDFs in a private S3 bucket and point **Bedrock Knowledge Bases** at it to chunk, embed, and index them automatically.
2. Invoke a foundation model through Bedrock's IAM-authenticated private API with **Bedrock Guardrails** — zero GPUs to manage and data stays in your Region.

```javascript
const aiChoice = {
    extractLabelText: "Amazon Textract",
    ragOverCompanyPdfs: "Amazon Bedrock + Knowledge Bases",
    trainCustomDeepModel: "Amazon SageMaker AI",
};
console.log(aiChoice.ragOverCompanyPdfs);
// Amazon Bedrock + Knowledge Bases
```

---

<a id="unit-6"></a>

## Unit 6 — IaC, Reliability, Cost Optimisation & Cheat Sheet

Shipping changes safely with code, seeing inside distributed requests, surviving zone and Region disasters, cutting bills without cutting reliability, and revising the entire subject on one Cheat Sheet.

---

<a id="26-iac-cicd"></a>

## 26. Infrastructure as Code & CI/CD (CloudFormation, CDK, SAM)

### Theory

- **CloudFormation** `Declarative YAML/JSON stacks (500 res max)` <!-- great -->
- **AWS CDK** `TypeScript/Python -> CloudFormation` <!-- great -->
- **AWS SAM** `Shorthand for Lambda + API Gateway` <!-- good -->
- **Safe deploys** `Change Sets + Canary / Blue-Green` <!-- great -->

Clicking through the AWS Console works once, then breaks when you need identical `dev`, `staging`, and `prod` environments. **Infrastructure as Code (IaC)** declares your resources in version-controlled files so every change is reviewed in Git and applied repeatably.

1. **AWS CloudFormation:** Native declarative engine (YAML/JSON) that creates, updates, and rolls back groups of resources called **Stacks** (max 500 resources per template). Always preview updates with a **Change Set** — pay close attention to `Replacement: True`, which deletes and recreates a resource (dangerous for databases!). Set `DeletionPolicy: Retain` on stateful databases and S3 buckets.
2. **AWS CDK vs AWS SAM (vs Terraform):**
   - **AWS CDK:** Write infrastructure in real TypeScript, Python, Java, or Go using reusable Constructs with sensible defaults; `cdk synth` compiles down to standard CloudFormation templates.
   - **AWS SAM:** Concise CloudFormation extension (`AWS::Serverless::Function`) built specifically for Lambda + API Gateway + DynamoDB, with `sam local` testing.
   - **Terraform:** Popular multi-cloud IaC alternative using HCL and a state file (usually stored in S3 with native S3 lockfile).
3. **Safe Deployment Strategies:**
   - **Rolling:** Replaces instances in batches — cheap, slower rollback.
   - **Blue/Green:** Spins up a brand-new Green environment beside Blue, tests it, and shifts ALB/Route 53 traffic cleanly — instant rollback, temporary 2x compute cost.
   - **Canary:** Routes 10% of traffic to the new version for 5–10 minutes while watching CloudWatch alarms; auto-rolls back on error spike, otherwise shifts 100%.

> **Diagram:** `c26-iac-cicd` — Git Push Synthesises IaC Into a CloudFormation Change Set and Shifts Traffic Safely via Canary. Developers push CDK/YAML; CI builds, previews a Change Set, and shifts 10% -> 100% traffic while alarms guard against errors.

> **Analogy** 🎬
>
> **Picture it — architectural blueprints and a soft restaurant opening**
>
> CloudFormation is the blueprint that guarantees every depot is wired identically; a Change Set is the inspector's checklist before knocking down a wall; a Canary deploy is serving the new recipe to 10% of tables first.

> **Interactive animation:** `c26-canary-rollout`

#### When to Use It & How to Approach Problems with It

1. **Never edit IaC-managed resources manually in the console** — manual edits cause **Drift** so the next deploy fails or overwrites your fix.
2. **Avoid hardcoding physical resource names** (like `QueueName`) in CloudFormation templates unless required, because fixed names block zero-downtime replacement and second deployments in the same account.

```yaml
AWSTemplateFormatVersion: "2010-09-09"
Description: Kitepost scan queue with dead-letter queue
Resources:
  ScanEventsDlq:
    Type: AWS::SQS::Queue
    Properties:
      MessageRetentionPeriod: 1209600
  ScanEventsQueue:
    Type: AWS::SQS::Queue
    Properties:
      VisibilityTimeout: 60
      ReceiveMessageWaitTimeSeconds: 20
      RedrivePolicy:
        deadLetterTargetArn: !GetAtt ScanEventsDlq.Arn
        maxReceiveCount: 5
```

```bash
# Preview and apply the stack safely through a Change Set
aws cloudformation deploy --template-file queue.yaml --stack-name kitepost-scans
# Waiting for changeset to be created..
# Successfully created/updated stack - kitepost-scans
```

- **Strength — Repeatable, reviewable environments with automatic rollback on failure.**
- **Weakness — Rollback cannot undo schema or data loss.** Dropping a database column or replacing a DB without `DeletionPolicy: Retain` cannot be undone by CloudFormation rollback.

> **Warning**
>
> If a brand-new stack fails and ends in `ROLLBACK_COMPLETE`, you cannot update it — delete the failed stack and create it again.

Go deeper: [CloudFormation: Infrastructure as Code](aws-course.html#61-cloudformation) and [CI/CD and Deployment Strategies](aws-course.html#63-cicd-deployments) in the full course.

### Questions

1. A CloudFormation Change Set on Kitepost's production stack shows `Action: Modify`, `Replacement: True` on `KitepostBillingDB`. What happens if Maya executes it?

#### 1. Stop — `Replacement: True` Deletes the Old Database **Data loss risk**

1. CloudFormation creates a brand-new empty database, switches references, and **deletes** the old database (unless `DeletionPolicy: Snapshot` or `Retain` is set).
2. Always inspect Change Sets for `Replacement: True` on stateful resources and attach `DeletionPolicy: Snapshot` or `Retain` on every production DB and bucket.

```javascript
function safeToAutoDeploy(changes) {
    return !changes.some((c) => c.stateful && c.replacement === true);
}
console.log("Safe?", safeToAutoDeploy([{ resource: "BillingDB", stateful: true, replacement: true }]));
// Safe? false
```

---

<a id="27-observability-ops"></a>

## 27. Observability & Operations (X-Ray, Systems Manager)

### Theory

- **Three pillars** `Metrics + Logs + Traces (X-Ray)` <!-- great -->
- **Zero-SSH shell** `SSM Session Manager (no port 22)` <!-- great -->
- **Patching** `SSM Patch Manager or Immutable AMIs` <!-- good -->
- **Service status** `AWS Health Dashboard` <!-- ok -->

Metrics tell you *something is slow*; logs tell you *what one service printed*; **distributed tracing** shows you *which hop across five services caused the latency*. Meanwhile, **AWS Systems Manager (SSM)** lets you operate EC2 fleets safely without bastion hosts or SSH keys.

1. **AWS X-Ray (Distributed Tracing):** Propagates a trace header (`X-Amzn-Trace-Id`) across API Gateway → Lambda → SQS → DynamoDB and draws a **Service Map** with per-hop latency waterfalls. Use **OpenTelemetry (ADOT)** so your instrumentation stays vendor-neutral.
2. **Embedded Metric Format (EMF):** Instead of paying for high-volume `PutMetricData` API calls from Lambda, print a special JSON log line to stdout — CloudWatch automatically extracts custom metrics asynchronously at zero extra latency.
3. **AWS Systems Manager (SSM):**
   - **Session Manager:** Opens an interactive shell or port-forward tunnel to private EC2 instances over outbound HTTPS through the SSM Agent — **zero inbound port 22, zero bastion host, zero SSH keys**, and every command is logged to CloudTrail/S3.
   - **Patch Manager & Run Command:** Automates OS security patching across tagged fleets (or prefer **immutable infrastructure**: bake a fresh golden AMI and roll the ASG via Instance Refresh).
4. **AWS Health & Trusted Advisor:** **AWS Health** sends account-specific alerts about degraded services or scheduled EC2 hardware retirements; **Trusted Advisor** flags open security groups, idle load balancers, and unencrypted volumes.

> **Diagram:** `c27-xray-ssm` — X-Ray Traces Every Hop Across Services While SSM Session Manager Replaces SSH Bastions. A slow tracking request's trace pinpoints a 420 ms DynamoDB throttle; engineers debug private EC2 hosts via outbound HTTPS SSM Session Manager.

> **Analogy** 🎬
>
> **Picture it — a parcel barcode scan at every depot**
>
> Logs are each depot's local clipboard; X-Ray is the tracking barcode on the box that lets you see it spent 12 ms at intake, 420 ms stuck at customs, and 8 ms at delivery.

> **Interactive animation:** `c27-xray-waterfall`

#### When to Use It & How to Approach Problems with It

1. **Turn on X-Ray active tracing** on API Gateway and Lambda in production (sample ~5% of requests to control cost, plus 100% of errors).
2. **Delete every SSH key pair and bastion host** once SSM Session Manager is configured via an instance profile with `AmazonSSMManagedInstanceCore`.

```javascript
// Find the bottleneck hop in an X-Ray trace segment waterfall
const hops = [
    { service: "API Gateway", ms: 14 },
    { service: "Lambda: get-parcel", ms: 22 },
    { service: "DynamoDB: GetItem", ms: 418 },
];
const slowest = hops.reduce((a, b) => (b.ms > a.ms ? b : a));
console.log(`Bottleneck: ${slowest.service} (${slowest.ms} ms)`);
// Bottleneck: DynamoDB: GetItem (418 ms)
```

- **Strength — Zero-port-22 operations and end-to-end latency visibility.**
- **Weakness — Tracing 100% of high-volume traffic is expensive.** Always use sampling rules (e.g., 1 req/s reservoir + 5% overflow).

> **Warning**
>
> SSM Session Manager requires the private EC2 subnet to reach the SSM endpoints — either via a NAT Gateway or via three SSM Interface VPC Endpoints (`ssm`, `ssmmessages`, `ec2messages`).

Go deeper: [Observability in Depth](aws-course.html#64-observability) and [Operations: Systems Manager](aws-course.html#65-systems-manager) in the full course.

### Questions

1. Kitepost's security audit flags an SSH bastion host in a public subnet with port 22 open to the office VPN. How can Maya remove the bastion completely?

#### 1. Replace Bastion + SSH With SSM Session Manager **Zero inbound ports**

1. Attach `AmazonSSMManagedInstanceCore` to the EC2 instance's IAM role and ensure the SSM Agent is running (pre-installed on Amazon Linux 2023).
2. Remove port 22 from all Security Groups, delete the bastion, and connect with `aws ssm start-session --target <instance-id>`.

```javascript
const sshPortsOpen = 0;
const bastionInstances = 0;
console.log(`Inbound SSH ports: ${sshPortsOpen}, Bastions: ${bastionInstances}`);
// Inbound SSH ports: 0, Bastions: 0
```

---

<a id="28-reliability-dr"></a>

## 28. Reliability, Multi-AZ & Disaster Recovery

### Theory

- **Well-Architected** `6 Pillars (Ops, Sec, Rel, Perf, Cost, Sust)` <!-- great -->
- **RTO vs RPO** `RTO = downtime limit; RPO = data-loss window` <!-- great -->
- **Retries** `Exponential backoff + Full Jitter` <!-- great -->
- **DR spectrum** `Backup -> Pilot Light -> Warm Standby -> Active-Active` <!-- good -->

"Everything fails, all the time." Building reliable systems on AWS means designing for single-instance crashes, full Availability Zone outages, and rare Regional disasters — while matching Disaster Recovery (DR) spend to real business risk.

1. **AWS Well-Architected Framework (6 Pillars):** Operational Excellence, Security, Reliability, Performance Efficiency, Cost Optimisation, and Sustainability. Review architectures against these six trade-offs before launch.
2. **Everyday Resilience Patterns:**
   - **Multi-AZ + Static Stability:** Pre-provision enough headroom across 2–3 AZs so losing one AZ still serves 100% of load *without* needing to launch new EC2 instances during an outage.
   - **Exponential Backoff with Full Jitter:** When an API returns `429` or `503`, wait a random duration up to `min(cap, base * 2^attempt)` so thousands of clients do not retry in lockstep (**retry storm**). Remember AWS SDKs already retry 3 times — never stack retry loops (`3 × 3 = 9` calls).
3. **RTO vs RPO:**
   - **RTO (Recovery Time Objective):** Maximum acceptable downtime after a disaster (looking *forward*).
   - **RPO (Recovery Point Objective):** Maximum acceptable data loss measured in time (looking *back* to last backup/sync).
4. **The 4 Disaster Recovery Strategies (cheapest/slowest → costliest/fastest):**
   - **Backup & Restore** (RTO/RPO hours): Cross-Region S3/RDS snapshots; deploy via IaC on disaster.
   - **Pilot Light** (RTO tens of minutes, RPO minutes): Live replicated database in Region B; compute stays scaled to zero until failover.
   - **Warm Standby** (RTO minutes, RPO seconds–minutes): Scaled-down live copy of the whole stack running in Region B; scale up on failover.
   - **Multi-Site Active-Active** (RTO near-zero, RPO near-zero): Both Regions serve live traffic via Route 53 + DynamoDB Global Tables / Aurora Global Database.

> **Diagram:** `c28-dr-spectrum` — Lowering RTO and RPO Raises Both Cost and Architectural Complexity. The four DR strategies step from Backup & Restore (hours, lowest cost) through Pilot Light and Warm Standby to Multi-Site Active-Active (near-zero downtime, highest cost).

> **Analogy** 🎬
>
> **Picture it — spare tyre vs a second car running in the driveway**
>
> Backup & Restore is keeping parts in the garage; Pilot Light is keeping the engine warm; Warm Standby is a compact backup car idling; Active-Active is driving two full delivery fleets simultaneously.

> **Interactive animation:** `c28-backoff-jitter`

#### When to Use It & How to Approach Problems with It

1. **Test your DR plan regularly** (failover drills and restore rehearsals) — an untested backup or runbook fails during a real outage.
2. **Watch for cross-Region gaps:** AMIs, KMS keys, and Secrets Manager secrets are Regional — replicate them to the recovery Region *before* a disaster.

```javascript
// Exponential backoff with Full Jitter (deterministic seed for reproducible output)
function backoffDelays(attempts, baseMs = 100, capMs = 2000, rand = () => 0.5) {
    const delays = [];
    for (let i = 0; i < attempts; i += 1) {
        const ceiling = Math.min(capMs, baseMs * (2 ** i));
        delays.push(Math.round(rand() * ceiling));
    }
    return delays;
}
console.log("Full jitter waits (ms):", backoffDelays(5).join(", "));
// Full jitter waits (ms): 50, 100, 200, 400, 800
```

- **Strength — Clear engineering trade-off between downtime cost and standby infrastructure cost.**
- **Weakness — Active-Active introduces distributed data conflicts and double operational complexity.** Most businesses are far better served by rock-solid Multi-AZ + Pilot Light.

> **Warning**
>
> A database replica is **not** a backup against logical corruption — if a bug corrupts data in Region A, replication immediately copies the corruption to Region B. Always keep immutable point-in-time snapshots.

Go deeper: [Reliability: Fault Isolation and Multi-AZ Design](aws-course.html#67-reliability) and [Disaster Recovery and Multi-Region Design](aws-course.html#68-disaster-recovery) in the full course.

### Questions

1. Kitepost's finance team requires RTO ≤ 15 minutes and RPO ≤ 5 minutes for its billing system, but does not want to pay for full active-active compute in two Regions all year. Which DR strategy fits?

#### 1. Pilot Light (or Scaled-Down Warm Standby) **Balanced cost & RTO**

1. Keep an asynchronous **Aurora Global Database** or **RDS Cross-Region Read Replica** continuously syncing to `us-west-2` (RPO < 1 minute).
2. Keep CloudFormation/CDK templates and golden AMIs ready in `us-west-2` (Pilot Light) or run minimal 1-instance compute (Warm Standby) to scale up within minutes on failover.

```javascript
const drPick = { rtoMin: 15, rpoMin: 5, strategy: "Pilot Light / Warm Standby" };
console.log(drPick.strategy);  // Pilot Light / Warm Standby
```

---

<a id="29-cost-optimisation"></a>

## 29. Cost Optimisation & Compute Purchasing

### Theory

- **On-Demand** `Pay by second, no commitment` <!-- ok -->
- **Savings Plans** `1- or 3-yr $/hr commit (up to ~66% off)` <!-- great -->
- **Spot Instances** `Up to 90% off, 2-min interruption notice` <!-- great -->
- **Graviton (ARM64)** `~20% cheaper, better perf/watt` <!-- great -->

Cost optimisation on AWS follows a strict order: **eliminate waste first**, **right-size and modernise second**, and **buy commitments last**. Locking in a 3-year Savings Plan on an oversized x86 server just locks in waste.

1. **Compute Purchasing Options:**
   - **On-Demand:** Full flexibility, highest hourly rate — use for spiky or unpredictable bursts.
   - **Compute Savings Plans (1- or 3-year):** Commit to a steady `$/hour` spend across **EC2, Fargate, and Lambda** in any Region, instance family, or OS — up to ~66% discount with maximum flexibility.
   - **EC2 Instance Savings Plans / Reserved Instances:** Deeper discount (~72%) tied to one instance family in one Region (RDS and ElastiCache still use **Reserved Instances**).
   - **Spot Instances:** Unused AWS capacity at up to **90% off**, reclaimable with a **2-minute interruption warning** — ideal for stateless batch jobs, CI runners, and fault-tolerant worker fleets.
2. **The Five Fastest Bill Cuts (No Commitments Required):**
   - **Switch to Graviton (`m7g`, `c7g`, `r7g`, Lambda `arm64`, Fargate `arm64`):** ~20% cheaper for Node.js, Python, Go, Java, and RDS with zero code rewrite.
   - **Add S3 & DynamoDB Gateway Endpoints:** Eliminates `$0.045/GB` NAT Gateway processing fees.
   - **Set S3 Lifecycle & CloudWatch Log Retention:** Stops silent month-over-month storage growth.
   - **Delete Idle Waste:** Unattached EBS volumes, old snapshots, unused Elastic IPs (`$3.65/mo` each), and idle non-prod environments overnight.
   - **Right-Size with AWS Compute Optimizer:** Shrink over-provisioned EC2/EBS/Lambda based on real 14-day utilisation.

> **Diagram:** `c29-compute-mix` — Stack Savings Plans for Steady Baseline, On-Demand for Peaks, and Spot for Interruptible Batch Work. Kitepost buys a 1-year Compute Savings Plan for its 3 always-on portal servers, uses On-Demand for December peak, and runs nightly exports on Spot.

> **Analogy** 🎬
>
> **Picture it — a commuter rail pass plus occasional taxis**
>
> Buy a yearly rail pass (Savings Plan) only for the trips you make every single weekday; pay per ride (On-Demand) for holiday trips; take standby flights (Spot) when a 2-minute reschedule is fine.

> **Interactive animation:** `c29-cost-stack`

#### When to Use It & How to Approach Problems with It

1. **Cover only 70–80% of your steady baseline** with a 1-year Compute Savings Plan so you never pay for unused commitment during quiet months.
2. **Never put a single database or stateful monolith on Spot** — only run stateless, checkpointed, or queue-backed workers on Spot.

```javascript
// Compare annual cost for Kitepost's 3 steady portal servers (x86 On-Demand vs Graviton + 1-yr Savings Plan)
const x86OnDemand = 3 * 0.096 * 8760;          // m7i.large approx
const gravitonOnDemand = 3 * 0.0816 * 8760;    // m7g.large
const graviton1YrSp = gravitonOnDemand * 0.65; // ~35% 1-yr Savings Plan discount
console.log(`x86 On-Demand:      $${x86OnDemand.toFixed(2)}/yr`);       // x86 On-Demand:      $2522.88/yr
console.log(`Graviton On-Demand: $${gravitonOnDemand.toFixed(2)}/yr`);  // Graviton On-Demand: $2144.45/yr
console.log(`Graviton + 1yr SP:  $${graviton1YrSp.toFixed(2)}/yr`);     // Graviton + 1yr SP:  $1393.89/yr
```

- **Strength — Cut production AWS bills by 30–60% without sacrificing uptime.**
- **Weakness — Over-committing on 3-year plans locks in spend even if you later refactor to serverless.**

> **Warning**
>
> Savings Plans and Reserved Instances are **billing discounts only** — they do *not* reserve physical hardware capacity in an AZ (use **On-Demand Capacity Reservations** when guaranteed capacity is required).

Go deeper: [Buying Compute](aws-course.html#35-buying-compute) and [Cost Optimisation in Depth](aws-course.html#69-cost-optimisation) in the full course.

### Questions

1. Kitepost runs a nightly analytics job that reads S3 Parquet files, takes 45 minutes, and automatically resumes from the last processed file if interrupted. Which compute purchasing option saves the most money?

#### 1. Spot Instances (with Multiple Instance Types) **Up to 90% savings**

1. Because the job is checkpointed and tolerant of interruption, **EC2 Spot** (or **Fargate Spot**) cuts compute cost by 70–90%.
2. Diversify across multiple instance families (`m7g.large`, `m6g.large`, `c7g.large`) and AZs to minimise interruption probability.

```javascript
const onDemandJob = 4 * 0.0816 * 0.75;
const spotJob = onDemandJob * 0.25;  // ~75% Spot discount
console.log(`On-Demand: $${onDemandJob.toFixed(3)} vs Spot: $${spotJob.toFixed(3)} per night`);
// On-Demand: $0.245 vs Spot: $0.061 per night
```

---

<a id="30-cheat-sheet"></a>

## 30. Cheat Sheet

### Theory

- **Scope** `All 30 topics on one page` <!-- great -->
- **Prices** `us-east-1 list prices (730 hr/mo)` <!-- ok -->
- **Verified** `AWS Docs Dec 2026` <!-- good -->

Revise the entire AWS Crash Course from this single reference. Every rule, limit, command, and decision below links back to the topic that explains it.

#### The Whole Subject at a Glance

**Basic — Unit 1: Foundations, Identity & Access**

1. [AWS in One Picture](#1-aws-in-one-picture): Every tool sends SigV4-signed HTTPS API calls into 7 service families under the Shared Responsibility Model.
2. [Global Infrastructure](#2-regions-azs-edge): Regions isolate geography, AZs isolate buildings/power, Edge Locations cache near users; deploy across 2+ AZs.
3. [Accounts, Root User, IAM & Credentials](#3-accounts-iam-credentials): Accounts are blast-radius boundaries; lock root with MFA; use IAM Roles (temporary STS credentials), never static keys.

**Basic — Unit 2: Networking & Compute**

4. [VPC Fundamentals](#4-vpc-fundamentals): `/16`–`/28` CIDRs, 5 reserved IPs/subnet; public subnets route to IGW, private subnets reach out via NAT Gateway.
5. [Security Groups & Network ACLs](#5-security-groups-nacls): SGs are stateful ENI allow-only firewalls (chain by SG ID); NACLs are stateless subnet allow/deny lists.
6. [EC2 & EBS](#6-ec2-ebs): Virtual servers (prefer Graviton `m7g`, IMDSv2) with zonal `gp3` EBS disks (3,000 IOPS, 125 MiB/s) backed up via regional S3 snapshots.
7. [ELB & Auto Scaling](#7-elb-auto-scaling): ALB (L7 HTTP) vs NLB (L4 TCP/static IP); pair ASG with `ELB` health checks and target tracking across 2+ AZs.
8. [AWS Lambda Basics](#8-lambda-basics): Serverless microVMs (128 MB–10,240 MB, 1 vCPU at 1,769 MB, 30-min max timeout); pay per request + GB-second.

**Basic — Unit 3: Storage, Databases, Messaging, Edge & Operations**

9. [Amazon S3 Basics](#9-s3-basics): 11-nines object storage, 50 TB max object, strong read-after-write consistency, Block Public Access ON, presigned URLs for direct uploads.
10. [Amazon RDS & Aurora](#10-rds-aurora): Managed SQL; Multi-AZ = synchronous HA failover (not a backup), Read Replicas = async read scaling; Aurora = 6 copies across 3 AZs + Serverless v2.
11. [Amazon DynamoDB Basics](#11-dynamodb-basics): Serverless NoSQL, single-digit ms latency, 400 KB item limit; design PK/SK for `Query` and avoid `Scan`.
12. [SQS & SNS](#12-sqs-sns): SQS queues decouple spikes (1 MiB msg, long polling 20 s, visibility timeout ≥ 6× Lambda, DLQ); SNS fans out to many subscribers.
13. [Route 53 & CloudFront](#13-route53-cloudfront): Use Alias records (not CNAME) at zone apex; serve private S3 buckets globally via CloudFront OAC + `us-east-1` ACM cert.
14. [CloudWatch](#14-cloudwatch): Metrics, Logs (always set retention!), and Alarms (alert on user symptoms & DLQ depth with `notBreaching`).
15. [Pricing, Billing & Budgets](#15-pricing-billing): Ingress free, egress `$0.09/GB`, cross-AZ `$0.01/GB`, NAT `$0.045/hr + $0.045/GB`; enable AWS Budgets + Cost Anomaly Detection day one.

**Advanced — Unit 4: Security, Governance & Advanced Networking**

16. [IAM Policy Evaluation & Organizations](#16-iam-policy-organizations): Explicit Deny always wins; SCPs, RCPs, and Permissions Boundaries are guardrails (never grant); use separate accounts via Organizations + Identity Center.
17. [Encryption, Secrets & Threat Detection](#17-kms-secrets-audit): KMS envelope encryption (>4 KB); Secrets Manager (auto-rotation) vs Parameter Store (free config); CloudTrail (who) / Config (what changed) / GuardDuty (threats).
18. [Private & Hybrid Networking](#18-private-hybrid-networking): Free S3/DynamoDB Gateway Endpoints; PrivateLink Interface Endpoints (works with overlapping CIDRs); Peering (non-transitive) vs Transit Gateway; VPN vs Direct Connect.
19. [API Gateway, WAF & Shield](#19-api-gateway-waf): HTTP API (`$1/M`) vs REST API (`$3.50/M`), 29–30 s timeout; Cognito JWT auth; WAF (L7 rules/rate limits) + Shield Standard (free L3/L4 DDoS).

**Advanced — Unit 5: Modern Compute, Data & Event Architectures**

20. [Containers: ECR, ECS, Fargate & EKS](#20-containers-ecs-eks): ECR images; ECS on Fargate for simple serverless containers (Execution Role vs Task Role); EKS (`$0.10/hr`) for Kubernetes teams.
21. [Lambda Internals](#21-lambda-internals): Reuse SDK clients outside `handler()`; Reserved Concurrency (free cap) vs Provisioned (warm, billed); enable `ReportBatchItemFailures` for SQS.
22. [S3 at Scale & File Storage](#22-s3-advanced): Versioning + Lifecycle (expire noncurrent & abort multipart); HTTPS-only policy; SSE-KMS + Bucket Keys; 3,500 write / 11,000 read/s per prefix; EFS (NFS) / FSx (SMB/Lustre).
23. [DynamoDB Deep Dive & ElastiCache](#23-dynamodb-caching): GSIs (any PK, add anytime) vs LSIs (same PK, create-only); Streams + TTL + Global Tables; ElastiCache Valkey cache-aside with TTL jitter.
24. [EventBridge, Step Functions & Kinesis](#24-events-workflows-streaming): EventBridge content routing & Scheduler; Step Functions workflows & Sagas (256 KiB); Kinesis Streams (1 MB/s/shard, replay) vs Firehose (zero-admin to S3).
25. [Analytics & AI on AWS](#25-analytics-ai): S3 Parquet + partitioning + Glue + Athena (`$5/TB`); Redshift BI warehouse; Bedrock (managed FMs + RAG Knowledge Bases) vs SageMaker custom ML.

**Advanced — Unit 6: IaC, Reliability, Cost Optimisation & Cheat Sheet**

26. [IaC & CI/CD](#26-iac-cicd): CloudFormation Change Sets (watch `Replacement: True`, set `DeletionPolicy: Retain`), CDK vs SAM, Canary and Blue/Green deployments.
27. [Observability & Operations](#27-observability-ops): X-Ray distributed tracing + EMF metrics; SSM Session Manager replaces SSH bastions with zero inbound ports.
28. [Reliability & Disaster Recovery](#28-reliability-dr): Well-Architected 6 pillars; retries with full jitter; RTO vs RPO across Backup → Pilot Light → Warm Standby → Active-Active.
29. [Cost Optimisation](#29-cost-optimisation): Cut waste first (NAT, logs, idle volumes), switch to Graviton (~20% off), then buy 1-yr Compute Savings Plans for steady baseline and Spot for interruptible batch.

#### Syntax, Commands and Templates

1. **Identity & Diagnostics:**
   - `aws sts get-caller-identity` — confirm account and assumed role before any command.
   - `aws ssm start-session --target <instance-id>` — open a shell with zero port 22.
   - `aws logs tail /aws/lambda/<fn> --since 1h --filter-pattern ERROR` — live tail Lambda errors.
2. **Storage, Compute & Stacks:**
   - `aws s3 cp <file> s3://<bucket>/<key>` and `aws s3 presign s3://<bucket>/<key> --expires-in 300`
   - `aws elbv2 describe-target-health --target-group-arn <arn>` — check why ALB returns 503.
   - `aws cloudformation deploy --template-file stack.yaml --stack-name <name>` — deploy via Change Set.
   - `aws sqs start-message-move-task --source-arn <dlq-arn>` — redrive dead-letter messages.

#### Numbers, Defaults and Limits

1. **IAM & STS:** Managed policy `6,144` chars; SCP `10,240` chars; STS session default `1 hr`, max `12 hr` (role chaining `1 hr`); SigV4 clock skew `5 min`.
2. **VPC & Load Balancing:** CIDR `/16`–`/28`, `5` reserved IPs/subnet; `60` rules/SG; ALB idle timeout `60 s`, deregistration `300 s`; NAT idle `350 s`.
3. **Compute:** Lambda memory `128 MB–10,240 MB` (`1,769 MB = 1 vCPU`), timeout default `3 s`, max `1,800 s (30 min)`, payload `6 MB` sync / `1 MB` async, `1,000` default concurrency. EC2 User Data `16 KB`. EBS `gp3` baseline `3,000 IOPS / 125 MiB/s`.
4. **Storage & Databases:** S3 max object `50 TB`, single PUT `5 GB`, multipart parts `5 MiB–5 GiB` (max `10,000`), `3,500` writes & `11,000` reads/s per prefix. DynamoDB item `400 KB`, Query/Scan page `1 MB`, partition `3,000 RCU / 1,000 WCU`, transaction `100` items. RDS Multi-AZ failover `60–120 s`.
5. **Messaging, Edge & Security:** SQS message `1 MiB`, visibility default `30 s` (max `12 hr`), retention default `4 d` (max `14 d`), long polling `20 s`. API Gateway timeout `29–30 s`, payload `10 MB`. Step Functions payload `256 KiB`. Kinesis shard `1 MB/s` or `1,000 rec/s`. KMS direct encrypt `4,096 B`. CloudFormation `500` resources/stack.

#### When You See X, Use Y

1. **Bursty short event job (<30 min)** → AWS Lambda ([topic 8](#8-lambda-basics)).
2. **Long-running container without Kubernetes overhead** → Amazon ECS on Fargate ([topic 20](#20-containers-ecs-eks)).
3. **Static files, backups, or data lake** → Amazon S3 + CloudFront OAC ([topic 9](#9-s3-basics), [topic 13](#13-route53-cloudfront)).
4. **ACID SQL joins and transactions** → Amazon RDS or Aurora Multi-AZ ([topic 10](#10-rds-aurora)).
5. **Single-digit ms key-value at any scale** → Amazon DynamoDB ([topic 11](#11-dynamodb-basics)).
6. **Sub-millisecond repeated reads** → Amazon ElastiCache (Valkey) ([topic 23](#23-dynamodb-caching)).
7. **Buffer bursts for one worker** → SQS + DLQ; **fan out to many teams** → SNS + SQS or EventBridge ([topic 12](#12-sqs-sns), [topic 24](#24-events-workflows-streaming)).
8. **Multi-step workflow with retries & rollback** → AWS Step Functions ([topic 24](#24-events-workflows-streaming)).
9. **Private S3/DynamoDB access from private subnet** → Free Gateway VPC Endpoint ([topic 18](#18-private-hybrid-networking)).
10. **Connect overlapping-CIDR VPCs privately** → AWS PrivateLink Interface Endpoint ([topic 18](#18-private-hybrid-networking)).
11. **SQL over S3 archives** → Parquet + Glue + Athena ([topic 25](#25-analytics-ai)).
12. **Private GenAI / RAG over company docs** → Amazon Bedrock + Knowledge Bases ([topic 25](#25-analytics-ai)).
13. **Steady 24/7 compute discount** → 1-yr Compute Savings Plan + Graviton ([topic 29](#29-cost-optimisation)).

#### Easily Confused Terms

1. **Multi-AZ vs Read Replica:** Multi-AZ = synchronous HA failover; Read Replica = async read scaling (Multi-AZ is *not* a backup).
2. **Security Group vs NACL:** SG = stateful, ENI-level, Allow-only; NACL = stateless, subnet-level, numbered Allow & Deny.
3. **SCP / Permissions Boundary vs Identity Policy:** SCPs and Boundaries only set a *ceiling* (never grant); only Identity and Resource policies grant permissions.
4. **Gateway Endpoint vs Interface Endpoint:** Gateway = free route-table entry (S3 & DynamoDB only); Interface = billed PrivateLink ENI (~100+ services).
5. **Reserved vs Provisioned Concurrency (Lambda):** Reserved = free cap/guarantee; Provisioned = billed pre-warmed environments to kill cold starts.
6. **CloudWatch vs CloudTrail vs Config:** CloudWatch = metrics/logs/alarms; CloudTrail = *who* called which API; Config = *what* resource configuration changed.
7. **Alias vs CNAME (Route 53):** Alias works at the zone apex and is free for AWS targets; CNAME fails at the apex.
8. **SQS vs SNS vs EventBridge vs Kinesis:** SQS = pull queue for one worker; SNS = push fan-out to all; EventBridge = content-filtered event router; Kinesis = ordered replayable stream.

#### Common Mistakes and Fixes

1. **`502` from ALB** → Backend closed keep-alive before ALB's 60 s idle timeout; set app keep-alive > 65 s ([topic 7](#7-elb-auto-scaling)).
2. **`502` from API Gateway** → Lambda crashed or returned wrong JSON shape (`{ statusCode, body }`) ([topic 19](#19-api-gateway-waf)).
3. **`403` on missing S3 key** → Caller lacks `s3:ListBucket` (S3 hides 404 as 403); verify key spelling first ([topic 22](#22-s3-advanced)).
4. **SQS duplicates & premature DLQ moves** → Visibility timeout too short; set ≥ 6× Lambda timeout and make handlers idempotent ([topic 12](#12-sqs-sns)).
5. **Surprise NAT Gateway bill** → Private EC2/ECS pulling S3/DynamoDB through NAT; add free Gateway Endpoints ([topic 18](#18-private-hybrid-networking)).
6. **Rising S3 bill after deletes** → Versioning leaves noncurrent versions; add Lifecycle `NoncurrentVersionExpiration` + abort multipart rule ([topic 22](#22-s3-advanced)).
7. **ASG ignores crashed app** → Default `HealthCheckType=EC2` only checks VM; switch to `ELB` health checks ([topic 7](#7-elb-auto-scaling)).
8. **Infinite CloudWatch Log bill** → Default retention is Never Expire; set 14–30 days on every log group ([topic 14](#14-cloudwatch)).

#### Also Good to Know

1. **AWS Lightsail & Elastic Beanstalk (Minor):** Simplified VPS bundles (Lightsail) and legacy PaaS wrappers (Beanstalk) — handy for tiny hobby sites, rarely used in modern IaC production stacks.
2. **AWS Batch (Minor):** Managed batch job scheduler over EC2/Spot/Fargate for scientific and offline compute queues.
3. **AWS Outposts, Wavelength & Local Zones (Minor):** Bring AWS hardware on-premises (Outposts), into 5G telco edges (Wavelength), or metro cities (Local Zones) for single-digit ms local latency or strict residency.
4. **AWS DataSync, Storage Gateway & Snowball (Minor):** Hybrid/bulk data migration tools for moving terabytes to petabytes from on-premises into S3/EFS/FSx.
5. **Specialised Databases (Minor):** DocumentDB (MongoDB-compatible), Neptune (graph), Timestream (time-series), and AWS AppSync (managed GraphQL).
6. **Security Posture Tools (Minor):** Amazon Macie (S3 PII discovery), Amazon Inspector (CVE vulnerability scanning), and AWS Security Hub (unified findings dashboard).
7. **New S3 & Lambda Capabilities (Minor):** S3 Express One Zone (single-digit ms directory buckets), S3 Tables (managed Apache Iceberg), S3 Vectors, and Lambda Durable Functions.
8. **Left Out — Maintenance, Sunset or Legacy:** AWS App Runner (closed to new customers in 2026), AWS CodeCommit / Cloud9 / OpsWorks / SimpleDB (maintenance/sunset per AWS service lifecycle), EC2-Classic (retired), S3 ACLs (disabled by default via Bucket Owner Enforced), and Aurora Serverless v1 (replaced by Serverless v2).

#### Where to Go Next

1. [AWS Course](aws-course.html): the full 75-topic deep dive with 293 worked questions, 306 animations, 561 diagrams, and the Kitepost peak-season case study.
2. [AWS Courses](aws-courses.html): the catalog of AWS courses on TechToday.
3. [DevOps Course](../devops/devops-course.html), [Networking Course](../networking/networking-course.html), and [High Level Design Course](../hld/hld-course.html): closely related TechToday courses.
4. [AWS Documentation Home](https://docs.aws.amazon.com/): official service user guides and API references.
5. [AWS Well-Architected Framework](https://docs.aws.amazon.com/wellarchitected/latest/framework/framework.html): design review checklists across all 6 pillars.
6. [AWS General Reference](https://docs.aws.amazon.com/general/latest/gr/): endpoints, quotas, SigV4, and the [Service Lifecycle](https://docs.aws.amazon.com/general/latest/gr/service-lifecycle.html) list.
7. [AWS Pricing](https://aws.amazon.com/pricing/) and [AWS Certification Exam Guides](https://docs.aws.amazon.com/aws-certification/latest/examguides/aws-certification-exam-guides.html): live pricing and exam blueprints.
