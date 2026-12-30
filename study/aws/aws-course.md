<!--
Source: aws-course.html
Title: AWS Course | TechToday
Description: A complete AWS course built around one parcel-delivery company: Basic covers Regions, accounts, IAM, the CLI and SDK, EC2, EBS, VPC, load balancing, S3, RDS, DynamoDB, Lambda, SQS, SNS, Route 53, CloudFront, CloudWatch and costs; Advanced covers policy evaluation, cross-account roles, Organizations, KMS, networking, containers, serverless, databases, events, analytics, AI services, infrastructure as code, operations, reliability, disaster recovery, cost optimisation, a case study and a cheat sheet.
Theme-color: #0b0d10
Stylesheets: aws-study.css, ../../site-header.css
Scripts: aws-diagrams.js, aws-viz.js, aws-study.js
Back-href: aws-courses.html
Back-label: AWS Courses
Footer: AWS Course
-->

Navigation: [TechToday](../../index.html) · [← AWS Courses](aws-courses.html)

<a id="aws-course"></a>

# AWS

Amazon Web Services (AWS) rents you computers, storage, databases and about two hundred other services over the internet, and you pay for what you use. This course follows one company, **Kitepost**, a parcel-delivery service that tracks 40,000 parcels on a normal day and 200,000 in peak season, and builds its systems on AWS one service at a time. Start with **Basic** (19 topics) for the services and habits you use every week, then continue to **Advanced** (56 topics) for how each service works inside, how it fails, what it costs and how to design with it. Expand any topic, solution or animation to explore step by step.

<a id="table-of-contents"></a>

## Table of Contents

**Basic**

*Unit 1 — Getting Oriented*

1. [What AWS Is and How You Talk to It](#1-what-aws-is)
2. [Regions, Availability Zones and the Edge](#2-regions-zones-edge)
3. [Accounts, the Root User and the Console](#3-accounts-root-console)
4. [IAM Basics: Users, Roles and Policies](#4-iam-basics)
5. [The CLI, the SDK and Credentials](#5-cli-sdk-credentials)

*Unit 2 — Servers, Networks and Storage*

6. [EC2: Virtual Servers](#6-ec2)
7. [EBS: Disks for Your Servers](#7-ebs)
8. [VPC Basics: Subnets, Routes and Gateways](#8-vpc-basics)
9. [Security Groups and Network ACLs](#9-security-groups-nacls)
10. [Load Balancers and Auto Scaling](#10-load-balancing-auto-scaling)
11. [S3: Object Storage](#11-s3)

*Unit 3 — Managed Building Blocks*

12. [RDS: Managed Relational Databases](#12-rds)
13. [DynamoDB Basics](#13-dynamodb-basics)
14. [Lambda: Functions Without Servers](#14-lambda)
15. [SQS and SNS: Queues and Notifications](#15-sqs-sns)
16. [Route 53 and CloudFront Basics](#16-route53-cloudfront)
17. [CloudWatch: Metrics, Logs and Alarms](#17-cloudwatch)
18. [Costs, the Free Tier and Support](#18-costs-support)

---

<a id="basic"></a>

## Basic

The everyday toolkit: accounts and permissions, servers, networks, storage, databases, functions, queues, DNS, monitoring and the bill. After Basic you can build, secure, watch and pay for a small production system on AWS.

<a id="unit-1"></a>

## Unit 1 — Getting Oriented

What AWS is, where it runs, who you are inside it and how you send it commands. Everything later is a variation on these five ideas.

---

<a id="1-what-aws-is"></a>

## 1. What AWS Is and How You Talk to It

### Theory

- **Services** `200+` <!-- great -->
- **Ways to call it** `console, CLI, SDK, code` <!-- good -->
- **Under all of them** `signed HTTPS requests` <!-- great -->
- **You pay** `for what you use` <!-- good -->

**Amazon Web Services (AWS)** rents you computers, storage, databases and many other services over the internet. You pay as you go, and AWS owns and looks after the hardware. This is what **cloud computing** means: IT resources on demand, over the internet, paid by use.

This course follows one invented company, **Kitepost**, which delivers parcels for online shops. You are a new engineer on the platform team. **Maya** leads that team, **Tomas** writes the backend, and **Priya** runs finance and reads the bill. Kitepost moves 40,000 parcels on a normal day and 200,000 a day in the four weeks before 25 December.

Keep these five rules in mind. The whole course builds on them.

1. **You rent, you do not buy.** You create a resource when you need it and delete it when you do not.
2. **Every action is a request.** Creating a server, saving a file and reading a row are all calls to an AWS **API** (a set of named operations that programs can call).
3. **Every request goes to a Region.** A Region is a separate geographic area, such as `us-east-1` in northern Virginia. A few services are global, but most are not.
4. **Security is shared.** AWS secures the data centres and machines. You secure what you put on them.
5. **Everything has limits and a price.** Check both before you design.

#### Why Companies Rent Instead of Buy

AWS names six advantages of cloud computing. Here they are with what each one means for Kitepost.

1. **Trade fixed expense for variable expense.** No large purchase before you know what you need.
2. **Benefit from massive economies of scale.** AWS buys and runs hardware for hundreds of thousands of customers, so the unit price can be lower than your own.
3. **Stop guessing capacity.** Scale up and down with a few minutes' notice, instead of sitting on idle machines or running out.
4. **Increase speed and agility.** A new server takes minutes, not weeks.
5. **Stop spending money running and maintaining data centres.** Nobody at Kitepost racks or powers a server.
6. **Go global in minutes.** The same setup can be deployed in another Region.

The third point is the one Kitepost feels most. Its merchant portal normally runs on 3 servers and may need up to 12 in peak season.

```text
Normal day:   40,000 parcels  ->  320,000 scan events    (busiest hour: about 9 per second)
Peak day:    200,000 parcels  ->  1,600,000 scan events  (busiest hour: about 44 per second)
Peak is 5 times normal, for about four weeks a year.
```

> **Diagram:** `t01-capacity` — Bought Capacity Is Sized for the Peak, Rented Capacity Follows Demand. Twelve servers all year against three servers that grow to twelve only in the peak weeks.

"The cloud" is one of three ways to deploy. In a **cloud** deployment all parts run in the cloud. In a **private cloud** or **on-premises** deployment they run on your own premises. A **hybrid** deployment connects the two, for example a depot's local system that sends data to AWS.

#### Who Runs What: IaaS, Managed and Serverless

Services differ in how much of the work AWS does for you. Three words describe the levels.

1. **IaaS** (Infrastructure as a Service) rents you the raw parts. **Amazon EC2** gives you a virtual server, called an **instance**. You choose the operating system, patch it and run your software on it.
2. **Managed** services run a piece of software for you. **Amazon RDS** runs a PostgreSQL database. AWS looks after the machine and releases patches; you choose the size and when maintenance happens.
3. **Serverless** services hide the servers completely. **AWS Lambda** runs your function when something calls it. AWS handles the servers, the capacity and the scaling.

Serverless does not mean there are no servers. It means you do not manage them. It also changes how you pay.

```text
Portal server   EC2 m7g.large            $0.0816 per hour, busy or idle
Billing DB      RDS db.m7g.large         $0.337 per hour (two copies), busy or idle
get-parcel      Lambda function          $0.20 per million requests plus running time
(us-east-1 list prices)
```

> **Diagram:** `t01-billing` — What You Rent Decides Whether Idle Time Costs Money. A rented server and a rented database bill every hour, a function bills only when it runs.

#### The Service Map, Seen Through Kitepost

You do not need 200 services. You need to know which **family** solves which problem. These seven cover almost all of Kitepost.

1. **Compute** runs code: EC2 (servers), Lambda (functions), ECS with Fargate (containers, which are packaged applications).
2. **Storage** keeps files and disks: S3 (files, called **objects**), EBS (disks for servers), EFS (shared file system).
3. **Database** keeps records you query: RDS and Aurora (SQL tables), DynamoDB (key-value items), ElastiCache (in-memory cache).
4. **Networking** connects and delivers: VPC (your private network), Elastic Load Balancing (spreads requests), Route 53 (DNS, the name lookup), CloudFront (copies of content near users), API Gateway (a front door for APIs).
5. **Security** controls access: IAM (who may do what), KMS (encryption keys), Secrets Manager (passwords).
6. **Integration** passes messages between parts: SQS (queues), SNS (notifications), EventBridge (events), Step Functions (workflows).
7. **Monitoring** shows what happens: CloudWatch (metrics, logs, alarms), CloudTrail (who did what).

Kitepost has four jobs, and each one uses several families.

1. **Merchant portal.** Shops create shipments and print labels: a load balancer, EC2 instances and RDS.
2. **Scan ingest.** Scanners report every parcel movement: an API, an SQS queue, a Lambda function and DynamoDB.
3. **Tracking.** Anyone can look up a parcel: a static site in S3 behind CloudFront, plus an API, Lambda and DynamoDB.
4. **Proof of delivery.** The driver's phone uploads a photo to S3, and the recipient gets a message.

> **Diagram:** `t01-kitepost` — Kitepost's Four Jobs Are Built From a Handful of Services. Each row is one job, read from the person on the left to where the data is stored on the right.

> **Warning**
>
> AWS's service lists include products you can no longer start using. A service in **maintenance** takes no new customers, **sunset** means it will end, and others are already shut down. AWS App Runner, for example, stopped taking new customers in 2026. Check the [service lifecycle pages](https://docs.aws.amazon.com/general/latest/gr/service-lifecycle.html) before you follow an old tutorial.

#### Every Action Is a Signed API Call

This is the most useful idea in the course. There is no secret back door into AWS. Each action is an **HTTPS request** sent to a service **endpoint** (the service's web address, usually `service.region.amazonaws.com`).

You can send that request in four ways.

1. **Console.** The web page at `console.aws.amazon.com`. You click, and it calls the APIs for you.
2. **CLI.** The `aws` command in a terminal. Good for quick checks and scripts.
3. **SDK.** A library for your programming language. Kitepost's code uses the AWS SDK for JavaScript.
4. **Infrastructure as code.** You describe resources in a file, and a service such as **CloudFormation** makes the calls for you.

Each request is **signed**. Your tool uses your secret key to compute a signature, using the method called **Signature Version 4**. The secret key itself is not sent. AWS computes the signature again, checks that it matches, and then checks that you are allowed to do this.

```text
You ask for:  create a queue called scan-events in us-east-1
Sent to:      https://sqs.us-east-1.amazonaws.com
Operation:    AmazonSQS.CreateQueue
Signed for:   one day, one Region (us-east-1), one service (sqs)
```

> **Diagram:** `t01-four-doors` — Four Tools, One API. Console, CLI, SDK and CloudFormation all send a signed request to the same Regional endpoint.

You can watch the SDK do this. The extra step below looks at the request just before it leaves.

```javascript
import { SQSClient, CreateQueueCommand } from "@aws-sdk/client-sqs";

const client = new SQSClient({});
client.middlewareStack.add((next) => async (args) => {
    const { method, headers } = args.request;
    console.log(method, headers["x-amz-target"]);
    console.log(headers.authorization.split(" ")[0]);
    // the signature is only good for this Region and service
    console.log(headers.authorization.split("/").slice(2, 4).join(" "));
    return next(args);
}, { step: "finalizeRequest", priority: "low" });

const response = await client.send(new CreateQueueCommand({ QueueName: "scan-events" }));
console.log(response.$metadata.httpStatusCode, response.QueueUrl);
// POST AmazonSQS.CreateQueue
// AWS4-HMAC-SHA256
// us-east-1 sqs
// 200 https://sqs.us-east-1.amazonaws.com/123456789012/scan-events
```

This model explains many surprises. A wrong Region means your request went to a different place. "Access denied" means the request arrived and was refused. A script and a click are subject to the same permissions. [Topic 20](#20-api-calls-retries) covers signing, throttling and retries in detail, and [topic 5](#5-cli-sdk-credentials) sets up the CLI and SDK.

#### The Shared Responsibility Model

AWS describes the split in one line: AWS is responsible for security **of** the cloud, and you are responsible for security **in** the cloud.

1. **AWS always has** the buildings, the hardware, the network and the virtualisation layer.
2. **On EC2 you have** the guest operating system and its security patches, your software, and the **security group** (the firewall around the instance).
3. **On RDS** AWS also runs the operating system and releases database patches. You pick maintenance windows, control who can connect and protect the data.
4. **On Lambda** AWS also runs and patches the servers. You own your code and its permissions. By default Lambda also applies runtime updates (patches to the Node.js 22 runtime, for example).
5. **On S3 and DynamoDB** AWS runs the whole platform. You own the data, the encryption choices and the access permissions.

One part never moves to AWS: **your data and who may reach it**.

> **Diagram:** `t01-responsibility` — The Higher the Service Level, the Less You Patch, but the Data Stays Yours. Four services side by side, each split into the layers you run and the layers AWS runs.

#### Quotas and the Six Pillars

A **quota** (older name: limit) is the maximum you may create or call. Most quotas apply per account and per Region. An **adjustable** quota can be raised on request; a **fixed** one cannot, so you design around it. A raise can take a couple of days and may be refused. New accounts may start below the published default. So check quotas well before peak season, and in any recovery Region too.

The **AWS Well-Architected Framework** is AWS's list of questions for judging a design. It has six **pillars**. [Topic 66](#66-well-architected) goes through them in depth.

1. **Operational excellence.** Can you run it, see what it does and improve it?
2. **Security.** Are the data and systems protected?
3. **Reliability.** Does it keep doing its job, and recover when something fails?
4. **Performance efficiency.** Does it use the right resources for the demand?
5. **Cost optimization.** Does it deliver the value at the lowest price?
6. **Sustainability.** Does it keep energy use and environmental impact down?

```text
One Kitepost choice, two pillars: run portal servers in two or more places
Reliability:        better, one location can fail
Cost optimization:  worse if the extra servers sit idle
```

> **Diagram:** `t01-pillars` — A Design Choice Usually Helps One Pillar and Costs Another. Adding a standby database improves reliability and raises the hourly price.

> **Analogy** 🎬
>
> **Picture it — one service counter**
>
> A huge warehouse has no open doors, only a counter. Every order is a slip that says who you are, what you want and which branch it is for. You can fill in the slip by clicking (console), typing (CLI), from a program (SDK) or from a written plan (CloudFormation). The clerk checks the signature, then your permissions, then does the work and writes it in the log.

This animation follows one request from Tomas's laptop to the service and back.

> **Interactive animation:** `t01-api-call`

#### When to Use It & How to Approach Problems with It

Use these questions when you meet any new task or service.

1. **What is the job?** Name the family first: compute, storage, database, networking, security, integration or monitoring.
2. **How much of it do you want to run?** Prefer serverless or managed unless you need control of the machine.
3. **Which Region?** Check that you and your tool are pointing at the same one.
4. **What is the API call?** When the console does something, there is an operation behind it that you can script.
5. **Whose job is the security?** Walk the layers for that service.
6. **What are the quota and the price?** Look both up before you build.

Renting is not always the cheapest answer. A steady load that never changes gains little from scaling, and moving large amounts of data out to the internet is billed. Some rules or delays may force a system to stay on premises.

- **Strength — Elastic.** Kitepost can add servers for four weeks and remove them afterwards.
- **Strength — One API.** Anything done by hand can be turned into a script or a template.
- **Weakness — Easy to overspend.** A forgotten resource keeps billing until someone deletes it.
- **Weakness — Much to learn.** Many services overlap, and names and limits change often.

> **Key idea**
>
> AWS is a set of APIs in Regions. The console, the CLI, the SDK and templates are four ways to call them, and permissions apply to all four.

> **Tip**
>
> After you click something in the console, ask "which API call was that?". CloudTrail, the audit log, can tell you: its Event history keeps the last 90 days of management events (actions that create, change or delete resources) for each Region.

> **Interview**
>
> "Explain the shared responsibility model." Say *of the cloud* against *in the cloud*, then show how the line moves between EC2, RDS, Lambda and S3, and end with "data and permissions are always mine".

#### Versions Used in This Course

The documentation and prices were read on **30 December 2026**. The examples were written and run with these versions.

1. **Node.js** 22.24.0, with JavaScript as ES modules.
2. **AWS SDK for JavaScript v3**, version 3.1199.0.
3. **AWS CLI v2**, version 2.44.10.
4. **Moto** 5.2.7, a local **emulator** (a program that imitates the AWS APIs). The examples run against it, not against real AWS, with account `123456789012` in `us-east-1`.

An emulator is not AWS. It has no delays, no throttling and no bill, and some of its defaults lag behind. Defaults, limits and prices in this course come from AWS's documentation and price lists.

```text
Real AWS:  your request -> AWS endpoint -> real queue, real bill
Emulator:  your request -> Moto on your machine -> pretend queue, no bill
```

> **Diagram:** `t01-emulator` — The Same Code Runs Against AWS or an Emulator. Only the address the request is sent to changes, so learning costs nothing.

### Questions

1. Priya's auditor asks who patches what at Kitepost

The auditor lists four things: the portal servers (EC2), the billing database (RDS for PostgreSQL), the `get-parcel` function (Lambda) and the photo bucket (S3). For each one: who patches the operating system, and who protects the data?

#### 1. "It Is in the Cloud, So AWS Does It" **Wrong and risky**

This answer is tempting because AWS really does run the hardware. It fails on the portal servers: AWS does not log in to your instance and install updates. It also fails on the data: a bucket that you open to the public is your mistake on every service level.

- **Tip:** if a sentence about security has no service name in it, it is too vague to be true.

#### 2. Walk the Layers for Each Service **One answer per layer**

Picture a stack: building, hardware, operating system, platform, your software, your data. For each service, draw the line where AWS stops. The code below writes that line down once and answers the question for all four.

```javascript
// Approach: record where your share starts for each service
const runsOnAws = {
    EC2: ["hardware"],
    RDS: ["hardware", "operating system"],
    Lambda: ["hardware", "operating system"],
    S3: ["hardware", "operating system"],
};

for (const [service, awsLayers] of Object.entries(runsOnAws)) {
    const patcher = awsLayers.includes("operating system") ? "AWS" : "you";
    console.log(`${service}: OS patches by ${patcher}, data and access by you`);
}
// EC2: OS patches by you, data and access by you
// RDS: OS patches by AWS, data and access by you
// Lambda: OS patches by AWS, data and access by you
// S3: OS patches by AWS, data and access by you
// Trade-off: a summary only. On RDS you still choose when database patches are applied.
```

- **Tip:** answer the auditor with the last line too: on RDS "AWS patches it" still needs a maintenance window that you choose.

2. Should the portal have twelve servers all year?

The portal runs on `m7g.large` servers at $0.0816 per hour each. It needs 3 normally. Assume it needs all 12 for the four peak weeks (672 hours). Priya asks what a year of servers costs with each plan.

#### 1. Size for the Peak and Leave It **Simple but idle**

This is the habit from buying hardware: decide the largest number once. It is easy to reason about, and nothing has to scale. For about 48 weeks, 9 of the 12 servers have little to do.

```javascript
// Approach: run 12 servers for all 8,760 hours of a year
const pricePerHour = 0.0816;
const yearly = 12 * 8760 * pricePerHour;
console.log(yearly.toFixed(2));
// 8577.79
// Trade-off: no scaling to set up, but you pay for the peak all year.
```

#### 2. Run Three and Add Nine for the Peak **About 69% cheaper**

Picture a flat base with one short tower on it. Price the base for the whole year, then only the extra servers for the hours of the tower. [Topic 10](#10-load-balancing-auto-scaling) shows the Auto Scaling group that adds and removes the servers.

```javascript
// Approach: price the base for a year, then only the extra servers in peak weeks
const pricePerHour = 0.0816;
const base = 3 * 8760 * pricePerHour;
const extra = (12 - 3) * 672 * pricePerHour;
const elastic = base + extra;
const fixed = 12 * 8760 * pricePerHour;

console.log(base.toFixed(2));                             // 2144.45
console.log(extra.toFixed(2));                            // 493.52
console.log(elastic.toFixed(2));                          // 2637.96
console.log(`${Math.round((1 - elastic / fixed) * 100)}% less`);  // 69% less
// Trade-off: the application must cope with servers coming and going.
```

- **Tip:** this counts server hours only. Disks, the load balancer, the database and data transfer come on top, and commitment discounts are covered in [topic 35](#35-buying-compute).

> **Interactive animation:** `t01-q-capacity`

3. Tomas created a queue, but the list is empty

Tomas ran a script that created the queue `scan-events`. It reported success. Later he lists queues and sees nothing. Nobody deleted anything.

#### 1. Ask Which Region Each Call Went To **The usual cause**

"It exists for one tool and not for another" usually means two different Regions or two different accounts. Picture two separate counters, one in Virginia and one in Oregon, each with its own shelves. The script used `us-east-1`; the second look asked `us-west-2`.

```javascript
// Approach: list the same account's queues in two Regions
import { SQSClient, CreateQueueCommand, ListQueuesCommand } from "@aws-sdk/client-sqs";

const virginia = new SQSClient({ region: "us-east-1" });
const oregon = new SQSClient({ region: "us-west-2" });
await virginia.send(new CreateQueueCommand({ QueueName: "scan-events" }));

for (const [region, client] of [["us-east-1", virginia], ["us-west-2", oregon]]) {
    const { QueueUrls = [] } = await client.send(new ListQueuesCommand({}));
    console.log(region, QueueUrls.length);
}
// us-east-1 1
// us-west-2 0
// Trade-off: an empty list is not an error, so nothing warns you about the wrong Region.
```

```bash
# Approach: name the Region on each command instead of trusting the default
aws sqs create-queue --queue-name scan-events --query QueueUrl --output text
# https://sqs.us-east-1.amazonaws.com/123456789012/scan-events
aws configure get region
# us-east-1
aws sqs list-queues --region us-west-2 --query 'length(QueueUrls || `[]`)'
# 0
# Trade-off: explicit Regions are longer to type, but a copied command cannot drift.
```

- **Tip:** if the Region is right, check the account next with `aws sts get-caller-identity`. It prints who you are and which account you are in.

> **Interactive animation:** `t01-q-region`

---

<a id="2-regions-zones-edge"></a>

## 2. Regions, Availability Zones and the Edge

### Theory

- **Regions for a standard account** `34` <!-- great -->
- **Availability Zones per Region** `3 or more` <!-- great -->
- **Default Regions / opt-in Regions** `17 / 17` <!-- good -->
- **Edge points of presence** `over 700` <!-- good -->

A **Region** is a separate geographic area where AWS runs its services. An **Availability Zone** (AZ) is one or more data centres inside a Region, with their own power and networking. The **edge** is a much larger set of small sites close to users, which serve cached files and answer DNS questions. When you create almost anything in AWS, you are also choosing where it lives.

1. **A resource lives where you create it.** A queue made in `us-east-1` is not visible in `us-west-2`. AWS copies nothing between Regions unless you set up copying.
2. **Regions are designed to be isolated from each other.** A problem in one Region should not spread to another.
3. **A Region has several zones.** A fire or power cut in one zone should not take down the others.
4. **Run anything important in two or more zones.** This is the basic rule for staying up.
5. **The edge brings answers closer to people.** Your application still runs in a Region.

#### Regions

1. **A Region has a code and a name.** `us-east-1` is US East (N. Virginia). `us-west-2` is US West (Oregon). Kitepost runs in the first and keeps its recovery copy in the second.
2. **Default Regions are ready at once.** These are the 17 Regions launched before 20 March 2019. You cannot disable them.
3. **Opt-in Regions are off until you enable them.** Later Regions, such as `af-south-1` (Cape Town), are opt-in. Enabling one is free. It takes a few minutes for most accounts and sometimes several hours.
4. **Enabling copies your identity data there.** AWS sends your IAM users, roles and credentials to the new Region. IAM is the service that controls who may do what ([topic 4](#4-iam-basics)).
5. **Disabling does not delete anything.** You lose access to the resources in that Region, but they keep running up charges. Delete them first.
6. **The counts you read differ.** The user guide lists 34 Regions that a standard account can use. The public marketing page counts 40 Regions and 127 Availability Zones across AWS. China and government Regions, for example, need other kinds of account.

```text
Region code     Name                    Kind      Zones
us-east-1       US East (N. Virginia)   default   6
us-east-2       US East (Ohio)          default   3
us-west-2       US West (Oregon)        default   4
ca-west-1       Canada West (Calgary)   opt-in    3
af-south-1      Africa (Cape Town)      opt-in    3
```

> **Diagram:** `t02-region-map` — A Region Holds Separate Zones, and the Edge Sits Outside It. A viewer reaches an edge location first; inside us-east-1 three zones are joined by private fibre.

#### Choosing a Region

Ask four questions, in this order. The first two remove Regions from the list. The last two rank what is left.

1. **Law and contracts.** Must the data stay in one country? Data stays in its Region unless you copy it elsewhere.
2. **Services.** Does the Region offer every service and feature you need? Not all of them do.
3. **Latency.** Latency is the time a request takes to travel there and back. Measure it from where your users are. The nearest Region on a map is not always the fastest.
4. **Price.** The same service can cost more in one Region than in another. Also count the data you move between Regions: from `us-east-1` to `us-west-2` it costs $0.02 per GB.

> **Diagram:** `t02-choose-region` — Rules Remove Regions, Then Speed and Price Rank Them. All Regions pass through law and services, then the rest are compared on latency and price.

A small example of the fourth question. Kitepost stores about 480 GB of new delivery photos in a normal month. Copying them all to `us-west-2` moves 480 × $0.02 = about $9.60 of transfer a month, before any storage cost.

#### Availability Zones

1. **A zone is one or more separate data centres.** Each has its own redundant power, networking and connectivity. Generators and cooling are not shared between zones.
2. **Zones are apart, but not far apart.** They can be up to about 100 km (60 miles) from each other. That is close enough for a database to copy every write to a second zone with a delay of a few milliseconds.
3. **Fast private links join them.** Traffic between zones travels on AWS's own fibre and is encrypted.
4. **A zone code is the Region code plus a letter.** `us-east-1a`, `us-east-1b` and `us-east-1c` are three zones.
5. **Traffic between zones costs money.** For EC2 it is $0.01 per GB in each direction, so 1 GB sent across costs $0.02 in total.
6. **AWS promises more when you use two zones.** The EC2 service level agreement is 99.99% for servers spread over two or more zones. For one server it is 99.5%. A service level agreement (SLA) is a promise backed by service credits, not a guarantee that nothing fails.

```text
One month = 730 hours = 43,800 minutes

99.5%  allows 0.5%  of 43,800 = 219 minutes  (about 3.65 hours) down
99.99% allows 0.01% of 43,800 = 4.4 minutes down
```

> **Diagram:** `t02-sla-bars` — Two Zones Change the Promise From Hours to Minutes. Allowed downtime per month under the EC2 SLA for one server and for servers in two zones.

#### Zone Names and Zone IDs

1. **The letter is a name, not a place.** In older accounts, AWS mapped letters to real zones separately for each account. Your `us-east-1a` may be another account's `us-east-1b`.
2. **The AZ ID is the place.** An ID such as `use1-az1` means the same physical zone in every account.
3. **The old mapping applies to some Regions only.** They include `us-east-1`, `us-west-2` and `eu-west-1`. Accounts created from November 2025 all get the same mapping. Older material says names always differ between accounts.
4. **Use IDs when two accounts must agree.** For example, when one account shares a subnet (a slice of a private network, held in one zone) with another.
5. **Accounts can see different numbers of zones.** AWS may stop new resources in a crowded zone, or hide it from new accounts.

```bash
aws ec2 describe-availability-zones --region us-east-1 \
  --filters Name=zone-type,Values=availability-zone \
  --query "AvailabilityZones[].[ZoneName,ZoneId,State]" --output text
# us-east-1a  use1-az6  available
# us-east-1b  use1-az1  available
# us-east-1c  use1-az2  available
# us-east-1d  use1-az4  available
# us-east-1e  use1-az3  available
# us-east-1f  use1-az5  available
```

This output came from the local emulator. Your account prints its own mapping.

> **Diagram:** `t02-az-ids` — The Same Letter Can Be a Different Building. In the production account us-east-1a is use1-az6, while in the development account it is use1-az1.

#### The Edge and Other Places Closer to Users

1. **A point of presence (PoP) is a small AWS site near users.** It is also called an edge location. It runs CloudFront (a content delivery network that keeps copies of files), Route 53 (DNS, which turns names into addresses) and Global Accelerator (a fast way into the AWS network).
2. **A regional edge cache sits behind the edge.** It is a larger cache between the PoPs and your application.
3. **There are far more PoPs than Regions.** The marketing page says 750+ PoPs and 15 regional edge caches. A late 2026 AWS whitepaper says over 700 and 13.
4. **A Local Zone puts some services near a big city.** It is an extension of a parent Region. You opt in, create a subnet there and launch into it. An example is `us-west-2-lax-1a` in Los Angeles.
5. **A Wavelength Zone sits inside a mobile carrier's 5G network.** Phones on that network reach your server without a long trip across the internet.
6. **Outposts is AWS hardware in your own building.** AWS manages it. Today you order racks; AWS has stopped selling the small 1U and 2U servers.
7. **All three still depend on a Region.** Their control plane (the part that creates and changes resources) stays in the parent Region.

> **Diagram:** `t02-places` — Each Kind of Place Puts Something Different Near You. Edge locations cache and answer DNS; Local Zones, Wavelength and Outposts run your servers closer to users.

#### Zonal, Regional and Global Services

Each service is built at one of three sizes. The size tells you what a failure can take away.

1. **Zonal.** You choose the zone, and the resource lives only there. Examples are an EC2 server and its EBS disk. If the zone fails, so does the resource.
2. **Regional.** You choose the Region, and AWS spreads the work over several zones. Examples are S3 (file storage) and DynamoDB (a database).
3. **Global.** There is one of it for all your Regions. Examples are IAM, Organizations, Route 53 and CloudFront.
4. **A global service still has a home for changes.** IAM, Route 53 and CloudFront make changes in `us-east-1`. Their day-to-day work is spread around the world. [Topic 67](#67-reliability) explains why this matters in an outage.
5. **S3 is Regional, although bucket names look global.** A bucket (a container for files) lives in one Region.

> **Diagram:** `t02-scope` — The Size of a Service Decides What One Failure Removes. Zonal examples, Regional examples and global examples side by side.

#### Region Codes and Endpoints

Every API call goes to an **endpoint**: the web address of one service, usually in one Region.

1. **The usual form is `service.region.amazonaws.com`.** DynamoDB in Oregon is `dynamodb.us-west-2.amazonaws.com`.
2. **The SDK and CLI build the address for you.** You give a Region, through `--region`, the `AWS_REGION` variable or your configuration file ([topic 5](#5-cli-sdk-credentials)).
3. **A few services have one global address.** IAM and Route 53 are examples.
4. **The wrong Region looks like an empty account.** Your resources are not gone. You are asking a different Region.
5. **A disabled opt-in Region is hidden in the console.** In the CLI, `describe-regions --all-regions` shows each Region's opt-in status.

```bash
aws ec2 describe-regions --region-names us-east-1 us-west-2 \
  --query "Regions[].[RegionName,Endpoint,OptInStatus]" --output text
# us-east-1  ec2.us-east-1.amazonaws.com  opt-in-not-required
# us-west-2  ec2.us-west-2.amazonaws.com  opt-in-not-required
```

> **Analogy** 🏙️
>
> **Picture it — a delivery company with depots**
>
> A Region is a city where Kitepost does business. Each zone is a separate depot in that city, with its own power supply. If one depot floods, the others keep sorting parcels. The edge is the row of pickup lockers near people's homes: they hand over common things quickly, but the real work still happens in the depots.

> **Interactive animation:** `t02-request-path`

#### When to Use It & How to Approach Problems with It

1. **Start with one Region and at least two zones.** This covers the failure of a data centre or a whole zone.
2. **Ask what has to survive.** One server failing, one zone failing and one Region failing need different designs.
3. **Put the edge in front when users are far away or fetch the same files.** See [topic 16](#16-route53-cloudfront).
4. **Add a second Region only for a clear reason.** Reasons are disaster recovery, users on another continent, or a law. It costs money, effort and harder data consistency. See [topic 68](#68-disaster-recovery).
5. **When something seems missing, check the Region first.** Then check the account.

- **Strength — Failure stays contained.** Zones and Regions are built to fail separately, so you can plan around them.
- **Strength — Choice of place.** You can keep data in a chosen country and serve users from near by.
- **Weakness — Copying is your job.** Nothing crosses Regions unless you set it up.
- **Weakness — Distance has a price.** Data moved between zones or Regions can be billed.

> **Key idea**
>
> Zonal things fail with their zone. Spread them over at least two zones, and remember that a Region is where your data stays.

> **Tip**
>
> Before you clean up an account, look in every Region. A forgotten server in a Region you never open still bills.

> **Warning**
>
> A recovery plan that must create new servers or change IAM during an outage may not work. AWS does not guarantee spare capacity in any zone. Keep what you need already running ([topic 67](#67-reliability)).

> **Interview**
>
> "What is the difference between a Region, an Availability Zone and an edge location?" Answer: a Region is an isolated geographic area; a zone is one or more data centres inside it; an edge location is a small site near users for caching and DNS.

### Questions

1. Review a portal that runs all three servers in one zone

The merchant portal runs on 3 `m7g.large` servers in an Auto Scaling group (a service that keeps a chosen number of servers running). All 3 are in `us-east-1a`. Kitepost needs 2 servers to carry a normal day. What happens if that zone fails, and what should change?

#### 1. Keep Every Server in One Zone **Zone fails, portal stops**

This looks tidy: one subnet, no traffic between zones. Picture all your parcels in one depot. Count how many servers remain when that depot closes. The answer decides the design.

```javascript
// Approach: put all three servers in one zone and see what one failure leaves.
function serversLeft(serversPerZone, failedZone) {
  return Object.entries(serversPerZone)
    .filter(([zone]) => zone !== failedZone)
    .reduce((total, [, count]) => total + count, 0);
}
const needed = 2;
const oneZone = { "us-east-1a": 3, "us-east-1b": 0, "us-east-1c": 0 };
const spread = { "us-east-1a": 1, "us-east-1b": 1, "us-east-1c": 1 };

for (const [name, layout] of Object.entries({ oneZone, spread })) {
  const left = serversLeft(layout, "us-east-1a");
  console.log(name, "servers left:", left, left >= needed ? "enough" : "portal is down");
}
// oneZone servers left: 0 portal is down
// spread servers left: 2 enough
// Trade-off: simple to run, but one power or network fault in that zone stops the whole portal.
```

- **Tip:** the group could start new servers in another zone only if it was given subnets there. Starting them takes time, during an outage.

#### 2. One Server in Each of Three Zones **Survives one zone**

Give the group one private subnet in each zone. A subnet belongs to exactly one zone, so the list of subnets is the list of zones. With 3 servers over 3 zones, losing any zone leaves 2, which is enough without starting anything new. [Topic 10](#10-load-balancing-auto-scaling) puts a load balancer in front.

```bash
# Approach: one private app subnet per zone for the portal's Auto Scaling group.
vpcId=$(aws ec2 create-vpc --cidr-block 10.20.0.0/16 --query Vpc.VpcId --output text)
for pair in 10.20.10.0/24,us-east-1a 10.20.11.0/24,us-east-1b 10.20.12.0/24,us-east-1c; do
  aws ec2 create-subnet --vpc-id "$vpcId" --cidr-block "${pair%,*}" --availability-zone "${pair#*,}" \
    --query "Subnet.[CidrBlock,AvailabilityZone,AvailabilityZoneId]" --output text
done
# 10.20.10.0/24  us-east-1a  use1-az6
# 10.20.11.0/24  us-east-1b  use1-az1
# 10.20.12.0/24  us-east-1c  use1-az2
# Cost: 3 servers x $59.57 = $178.71 a month, the same as three in one zone, plus transfer between zones.
```

> **Diagram:** `t02-capacity` — Three Zones Need Fewer Spare Servers Than Two. To keep 2 servers after losing a zone, two zones need 4 servers and three zones need 3.

With only two zones you would need 2 servers in each, 4 in all: 4 × $59.57 = $238.28 a month. Three zones do the same job with 3 servers.

> **Interactive animation:** `t02-q-zone-loss`

2. Put a server in the same physical zone as another account

A developer in the development account `111122223333` must test against a subnet that the production account `123456789012` shares from its zone `us-east-1a`. Both accounts were created before November 2025. Which zone should the developer pick?

#### 1. Pick the Zone With the Same Letter **May be wrong building**

It is natural to read `us-east-1a` as one place. In these older accounts it is only a label. The two accounts can print the same letter for different buildings, so a match by name is luck.

```javascript
// Approach: match zones by name, using example mappings of the two accounts.
const production = { "us-east-1a": "use1-az6", "us-east-1b": "use1-az1", "us-east-1c": "use1-az2" };
const development = { "us-east-1a": "use1-az1", "us-east-1b": "use1-az2", "us-east-1c": "use1-az6" };

const wanted = "us-east-1a";
console.log("production means", production[wanted]); // production means use1-az6
console.log("development gets", development[wanted]); // development gets use1-az1
console.log(production[wanted] === development[wanted] ? "same zone" : "different zone");
// different zone
// Trade-off: nothing to look up, but the result depends on each account's private mapping.
```

#### 2. Match on the Zone ID **Same building, guaranteed**

Read the ID of the zone in the account that owns the resource: here `use1-az6`. Then, in the other account, find which name has that ID. Think of the ID as the street address and the letter as each person's nickname for it.

```javascript
// Approach: build an ID-to-name lookup in the account where you are launching.
import { EC2Client, DescribeAvailabilityZonesCommand } from "@aws-sdk/client-ec2";

const client = new EC2Client({ region: "us-east-1" });
const response = await client.send(new DescribeAvailabilityZonesCommand({
  Filters: [{ Name: "zone-type", Values: ["availability-zone"] }],
}));
const nameById = Object.fromEntries(response.AvailabilityZones.map((zone) => [zone.ZoneId, zone.ZoneName]));
console.log(nameById["use1-az6"]); // us-east-1a
console.log(nameById["use1-az1"]); // us-east-1b
// Trade-off: one extra API call, and the code works whatever letters each account was given.
```

The output is the mapping of the local emulator. Run in the developer's account from the example, the same code would print `us-east-1c` for `use1-az6`.

> **Interactive animation:** `t02-q-az-names`

3. Choose a Region for data that must stay in Canada

A new merchant's contract says that its parcel data must stay in Canada. Kitepost runs in `us-east-1`. Where should this merchant's data live?

#### 1. Use the Region You Already Have **Breaks the contract**

Staying in `us-east-1` needs no new work, and it may even be fast. But `us-east-1` is in the United States. A hard rule such as this one removes a Region before speed or price are even discussed. No code is needed to see it.

#### 2. Filter on Hard Rules, Then Measure **Meets the rule**

Write the rules as filters and apply them first. Canada has two Regions: `ca-central-1`, which is enabled by default, and `ca-west-1`, which is opt-in. Then rank the survivors by latency that you measured yourself.

```javascript
// Approach: hard rules first, then rank what is left by measured latency.
const regions = [
  { code: "us-east-1", country: "United States", optIn: false, zones: 6, latencyMs: 24 },
  { code: "ca-central-1", country: "Canada", optIn: false, zones: 3, latencyMs: 31 },
  { code: "ca-west-1", country: "Canada", optIn: true, zones: 3, latencyMs: 58 },
];
const allowed = regions
  .filter((region) => region.country === "Canada") // the law
  .filter((region) => region.zones >= 3) // room to lose a zone
  .sort((first, second) => first.latencyMs - second.latencyMs); // then speed

for (const region of allowed) {
  console.log(region.code, region.optIn ? "enable it first" : "enabled by default");
}
// ca-central-1 enabled by default
// ca-west-1 enable it first
// Trade-off: latencyMs values are examples; measure your own, and check that each service you need is offered.
```

- **Tip:** the rule also covers copies. A backup of this merchant's data must not go to `us-west-2`. A second Canadian Region is the natural place for it.

---

<a id="3-accounts-root-console"></a>

## 3. Accounts, the Root User and the Console

### Theory

- **Account ID** `12 digits` <!-- good -->
- **Root MFA** `required` <!-- great -->
- **Root access keys** `create none` <!-- bad -->
- **Post-closure period** `90 days` <!-- ok -->

An **AWS account** is the box that holds everything you create in AWS. Your servers, databases and files all belong to exactly one account. The account is also the line around them for security, and the thing that gets the bill.

1. **Everything lives in an account.** A queue, a table or a server is always inside one.
2. **Accounts are closed to each other.** Another account gets no access until you grant it.
3. **The root user is all-powerful.** It comes with the account. Keep it for the few jobs that need it.
4. **Daily work uses another identity.** An identity is "who is signed in": a user or a role.
5. **Every resource has an address.** It is called an ARN, and it names the account.

#### What an Account Is

An account does three jobs at once.

1. **Container.** It holds resources. A **resource** is anything you create, such as a bucket or a function.
2. **Security boundary.** Permissions granted inside one account do not reach into another.
3. **Bill.** AWS counts costs per account first.

Every account has a 12-digit **account ID**. It is not a secret, although there is no reason to publish it. An **account alias** is an optional friendly name for the sign-in address. It may hold lowercase letters, digits and hyphens. An account has at most one, and no other account in AWS's main group of Regions may use the same one.

```text
Account ID      123456789012
Alias           kitepost-prod
Sign-in address https://kitepost-prod.signin.aws.amazon.com/console/
                https://123456789012.signin.aws.amazon.com/console/   (still works)
```

Kitepost has four accounts: management (`111111111111`, billing only), production (`123456789012`), development (`111122223333`) and security (`444455556666`). Companies split like this so that a mistake in development cannot touch production, and each bill and quota stays separate. An **organization** groups accounts under one payer. That is [topic 23](#23-organizations-identity-center).

> **Diagram:** `t03-account` — One Account Is a Container, a Boundary and a Bill. The production account holds resources, blocks the development account and collects its own costs.

You can ask AWS which account you are in, and give the account its alias:

```bash
aws sts get-caller-identity --query Account --output text
# 123456789012
aws iam create-account-alias --account-alias kitepost-prod
aws iam list-account-aliases --query 'AccountAliases' --output text
# kitepost-prod
```

#### Two Ways to Sign Up

AWS documents two sign-up paths. Older material describes only the first one.

1. **Sign up for AWS (advanced).** The classic path. You get a standalone account with a root user, all services and every Region. You give a payment method and verify a phone number. Activation usually takes minutes and can take up to 24 hours. It works only in the browser.
2. **Sign up for AWS (new).** You sign in with an **AWS Builder ID** (a personal AWS login) through Google, GitHub, Apple, Amazon or email. You get a **project**, which contains an AWS account. There is no root user.
3. **The new path is narrower.** AWS picks one of seven Regions from your contact country, and you cannot change it. Not every service is offered.
4. **It is not offered to everyone.** The console guide says it is being released to a limited number of customers.
5. **A project can grow up.** "Activate advanced features" turns it into a normal organization that you manage.

> **Diagram:** `t03-signup` — Two Sign-Up Paths Give Different Things. The advanced path gives a root user and all Regions; the new path gives a project with one assigned Region and no root user.

This course uses the advanced path, because Kitepost needs full control of its accounts and several Regions.

#### The Root User

The **root user** is the sign-in made with the account: an email address and a password. It has complete access. You cannot attach a permission policy to it to hold it back. (In an organization, the organization's own guardrails, called SCPs, can still limit root in member accounts.)

1. **Use it only for root-only tasks.** The common ones are:
   - change the root email, password or access keys of a standalone account;
   - close or reopen an account;
   - restore permissions when the only IAM administrator locked themselves out;
   - let IAM users and roles open the Billing console (once);
   - fix an S3 bucket policy or SQS queue policy that denies everyone;
   - turn on S3 MFA Delete.
2. **Turn on MFA.** **MFA** (multi-factor authentication) asks for a second proof besides the password. AWS requires it for root. You must register it within 14 days of your first sign-in attempt.
3. **Pick a strong second factor.** A passkey or security key is best because it resists phishing. An authenticator app or a hardware code token also works. SMS is no longer supported. You can register up to 8 devices.
4. **Create no root access keys.** An **access key** is a long-lived ID and secret for programs. A root key can do anything. If you must use the command line as root, run `aws login`: it gives short-lived credentials.
5. **Use a company group email.** One person's mailbox leaves with that person. Give the mailbox and the phone number to different people, because together they can recover the account.
6. **Watch it.** Raise an alarm on every root sign-in.

An organization can go one step further. With **centralised root access** you delete the root password and keys of member accounts. New accounts created through the organization start with none. A few root-only tasks are then done from the management account, with short sessions of at most 900 seconds.

> **Diagram:** `t03-root` — Root Is Locked Away, Daily Work Uses a Role. The root user sits behind MFA for rare tasks; Maya and Tomas sign in as other identities.

For daily work, AWS recommends **IAM Identity Center** (one sign-in for people across accounts). In a single standalone account, use IAM roles. Both are in [topic 4](#4-iam-basics).

#### The First-Day Checklist

Do these before you create the first server.

1. **Root MFA.** Register at least one device, better two.
2. **No root access keys.** Delete any that exist.
3. **Alias.** Give the sign-in address a name.
4. **Contacts.** The primary contact must be right. Add **alternate contacts** for Billing, Operations and Security. Use group addresses.
5. **Billing access.** As root, turn on "IAM user and role access to Billing information". Without it, IAM users and roles cannot open the Billing console, whatever their policies say.
6. **Budget alert.** A **budget** emails you when spend passes a limit. It does not stop spending. Its data can be 8 to 12 hours old. See [topic 18](#18-costs-support).
7. **An admin identity that is not root.** Sign in with it from then on.

A script can check the first items. This one reads the account summary of a fresh account:

```javascript
import { IAMClient, GetAccountSummaryCommand, ListAccountAliasesCommand } from "@aws-sdk/client-iam";

const iam = new IAMClient({});
const { SummaryMap } = await iam.send(new GetAccountSummaryCommand({}));
const { AccountAliases } = await iam.send(new ListAccountAliasesCommand({}));

const checks = [
    ["Root MFA on", SummaryMap.AccountMFAEnabled === 1],
    ["No root access keys", SummaryMap.AccountAccessKeysPresent === 0],
    ["Alias set", AccountAliases.length === 1],
];
for (const [name, passed] of checks) {
    console.log(`${passed ? "PASS" : "TODO"}  ${name}`);
}
// TODO  Root MFA on
// PASS  No root access keys
// TODO  Alias set
```

> **Diagram:** `t03-checklist` — The First Day in Order. Secure root, then set contacts and money alerts, then create the admin identity and stop using root.

#### The Console and CloudShell

The **AWS Management Console** is the web interface. Each service has its own pages, and a bar at the top holds search, the Region selector and your account menu.

1. **Region selector.** A **Region** is a separate area of AWS, such as `us-east-1`; see [topic 2](#2-regions-zones-edge). A Regional page shows only the resources of the selected Region. An "empty" list is often just the wrong Region.
2. **Default Region.** In the settings you can fix one, or keep "last used".
3. **Global services.** A few, such as IAM, exist once for all Regions.
4. **Hidden Regions.** An administrator can remove Regions and services from the menus for everyone.
5. **Several sign-ins.** If you opt in, one browser can hold up to 5 identities at once.

**CloudShell** is a terminal inside the console. It is already signed in as you, and has the AWS CLI, Git, Python and Node.js installed. There is no extra charge for the shell itself.

1. **Size:** 1 vCPU and 2 GiB of memory.
2. **Storage:** 1 GB of home folder per Region. It is deleted 120 days after your last session in that Region.
3. **Sessions:** they end after 20 to 30 minutes without keyboard or mouse input, even if a command is still running. About 12 hours is the hard limit.
4. **Limits:** up to 10 shells at once per Region, and a monthly usage quota.
5. **Network:** it can reach out to the internet, but nothing can connect in.

> **Diagram:** `t03-console` — The Console Shows One Region at a Time. With us-west-2 selected, the Parcels table of us-east-1 is not listed.

#### ARNs and Tags

An **ARN** (Amazon Resource Name) is the full address of one resource. Permission policies use ARNs to say *which* thing is allowed.

1. **Shape:** `arn:partition:service:region:account-id:resource`.
2. **Partition** is the group of Regions. It is `aws` for the normal ones.
3. **Some fields can be empty.** An S3 bucket ARN has no Region and no account. An IAM ARN has no Region.
4. **The end differs per service.** It can be a name, `type/name` or `type:name`. Look it up, do not guess.

```javascript
const account = "123456789012";
const arn = (service, region, owner, resource) => `arn:aws:${service}:${region}:${owner}:${resource}`;

console.log(arn("dynamodb", "us-east-1", account, "table/Parcels"));
// arn:aws:dynamodb:us-east-1:123456789012:table/Parcels
console.log(arn("sqs", "us-east-1", account, "scan-events"));
// arn:aws:sqs:us-east-1:123456789012:scan-events
console.log(arn("lambda", "us-east-1", account, "function:get-parcel"));
// arn:aws:lambda:us-east-1:123456789012:function:get-parcel
console.log(arn("iam", "", account, "role/scan-ingest-role"));
// arn:aws:iam::123456789012:role/scan-ingest-role
console.log(arn("s3", "", "", "kitepost-pod-photos-123456789012/2026/12/02/KP-7F3K9Q.jpg"));
// arn:aws:s3:::kitepost-pod-photos-123456789012/2026/12/02/KP-7F3K9Q.jpg
```

> **Diagram:** `t03-arn` — Read an ARN Field by Field. The table ARN fills all six fields; the S3 object ARN leaves Region and account empty.

A **tag** is a label you stick on a resource: a key and a value. Tags answer "whose is this, and what is it for?".

1. **Scheme.** Kitepost puts three on everything: `project`, `env` and `owner`.
2. **Limits.** Up to 50 tags of your own per resource. A key has 1 to 128 characters, a value 0 to 256. Keys starting `aws:` are reserved.
3. **Case matters.** `env` and `Env` are two different tags.
4. **No secrets.** Many people and services can read tags, including billing.
5. **Costs by tag** work only after you activate the key in Billing. It can take up to 24 hours to show.

```bash
bucket=kitepost-pod-photos-123456789012
aws s3 mb s3://$bucket
# make_bucket: kitepost-pod-photos-123456789012
aws s3api put-bucket-tagging --bucket $bucket \
  --tagging 'TagSet=[{Key=project,Value=kitepost},{Key=env,Value=prod},{Key=owner,Value=maya}]'
aws s3api get-bucket-tagging --bucket $bucket --query 'TagSet[].[Key,Value]' --output text
# project kitepost
# env prod
# owner maya
```

#### Closing an Account

Closing is not an instant delete. In a standalone account you sign in as root, open **Account**, choose **Close account** and type the account ID. There is no CLI or API call for it. Member accounts of an organization can also be closed from the organization.

1. **For 90 days you can reopen it.** This is the **post-closure period**. You can do it yourself, as root, if you closed it yourself and owed nothing.
2. **After 90 days it is gone.** AWS deletes the content, except CloudTrail trails (your audit logs). The account ID is never used again.
3. **Bills still arrive** for past usage and for any commitments you bought.
4. **The email and alias stay taken.** Change the email, or delete the alias, *before* closing if you want to reuse them.
5. **Running things stop.** After a reopen, some do not restart by themselves, such as EC2 servers.
6. **Mind your domain.** If the account holds the domain of its own root email, closing it can cut off your only way to recover.

> **Diagram:** `t03-closing` — A Closed Account Can Come Back for 90 Days. Open, then closed and reopenable, then permanently closed with its content deleted.

> **Analogy** 🎬
>
> **Picture it — a rented warehouse**
>
> The account is the warehouse: your goods are inside, the walls keep others out, and one rent bill arrives. The root user is the owner's master key. You keep it in a safe and hand staff their own keys, which open only what each job needs.

> **Interactive animation:** `t03-first-day`

#### When to Use It & How to Approach Problems with It

1. **"Who can do this?"** Check the root-only list first. If the task is not on it, use an admin role.
2. **"I cannot see my resource."** Check two things: which account am I in, and which Region?
3. **"A policy does not work."** Write out the ARN field by field and compare it with the documented shape.
4. **"Where should this new system go?"** Production and experiments belong in different accounts.
5. **"Who pays for this?"** Tags and accounts answer it. Set them up before the bill arrives.

- **Strength — Clear walls.** A separate account limits how far a mistake or a leak can spread.
- **Strength — One front door.** The console and CloudShell work with no setup on your computer.
- **Weakness — One powerful login.** Whoever controls root controls everything in a standalone account.
- **Weakness — Clicks are not repeatable.** Work done by hand in the console is hard to review and redo. Use code for anything you build twice.

> **Key idea**
>
> Lock root away with MFA and no keys, and do all daily work as a smaller identity.

> **Tip**
>
> Before any change, look at the account name and the Region in the top bar. A colour per account helps if your console offers it.

> **Warning**
>
> A budget is an alarm, not a brake. Spending goes on after the email is sent.

> **Interview**
>
> "What would you do with a new AWS account?" Say: root MFA, no root keys, contacts and budget alerts, an admin identity, then stop using root.

### Questions

1. Maya's new production account is one hour old, so which sign-in should set it up

Maya has just created `kitepost-prod` with the advanced sign-up. Tomas wants to start deploying today. What should they do first? The account joins the company's organization later.

#### 1. Work as Root With Access Keys **One leak loses everything**

It is the quickest start: the root user can already do everything, so nothing is ever refused. That is exactly the problem. A root access key in a laptop file or a Git repository gives a stranger the whole account. No IAM policy can be attached to root to limit it.

```text
What the key holder can do          IAM policy that limits it
read every parcel record            none
start servers in any Region         none
delete buckets and databases        none
change the password, close account  (needs a console sign-in, not the key)
```

- **Tip:** if a root key already exists, delete it. Not using it is not enough.

#### 2. Secure Root, Then Step Away **A safe first hour**

Register MFA for root in the console first. A passkey or security key can only be added there. Then turn on Billing access for IAM, set up IAM Identity Center or an admin role, and sign in with that. The rest can be scripted.

```bash
# Approach: after root MFA, set up the basics and check them.
aws iam create-account-alias --account-alias kitepost-prod
aws account put-alternate-contact --alternate-contact-type SECURITY --name "Maya" --title "Platform lead" \
  --email-address security@kitepost.example --phone-number "+1-614-555-0100"
aws account get-alternate-contact --alternate-contact-type SECURITY \
  --query 'AlternateContact.EmailAddress' --output text
# security@kitepost.example
aws budgets create-budget --account-id 123456789012 \
  --budget '{"BudgetName":"monthly-cost","BudgetType":"COST","TimeUnit":"MONTHLY",
             "BudgetLimit":{"Amount":"500","Unit":"USD"}}' \
  --notifications-with-subscribers '[{"Notification":{"NotificationType":"ACTUAL",
      "ComparisonOperator":"GREATER_THAN","Threshold":80},
      "Subscribers":[{"SubscriptionType":"EMAIL","Address":"priya@kitepost.example"}]}]'
aws budgets describe-budgets --account-id 123456789012 \
  --query 'Budgets[].[BudgetName,BudgetLimit.Amount]' --output text
# monthly-cost 500
# Trade-off: an hour of setup, and Priya hears about spend at 80% of 500 USD (400 USD).
```

- **Tip:** the 500 USD limit is only an example. Choose a figure just above what you expect to spend.

> **Interactive animation:** `t03-q-setup`

2. Which of these jobs on Kitepost's list really need the root user

Priya asks for these: add a billing contact, change the account name, close an unused standalone test account, fix a bucket policy that denies everyone, and view a normal monthly bill.

#### 1. Check the Root-Only List **Short list, rest is IAM**

Do not guess from how "important" a job sounds. AWS publishes the list of root-only tasks. Account name, contacts, alternate contacts, payment currency and Regions are not on it. In an organization with centralised root access, the locked bucket can be fixed from the management account instead.

```javascript
// Approach: look the job up instead of guessing.
const rootOnly = new Set([
    "change root email",
    "close standalone account",
    "reopen account",
    "restore the only admin's permissions",
    "unlock a deny-all bucket policy",
    "turn on S3 MFA Delete",
]);

const jobs = [
    "add billing contact",
    "change account name",
    "close standalone account",
    "unlock a deny-all bucket policy",
    "view monthly bill",
];
for (const job of jobs) {
    console.log(`${job}: ${rootOnly.has(job) ? "root" : "admin role"}`);
}
// add billing contact: admin role
// change account name: admin role
// close standalone account: root
// unlock a deny-all bucket policy: root
// view monthly bill: admin role
// Cost: a role can view the bill only after root has turned on Billing access once.
```

- **Tip:** the list in the code is a short extract. Read the full list in the [root user page](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_root-user.html).

> **Interactive animation:** `t03-q-rootonly`

3. Tomas allows reading the photos bucket, but every download is still refused

Tomas wrote a policy for himself with the bucket ARN. Downloading `2026/12/02/KP-7F3K9Q.jpg` fails with `AccessDenied`.

#### 1. Name the Bucket Only **Refused**

A bucket and the objects inside it are two different resources with two different ARNs. Reading a photo acts on an *object*. The bucket ARN does not match it, so no statement allows the request.

<!-- iam-enforced-after: 5 -->
```javascript
// Approach: allow s3:GetObject on the bucket ARN.
import {
    IAMClient, CreateUserCommand, PutUserPolicyCommand, CreateAccessKeyCommand,
} from "@aws-sdk/client-iam";
import { S3Client, CreateBucketCommand, PutObjectCommand, GetObjectCommand } from "@aws-sdk/client-s3";

const iam = new IAMClient({});
const admin = new S3Client({});
const Bucket = "kitepost-pod-photos-123456789012";
const Key = "2026/12/02/KP-7F3K9Q.jpg";
await admin.send(new CreateBucketCommand({ Bucket }));
await admin.send(new PutObjectCommand({ Bucket, Key, Body: "photo bytes" }));
await iam.send(new CreateUserCommand({ UserName: "tomas" }));
await iam.send(new PutUserPolicyCommand({
    UserName: "tomas",
    PolicyName: "read-photos",
    PolicyDocument: JSON.stringify({
        Version: "2012-10-17",
        Statement: [
            { Effect: "Allow", Action: "s3:GetObject", Resource: `arn:aws:s3:::${Bucket}`  },
        ],
    }),
}));
const { AccessKey } = await iam.send(new CreateAccessKeyCommand({ UserName: "tomas" }));

const credentials = { accessKeyId: AccessKey.AccessKeyId, secretAccessKey: AccessKey.SecretAccessKey };
const tomas = new S3Client({ credentials });
try {
    await tomas.send(new GetObjectCommand({ Bucket, Key }));
    console.log("downloaded");
} catch (error) {
    console.log(error.name);  // AccessDenied
}
// Trade-off: none. The policy grants nothing useful for downloads.
```

#### 2. Name the Objects **Allowed**

Add `/*` after the bucket name. It means "any object in this bucket". Listing the bucket is a different action, `s3:ListBucket`, and that one does use the bucket ARN without `/*`.

<!-- iam-enforced-after: 5 -->
```javascript
// Approach: allow s3:GetObject on the object ARN.
import {
    IAMClient, CreateUserCommand, PutUserPolicyCommand, CreateAccessKeyCommand,
} from "@aws-sdk/client-iam";
import { S3Client, CreateBucketCommand, PutObjectCommand, GetObjectCommand } from "@aws-sdk/client-s3";

const iam = new IAMClient({});
const admin = new S3Client({});
const Bucket = "kitepost-pod-photos-123456789012";
const Key = "2026/12/02/KP-7F3K9Q.jpg";
await admin.send(new CreateBucketCommand({ Bucket }));
await admin.send(new PutObjectCommand({ Bucket, Key, Body: "photo bytes" }));
await iam.send(new CreateUserCommand({ UserName: "tomas" }));
await iam.send(new PutUserPolicyCommand({
    UserName: "tomas",
    PolicyName: "read-photos",
    PolicyDocument: JSON.stringify({
        Version: "2012-10-17",
        Statement: [
            { Effect: "Allow", Action: "s3:GetObject", Resource: `arn:aws:s3:::${Bucket}/*`  },
        ],
    }),
}));
const { AccessKey } = await iam.send(new CreateAccessKeyCommand({ UserName: "tomas" }));

const credentials = { accessKeyId: AccessKey.AccessKeyId, secretAccessKey: AccessKey.SecretAccessKey };
const tomas = new S3Client({ credentials });
const { Body } = await tomas.send(new GetObjectCommand({ Bucket, Key }));
console.log(await Body.transformToString());  // photo bytes
// Trade-off: every object is readable. Narrow the path (for example /2026/*) when you can.
```

- **Tip:** in real life Tomas would get this through a role, not an IAM user with a key. The user keeps the example short.

> **Interactive animation:** `t03-q-arn`

---

<a id="4-iam-basics"></a>

## 4. IAM Basics: Users, Roles and Policies

### Theory

- **Without a matching Allow** `Denied` <!-- good -->
- **Price of IAM** `No extra charge` <!-- great -->
- **Access keys per IAM user** `At most 2` <!-- ok -->
- **Role session, default** `1 hour` <!-- good -->

**AWS Identity and Access Management (IAM)** is the service that decides who may do what in your account. Every call to AWS passes two checks. **Authentication** asks "who are you?" and checks the signature on the request. **Authorisation** asks "may you do this?" and checks policies.

> **Diagram:** `t04-two-checks` — Every Call Passes Two Checks. Signed request → authentication (is the signature from a known identity?) → authorisation (does a policy allow this action on this resource?) → S3 does the work, or the call fails.

1. **A principal makes the request.** It is the root user, an IAM user or a role session. An AWS service can also be a principal.
2. **The request says what it wants.** An **action** such as `s3:PutObject` on a **resource** such as one object in a bucket.
3. **Nothing is allowed by default.** A new user or role can do nothing until a policy says so.
4. **Permissions are written as policies.** A policy is a small JSON document.
5. **Prefer credentials that expire.** People and programs should use roles, not keys that live for years.

To see which principal your terminal is using, ask AWS. This call needs no permission.

```bash
# Which account do my credentials belong to?
aws sts get-caller-identity --query Account --output text
# 123456789012
```

The full answer also holds an ARN (Amazon Resource Name, the unique name of a thing in AWS) and a user id. Run it first whenever something is refused: you may not be who you think you are.

#### Users, Groups and Roles

1. **IAM user.** One identity inside one account, with long-term credentials: a console password, up to two **access keys**, or both. A new user has no permissions.
2. **IAM group.** A set of IAM users that share policies. A group cannot be inside another group, and it cannot sign in or make calls.
3. **IAM role.** An identity with permissions but no password and no access keys. Someone who is trusted **assumes** it and gets **temporary credentials**.
4. **Access key.** A key id plus a secret, used to sign calls from code. An id that starts with `AKIA` is long-term. One that starts with `ASIA` is temporary.
5. **Temporary credentials** have a third part, a **session token**, and they expire. A long-term key works until somebody turns it off.

```text
Tomas's old laptop key     AKIA...  works today, next month and next year
Session of a role          ASIA...  plus a session token, gone after 1 hour by default
```

> **Diagram:** `t04-identities` — Users Keep Keys, Roles Lend Them. An IAM user holds its own long-term key; a group only shares policies with users; a role is assumed and hands out credentials that expire.

A role has two parts. The **trust policy** says who may assume it. The **permissions policy** says what it may do then. This snippet makes a role that principals of the production account may assume, and then assumes it.

```javascript
import { IAMClient, CreateRoleCommand } from "@aws-sdk/client-iam";
import { STSClient, AssumeRoleCommand } from "@aws-sdk/client-sts";

const iam = new IAMClient({});
const trustPolicy = { Version: "2012-10-17", Statement: [{
    Effect: "Allow",
    // ":root" means "this account"; the caller needs its own permission to assume
    Principal: { AWS: "arn:aws:iam::123456789012:root" },
    Action: "sts:AssumeRole",
}] };
const { Role } = await iam.send(new CreateRoleCommand({
    RoleName: "parcel-report",
    AssumeRolePolicyDocument: JSON.stringify(trustPolicy),
}));

// STS (Security Token Service) hands out the temporary credentials.
const { Credentials } = await new STSClient({}).send(new AssumeRoleCommand({
    RoleArn: Role.Arn, RoleSessionName: "tomas",
}));
console.log(Credentials.AccessKeyId.slice(0, 4));  // ASIA
console.log(Boolean(Credentials.SessionToken));  // true
console.log(Math.round((Credentials.Expiration - Date.now()) / 60000), "minutes");  // 60 minutes
```

A role can allow longer sessions, from 1 to 12 hours. How trust works across accounts is [topic 22](#22-roles-sts).

#### Reading a Policy Line by Line

This policy lets the merchant portal read label PDFs.

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "ReadLabels",
      "Effect": "Allow",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::kitepost-labels-123456789012/*",
      "Condition": { "Bool": { "aws:SecureTransport": "true" } }
    }
  ]
}
```

1. **`Version`** is the version of the policy language. Always write `2012-10-17`. It is not today's date and not the version of your file.
2. **`Statement`** is a list of rules. Each rule is read on its own.
3. **`Sid`** is an optional name for a rule, letters and digits only.
4. **`Effect`** is `Allow` or `Deny`, spelled exactly like that.
5. **`Action`** is `service:Operation`. `*` stands for any characters, so `s3:Get*` covers every S3 action that starts with `Get`.
6. **`Resource`** is the ARN the rule is about. A bucket and the objects in it are different resources: `…:::kitepost-labels-123456789012` is the bucket, and the same ARN with `/*` is every object.
7. **`Condition`** adds a test. Here the rule counts only when the call uses HTTPS. If the request does not carry the tested key, the condition is normally false.

> **Diagram:** `t04-statement` — A Statement Applies Only When Every Line Matches. Request GetObject on M-1042/KP-7F3K9Q.pdf over HTTPS → compared with Action, Resource and Condition → all three match, so the Allow counts.

A managed policy can hold at most 6,144 characters, not counting white space.

#### Where a Policy Is Attached

1. **Identity-based policy.** Attached to a user, group or role. It says what that identity may do. It has no `Principal` line, because the owner is the principal.
2. **Resource-based policy.** Attached to a resource, such as an S3 bucket or an SQS queue. It names a `Principal`: who may use this resource.
3. **A role's trust policy** is a resource-based policy. The role is the resource.
4. **Inside one account** an Allow on either side is usually enough. Role trust policies and KMS key policies are the exceptions: they must allow the principal themselves.
5. **Across accounts** both sides must allow. See [topic 21](#21-policy-evaluation).

> **Diagram:** `t04-two-sides` — Two Places to Write a Permission. Identity-based policy on portal-ec2-role names actions and resources; resource-based policy on the bucket also names the principal.

Identity-based policies come in three kinds.

1. **AWS managed.** Written and updated by AWS, such as `ReadOnlyAccess`. You cannot edit it, and it can grow when AWS adds services. Good to start with, often wider than you need.
2. **Customer managed.** Written by you, reusable on many identities, with up to 5 saved versions. This is the normal choice.
3. **Inline.** Stored inside one user, group or role and deleted with it. Use it when a rule must never be shared.

#### Three Rules Decide Every Request

For one account with only identity-based and resource-based policies, three rules are enough.

1. **Default deny.** If no statement matches, the answer is no. This is called an **implicit deny**.
2. **An explicit Allow** that matches turns the answer into yes.
3. **An explicit Deny** that matches wins over every Allow. It does not matter which policy holds it or in which order the statements stand.

> **Diagram:** `t04-three-rules` — Deny First, Then Allow, Otherwise No. A matching Deny → denied. No matching Deny but a matching Allow → allowed. Neither → denied.

The rules fit in a few lines of code. This is a teaching model for one policy, without conditions.

```javascript
const statements = [
    { Effect: "Allow", Action: "s3:*", Resource: "arn:aws:s3:::kitepost-pod-photos-123456789012/*" },
    { Effect: "Deny", Action: "s3:DeleteObject", Resource: "*" },
];
// "*" in a pattern stands for any characters
const matches = (pattern, value) =>
    new RegExp(`^${pattern.replace(/[.+^${}()|[\]\\]/g, "\\$&").replaceAll("*", ".*")}$`).test(value);

function decide(action, resource) {
    const hits = statements.filter((s) => matches(s.Action, action) && matches(s.Resource, resource));
    if (hits.some((s) => s.Effect === "Deny")) return "explicit deny";
    return hits.length > 0 ? "allowed" : "implicit deny";
}

const photo = "arn:aws:s3:::kitepost-pod-photos-123456789012/2026/12/02/KP-7F3K9Q.jpg";
console.log(decide("s3:GetObject", photo));  // allowed
console.log(decide("s3:DeleteObject", photo));  // explicit deny
console.log(decide("sqs:SendMessage", "arn:aws:sqs:us-east-1:123456789012:scan-events"));  // implicit deny
```

Real AWS has more layers that can only narrow the answer: organization rules, permissions boundaries and session limits. They are [topic 21](#21-policy-evaluation).

#### How People and Programs Get Credentials

1. **People** should sign in through **IAM Identity Center** or another identity provider. Tomas picks an account and a role such as `KitepostDeveloper` and gets temporary credentials. See [topic 23](#23-organizations-identity-center).
2. **Code on EC2** uses an **instance profile**, a holder that attaches exactly one role to an instance. The AWS SDK fetches the role's credentials from the instance and renews them.
3. **A Lambda function** has an **execution role**. Its trust policy names `lambda.amazonaws.com`, and Lambda assumes it for you.
4. **Code outside AWS** should also get temporary credentials, for example a CI job through OpenID Connect (see [topic 22](#22-roles-sts)).
5. **IAM users** are for the cases roles cannot cover, such as a third-party tool that only accepts a fixed key, or an emergency sign-in.
6. **MFA** (multi-factor authentication) asks for a second proof. Prefer a passkey or security key. An authenticator app also works. SMS codes are no longer supported.

> **Diagram:** `t04-who-gets-what` — People and Programs Each Get a Role. Tomas → IAM Identity Center → KitepostDeveloper; the portal on EC2 → instance profile → portal-ec2-role; Lambda → scan-ingest-role. All receive temporary credentials.

With roles, there is no key in the code, in a file or in the repository. The SDK finds the credentials by itself, as [topic 5](#5-cli-sdk-credentials) shows. On your own computer, `aws sso login` (Identity Center) or `aws login` (console sign-in, CLI 2.32.0 or later) also gives temporary credentials.

#### Reading an Access Denied Message

The message tells you most of what you need. It has this shape:

```text
User: arn:aws:sts::123456789012:assumed-role/portal-ec2-role/i-0f1e2d3c4b5a69788
is not authorized to perform: s3:PutObject
on resource: "arn:aws:s3:::kitepost-labels-123456789012/M-1042/KP-7F3K9Q.pdf"
because no identity-based policy allows the s3:PutObject action
```

1. **Who.** Is it the identity you expected? Here it is a role session, not a person.
2. **What and where.** Compare the action and the resource ARN with your policy, character by character.
3. **`because no … policy allows`** is an implicit deny. You need an Allow.
4. **`with an explicit deny in a … policy`** means a Deny statement matched. A new Allow will not help.
5. **One reason at a time.** When several policy types refuse, only one is named. After a fix a second reason may appear.
6. **Fresh changes take a moment.** IAM is **eventually consistent**: a new role or policy may not work everywhere for a short time. AWS states no exact time.

> **Diagram:** `t04-denied` — The Message Names Who, What, Where and Why. The four parts of an access denied message, each with the check it asks for.

Some services also put an **authorization id** in the message. With it, `aws iam-toolbox get-request-authorization-details` (CLI 2.40.4 or later) can show which checks ran and which policies matched. The record is not guaranteed to exist.

> **Analogy** 🎬
>
> **Picture it — a depot with coloured visitor badges**
>
> At the depot door the guard first checks your photo: that is authentication. Then each inner door reads your badge: that is authorisation. A door stays shut unless your badge is on its list. A "never" sticker on the badge beats every list. A visitor badge is a role: you borrow it at the desk, and it stops working at the end of the day.

> **Interactive animation:** `t04-evaluate`

#### When to Use It & How to Approach Problems with It

1. **A program in AWS needs to call a service?** Give it a role. Do not create a user.
2. **A person needs access?** Use Identity Center and a role.
3. **Writing a policy?** List the exact actions the code calls, then the exact ARNs. Widen only when a real call is refused.
4. **Something is refused?** Run `get-caller-identity`, then read who, action, resource and reason.
5. **Cleaning up?** Look at the **credential report** (all users and their passwords and keys) and at **last accessed** data (which services an identity used). [Topic 21](#21-policy-evaluation) adds IAM Access Analyzer.

- **Strength — One language for everything.** The same policy shape protects S3, queues, tables and servers.
- **Strength — Safe by default.** A forgotten permission fails closed.
- **Weakness — Easy to over-grant.** `*` makes the error go away and leaves the door open.
- **Weakness — Not instant.** Changes need a moment to spread, so do not edit IAM inside a critical request path.

> **Key idea**
>
> No match means no. A matching Allow means yes. A matching Deny means no, whatever else says yes.

> **Tip**
>
> Start from an AWS managed policy while you explore, then replace it with a customer managed policy that names only your resources.

> **Warning**
>
> Never put access keys in code, in a mobile app or in a repository. The credentials file stores them in plain text.

> **Interview**
>
> "User or role?" A user has its own long-term credentials. A role has none; whoever is trusted assumes it and gets credentials that expire.

### Questions

1. Which permissions should the scan-ingest function get?

The Lambda function `scan-ingest` takes scan events from the queue `scan-events` and writes them to the table `Parcels`. It also writes logs.

#### 1. Attach AdministratorAccess **Works, far too wide**

The tempting picture is "make the errors stop". The function then runs, and it could also delete every table, read every delivery photo and create new users. A bug or a bad library inside the function gets the same power. Picture what the code does, not what would be convenient.

The function needs three services. `AdministratorAccess` grants all of them, including IAM itself.

- **Tip:** an admin role is also a path to more access, because it can change policies.

#### 2. One Role With Only Its Own Actions **Small blast radius**

Follow the data: it takes from a queue, puts into a table and writes logs. Name those actions and those ARNs. The trust policy names `lambda.amazonaws.com`, so only Lambda can assume the role.

```javascript
// Approach: one role for one function; each statement is one thing the code does.
import { IAMClient, CreatePolicyCommand, CreateRoleCommand, AttachRolePolicyCommand,
    ListAttachedRolePoliciesCommand, GetPolicyVersionCommand } from "@aws-sdk/client-iam";

const iam = new IAMClient({});
const trust = { Version: "2012-10-17", Statement: [
    { Effect: "Allow", Principal: { Service: "lambda.amazonaws.com" }, Action: "sts:AssumeRole" },
] };
const allow = (Action, Resource) => ({ Effect: "Allow", Action, Resource });
const place = "us-east-1:123456789012";
const permissions = { Version: "2012-10-17", Statement: [
    allow(["sqs:ReceiveMessage", "sqs:DeleteMessage", "sqs:GetQueueAttributes"],
        `arn:aws:sqs:${place}:scan-events`),
    allow(["dynamodb:PutItem", "dynamodb:UpdateItem"], `arn:aws:dynamodb:${place}:table/Parcels`),
    allow("logs:CreateLogGroup", `arn:aws:logs:${place}:*`),
    allow(["logs:CreateLogStream", "logs:PutLogEvents"],
        `arn:aws:logs:${place}:log-group:/aws/lambda/scan-ingest:*`),
] };

await iam.send(new CreateRoleCommand({
    RoleName: "scan-ingest-role", AssumeRolePolicyDocument: JSON.stringify(trust),
}));
const { Policy } = await iam.send(new CreatePolicyCommand({
    PolicyName: "scan-ingest-access", PolicyDocument: JSON.stringify(permissions),
}));
await iam.send(new AttachRolePolicyCommand({ RoleName: "scan-ingest-role", PolicyArn: Policy.Arn }));

// Read back what is really attached.
const { AttachedPolicies } = await iam.send(
    new ListAttachedRolePoliciesCommand({ RoleName: "scan-ingest-role" }));
console.log(AttachedPolicies.map((policy) => policy.PolicyName));  // [ 'scan-ingest-access' ]
const { PolicyVersion } = await iam.send(
    new GetPolicyVersionCommand({ PolicyArn: Policy.Arn, VersionId: "v1" }));
const stored = JSON.parse(decodeURIComponent(PolicyVersion.Document));
for (const statement of stored.Statement) console.log([statement.Action].flat().join(" "));
// sqs:ReceiveMessage sqs:DeleteMessage sqs:GetQueueAttributes
// dynamodb:PutItem dynamodb:UpdateItem
// logs:CreateLogGroup
// logs:CreateLogStream logs:PutLogEvents
// Trade-off: a new feature needs a policy change, and that change is visible in review.
```

- **Tip:** AWS has a managed policy for this, `AWSLambdaSQSQueueExecutionRole`. It covers the queue and the logs on `*`, and nothing for the table.

> **Interactive animation:** `t04-q-role`

2. The portal cannot save a label PDF and gets AccessDenied

The role `portal-ec2-role` has this rule, yet uploading `M-1042/KP-7F3K9Q.pdf` fails.

```text
Effect:   Allow
Action:   s3:PutObject
Resource: arn:aws:s3:::kitepost-labels-123456789012
```

#### 1. Allow Everything in S3 **Upload works, photos exposed**

The quick fix is `s3:*` on `*`. The label is saved, so it looks solved. The same role can now also delete delivery photos, which Kitepost must keep for 18 months. The snippet shows both. To play the part of the server, we let the account assume the role.

<!-- iam-enforced-after: 6 -->
```javascript
// Approach: widen the policy until the error disappears.
import { IAMClient, CreateRoleCommand, PutRolePolicyCommand } from "@aws-sdk/client-iam";
import { STSClient, AssumeRoleCommand } from "@aws-sdk/client-sts";
import { S3Client, CreateBucketCommand, PutObjectCommand, DeleteObjectCommand } from "@aws-sdk/client-s3";

const iam = new IAMClient({});
const labels = "kitepost-labels-123456789012";
const photos = "kitepost-pod-photos-123456789012";
const photo = "2026/12/02/KP-7F3K9Q.jpg";
const admin = new S3Client({});
await admin.send(new CreateBucketCommand({ Bucket: labels }));
await admin.send(new CreateBucketCommand({ Bucket: photos }));
await admin.send(new PutObjectCommand({ Bucket: photos, Key: photo, Body: "photo" }));
const policy = (Statement) => JSON.stringify({ Version: "2012-10-17", Statement: [Statement] });
const { Role } = await iam.send(new CreateRoleCommand({ RoleName: "portal-ec2-role",
    AssumeRolePolicyDocument: policy({ Effect: "Allow", Action: "sts:AssumeRole",
        Principal: { AWS: "arn:aws:iam::123456789012:root" } }) }));
await iam.send(new PutRolePolicyCommand({ RoleName: "portal-ec2-role", PolicyName: "labels",
    PolicyDocument: policy({ Effect: "Allow", Action: "s3:*", Resource: "*" }) }));
const { Credentials: c } = await new STSClient({}).send(
    new AssumeRoleCommand({ RoleArn: Role.Arn, RoleSessionName: "portal" }));

const s3 = new S3Client({ credentials: { accessKeyId: c.AccessKeyId,
    secretAccessKey: c.SecretAccessKey, sessionToken: c.SessionToken } });
const attempt = (command) => s3.send(command).then(() => "allowed", (error) => error.name);
console.log("save label:",
    await attempt(new PutObjectCommand({ Bucket: labels, Key: "M-1042/KP-7F3K9Q.pdf", Body: "label" })));
// save label: allowed
console.log("delete photo:", await attempt(new DeleteObjectCommand({ Bucket: photos, Key: photo })));
// delete photo: allowed
// Trade-off: one error gone, and a new risk that nobody will notice until it hurts.
```

#### 2. Point the Rule at the Objects **Two characters fix it**

`s3:PutObject` acts on an object, and the rule names only the bucket. The message would show the object ARN, ending in the key. Add `/*` and nothing else.

<!-- iam-enforced-after: 6 -->
```javascript
// Approach: keep one action and make the ARN match objects, not the bucket.
import { IAMClient, CreateRoleCommand, PutRolePolicyCommand } from "@aws-sdk/client-iam";
import { STSClient, AssumeRoleCommand } from "@aws-sdk/client-sts";
import { S3Client, CreateBucketCommand, PutObjectCommand, DeleteObjectCommand } from "@aws-sdk/client-s3";

const iam = new IAMClient({});
const labels = "kitepost-labels-123456789012";
const photos = "kitepost-pod-photos-123456789012";
const photo = "2026/12/02/KP-7F3K9Q.jpg";
const admin = new S3Client({});
await admin.send(new CreateBucketCommand({ Bucket: labels }));
await admin.send(new CreateBucketCommand({ Bucket: photos }));
await admin.send(new PutObjectCommand({ Bucket: photos, Key: photo, Body: "photo" }));
const policy = (Statement) => JSON.stringify({ Version: "2012-10-17", Statement: [Statement] });
const { Role } = await iam.send(new CreateRoleCommand({ RoleName: "portal-ec2-role",
    AssumeRolePolicyDocument: policy({ Effect: "Allow", Action: "sts:AssumeRole",
        Principal: { AWS: "arn:aws:iam::123456789012:root" } }) }));
await iam.send(new PutRolePolicyCommand({ RoleName: "portal-ec2-role", PolicyName: "labels",
    PolicyDocument: policy({ Effect: "Allow", Action: "s3:PutObject",
        Resource: `arn:aws:s3:::${labels}/*` }) }));
const { Credentials: c } = await new STSClient({}).send(
    new AssumeRoleCommand({ RoleArn: Role.Arn, RoleSessionName: "portal" }));

const s3 = new S3Client({ credentials: { accessKeyId: c.AccessKeyId,
    secretAccessKey: c.SecretAccessKey, sessionToken: c.SessionToken } });
const attempt = (command) => s3.send(command).then(() => "allowed", (error) => error.name);
console.log("save label:",
    await attempt(new PutObjectCommand({ Bucket: labels, Key: "M-1042/KP-7F3K9Q.pdf", Body: "label" })));
// save label: allowed
console.log("delete photo:", await attempt(new DeleteObjectCommand({ Bucket: photos, Key: photo })));
// delete photo: AccessDenied
// Trade-off: reading a label back would need s3:GetObject added, on the same ARN.
```

> **Interactive animation:** `t04-q-upload`

3. Tomas has full S3 access, so why can he not delete a photo?

Tomas is, for this test, an IAM user in the group `Developers`. His own policy allows `s3:*` on everything. The group has one Deny: nobody may delete objects from the photo bucket.

#### 1. Apply the Three Rules **Deny wins**

Collect every statement that applies to him: his own and his group's. Then look for a matching Deny before you look for an Allow. Reading a photo meets one Allow. Deleting meets the same Allow and also the Deny.

<!-- iam-enforced-after: 8 -->
```javascript
// Approach: an Allow on the user and a Deny on the group apply together.
import { IAMClient, CreateGroupCommand, PutGroupPolicyCommand, CreateUserCommand, AddUserToGroupCommand,
    PutUserPolicyCommand, CreateAccessKeyCommand } from "@aws-sdk/client-iam";
import { S3Client, CreateBucketCommand, PutObjectCommand, GetObjectCommand,
    DeleteObjectCommand } from "@aws-sdk/client-s3";

const iam = new IAMClient({});
const Bucket = "kitepost-pod-photos-123456789012";
const Key = "2026/12/02/KP-7F3K9Q.jpg";
const admin = new S3Client({});
await admin.send(new CreateBucketCommand({ Bucket }));
await admin.send(new PutObjectCommand({ Bucket, Key, Body: "photo" }));
const policy = (Effect, Action, Resource) =>
    JSON.stringify({ Version: "2012-10-17", Statement: [{ Effect, Action, Resource }] });
await iam.send(new CreateGroupCommand({ GroupName: "Developers" }));
await iam.send(new PutGroupPolicyCommand({ GroupName: "Developers", PolicyName: "keep-photos",
    PolicyDocument: policy("Deny", "s3:DeleteObject", `arn:aws:s3:::${Bucket}/*`) }));
await iam.send(new CreateUserCommand({ UserName: "tomas" }));
await iam.send(new AddUserToGroupCommand({ GroupName: "Developers", UserName: "tomas" }));
await iam.send(new PutUserPolicyCommand({ UserName: "tomas", PolicyName: "all-of-s3",
    PolicyDocument: policy("Allow", "s3:*", "*") }));
const { AccessKey } = await iam.send(new CreateAccessKeyCommand({ UserName: "tomas" }));

const s3 = new S3Client({ credentials: {
    accessKeyId: AccessKey.AccessKeyId, secretAccessKey: AccessKey.SecretAccessKey } });
const attempt = (command) => s3.send(command).then(() => "allowed", (error) => error.name);
console.log("read:", await attempt(new GetObjectCommand({ Bucket, Key })));  // read: allowed
console.log("delete:", await attempt(new DeleteObjectCommand({ Bucket, Key })));  // delete: AccessDenied
// Trade-off: a Deny is a strong guard, but anyone who may edit the group can remove it.
```

- **Tip:** to let him delete, you must change or remove the Deny. No extra Allow can beat it.

---

<a id="5-cli-sdk-credentials"></a>

## 5. The CLI, the SDK and Credentials

### Theory

- **Credential search** `first match wins` <!-- ok -->
- **`aws login` keys** `15 min, renewed up to 12 h` <!-- great -->
- **Default Region in the SDK** `none` <!-- bad -->
- **SDK tries per call** `3 (DynamoDB 4)` <!-- good -->

The **AWS CLI** (command line interface) is the program `aws` that you type in a terminal. The **SDK** (software development kit) is the library your program imports. Both send the same signed HTTPS calls that [topic 1](#1-what-aws-is) described. To sign a call they need **credentials** (keys that prove who you are) and a **Region** (where to send it).

1. **No keys in code.** A key in a file of source code gets committed, copied and leaked.
2. **Prefer temporary credentials.** They expire by themselves. On your laptop, sign in. On AWS, use a role ([topic 4](#4-iam-basics)).
3. **Settings are searched for.** The tool looks in several places, in a fixed order, and stops at the first one that has an answer.
4. **Ask who you are first.** Run `aws sts get-caller-identity` before you change anything.
5. **Lists come in pages.** One call often returns only the first part of the answer.

#### Setting Up the AWS CLI

Use CLI **version 2**. Version 1 is in maintenance mode. On Linux the documented install command is `curl -fsSL https://awscli.amazonaws.com/v2/install.sh | bash`. It installs for your user only; `--system` installs for all users. macOS and Windows have their own installers. You can also use a zip file or a Docker image.

Then give the CLI a way to sign in. These are the choices you meet most often:

1. **`aws login`** (recommended). A browser opens and you sign in as you do for the console. It works for the root user, IAM users and federated users. It needs CLI 2.32.0 or later. The keys last 15 minutes and are renewed for up to 12 hours.
2. **`aws configure sso`**, then `aws sso login`. This is for **IAM Identity Center**, the service that gives staff one sign-in for many accounts ([topic 23](#23-organizations-identity-center)). Kitepost uses it.
3. **`aws configure`** with an access key of an IAM user. The key never expires and sits in a plain text file. AWS marks this "not recommended". Older tutorials start here.
4. **AWS CloudShell**. A terminal inside the console. You are already signed in and the CLI and Node.js are installed. There is nothing to set up.

```bash
# Not run here: needs a browser and a real sign-in
aws configure sso --profile kitepost-dev   # asks for the start URL, SSO Region, account and role
aws sso login --profile kitepost-dev       # repeat when the session has expired
aws login                                  # the other way: sign in with console credentials
```

> **Diagram:** `t05-signin-paths` — Sign In and Let the Keys Expire. Three ways from a laptop to AWS: aws login, IAM Identity Center and a stored access key.

CloudShell has limits. You get 1 vCPU, 2 GiB of memory and 1 GB of saved home directory per Region. The session ends after 20 to 30 minutes without keyboard or mouse input, even if a command is still running. Its saved files are deleted 120 days after your last session in that Region.

#### Config Files and Named Profiles

A **profile** is a named set of settings. The CLI and the SDK read the same two files in the folder `~/.aws/`.

1. **`config`** holds settings: Region, output format, how to sign in. A named profile is written `[profile kitepost-dev]`. The default one is just `[default]`.
2. **`credentials`** holds only keys: `aws_access_key_id`, `aws_secret_access_key` and `aws_session_token`. Here a profile is written `[kitepost-dev]`, without the word `profile`.
3. **If both files give keys** for one profile, `credentials` wins.
4. **Named profiles inherit nothing** from `[default]`.
5. **Choose a profile** with `--profile` on the command line, or the variable `AWS_PROFILE`. The option beats the variable. With neither, you get `default`.

```ini
# ~/.aws/config
[default]
region = us-east-1
output = json

[profile kitepost-dev]
sso_session = kitepost
sso_account_id = 111122223333
sso_role_name = KitepostDeveloper
region = us-east-1

[sso-session kitepost]
sso_start_url = https://kitepost.awsapps.com/start
sso_region = us-east-1
sso_registration_scopes = sso:account:access
```

> **Diagram:** `t05-two-files` — Two Files, Two Ways to Name a Profile. The config file holds settings and sign-in; the credentials file holds only keys.

#### Where Credentials and Region Come From

This list of places is called the **credential provider chain**. A **provider** is one place that can hand out keys. The chain stops at the first provider that answers, even if that answer is wrong for what you want.

The AWS CLI documents this order, highest first:

1. Options on the command line, such as `--profile`.
2. Environment variables, such as `AWS_ACCESS_KEY_ID`.
3. A profile that assumes a role (`role_arn`), then one that uses a web identity token.
4. An IAM Identity Center profile.
5. The `credentials` file.
6. An external program (`credential_process`).
7. Keys in the `config` file.
8. Container credentials (ECS, the container service).
9. The EC2 instance profile (the role attached to a server).

The SDK for JavaScript in Node.js has its own order:

```text
1. fromEnv                environment variables
2. fromSSO                IAM Identity Center profile
3. fromIni                the two shared files
4. fromLoginCredentials   aws login
5. fromProcess            external program
6. fromTokenFile          web identity token file
7. fromContainerMetadata  container role (ECS)
8. fromInstanceMetadata   EC2 instance profile
A credentials value passed in code beats all of them.
```

> **Diagram:** `t05-chain` — The SDK Stops at the First Place That Answers. Eight providers in order, with the one that answers on a laptop, a server and a container.

The **Region** is found separately:

1. **CLI:** `--region`, then the variable `AWS_REGION`, then `AWS_DEFAULT_REGION`, then the profile.
2. **SDK:** `region` in the client's constructor, then `AWS_REGION`, then the `config` file.
3. **Nothing found:** there is no default. The CLI stops with "You must specify a region".

The same code therefore runs everywhere without change. On a laptop it finds your sign-in. On the portal server it finds the role `portal-ec2-role`. In the function `scan-ingest` it gets the role `scan-ingest-role`. You write `new S3Client({})` and pass no keys.

Temporary keys run out. Current SDKs keep them in memory and fetch new ones before they expire, so you write no code for that. [Topic 22](#22-roles-sts) shows how roles hand them out.

#### Shaping CLI Output

A CLI command prints the service's whole answer. Three settings shape it.

1. **Server-side filter** (`--filters`, `--filter...`). The service sends back only matches. The names differ between services.
2. **`--query`**. The CLI filters the answer after it arrives. It is written in **JMESPath**, a small language for picking fields out of JSON.
3. **`--output`**: `json` (the default), `yaml`, `yaml-stream`, `text` (tab separated), `table` or `off` (print nothing). Set a default with `output` in the profile.

```text
Contents[].Key                      the key of every object
Contents[?Size > `400000`].Key      only objects over 400,000 bytes
Contents[].{key: Key, bytes: Size}  rename and keep two fields
Contents[0]                         the first one
sum(Contents[].Size)                a function over a list
```

```bash
aws s3 mb s3://kitepost-pod-photos-123456789012
head -c 420000 /dev/zero > big.jpg
head -c 310000 /dev/zero > small.jpg
aws s3 cp big.jpg s3://kitepost-pod-photos-123456789012/2026/12/02/KP-7F3K9Q.jpg
aws s3 cp small.jpg s3://kitepost-pod-photos-123456789012/2026/12/02/KP-2M8XTD.jpg
aws s3api list-objects-v2 --bucket kitepost-pod-photos-123456789012 \
  --query 'Contents[?Size > `400000`].Key' --output text
aws s3api list-objects-v2 --bucket kitepost-pod-photos-123456789012 \
  --query 'sum(Contents[].Size)'
# make_bucket: kitepost-pod-photos-123456789012
# upload: ./big.jpg to s3://kitepost-pod-photos-123456789012/2026/12/02/KP-7F3K9Q.jpg
# upload: ./small.jpg to s3://kitepost-pod-photos-123456789012/2026/12/02/KP-2M8XTD.jpg
# 2026/12/02/KP-7F3K9Q.jpg
# 730000
```

> **Diagram:** `t05-query-pipeline` — The Server Filters First, Your Laptop Last. A request passes the service filter, then --query, then the output format.

Version 2 sends long output through a **pager** (`less` on Linux and macOS). The terminal seems stuck at `(END)`. Press `q`, or turn the pager off with `--no-cli-pager` or `AWS_PAGER=""`. Do this in every script.

#### Pages, Waiting and Dry Runs

Services return long lists one **page** at a time, with a **token** that asks for the next page. The CLI follows the tokens for you.

1. **`--page-size 100`** asks for smaller pages. The output is the same. It helps when a big call times out.
2. **`--max-items 100`** stops early and returns a token. Pass it back with `--starting-token`.
3. **`--no-paginate`** fetches only the first page.
4. **The trap.** With `--output text`, `--query` runs once **per page**. With `json` or `yaml` it runs once on the joined result.

```bash
aws s3 mb s3://kitepost-labels-123456789012
echo label > label.pdf
aws s3 cp label.pdf s3://kitepost-labels-123456789012/M-1042/KP-2M8XTD.pdf
aws s3 cp label.pdf s3://kitepost-labels-123456789012/M-1042/KP-7F3K9Q.pdf
# "Give me the first key" with one key per page
aws s3api list-objects-v2 --bucket kitepost-labels-123456789012 --page-size 1 \
  --query 'Contents[0].Key' --output text
# make_bucket: kitepost-labels-123456789012
# upload: ./label.pdf to s3://kitepost-labels-123456789012/M-1042/KP-2M8XTD.pdf
# upload: ./label.pdf to s3://kitepost-labels-123456789012/M-1042/KP-7F3K9Q.pdf
# M-1042/KP-2M8XTD.pdf
# M-1042/KP-7F3K9Q.pdf
```

> **Diagram:** `t05-text-trap` — Text Output Runs the Query Once per Page. The same two pages give one line with JSON output and two lines with text output.

Two more tools make scripts safe:

1. **`wait`** polls until something is ready. `aws ec2 wait instance-running` checks every 15 seconds, at most 40 times (10 minutes). It exits with code 255 if the state never arrives.
2. **`--dry-run`** (EC2) checks your permission without doing the action. The answer is always an error: `DryRunOperation` means you would be allowed, `UnauthorizedOperation` means you would not.

#### The SDK for JavaScript v3

Version 3 is **modular**: one npm package per service, such as `@aws-sdk/client-s3`. Version 2 (the single package `aws-sdk`) has reached end of support. Current releases need Node.js 20 or later.

1. **Client.** One object per service and Region. Create it once and reuse it.
2. **Command.** One object per API call. Send it with `await client.send(new SomeCommand(input))`.
3. **Paginator.** `paginateListObjectsV2` and its relatives follow the tokens in a `for await` loop.
4. **Waiter.** `waitUntilObjectExists` and its relatives poll for you. `maxWaitTime` is in **seconds**.
5. **Response body.** A downloaded S3 body is a stream. Read it once, for example with `transformToString()`. An unread stream keeps its connection busy.

```javascript
import { STSClient, GetCallerIdentityCommand } from "@aws-sdk/client-sts";

// No keys and no Region here: both come from the chain
const sts = new STSClient({});
const identity = await sts.send(new GetCallerIdentityCommand({}));

console.log(identity.Account);                   // 123456789012
console.log(await sts.config.region());          // us-east-1
console.log(identity.$metadata.httpStatusCode);  // 200
```

> **Diagram:** `t05-sdk-call` — What One send() Does for You. The client finds Region and keys, signs the request, retries if useful and returns data or throws.

#### Errors and How to Debug Them

A failed SDK call **throws**. The error object tells you what to do next.

1. **`error.name`** is the error code, such as `AccessDenied` or `NotFound`. Branch on this, not on the message text.
2. **`error.$metadata.httpStatusCode`** is the HTTP status. 4xx means fix the request. 5xx means try again later.
3. **`error.$metadata.requestId`** identifies this one request. Put it in your logs: AWS Support asks for it.
4. **Retries are built in.** The default is 3 tries in total (4 for DynamoDB). `AccessDenied` and validation errors are not retried. Details are in [topic 20](#20-api-calls-retries).

For the CLI, the exit code tells a script what happened: `0` success, `252` bad syntax, `253` bad environment such as no credentials, `254` the service returned an error. Three commands answer most questions:

1. `aws configure list` shows where the profile, keys and Region came from.
2. `aws sts get-caller-identity` shows which account and identity you are.
3. `--debug` after any command prints the whole search and the request.

> **Diagram:** `t05-debug-tree` — Start From the Message You See. Four common failures and the first thing to check for each.

> **Analogy** 🔑
>
> **Picture it — looking for a door key**
>
> You check your coat pocket, then your bag, then the hook by the door. You stop at the first key you find. If an old key from your last flat is in the coat, you will try that one and never look at the hook. The chain is the same: the first answer wins, right or wrong.

> **Interactive animation:** `t05-chain`

#### When to Use It & How to Approach Problems with It

1. **A quick look or a one-off change:** the console, or the CLI in CloudShell.
2. **A repeatable task for a person:** a shell script with the CLI, `--query` and `wait`.
3. **Logic inside an application:** the SDK.
4. **Creating lasting infrastructure:** not a script of CLI calls. Use templates ([topic 61](#61-cloudformation)).
5. **Credentials for a person:** `aws login` or IAM Identity Center. **For code on AWS:** a role. **Outside AWS:** temporary credentials from a role ([topic 22](#22-roles-sts)).

When something behaves oddly, ask three questions in this order:

1. **Who am I?** `aws sts get-caller-identity`.
2. **Where am I pointing?** `aws configure list` shows the Region and where it came from.
3. **Did I get everything?** Look for a truncation flag or a next-page token.

- **Strength — One chain everywhere.** The same code runs on a laptop, a server and a function with no change.
- **Strength — Everything is scriptable.** Any console action you repeat can become a command.
- **Weakness — Silent choices.** A leftover variable can send you to the wrong account without a warning.
- **Weakness — Hidden paging.** A single SDK call can return a part of a list and look complete.

> **Key idea**
>
> Code does not carry identity. It asks the chain, and the place where it runs answers.

> **Tip**
>
> Name profiles after the account and keep production out of `default`. Then a forgotten `--profile` cannot touch production.

> **Warning**
>
> A pasted `export AWS_ACCESS_KEY_ID=…` stays in that shell and beats your files until you `unset` it.

> **Interview**
>
> "How does your code on EC2 get credentials?" The SDK's chain reaches the instance metadata service and receives temporary keys for the instance profile's role. No key is stored on the server.

### Questions

1. Tomas set a production profile but the CLI still uses other keys

Tomas exported `AWS_PROFILE=kitepost-prod` and expects to use the production keys. A command answers as if he were in development. He pasted some exports into this shell last week.

#### 1. Edit the Profile Files Again **Treats the wrong place**

The tempting move is to open `~/.aws/credentials` and rewrite the keys of `kitepost-prod`. Picture the chain: environment variables sit above the files, so the file is never read. The edit changes nothing, and now there is one more copy of a key.

- **Tip:** if changing a file has no effect, something higher in the chain is answering.

#### 2. Ask Where the Keys Came From **Finds the cause**

Recognise this problem by "my settings are ignored". `aws configure list` shows a `TYPE` column that names the source of each value. `env` means a variable is winning. Remove the variables and look again.

```bash
# Approach: print the source of every setting before and after unsetting the old keys
# keys pasted into this shell last week (documentation examples, not real)
export AWS_ACCESS_KEY_ID=AKIAIOSFODNN7EXAMPLE
export AWS_SECRET_ACCESS_KEY=wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY
# the profile Tomas believes he is using
aws configure set aws_access_key_id AKIAI44QH8DHBEXAMPLE --profile kitepost-prod
aws configure set aws_secret_access_key je7MtGbClwBFEXAMPLEKEY --profile kitepost-prod
export AWS_PROFILE=kitepost-prod
aws configure list
echo ---
unset AWS_ACCESS_KEY_ID AWS_SECRET_ACCESS_KEY
aws configure list
# NAME       : VALUE                    : TYPE             : LOCATION
# profile    : kitepost-prod            : env              : ['AWS_PROFILE', 'AWS_DEFAULT_PROFILE']
# access_key : ****************MPLE     : env              :
# secret_key : ****************EKEY     : env              :
# region     : us-east-1                : env              : ['AWS_REGION', 'AWS_DEFAULT_REGION']
# ---
# NAME       : VALUE                    : TYPE             : LOCATION
# profile    : kitepost-prod            : env              : ['AWS_PROFILE', 'AWS_DEFAULT_PROFILE']
# access_key : ****************MPLE     : shared-credentials-file :
# secret_key : ****************EKEY     : shared-credentials-file :
# region     : us-east-1                : env              : ['AWS_REGION', 'AWS_DEFAULT_REGION']
# Trade-off: ten seconds of checking. The lasting fix is to stop pasting keys and use aws sso login.
```

> **Interactive animation:** `t05-q-wrong-account`

2. The label count stops at exactly 1,000

Oakline Ceramics (`M-1042`) ships about 2,500 parcels on a normal day. Priya asks how many label files were made for one day of Oakline's parcels. Tomas's script answers 1,000. The test below creates one day's worth, 2,500 small files, and counts them both ways.

#### 1. One List Call **Stops at 1,000**

A round number such as 1,000 is the sign of a page limit. `ListObjectsV2` returns at most 1,000 keys per call. The response says so in `IsTruncated`, which this kind of script never reads.

```javascript
// Approach: one call, count what came back
import { S3Client, CreateBucketCommand, PutObjectCommand, ListObjectsV2Command }
  from "@aws-sdk/client-s3";

const s3 = new S3Client({});
const Bucket = "kitepost-labels-123456789012";
await s3.send(new CreateBucketCommand({ Bucket }));
// test data: 2,500 labels, uploaded 50 at a time
const keys = Array.from({ length: 2500 }, (_, i) => `M-1042/KP-${String(i).padStart(6, "0")}.pdf`);
for (let start = 0; start < keys.length; start += 50) {
  await Promise.all(keys.slice(start, start + 50).map((Key) =>
    s3.send(new PutObjectCommand({ Bucket, Key, Body: "label" }))));
}

const response = await s3.send(new ListObjectsV2Command({ Bucket, Prefix: "M-1042/" }));
console.log(response.KeyCount);     // 1000
console.log(response.IsTruncated);  // true
// Trade-off: one request and a wrong answer with no error
```

#### 2. Use the Paginator **Counts all 2,500**

Picture a loop that keeps asking "is there more?". The paginator passes the token from each page into the next call. You only add up the pages.

```javascript
// Approach: let the paginator follow the continuation token
import { S3Client, CreateBucketCommand, PutObjectCommand, paginateListObjectsV2 }
  from "@aws-sdk/client-s3";

const s3 = new S3Client({});
const Bucket = "kitepost-labels-123456789012";
await s3.send(new CreateBucketCommand({ Bucket }));
// test data: 2,500 labels, uploaded 50 at a time
const keys = Array.from({ length: 2500 }, (_, i) => `M-1042/KP-${String(i).padStart(6, "0")}.pdf`);
for (let start = 0; start < keys.length; start += 50) {
  await Promise.all(keys.slice(start, start + 50).map((Key) =>
    s3.send(new PutObjectCommand({ Bucket, Key, Body: "label" }))));
}

let total = 0;
let requests = 0;
for await (const page of paginateListObjectsV2({ client: s3 }, { Bucket, Prefix: "M-1042/" })) {
  requests += 1;
  total += page.KeyCount;
}
console.log(total, requests);  // 2500 3
// Cost: 3 requests in turn instead of 1, and a correct count
```

> **Interactive animation:** `t05-q-pagination`

3. A script must stop a development server and be sure it stopped

Tomas wants to stop a development `m7g.large` server each evening. The script should first check that it is allowed, then stop the server, then wait until it really is stopped. Stopping takes a while, and the first answer only says it has begun.

#### 1. Dry Run, Act, Then Wait **Safe to automate**

Recognise the pattern "change, then depend on the result". The call that changes things returns early with `stopping`. A `wait` command holds the script until the state is final. The dry run shows a missing permission before anything is touched.

```bash
# Approach: check the permission, stop, wait for the final state
instanceId=$(aws ec2 run-instances --image-id ami-12c6146b --instance-type m7g.large \
  --query 'Instances[0].InstanceId' --output text)
aws ec2 stop-instances --instance-ids $instanceId --dry-run
echo "exit $?"
aws ec2 stop-instances --instance-ids $instanceId \
  --query 'StoppingInstances[0].CurrentState.Name' --output text
aws ec2 wait instance-stopped --instance-ids $instanceId
aws ec2 describe-instances --instance-ids $instanceId \
  --query 'Reservations[0].Instances[0].State.Name' --output text
# aws: [ERROR]: An error occurred (DryRunOperation) when calling the StopInstances operation: Request would have succeeded, but DryRun flag is set.
# exit 254
# stopping
# stopped
# Trade-off: the script blocks while it waits, and it must treat the dry-run "error" as success
```

- **Tip:** a script with `set -e` would end at the dry run. Test the error text, not only the exit code: a refusal also exits with an error.

---

<a id="unit-2"></a>

## Unit 2 — Servers, Networks and Storage

The classic building blocks: a virtual server, its disk, the private network around it, the load balancer in front of it and the object store beside it.

---

<a id="6-ec2"></a>

## 6. EC2: Virtual Servers

### Theory

- **Billing** `per second, 60 s minimum` <!-- great -->
- **Portal server** `m7g.large, $59.57 a month` <!-- good -->
- **User data** `16 KB limit` <!-- ok -->
- **Public IPv4** `$0.005 an hour` <!-- ok -->

**Amazon EC2** (Elastic Compute Cloud) rents you virtual servers. One virtual server is called an **instance**. It is a slice of a physical machine in an AWS data centre, with its own operating system, memory and network card. Kitepost runs its merchant portal on instances.

1. **You choose the machine, AWS runs the hardware.** You patch the operating system and run the application yourself.
2. **An instance lives in one Availability Zone.** One instance is one point of failure.
3. **You pay while it is `running`.** Disks and public addresses are billed separately, running or not.
4. **Treat an instance as replaceable.** Keep the data that matters somewhere else, so that a new instance can take over.

#### Reading an Instance Type Name

The **instance type** fixes the number of vCPUs (virtual processors), the memory and the network speed. Its name tells you what you get. Kitepost's portal uses `m7g.large`: 2 vCPUs and 8 GiB of memory.

1. **Series letter**, here `m`. `m` is general purpose, `c` compute optimised, `r` memory optimised, `t` burstable, `i` storage optimised, `g` and `p` have graphics processors.
2. **Generation number**, here `7`. A higher number is newer. The newest families at the end of 2026 include M9g, C9g and R9g.
3. **Option letters**, here `g`. `g` is AWS Graviton, a processor with the Arm design (`arm64`). `a` is AMD and `i` is Intel, both `x86_64`. `d` adds local disks, `n` adds network and disk bandwidth.
4. **Size**, after the dot: `nano`, `micro`, `small`, `medium`, `large`, `xlarge`, `2xlarge` and upwards, plus `metal` for a whole server.

> **Diagram:** `t06-type-name` — An Instance Type Name Has Four Parts. m7g.large splits into series m, generation 7, option g and size large.

```javascript
const families = { c: "compute optimised", m: "general purpose", r: "memory optimised",
    t: "burstable" };
const options = { a: "AMD", g: "AWS Graviton (Arm)", i: "Intel", d: "local disks", n: "extra network and EBS" };

function readType(instanceType) {
    const [prefix, size] = instanceType.split(".");
    const [, series, generation, letters] = prefix.match(/^([a-z]+)(\d+)([a-z-]*)$/);
    const extras = [...letters].map((letter) => options[letter]).join(", ");
    return `${instanceType}: ${families[series]}, generation ${generation}, ${extras || "no option letters"}, ${size}`;
}

console.log(readType("m7g.large"));
// m7g.large: general purpose, generation 7, AWS Graviton (Arm), large
console.log(readType("c7gn.xlarge"));
// c7gn.xlarge: compute optimised, generation 7, AWS Graviton (Arm), extra network and EBS, xlarge
console.log(readType("t3.micro"));
// t3.micro: burstable, generation 3, no option letters, micro
```

How to choose a family for a workload is in [topic 34](#34-ec2-instances).

#### What a Launch Needs

An **AMI** (Amazon Machine Image) is the template that an instance boots from: the operating system, any installed software and the disk layout. An AMI belongs to one Region and one processor design. An `x86_64` image cannot boot a Graviton instance such as `m7g.large`.

1. **AMI.** AWS publishes Amazon Linux 2023. A public Systems Manager parameter always points to its newest version, so you do not copy image ids by hand.
2. **Instance type.** Size of the machine, as above.
3. **Network.** A subnet (and with it an Availability Zone), and whether the instance gets a public address. See [topic 8](#8-vpc-basics).
4. **Security group.** The firewall of the instance. See [topic 9](#9-security-groups-nacls).
5. **Storage.** The root disk is usually an EBS volume, a network disk. It is deleted with the instance by default. Other volumes you attach are kept by default. See [topic 7](#7-ebs).
6. **Key pair.** Optional. Needed only for classic SSH.
7. **Instance profile.** The container that hands one IAM role to the instance, so code on it gets temporary credentials and you store no access keys. See [topic 4](#4-iam-basics).
8. **User data.** A script for the first boot.

> **Diagram:** `t06-launch` — A Launch Combines Choices Into One Server. AMI, type, subnet, security group, disk, instance profile and user data lead to one running instance.

The code below launches a test server. It asks for the newest image, passes a short start-up script and requires the safer metadata version that is explained further down.

```javascript
import { EC2Client, RunInstancesCommand, DescribeInstancesCommand } from "@aws-sdk/client-ec2";
import { SSMClient, GetParameterCommand } from "@aws-sdk/client-ssm";

const ec2 = new EC2Client({});
const ssm = new SSMClient({});
// A public parameter that always points to the newest Amazon Linux 2023 image for arm64.
const Name = "/aws/service/ami-amazon-linux-latest/al2023-ami-kernel-default-arm64";
const { Parameter } = await ssm.send(new GetParameterCommand({ Name }));

const userData = ["#!/bin/bash", "dnf install -y nodejs22", "echo ready > /var/tmp/first-boot"].join("\n");
const { Instances } = await ec2.send(new RunInstancesCommand({
    ImageId: Parameter.Value,
    InstanceType: "m7g.large",
    MinCount: 1,
    MaxCount: 1,
    UserData: Buffer.from(userData).toString("base64"),
    MetadataOptions: { HttpTokens: "required", HttpPutResponseHopLimit: 2 },
    TagSpecifications: [{ ResourceType: "instance", Tags: [{ Key: "Name", Value: "portal-test" }] }],
}));

const InstanceIds = [Instances[0].InstanceId];
const { Reservations } = await ec2.send(new DescribeInstancesCommand({ InstanceIds }));
const instance = Reservations[0].Instances[0];
console.log(instance.InstanceType, instance.State.Name);
// m7g.large running
console.log(instance.Tags[0].Value);
// portal-test
```

Save the same choices in a **launch template** when you launch more than once. A template has numbered versions that you cannot edit; you add a new version. Auto Scaling uses it in [topic 10](#10-load-balancing-auto-scaling).

#### The Life of an Instance

An instance is always in one **state**. The state decides what you can do and what you pay.

1. **`pending`**: being prepared. Not billed.
2. **`running`**: up. Billed per second, at least 60 seconds each time it enters this state.
3. **`stopping` and `stopped`**: shut down, disks kept. No instance charge. Disks still cost money.
4. **`shutting-down` and `terminated`**: deleted for good. No instance charge. It cannot be recovered.

Four actions look alike and behave very differently:

1. **Reboot.** Same physical host. Private and public address and local disks stay. It starts no new one-minute minimum.
2. **Stop, then start.** Usually a new host. Memory and instance store (disks inside the host) are lost. The private address and EBS volumes stay. The automatic public address changes.
3. **Hibernate.** Memory is written to the encrypted root volume, then the instance stops. On start, processes resume. It must be enabled at launch. You are billed during `stopping`, and it may not stay hibernated for more than 60 days.
4. **Terminate.** Memory and instance store are erased and the root volume is deleted by default.

> **Diagram:** `t06-states` — Only the Running State Costs Instance Money. pending → running → stopping → stopped, and running → shutting-down → terminated.

**Termination protection** refuses a terminate call from the console or the API. **Stop protection** refuses a stop call as well. The shell shows the first one. Notice that the private address survives a stop and start.

```bash
AMI=$(aws ssm get-parameter --name /aws/service/ami-amazon-linux-latest/al2023-ami-kernel-default-arm64 \
  --query Parameter.Value --output text)
ID=$(aws ec2 run-instances --image-id $AMI --instance-type m7g.large \
  --query 'Instances[0].InstanceId' --output text)
BEFORE=$(aws ec2 describe-instances --instance-ids $ID \
  --query 'Reservations[0].Instances[0].PrivateIpAddress' --output text)

aws ec2 stop-instances --instance-ids $ID --query 'StoppingInstances[0].CurrentState.Name' --output text
# stopping
aws ec2 start-instances --instance-ids $ID --query 'StartingInstances[0].CurrentState.Name' --output text
# pending
AFTER=$(aws ec2 describe-instances --instance-ids $ID \
  --query 'Reservations[0].Instances[0].PrivateIpAddress' --output text)
[ "$BEFORE" = "$AFTER" ] && echo "private address kept"
# private address kept

aws ec2 modify-instance-attribute --instance-id $ID --disable-api-termination
aws ec2 terminate-instances --instance-ids $ID 2>&1 | grep -o OperationNotPermitted
# OperationNotPermitted
```

The last line fails on purpose. Turn the protection off first when you really mean to delete.

#### Connecting to an Instance

You need a way to get a shell. Prefer the ways that use IAM and keep port 22 closed.

1. **Session Manager.** A shell in the browser or the CLI, with no inbound port and no SSH key. The SSM Agent on the server calls out over HTTPS (port 443). It needs a role, for example with the policy `AmazonSSMManagedInstanceCore`. The agent is preinstalled on Amazon Linux 2023.
2. **EC2 Instance Connect.** IAM decides who may push a public key to the instance. The key is valid for 60 seconds. It needs port 22 to be reachable. Amazon Linux 2023 has it preinstalled.
3. **EC2 Instance Connect Endpoint.** A way into instances that have no public address, without a jump server (bastion). The endpoint itself is free; data that crosses Availability Zones is charged.
4. **SSH key pair.** The public key is written to the server at first boot and you keep the private key. AWS keeps no copy of the private key. On Amazon Linux the user is `ec2-user`, on Ubuntu `ubuntu`.

> **Diagram:** `t06-connect` — Three Ways In, and Only SSH Needs an Open Port. Session Manager goes out from the server; Instance Connect Endpoint and plain SSH come in on port 22.

A **timeout** means the network path is blocked. **Permission denied** means the path works and the user name or key is wrong.

#### User Data and Instance Metadata

**User data** is text that you give at launch. On Linux, a script that starts with `#!` (or a cloud-init directive file) runs on the server as `root`.

1. **It runs on the first boot only**, unless you configure it otherwise. A reboot does not run it again.
2. **The limit is 16 KB** before base64 encoding.
3. **Read the log** `/var/log/cloud-init-output.log` when it did not do what you expected.
4. **Never put a password in it.** Anyone on the instance can read it.

**Instance metadata** is a small web service at `169.254.169.254` that only the instance itself can reach. It tells the instance its id, its zone and the temporary credentials of its role. Version 2 (**IMDSv2**) needs a session token first. This blocks the trick where an attacker makes your web app fetch that address and leak the credentials.

```bash
# Not run here: the metadata address exists only on an EC2 instance
TOKEN=$(curl -s -X PUT "http://169.254.169.254/latest/api/token" \
  -H "X-aws-ec2-metadata-token-ttl-seconds: 21600")
curl -s -H "X-aws-ec2-metadata-token: $TOKEN" \
  http://169.254.169.254/latest/meta-data/instance-id
```

Amazon Linux 2023 images require version 2. Older material that calls the address without a token fails there. The details are in [topic 34](#34-ec2-instances).

#### Private, Public and Elastic IP

1. **Private IPv4.** Comes from the subnet, for example `10.20.0.25`. It stays through stop and start until the instance is terminated.
2. **Public IPv4.** Borrowed from Amazon's pool. It is released when you stop or terminate, and you get a different one at the next start.
3. **Elastic IP.** A fixed public address that belongs to your account until you release it. The default limit is 5 per Region.
4. **Every public IPv4 address is charged**, $0.005 an hour (about $3.65 a month), in use or idle. Older material that says an attached Elastic IP is free is out of date.

> **Diagram:** `t06-addresses` — Stop and Start Changes the Public Address. Before and after: the private address and an Elastic IP stay, an automatic public address changes.

Kitepost's portal servers sit in private subnets with no public address at all. The load balancer is the only public door.

#### Burstable Instances and CPU Credits

A **burstable** (`t`) instance is cheap because you do not get the whole processor all the time. You get a **baseline** share and earn **CPU credits** while you use less. One credit is one vCPU at 100% for one minute.

1. **`t3.micro` numbers.** 2 vCPUs, a baseline of 10% per vCPU, 12 credits earned per hour, at most 288 saved.
2. **Standard mode.** When the credits are gone, the CPU falls towards the baseline. The server gets slow.
3. **Unlimited mode.** It keeps running fast and may charge for the extra credits. It is the default for T3, T3a, T4g, T8i and T9g. T2 defaults to standard.
4. **Watch** the metric `CPUCreditBalance`, and `CPUSurplusCreditsCharged` in unlimited mode.

```javascript
// t3.micro in standard mode: 2 vCPUs, 12 credits earned per hour, at most 288 saved.
// 1 credit = 1 vCPU at 100% for 1 minute.
let balance = 30; // credits saved up before the busy hours

for (let hour = 1; hour <= 4; hour++) {
    const wanted = 0.25 * 2 * 60; // the work wants 25% on both vCPUs = 30 credits
    const spent = Math.min(wanted, balance + 12);
    balance = Math.min(288, balance + 12 - spent);
    const speed = (spent / (2 * 60)) * 100;
    console.log(`hour ${hour}: runs at ${speed}% per vCPU, ${balance} credits left`);
}
// hour 1: runs at 25% per vCPU, 12 credits left
// hour 2: runs at 20% per vCPU, 0 credits left
// hour 3: runs at 10% per vCPU, 0 credits left
// hour 4: runs at 10% per vCPU, 0 credits left
```

Use a `t` type for a test server or a tool that is mostly idle. Kitepost's portal is busy all day, so it uses `m7g.large`.

#### Status Checks and the Price

EC2 tests each running instance every minute. A failed test marks it **impaired**.

1. **System status check.** The AWS side: power, network, host hardware. Wait, or stop and start to move to another host. On supported instances, automatic recovery does this for you.
2. **Instance status check.** Your side: broken network settings, no memory left, a damaged file system. Automatic recovery does not react. Read the console output, then fix and reboot.
3. **Attached EBS check.** A disk cannot complete reads or writes.
4. **Two more are optional or special**: an application check of an HTTP path, and a performance check on some accelerated types.

**On-Demand** is the basic price: no commitment, billed by the second. Kitepost's three portal servers cost this much in a 730-hour month:

```text
m7g.large (us-east-1, Linux)   $0.0816 per hour
one server                     0.0816 x 730      = $59.57 a month
three servers (normal)         0.0816 x 730 x 3  = $178.70 a month
disks and addresses are extra
```

Cheaper ways to pay for steady use are in [topic 35](#35-buying-compute).

Two launch errors are worth knowing. `InstanceLimitExceeded` means you reached your account's quota, which is counted in vCPUs. The listed default for the standard families is 5, and EC2 raises it as you use more. `InsufficientInstanceCapacity` means AWS has no free capacity of that type there right now: retry, or choose another type or zone.

> **Analogy** 🚐
>
> **Picture it — renting a van**
>
> The type is the size of the van. The AMI is the van as it leaves the rental yard, already fitted with shelves. User data is the note you hand the first driver. Stopping is parking it: the meter stops, but you still pay to keep your boxes in storage. Terminating is handing the van back, and whatever is inside goes with it.

> **Interactive animation:** `t06-lifecycle`

#### When to Use It & How to Approach Problems with It

1. **Need full control of the operating system, or software that runs all day?** EC2 fits.
2. **Short jobs that start on an event?** Look at Lambda first, [topic 14](#14-lambda).
3. **Already have containers?** See [topic 37](#37-ecs-fargate).
4. **A database?** Use a managed one, [topic 12](#12-rds), unless you must run your own.
5. **To choose a server**, ask: how busy is it, how much memory, does the software run on Arm, and what happens if it disappears?

- **Strength — Full control.** You choose the operating system image and install what you need.
- **Strength — Wide choice.** Many families and sizes, resized with a stop, a change and a start.
- **Weakness — You operate it.** Patching, monitoring and replacement are your job.
- **Weakness — One machine can fail.** Availability needs several instances in several zones.

> **Key idea**
>
> An instance is a rented, replaceable machine. The state decides the instance charge; disks and public addresses have charges of their own.

> **Tip**
>
> Give every instance a role and use Session Manager. You then have no access keys on disk and no open port 22.

> **Warning**
>
> Stopping does not stop all charges, and terminating deletes the root volume by default. Read the disk settings before you delete a server.

> **Interview**
>
> Be ready to explain stop against terminate against reboot, why a stopped instance still costs money, and why IMDSv2 exists.

### Questions

1. Tomas stops the development server every evening. What does he save, and what still costs money?

The server `kitepost-dev-test` is a `t3.medium` ($0.0416 an hour) in the development account. It has a 30 GB `gp3` root volume ($0.08 per GB-month) and an automatic public address. It is used 10 hours a day on 22 working days: 220 of 730 hours.

#### 1. Assume Stopped Means Free **Misses the disk**

The quick answer multiplies only the instance price. It is not wrong about the instance, but the bill has more than one line.

```javascript
// Approach: count compute hours and nothing else.
const hourly = 0.0416;
const allMonth = hourly * 730;
const officeHours = hourly * 220;
console.log(`running all month: $${allMonth.toFixed(2)}`);
// running all month: $30.37
console.log(`stopped outside work: $${officeHours.toFixed(2)}`);
// stopped outside work: $9.15
// Trade-off: fast, but it leaves out the disk and the address.
```

#### 2. Count Each Resource by Its Own Clock **Correct total**

Picture three meters. The instance meter runs only in `running`. The disk meter never stops while the volume exists. The automatic public address is released on stop, so its meter runs with the instance.

```javascript
// Approach: each resource has its own billed hours.
const compute = (hours) => 0.0416 * hours;
const disk = 30 * 0.08;                    // GB-month, stopped or not
const address = (hours) => 0.005 * hours;  // only while the address is assigned

const total = (hours, addressHours) => (compute(hours) + disk + address(addressHours)).toFixed(2);
console.log(`always on: $${total(730, 730)}`);
// always on: $36.42
console.log(`stopped at night: $${total(220, 220)}`);
// stopped at night: $12.65
console.log(`stopped at night, Elastic IP kept: $${total(220, 730)}`);
// stopped at night, Elastic IP kept: $15.20
// Trade-off: the public address changes each morning unless you pay to keep a fixed one.
```

- **Tip:** in the morning the private address and the files on the root volume are still there. Processes and memory are not.

> **Interactive animation:** `t06-q-night`

2. Maya needs a shell on a portal server that has no public address. How should she get in?

The portal servers run in private subnets. A page is failing and Maya wants to read a log on one server.

#### 1. Add a Public Address and Open Port 22 **Open to all**

This is the tempting way, because every old tutorial shows it. The rule below allows any address on the internet to try to log in. It also does not help a server in a private subnet, which has no route from the internet.

```bash
# Approach: give the server a public address and open port 22.
VPC=$(aws ec2 describe-vpcs --filters Name=is-default,Values=true \
  --query 'Vpcs[0].VpcId' --output text)
SG=$(aws ec2 create-security-group --group-name debug-ssh --description "temporary SSH" \
  --vpc-id $VPC --query GroupId --output text)
aws ec2 authorize-security-group-ingress --group-id $SG --protocol tcp --port 22 --cidr 0.0.0.0/0 \
  --query 'SecurityGroupRules[0].[FromPort,CidrIpv4]' --output text
# 22    0.0.0.0/0
aws ec2 describe-security-groups --group-ids $SG \
  --query 'SecurityGroups[0].IpPermissions[0].IpRanges[0].CidrIp' --output text
# 0.0.0.0/0
# Trade-off: it works at once, and every machine on the internet may now try to log in.
```

#### 2. Use Session Manager **No open port**

Recognise the case: you want a shell, and IAM already knows who you are. Give the instance a role that lets the agent talk to Systems Manager. The connection starts at the server and goes out, so the security group needs no inbound rule.

```bash
# Approach: no inbound port. The agent on the server calls out to Systems Manager.
cat > trust.json <<'JSON'
{"Version":"2012-10-17","Statement":[{"Effect":"Allow",
  "Principal":{"Service":"ec2.amazonaws.com"},"Action":"sts:AssumeRole"}]}
JSON
aws iam create-role --role-name portal-ec2-role --assume-role-policy-document file://trust.json --query Role.RoleName
# "portal-ec2-role"
aws iam attach-role-policy --role-name portal-ec2-role \
  --policy-arn arn:aws:iam::aws:policy/AmazonSSMManagedInstanceCore
aws iam create-instance-profile --instance-profile-name portal-ec2-role --query InstanceProfile.InstanceProfileName
# "portal-ec2-role"
aws iam add-role-to-instance-profile --instance-profile-name portal-ec2-role --role-name portal-ec2-role
AMI=$(aws ssm get-parameter --name /aws/service/ami-amazon-linux-latest/al2023-ami-kernel-default-arm64 \
  --query Parameter.Value --output text)
ID=$(aws ec2 run-instances --image-id $AMI --instance-type m7g.large --no-associate-public-ip-address \
  --iam-instance-profile Name=portal-ec2-role --query 'Instances[0].InstanceId' --output text)
aws ec2 describe-instances --instance-ids $ID \
  --query 'Reservations[0].Instances[0].[PublicIpAddress,IamInstanceProfile.Arn]' --output text
# None    arn:aws:iam::123456789012:instance-profile/portal-ec2-role

# Then, from a laptop with the Session Manager plugin (not run here):
#   aws ssm start-session --target <instance-id>
# Trade-off: the server needs outbound HTTPS to Systems Manager and the role, but no port and no key.
```

- **Tip:** a private subnet also needs a way out to Systems Manager: a NAT gateway or VPC endpoints, see [topic 28](#28-vpc-endpoints). Session logs can go to S3 or CloudWatch Logs.

> **Interactive animation:** `t06-q-shell`

3. A `t3.micro` test server runs at full load for a whole month. What does it cost?

A script loops and keeps both vCPUs of a `t3.micro` in the development account at 100%. The instance is in unlimited mode, the default. A surplus credit costs $0.05 per vCPU-hour for T3 on Linux.

#### 1. Read Only the Hourly Price **Far too low**

The price list says $0.0104 an hour, so the month looks like $7.59. That is true only while the average CPU over 24 hours stays at or below the baseline of 10%.

#### 2. Add the Surplus Credits **About ten times more**

Picture the baseline as what the price pays for. Everything above it is bought separately, for both vCPUs, every hour.

```javascript
// Approach: instance price plus the CPU used above the baseline.
const hours = 730;
const instance = 0.0104 * hours;

function month(cpuShare) {
    const surplusVcpuHours = Math.max(0, cpuShare - 0.10) * 2 * hours;
    return instance + surplusVcpuHours * 0.05;
}

console.log(`10% CPU: $${month(0.10).toFixed(2)}`);
// 10% CPU: $7.59
console.log(`100% CPU: $${month(1.00).toFixed(2)}`);
// 100% CPU: $73.29
console.log(`m7g.large at any load: $${(0.0816 * hours).toFixed(2)}`);
// m7g.large at any load: $59.57
// Trade-off: unlimited mode keeps the speed, and you pay for it.
```

- **Tip:** a busy server belongs on a fixed-performance type. If a slower server is acceptable, switch the credit mode to standard: then there is no surplus charge.
- **Tip:** check the software before moving to `m7g.large`: it is Arm (`arm64`), while `t3` is `x86_64`.

---

<a id="7-ebs"></a>

## 7. EBS: Disks for Your Servers

### Theory

- **A volume lives in** `one Availability Zone` <!-- ok -->
- **gp3 includes** `3,000 IOPS + 125 MiB/s` <!-- great -->
- **100 GB of gp3** `$8.00 a month` <!-- good -->
- **Automatic backups** `none until you set them up` <!-- bad -->

**Amazon EBS** (Elastic Block Store) gives your EC2 servers disks. A disk from EBS is called a **volume**. It is not inside the server. It sits elsewhere in the same data-centre area and talks to the server over the AWS network. That is why it can outlive the server.

1. **A volume belongs to one Availability Zone.** Only an instance in that zone can attach it. (An Availability Zone, or AZ, is one separate part of a Region, with its own power and network.)
2. **You choose a type and a size.** For some types you also choose the speed. The default choice is `gp3`.
3. **You pay for what you reserve.** A 100 GB `gp3` volume costs money even when it is empty.
4. **A snapshot is your backup.** It is a saved copy of the volume at one moment. AWS takes none for you unless you set that up.
5. **Some servers also have local disks.** Their data is temporary.

#### Three Kinds of Storage: Block, File and Object

1. **Block storage** is a raw disk. The server splits it into small numbered blocks, puts a file system on it and reads or writes any block. EBS is block storage.
2. **File storage** is a shared folder over the network. Several servers open the same files and folders at once. Amazon EFS and Amazon FSx are file storage ([topic 47](#47-file-storage-backup)).
3. **Object storage** keeps whole objects, each with a name called a key. You store and fetch them with web requests, not as a disk. Amazon S3 is object storage ([topic 11](#11-s3)).

> **Diagram:** `t07-three-storage` — Pick by How the Software Reads the Data. EBS: one server, numbered blocks. EFS: many servers, shared folders. S3: any program, whole objects by key.

```text
Kitepost
Operating system and program files of a portal server  -> block (EBS)
A label PDF that any portal server may be asked for    -> object (S3)
A folder that several Linux servers edit together      -> file (EFS)
```

#### A Volume Is a Network Disk in One Availability Zone

1. **Create** the volume in a zone, say `us-east-1a`.
2. **Attach** it to an instance in the same zone. The operating system sees a new block device, such as `/dev/nvme1n1`.
3. **Format it once** if it is empty, with a file system such as XFS. Never format a volume made from a snapshot: that erases the data.
4. **Mount it** on a folder, such as `/data`. Add it to `/etc/fstab` so it comes back after a reboot.
5. **Detach** it and attach it to another instance in the same zone. The data stays on the volume.

> **Diagram:** `t07-one-az` — A Volume Cannot Reach Across Zones. In us-east-1a the instance attaches the volume; an instance in us-east-1b cannot attach it.

EBS keeps copies of a volume on several servers **inside its one zone**. That protects you from a broken drive, not from losing the zone. On paper, `gp3` has an annual failure rate of 0.1% to 0.2%: of 1,000 volumes, expect one or two to fail in a year.

This creates a volume and reads it back:

```bash
volumeId=$(aws ec2 create-volume --availability-zone us-east-1a \
  --volume-type gp3 --size 100 --query VolumeId --output text)
aws ec2 describe-volumes --volume-ids $volumeId \
  --query 'Volumes[0].[AvailabilityZone,VolumeType,Size,Iops,State]' --output text
# us-east-1a gp3 100 3000 available
```

> **Warning**
>
> Always write `--volume-type gp3`. The console picks `gp3`, but the CLI, the API and the SDKs still create the older `gp2` when you leave the type out.

#### Volume Types and When to Use Each

Two numbers describe speed. **IOPS** is the count of read and write operations per second. **Throughput** is the amount of data per second. SSD types are good at many small random operations. HDD types (spinning disks) are only good at large sequential reads.

1. **`gp3`, general purpose SSD (start here).** 1 GiB to 64 TiB. 3,000 IOPS and 125 MiB/s are included. You can buy up to 80,000 IOPS and 2,000 MiB/s. It has no burst limit: you get the full speed all day.
2. **`gp2`, the older general purpose SSD.** 1 GiB to 16 TiB. Speed depends on size: 3 IOPS per GiB, at least 100, at most 16,000. Volumes under 1 TiB can burst to 3,000 IOPS while they have **I/O credits** (a saved allowance). Throughput is at most 250 MiB/s.
3. **`io2`, provisioned IOPS SSD.** 4 GiB to 64 TiB, up to 256,000 IOPS and 4,000 MiB/s. Average latency under 500 microseconds and 99.999% durability. For databases you run yourself that need low, steady latency. `io1` is its older form.
4. **`st1`, throughput HDD.** 125 GiB to 16 TiB, up to 500 MiB/s but only 500 IOPS. For big files read from start to end, such as log processing.
5. **`sc1`, cold HDD.** The same sizes, up to 250 MiB/s and 250 IOPS. The cheapest, for rarely read data.
6. **`standard`, magnetic.** A previous generation. Do not choose it for new work.

`st1` and `sc1` cannot be boot volumes.

> **Diagram:** `t07-type-map` — Choose a Type from the Access Pattern. Small random I/O goes to SSD (gp3, or io2 for low latency); large sequential I/O goes to HDD (st1, or sc1 when rare).

Prices in `us-east-1` for storage, per GB a month:

```text
gp3   $0.08     100 GB = 100 x 0.08  = $8.00 a month
gp2   $0.10     100 GB = 100 x 0.10  = $10.00 a month
io2   $0.125    plus $0.065 for every provisioned IOPS (first 32,000)
st1   $0.045
sc1   $0.015

Extra gp3 speed:  $0.005 per IOPS above 3,000
                  $0.04 per MiB/s above 125
```

#### IOPS and Throughput: Two Limits, the Lower One Wins

1. **The link is simple.** Throughput = IOPS × size of one operation.
2. **Small operations hit the IOPS limit first.** A database that reads 16 KiB pages at 3,000 IOPS moves only about 47 MiB/s.
3. **Large operations hit the throughput limit first.** At 256 KiB each, 125 MiB/s is already full at 500 operations per second.
4. **SSD counts at most 256 KiB as one operation.** A 1,024 KiB read counts as four. HDD types count up to 1,024 KiB as one.

> **Diagram:** `t07-iops-size` — The Same gp3 Volume Hits a Different Limit. At 16 KiB it reaches 3,000 IOPS and 47 MiB/s; at 256 KiB it reaches 125 MiB/s and only 500 IOPS.

```javascript
// A gp3 volume with its included speed: which limit do you reach first?
const volume = { iops: 3000, mibPerSecond: 125 };

for (const sizeKiB of [16, 64, 256]) {
    const iopsByThroughput = (volume.mibPerSecond * 1024) / sizeKiB;
    const iops = Math.min(volume.iops, iopsByThroughput);
    const mib = (iops * sizeKiB) / 1024;
    const limit = iops === volume.iops ? "IOPS" : "throughput";
    console.log(`${sizeKiB} KiB: ${iops} IOPS, ${mib.toFixed(1)} MiB/s, limit: ${limit}`);
}
// 16 KiB: 3000 IOPS, 46.9 MiB/s, limit: IOPS
// 64 KiB: 2000 IOPS, 125.0 MiB/s, limit: throughput
// 256 KiB: 500 IOPS, 125.0 MiB/s, limit: throughput
```

**The instance has its own limit.** Each instance type has a fixed lane to EBS. The portal's `m7g.large` has a baseline of 3,600 IOPS and 78.75 MB/s. It can reach 40,000 IOPS and 1,250 MB/s for 30 minutes at least once every 24 hours. So a sustained stream of large reads on this server stops near 79 MB/s, even though the volume offers 125 MiB/s.

You can buy extra speed within two ratios. `gp3` allows up to 500 IOPS per GiB, and 0.25 MiB/s per provisioned IOPS. So 80,000 IOPS needs at least 160 GiB, and 2,000 MiB/s needs at least 8,000 IOPS.

#### Root Volumes, Instance Store and What Survives

1. **The root volume** holds the operating system. It is created from the AMI (the server's starting image).
2. **`DeleteOnTermination`** is a flag on each attached volume. It is **true** for the root volume by default: terminate the server and the disk is deleted. Data volumes that you add later are kept by default.
3. **A kept volume keeps costing money** until you delete it.
4. **Instance store** is a different thing: disks inside the physical host computer. Only some instance types have it (`m7g.large` has none). It is very close to the processor and it can be added only at launch.
5. **Instance store data is temporary.** It survives a reboot. It is lost when the instance is stopped, hibernated or terminated, when you change its type, and when the underlying disk fails. Use it for caches and scratch files.

> **Diagram:** `t07-lifetime` — Only Snapshots and S3 Are Safe from the Server's Life Cycle. Reboot keeps everything; stop loses instance store; terminate also deletes the root volume.

```text
Question to ask for every file on a server:
"If this instance is terminated now, do I care?"
  No   -> root volume or instance store
  Yes  -> S3, a database, or a data volume with snapshots
```

#### Snapshots and Encryption

1. **A snapshot is a point-in-time copy** of a volume. It holds what was written to the volume when you asked, not data still waiting in the server's memory. For a clean copy, pause writes first.
2. **It is incremental.** The first one stores all written blocks. Each later one stores only the blocks that changed.
3. **It is stored for the whole Region**, in S3 space that AWS manages (you cannot see it in your buckets). You can restore it in any zone of the Region.
4. **It can be copied to another Region.** The first such copy is a full copy.
5. **Deleting one is safe.** Blocks that another snapshot still needs are kept, so the bill may drop less than you expect.
6. **A restored volume loads lazily.** Blocks arrive from S3 while you use it, so early reads are slower. **Fast Snapshot Restore** or a paid **initialization rate** (100 to 300 MiB/s) avoids the surprise, at extra cost.

> **Diagram:** `t07-snapshot-travel` — A Snapshot Is How a Disk Moves. A volume in us-east-1a becomes a Regional snapshot, which restores in us-east-1b or copies to us-west-2.

**Encryption** scrambles the data with a key from AWS KMS ([topic 24](#24-kms)), using AES-256. It covers the data on the disk, the traffic between server and volume, the snapshots and the volumes made from them.

1. **Turn on "encryption by default".** It is a setting per Region. After that, new volumes and snapshot copies are encrypted, and you cannot switch it off for one volume.
2. **It does not touch old volumes.** To encrypt one, take a snapshot and create an encrypted volume from it, then swap the volumes.
3. **The default key is `aws/ebs`.** Snapshots encrypted with it cannot be shared with another account. Use your own KMS key if you will share.
4. **Encryption cannot be removed** from a volume or snapshot.

```bash
aws ec2 enable-ebs-encryption-by-default
# {
#     "EbsEncryptionByDefault": true
# }
```

> **Interactive animation:** `t07-snapshots`

> **Analogy** 🔌
>
> **Picture it — an external drive and a photo album**
>
> A volume is an external drive on a cable that only reaches sockets in one building. You can unplug it from one computer and plug it into another one there. A snapshot is a page in an album kept by the city office: each new page shows only what changed, and any building can build a new drive from it.

#### Changing a Volume and Newer Options

**Elastic Volumes** lets you change a volume while it is in use: size, type, IOPS and throughput.

1. **Size can only grow.** To shrink, create a smaller volume and copy the files over.
2. **Grow the partition and file system afterwards.** On Linux: `growpart`, then `xfs_growfs` (XFS) or `resize2fs` (ext4). Until then the operating system shows the old size.
3. **Changes take time.** The new size is usable within seconds. A speed change can take minutes to hours (up to about 6 hours for a full 1 TiB volume).
4. **At most 4 changes per volume in any 24 hours**, each after the last one has finished. Older material says to wait 6 hours.
5. **Watch it** with `describe-volumes-modifications`: `modifying`, `optimizing`, `completed`.

Recent additions that older material does not have:

1. **Bigger `gp3`** (September 2025): the old ceilings were 16 TiB, 16,000 IOPS and 1,000 MiB/s.
2. **Adaptive volumes `gp3a` and `io2a`** (November 2026): you pay for the data stored, not the size reserved. `gp3a` includes no free IOPS or throughput. AWS suggests plain `gp3` under 250 GiB.
3. **Multi-AZ volumes** (`gp3` and `io2`): every write is also saved in a second zone, so you can fail over with no data loss. Writes are slower and the price is higher ($0.16 per GB-month for `gp3`).
4. **Multi-Attach** (`io1`, `io2`, `io2a` only): up to 16 instances in one zone share a volume. It needs a cluster-aware file system, not XFS or ext4.

#### When to Use It & How to Approach Problems with It

1. **Does one server need a disk for its operating system or its own working data?** EBS, `gp3`.
2. **Must many servers see the same files?** Use S3 or EFS, not a volume.
3. **Is it a relational database?** Prefer a managed one ([topic 12](#12-rds)) over a disk you look after.
4. **Is the disk slow?** Ask which limit you hit: volume IOPS, volume throughput, or the instance's lane. Look at the CloudWatch metrics `VolumeIOPSExceededCheck`, `VolumeThroughputExceededCheck`, `VolumeQueueLength` and, for `gp2`, `st1` and `sc1`, `BurstBalance`.
5. **Must the data survive a mistake or a lost zone?** Schedule snapshots with Amazon Data Lifecycle Manager or AWS Backup.
6. **Is the bill high?** Look for unattached volumes and forgotten snapshots.

- **Strength — Outlives the server.** Detach it, attach it elsewhere in the zone, or snapshot it.
- **Strength — Tunable while running.** Grow it or add speed without a restart.
- **Weakness — One zone.** A normal volume is unreachable if its zone has trouble.
- **Weakness — Pay for reserved space.** Empty gigabytes cost the same as full ones on `gp3`.

> **Key idea**
>
> Treat a server as replaceable and its root disk as throwaway. Anything you care about goes to S3, a database, or a data volume that has snapshots.

> **Tip**
>
> When you move from `gp2` to `gp3`, check the throughput it chose. EBS may keep the old 250 MiB/s and charge for the part above 125.

> **Interview**
>
> "How do you move a volume to another zone?" Snapshot it, then create a new volume from the snapshot in the target zone. A volume itself never moves.

### Questions

1. A portal server was replaced overnight and the label PDFs it saved are gone. Why, and what is the fix?

Tomas changed the portal to save each label in `/var/kitepost/labels` on the server's own disk. The portal runs in the Auto Scaling group `portal-asg` with 3 servers (the group adds and removes servers by itself, see [topic 10](#10-load-balancing-auto-scaling)).

#### 1. Keep the Root Volume **Files stranded**

The tempting fix is to set `DeleteOnTermination` to false. The disk then survives the server. But picture where the files are now: on a detached disk that no portal server has mounted, in one zone.

```bash
# Approach: keep the disk when the server goes away.
instanceId=$(aws ec2 run-instances --image-id ami-12345678 --instance-type m7g.large \
  --query 'Instances[0].InstanceId' --output text)
flag='Reservations[0].Instances[0].BlockDeviceMappings[0].Ebs.DeleteOnTermination'
aws ec2 describe-instances --instance-ids $instanceId --query $flag
# true
aws ec2 modify-instance-attribute --instance-id $instanceId \
  --block-device-mappings '[{"DeviceName":"/dev/sda1","Ebs":{"DeleteOnTermination":false}}]'
aws ec2 describe-instances --instance-ids $instanceId --query $flag
# false
# Trade-off: nothing is lost, but every replaced server leaves a billed disk nobody reads.
```

- **Tip:** this flag is right for rescuing a broken server's disk, not for sharing files.

#### 2. Store the Labels in S3 **Survives and shared**

Ask who needs the file. Any of the 3 servers may get the download request, so a local disk was wrong even before the replacement. Put each label in the labels bucket under the merchant's prefix.

```javascript
// Approach: the server keeps nothing; the label goes to S3.
import { S3Client, CreateBucketCommand, PutObjectCommand, ListObjectsV2Command } from "@aws-sdk/client-s3";

const s3 = new S3Client({});
const Bucket = "kitepost-labels-123456789012";
await s3.send(new CreateBucketCommand({ Bucket }));

await s3.send(new PutObjectCommand({
    Bucket,
    Key: "M-1042/KP-7F3K9Q.pdf",
    Body: "%PDF-1.7 label for KP-7F3K9Q",
    ContentType: "application/pdf",
}));

const listed = await s3.send(new ListObjectsV2Command({ Bucket, Prefix: "M-1042/" }));
console.log(listed.Contents.map((object) => object.Key));  // [ 'M-1042/KP-7F3K9Q.pdf' ]
// Trade-off: the app must use the S3 API instead of file paths.
```

> **Interactive animation:** `t07-q-labels`

2. The end-of-day report is fast for an hour and then crawls. What is happening?

Maya's team has one reporting server, `report-1`, an `m7g.large` in `us-east-1a`. Its data volume is 500 GiB of `gp2`. The nightly job needs about 16.2 million reads of 16 KiB.

#### 1. Make the gp2 Volume Bigger **Works, costs double**

On `gp2`, speed follows size: 500 GiB gives a baseline of 1,500 IOPS. The job bursts to 3,000 IOPS on credits. A full bucket of 5.4 million credits, spent at 3,000 − 1,500 = 1,500 a second, lasts 3,600 seconds. Then the speed halves. At 1,000 GiB the baseline itself is 3,000.

```javascript
// Approach: replay the job against the burst credits of gp2.
function runJob(sizeGiB, operations) {
    const baseline = Math.min(Math.max(3 * sizeGiB, 100), 16000);
    const burst = Math.max(baseline, 3000);
    let credits = 5_400_000;
    let done = 0;
    let seconds = 0;
    while (done < operations) {
        const speed = credits > 0 ? burst : baseline;
        credits = Math.max(0, credits - (speed - baseline));
        done += speed;
        seconds += 1;
    }
    return { sizeGiB, baseline, minutes: seconds / 60, dollars: (sizeGiB * 0.10).toFixed(2) };
}

console.log(runJob(500, 16_200_000));
// { sizeGiB: 500, baseline: 1500, minutes: 120, dollars: '50.00' }
console.log(runJob(1000, 16_200_000));
// { sizeGiB: 1000, baseline: 3000, minutes: 90, dollars: '100.00' }
// Cost: $50 more a month for space nobody needs, and a volume cannot shrink back.
```

#### 2. Change the Volume to gp3 **Faster and cheaper**

`gp3` gives 3,000 IOPS all the time, with no credits. The job reads 3,000 × 16 KiB ≈ 47 MiB/s, so the included 125 MiB/s is enough. Name the throughput, or EBS keeps the old 250 MiB/s and bills the extra 125 MiB/s × $0.04 = $5.00.

```bash
# Approach: change type in place; the server keeps running.
volumeId=$(aws ec2 create-volume --availability-zone us-east-1a \
  --volume-type gp2 --size 500 --query VolumeId --output text)
aws ec2 modify-volume --volume-id $volumeId --volume-type gp3 --iops 3000 --throughput 125 \
  --query 'VolumeModification.[OriginalVolumeType,TargetVolumeType,TargetIops,TargetThroughput]' \
  --output text
# gp2 gp3 3000 125
aws ec2 describe-volumes --volume-ids $volumeId \
  --query 'Volumes[0].[VolumeType,Size,Iops,Throughput]' --output text
# gp3 500 3000 125
# Cost: 500 x $0.08 = $40.00 a month instead of $50.00, and 90 minutes instead of 120.
```

- **Tip:** confirm the cause first. A `BurstBalance` metric that falls to zero is the fingerprint of this problem.

> **Interactive animation:** `t07-q-burst`

3. How do you get the data of `report-1` from `us-east-1a` to `us-east-1b` and `us-west-2`?

#### 1. Attach the Volume to the Other Server **AWS refuses**

It feels natural: detach here, attach there. But a volume and its instance must be in the same zone, so the attach request fails. Draw the zone as a wall around the volume. (The local test emulator used by this course does not check this rule, so no output is shown.)

#### 2. Snapshot, Then Restore and Copy **The disk travels**

The snapshot belongs to the Region, so it can build a volume in any of its zones. For another Region, copy the snapshot there first. If encryption by default is on, the new volumes are encrypted.

```bash
# Approach: the snapshot is the vehicle between zones and Regions.
volumeId=$(aws ec2 create-volume --availability-zone us-east-1a \
  --volume-type gp3 --size 500 --query VolumeId --output text)
snapshotId=$(aws ec2 create-snapshot --volume-id $volumeId --query SnapshotId --output text)
aws ec2 wait snapshot-completed --snapshot-ids $snapshotId
aws ec2 create-volume --availability-zone us-east-1b --snapshot-id $snapshotId \
  --volume-type gp3 --query '[AvailabilityZone,Size,VolumeType]' --output text
# us-east-1b 500 gp3
copyId=$(aws ec2 copy-snapshot --region us-west-2 --source-region us-east-1 \
  --source-snapshot-id $snapshotId --query SnapshotId --output text)
aws ec2 describe-snapshots --region us-west-2 --snapshot-ids $copyId \
  --query 'Snapshots[0].VolumeSize'
# 500
# Trade-off: you get the data as of the snapshot; later writes are not in it.
```

- **Tip:** the volume holds 200 GiB of data. One snapshot costs about 200 × $0.05 = $10.00 a month. A copy in `us-west-2` is stored and billed there too, and the transfer between Regions is charged.

> **Interactive animation:** `t07-q-move`

---

<a id="8-vpc-basics"></a>

## 8. VPC Basics: Subnets, Routes and Gateways

### Theory

- **VPC size** `/16 to /28` <!-- good -->
- **Reserved per subnet** `5 addresses` <!-- ok -->
- **Internet gateway** `no charge` <!-- great -->
- **NAT gateway** `$32.85 a month + $0.045/GB` <!-- bad -->

A **VPC** (Virtual Private Cloud) is your own private network inside AWS. You choose its addresses, cut it into smaller networks called **subnets**, and decide where traffic from each subnet may go. Kitepost's servers and databases live in one, called `kitepost-prod`.

1. **A VPC belongs to one Region.** It spans all the Availability Zones (AZs, the separate data-centre groups of a Region) of that Region.
2. **A subnet belongs to one AZ.** It cannot stretch across two.
3. **A route table decides where traffic goes.** Every subnet uses exactly one.
4. **A subnet is public only because of one route.** Its route table sends traffic to an internet gateway.
5. **Nothing reaches the internet by default** in a VPC that you create. You add each piece yourself.

#### CIDR Blocks: How Many Addresses

An IPv4 address is four numbers from 0 to 255, such as `10.20.10.25`. A **CIDR block** names a range of them: a start address, a slash and a **prefix length**.

1. **The prefix length counts the fixed bits.** An address has 32 bits. In `10.20.0.0/16` the first 16 are fixed (`10.20`), and the other 16 are free.
2. **Size is 2 to the power of the free bits.** `/16` holds 65,536 addresses, `/24` holds 256 and `/28` holds 16.
3. **One step up halves the block.** `/25` is half of a `/24`, and `/26` is a quarter.
4. **VPCs and subnets must be between `/16` and `/28`.**
5. **AWS reserves 5 addresses in every subnet.** In `10.20.0.0/24` they are:
   - `.0`, the network address.
   - `.1`, the VPC router.
   - `.2`, reserved. The VPC's DNS server (the name lookup service) sits at the VPC base address plus 2, here `10.20.0.2`.
   - `.3`, kept for future use.
   - `.255`, the last address. It would be the broadcast address, and a VPC has no broadcast.
6. **Use private ranges.** AWS recommends the private ranges of the RFC 1918 standard: `10.x`, `172.16` to `172.31` and `192.168.x`.

```text
Kitepost
VPC            10.20.0.0/16     65,536 addresses
One subnet     10.20.10.0/24       256 addresses, 251 usable
Smallest one   /28                  16 addresses,  11 usable
```

> **Diagram:** `t08-cidr-sizes` — Five Addresses of Every Subnet Are Not Yours. A /24 has 256 addresses and 251 usable; a /28 has 16 and 11 usable.

```javascript
// How many addresses does a block hold, and how many can you use?
function describe(cidr) {
    const [address, prefix] = cidr.split("/");
    const total = 2 ** (32 - Number(prefix));
    const start = address.split(".").reduce((sum, part) => sum * 256 + Number(part), 0);
    const dotted = (value) => [24, 16, 8, 0].map((bits) => Math.floor(value / 2 ** bits) % 256).join(".");
    return `${cidr}: ${total} addresses, ${total - 5} usable in a subnet, last ${dotted(start + total - 1)}`;
}

for (const cidr of ["10.20.0.0/24", "10.20.10.0/27", "10.20.10.0/28"]) {
    console.log(describe(cidr));
}
// 10.20.0.0/24: 256 addresses, 251 usable in a subnet, last 10.20.0.255
// 10.20.10.0/27: 32 addresses, 27 usable in a subnet, last 10.20.10.31
// 10.20.10.0/28: 16 addresses, 11 usable in a subnet, last 10.20.10.15
console.log(`VPC /16 holds ${2 ** 16 / 2 ** 8} blocks of /24`);
// VPC /16 holds 256 blocks of /24
```

Choose ranges that do not overlap with your other networks, because two networks with the same addresses cannot be connected with ordinary routing. Kitepost uses `10.20.0.0/16` for production, `10.30.0.0/16` for development, `10.40.0.0/16` in the recovery Region and `192.168.0.0/16` in the office. You cannot resize a block later. You can only add more blocks ([topic 27](#27-vpc-design)).

#### The VPC and Its Subnets

Think of the VPC as a building and of each subnet as one room on one floor, where the floor is an AZ.

1. **Three tiers** is the usual layout:
   - **Public subnets** for the things the internet talks to: the load balancer and the NAT gateways.
   - **Private app subnets** for the application servers.
   - **Private data subnets** for the databases.
2. **Each tier is repeated in several AZs.** If one AZ fails, the other AZs still have all three tiers.
3. **Public and private are not settings.** No tick box makes a subnet public. Only its routes do.
4. **A VPC itself costs nothing.** You pay for some parts in it, such as NAT gateways and public IPv4 addresses.
5. **Default limits** are 5 VPCs per Region and 200 subnets per VPC. The VPC limit can be raised.

```text
              us-east-1a       us-east-1b       us-east-1c
public        10.20.0.0/24     10.20.1.0/24     10.20.2.0/24
private app   10.20.10.0/24    10.20.11.0/24    10.20.12.0/24
private data  10.20.20.0/24    10.20.21.0/24    10.20.22.0/24
```

> **Diagram:** `t08-layout` — Kitepost's VPC: Three Tiers in Three Zones. Region us-east-1 holds VPC 10.20.0.0/16 with a public, an app and a data subnet in each of three AZs.

#### Route Tables: Where a Packet Goes

A **route table** is a short list of rules. Each rule has a **destination** (a CIDR block) and a **target** (the next hop: where to hand the packet).

1. **Every table has a `local` route** for the VPC's own block. It is why all subnets of one VPC can reach each other by default.
2. **`0.0.0.0/0` means "every IPv4 address".** It is the default route, used when nothing narrower matches.
3. **The most specific route wins.** This is the **longest prefix match**: of all matching routes, the one with the biggest number after the slash is used.
4. **A new VPC has a main route table** with only the `local` route. A subnet that you do not associate with a table uses the main one.
5. **Good practice:** leave the main table as it is, and associate every new subnet with a table of your own. A forgotten subnet then stays private.
6. **A deleted target leaves a `blackhole` route.** If you delete a NAT gateway, its routes stay, and traffic on them goes nowhere until you change them.

```text
Route table of a private app subnet
Destination        Target
10.20.0.0/16       local
10.30.0.0/16       peering connection to the development VPC
0.0.0.0/0          NAT gateway nat-1a
```

> **Diagram:** `t08-longest-prefix` — The Narrowest Matching Route Wins. A packet to 10.30.4.7 matches both 10.30.0.0/16 and 0.0.0.0/0, and /16 is narrower.

The peering connection in the table joins two VPCs ([topic 29](#29-connecting-networks)). The rule itself is easy to run:

```javascript
// The route table of a private app subnet (the peering route is for the development VPC).
const routes = [
    { destination: "10.20.0.0/16", target: "local" },
    { destination: "10.30.0.0/16", target: "peering" },
    { destination: "0.0.0.0/0", target: "nat-1a" },
];

const toNumber = (ip) => ip.split(".").reduce((sum, part) => sum * 256 + Number(part), 0);

function matches(ip, cidr) {
    const [base, prefix] = cidr.split("/");
    const size = 2 ** (32 - Number(prefix));
    return Math.floor(toNumber(ip) / size) === Math.floor(toNumber(base) / size);
}

for (const ip of ["10.20.20.15", "10.30.4.7", "198.51.100.7"]) {
    const found = routes.filter((route) => matches(ip, route.destination));
    // The longest prefix (the biggest number after the slash) wins.
    found.sort((a, b) => b.destination.split("/")[1] - a.destination.split("/")[1]);
    console.log(`${ip} -> ${found[0].target}, routes that match: ${found.length}`);
}
// 10.20.20.15 -> local, routes that match: 2
// 10.30.4.7 -> peering, routes that match: 2
// 198.51.100.7 -> nat-1a, routes that match: 1
```

#### Internet Gateway: What Makes a Subnet Public

An **internet gateway** is the VPC's door to the internet. AWS runs it: it scales by itself, it is redundant, it limits no bandwidth and the gateway itself is free. A VPC can have only one.

For a server to talk with the internet over IPv4, all four must be true:

1. **The internet gateway is attached** to the VPC.
2. **The subnet's route table** has `0.0.0.0/0` pointing to that gateway.
3. **The server has a public IPv4 address**, either auto-assigned or an **Elastic IP** (a fixed public address that you keep until you release it).
4. **The firewall rules allow it**: the security group and the network ACL ([topic 9](#9-security-groups-nacls)).

The server's operating system only ever sees its private address. The internet gateway swaps private for public on the way out, and back on the way in.

In subnets that you create, auto-assigning a public address is **off** by default. Every public IPv4 address costs $0.005 per hour, or $3.65 a month, whether it is in use or idle. Older material that calls it free while the server runs is out of date.

> **Diagram:** `t08-public-private` — One Route Makes the Difference. The public route table has 0.0.0.0/0 to the internet gateway; the private one does not.

This CloudFormation template (a text file that describes resources) creates one public subnet and nothing hidden. Read it from the top: gateway, attachment, route, association.

```yaml
AWSTemplateFormatVersion: "2010-09-09"
Resources:
  Vpc:
    Type: AWS::EC2::VPC
    Properties:
      CidrBlock: 10.20.0.0/16
  PublicSubnetA:
    Type: AWS::EC2::Subnet
    Properties:
      VpcId: !Ref Vpc
      CidrBlock: 10.20.0.0/24
      AvailabilityZone: !Select [0, !GetAZs ""] # the first zone of the Region
  Gateway:
    Type: AWS::EC2::InternetGateway
  Attachment:
    Type: AWS::EC2::VPCGatewayAttachment
    Properties:
      VpcId: !Ref Vpc
      InternetGatewayId: !Ref Gateway
  PublicTable:
    Type: AWS::EC2::RouteTable
    Properties:
      VpcId: !Ref Vpc
  DefaultRoute:
    Type: AWS::EC2::Route
    DependsOn: Attachment
    Properties:
      RouteTableId: !Ref PublicTable
      DestinationCidrBlock: 0.0.0.0/0
      GatewayId: !Ref Gateway
  PublicAssociation:
    Type: AWS::EC2::SubnetRouteTableAssociation
    Properties:
      SubnetId: !Ref PublicSubnetA
      RouteTableId: !Ref PublicTable
```

#### NAT Gateway: A Way Out for Private Subnets

A private server still needs to call out, for example to download a security update or to call a partner's API. A **NAT gateway** (network address translation) lets it do that without being reachable from outside.

1. **It stands in a public subnet** and has an Elastic IP.
2. **The private subnet routes `0.0.0.0/0` to it.**
3. **It swaps addresses.** The reply comes back to the gateway, which passes it on to the server that asked.
4. **Outsiders cannot start a connection** through it. Only answers to requests from inside get back.
5. **It lives in one AZ.** It is redundant inside that AZ only, so production systems use one per AZ.
6. **It costs money twice:** $0.045 per hour ($32.85 a month) and $0.045 per GB processed, plus normal data transfer. Its public address is another $3.65 a month.
7. **You cannot put a security group on it.**

A NAT gateway drops a connection that was silent for 350 seconds. It answers the next packet with a reset (`RST`), so long-idle connections should send a keepalive (a small "still here" packet) more often than that.

There is also a newer **regional** NAT gateway (in the docs since November 2025). You create it for the whole VPC, it needs no public subnet, and it spreads across AZs by itself. It is priced at $0.045 per hour for each AZ. [Topic 27](#27-vpc-design) compares the two. This topic uses the classic one-per-AZ kind, which the documentation calls **zonal**.

> **Diagram:** `t08-nat-path` — The Source Address Changes Twice on the Way Out. 10.20.10.25 becomes 10.20.0.50 at the NAT gateway and 203.0.113.10 at the internet gateway.

#### The Default VPC and DNS Names

Each Region of your account starts with a **default VPC**, so that you can launch a server at once.

1. **Range** `172.31.0.0/16`, with one `/20` default subnet per AZ (4,096 addresses before the 5 reserved ones).
2. **Its subnets are public.** It has an internet gateway, and its main route table sends `0.0.0.0/0` there.
3. **Servers get a public address automatically** in a default subnet.
4. **Good for a quick test, not for Kitepost.** A database must never land in a public subnet by accident.
5. **If you delete it**, you can create it again with `aws ec2 create-default-vpc`.

DNS has two switches on a VPC. `enableDnsSupport` (the VPC's name server answers) is on by default. `enableDnsHostnames` (servers with a public address get a public name) is **off** by default in a VPC that you create, and on in the default VPC. Both must be on for public names and for several private naming features in [topic 28](#28-vpc-endpoints) and [topic 31](#31-route53).

#### Build the Kitepost VPC Step by Step

The order matters, because each step needs the id from an earlier one.

1. **Create the VPC** with `10.20.0.0/16`.
2. **Create an internet gateway** and attach it.
3. **Create nine subnets**: three tiers in three AZs.
4. **One public route table** with a route to the internet gateway, shared by the three public subnets.
5. **Three NAT gateways**, one in each public subnet.
6. **Three app route tables**, each with `0.0.0.0/0` to the NAT gateway of its own AZ.
7. **One data route table** with only the `local` route. The databases get no way out.

```text
Route table        Subnets                  Extra route
public             10.20.0-2.0/24           0.0.0.0/0 -> internet gateway
app-1a             10.20.10.0/24            0.0.0.0/0 -> nat-1a
app-1b             10.20.11.0/24            0.0.0.0/0 -> nat-1b
app-1c             10.20.12.0/24            0.0.0.0/0 -> nat-1c
data               10.20.20-22.0/24         none
```

```javascript
// Build the Kitepost production network: VPC, 9 subnets, gateways and route tables.
import {
    EC2Client, CreateVpcCommand, CreateSubnetCommand, CreateInternetGatewayCommand,
    AttachInternetGatewayCommand, CreateRouteTableCommand, CreateRouteCommand,
    AssociateRouteTableCommand, AllocateAddressCommand, CreateNatGatewayCommand,
} from "@aws-sdk/client-ec2";

const client = new EC2Client({});
const { Vpc: { VpcId } } = await client.send(new CreateVpcCommand({ CidrBlock: "10.20.0.0/16" }));
const { InternetGateway: { InternetGatewayId } } = await client.send(new CreateInternetGatewayCommand({}));
await client.send(new AttachInternetGatewayCommand({ VpcId, InternetGatewayId }));

async function subnet(CidrBlock, zone) {
    const input = { VpcId, CidrBlock, AvailabilityZone: `us-east-1${zone}` };
    const { Subnet } = await client.send(new CreateSubnetCommand(input));
    return Subnet.SubnetId;
}

// One route table: at most one extra route, then tie the subnets to it.
async function routeTable(subnetIds, defaultRoute) {
    const { RouteTable: { RouteTableId } } = await client.send(new CreateRouteTableCommand({ VpcId }));
    if (defaultRoute) {
        const input = { RouteTableId, DestinationCidrBlock: "0.0.0.0/0", ...defaultRoute };
        await client.send(new CreateRouteCommand(input));
    }
    for (const SubnetId of subnetIds) {
        await client.send(new AssociateRouteTableCommand({ RouteTableId, SubnetId }));
    }
}

const zones = ["a", "b", "c"];
const publicIds = [], appIds = [], dataIds = [];
for (const [index, zone] of zones.entries()) {
    publicIds.push(await subnet(`10.20.${index}.0/24`, zone));
    appIds.push(await subnet(`10.20.1${index}.0/24`, zone));
    dataIds.push(await subnet(`10.20.2${index}.0/24`, zone));
}
await routeTable(publicIds, { GatewayId: InternetGatewayId });
for (const [index, zone] of zones.entries()) {
    const { AllocationId } = await client.send(new AllocateAddressCommand({ Domain: "vpc" }));
    const input = { SubnetId: publicIds[index], AllocationId };
    const { NatGateway } = await client.send(new CreateNatGatewayCommand(input));
    await routeTable([appIds[index]], { NatGatewayId: NatGateway.NatGatewayId });
    console.log(`us-east-1${zone}: app subnet 10.20.1${index}.0/24 uses its own NAT gateway`);
}
// us-east-1a: app subnet 10.20.10.0/24 uses its own NAT gateway
// us-east-1b: app subnet 10.20.11.0/24 uses its own NAT gateway
// us-east-1c: app subnet 10.20.12.0/24 uses its own NAT gateway
await routeTable(dataIds);
console.log(`subnets: ${publicIds.length} public, ${appIds.length} app, ${dataIds.length} data`);
// subnets: 3 public, 3 app, 3 data
```

> **Analogy** 🏢
>
> **Picture it — an office building with one front door**
>
> The VPC is the building and each subnet is a room. The route table is the sign by the room's door: "for other rooms, walk the corridor; for the outside world, go this way". Rooms whose sign points to the front door (internet gateway) are public. Back rooms point to a mail desk (NAT gateway): it posts their letters under the building's address and brings the replies back. A stranger cannot use the desk to walk into a back room.

> **Interactive animation:** `t08-packet`

#### When to Use It & How to Approach Problems with It

1. **Running servers or databases?** They need a VPC. Plan the range first, because you cannot resize it.
2. **"Must the internet call it?"** Yes: public subnet, ideally only a load balancer. No: private subnet.
3. **"Must it call the internet?"** Yes: route to a NAT gateway. No: give it no default route.
4. **Only needs S3 or DynamoDB?** A free **gateway endpoint** reaches them without NAT ([topic 28](#28-vpc-endpoints)).
5. **Cannot connect?** Check in this order: route table, gateway, public address, security group, network ACL, the program itself.
6. **Not every service needs your VPC.** Kitepost's Lambda functions reach DynamoDB without being placed in it.

- **Strength — Full control.** You choose the addresses, the tiers and every way in or out.
- **Strength — Private by default.** A new VPC that you create has no path to the internet until you build one.
- **Weakness — Easy to get half right.** One missing route or association gives a silent timeout.
- **Weakness — NAT costs add up.** Three gateways are $98.55 a month before any data.

> **Key idea**
>
> "Public" and "private" describe routes. To know what a subnet is, read its route table.

> **Tip**
>
> Name route tables after what they do, such as `kitepost-app-rt-1a`. A wrong association is then easy to spot.

> **Warning**
>
> Attaching an internet gateway alone does nothing. The route, the public address and the firewall rules must all be there too.

> **Interview**
>
> "What makes a subnet public?" A route in its route table to an internet gateway. A server in it also needs a public IPv4 address to be reached over IPv4.

### Questions

1. Tomas's new web server has a public IP but nobody can reach it. Why?

Tomas added a second public subnet, `10.20.1.0/24`, and started a test web server in it. The server in `10.20.0.0/24` answers from the internet. The new one only times out, although both have a public address and the same security group.

#### 1. Change the Firewall Rules **Wrong layer**

The first guess is often the security group. But both servers use the same group, and one of them works. A timeout with the same rules points to the path, not to the permission. Opening more ports changes nothing and leaves a hole behind.

- **Tip:** compare the broken thing with the working one. Whatever they share is probably not the cause.

#### 2. Read the Subnet's Route Table **Finds the cause**

Ask one question per subnet: which table does it use, and does that table point to an internet gateway? A subnet that was never associated uses the main table, which has only the `local` route. So the reply to a visitor on the internet has no route out. The fix is one `associate-route-table` call.

```javascript
// Approach: for each subnet, find its route table and look for a route to an internet gateway.
import {
    EC2Client, CreateVpcCommand, CreateSubnetCommand, CreateInternetGatewayCommand,
    AttachInternetGatewayCommand, CreateRouteTableCommand, CreateRouteCommand,
    AssociateRouteTableCommand, DescribeRouteTablesCommand,
} from "@aws-sdk/client-ec2";

const client = new EC2Client({});
const send = (command) => client.send(command);
const { Vpc: { VpcId } } = await send(new CreateVpcCommand({ CidrBlock: "10.20.0.0/16" }));
const { InternetGateway: { InternetGatewayId } } = await send(new CreateInternetGatewayCommand({}));
await send(new AttachInternetGatewayCommand({ VpcId, InternetGatewayId }));
async function subnet(CidrBlock) {
    const { Subnet } = await send(new CreateSubnetCommand({ VpcId, CidrBlock }));
    return Subnet.SubnetId;
}
const oldSubnet = await subnet("10.20.0.0/24");
const newSubnet = await subnet("10.20.1.0/24");
const { RouteTable: { RouteTableId } } = await send(new CreateRouteTableCommand({ VpcId }));
await send(new CreateRouteCommand({
    RouteTableId, DestinationCidrBlock: "0.0.0.0/0", GatewayId: InternetGatewayId,
}));
await send(new AssociateRouteTableCommand({ RouteTableId, SubnetId: oldSubnet }));
// The mistake: nobody associated the new subnet.

const { RouteTables } = await send(new DescribeRouteTablesCommand({
    Filters: [{ Name: "vpc-id", Values: [VpcId] }],
}));
const main = RouteTables.find((table) => table.Associations.some((a) => a.Main));
for (const [name, id] of [["10.20.0.0/24", oldSubnet], ["10.20.1.0/24", newSubnet]]) {
    const own = RouteTables.find((table) => table.Associations.some((a) => a.SubnetId === id));
    const table = own ?? main;
    const isPublic = table.Routes.some((route) => route.GatewayId?.startsWith("igw-"));
    console.log(`${name}: ${own ? "custom" : "main"} route table -> ${isPublic ? "public" : "private"}`);
}
// 10.20.0.0/24: custom route table -> public
// 10.20.1.0/24: main route table -> private
// Trade-off: two extra minutes to read the table, instead of an hour changing firewall rules.
```

> **Interactive animation:** `t08-q-route`

2. Should Kitepost pay for three NAT gateways or share one?

Priya reads the bill and asks why there are three. Assume the portal servers, spread over the three AZs, send 100 GB a month out through NAT, in equal parts.

#### 1. One Shared NAT Gateway **Cheap, one AZ**

Put one gateway in `us-east-1a` and point all three app route tables at it. You save two hourly fees. Two thirds of the traffic now crosses an AZ border, at $0.01 per GB in each direction. If `us-east-1a` fails, the servers in the other two zones keep running but lose their way out.

```javascript
// Approach: one gateway in 1a serves all three zones.
const gateways = 1;
const gigabytes = 100;
const hours = gateways * 0.045 * 730;
const addresses = gateways * 0.005 * 730;
const processing = gigabytes * 0.045;
// 2/3 of the data starts in 1b or 1c and crosses a zone border: $0.01 on each side.
const crossZone = (gigabytes * 2 / 3) * 0.02;
console.log(`hours $${hours.toFixed(2)}, address $${addresses.toFixed(2)}`);  // hours $32.85, address $3.65
console.log(`processing $${processing.toFixed(2)}, cross-zone $${crossZone.toFixed(2)}`);
// processing $4.50, cross-zone $1.33
console.log(`total $${(hours + addresses + processing + crossZone).toFixed(2)} a month`);
// total $42.33 a month
// Trade-off: saves money, but one zone's failure cuts off all three.
```

#### 2. One NAT Gateway per AZ **Survives a zone**

Each app route table points to the gateway in its own AZ. No traffic crosses zones on the way to NAT, and a failed zone takes only its own gateway with it. This is what Kitepost production does.

```javascript
// Approach: each zone has its own gateway and its own route.
const gateways = 3;
const gigabytes = 100;
const hours = gateways * 0.045 * 730;
const addresses = gateways * 0.005 * 730;
const processing = gigabytes * 0.045;
console.log(`hours $${hours.toFixed(2)}, addresses $${addresses.toFixed(2)}`);
// hours $98.55, addresses $10.95
console.log(`total $${(hours + addresses + processing).toFixed(2)} a month`);  // total $114.00 a month
// Trade-off: $71.67 a month more, and an outage in one zone stays in that zone.
```

> **Diagram:** `t08-nat-cost` — What the Second and Third Gateway Cost. Per month at 100 GB: one shared gateway $42.33, one per AZ $114.00.

- **Tip:** for the development VPC, where an outage only delays a test, one shared gateway is a fair choice.

> **Interactive animation:** `t08-q-nat`

3. Will Tomas's plan for a new subnet work?

Tomas wants one more subnet in `us-east-1a` for a batch job that starts up to 20 servers in it. He lists four possible blocks: `10.20.10.128/25`, `10.30.0.0/24`, `10.20.30.0/28` and `10.20.30.0/27`.

#### 1. Create It and Read the Error **Misses the size**

AWS refuses a block that overlaps another subnet (`InvalidSubnet.Conflict`) or lies outside the VPC's range (`InvalidSubnet.Range`). It cannot know that you need 20 addresses, so the `/28` is accepted and fails later, when the job runs out of addresses.

```bash
vpc=$(aws ec2 create-vpc --cidr-block 10.20.0.0/16 --query Vpc.VpcId --output text)
aws ec2 create-subnet --vpc-id $vpc --cidr-block 10.20.10.0/24 --query Subnet.AvailableIpAddressCount
# 251
aws ec2 create-subnet --vpc-id $vpc --cidr-block 10.20.10.128/25 --query Subnet.CidrBlock
# aws: [ERROR]: An error occurred (InvalidSubnet.Conflict) when calling the CreateSubnet operation: The CIDR '10.20.10.128/25' conflicts with another subnet
aws ec2 create-subnet --vpc-id $vpc --cidr-block 10.30.0.0/24 --query Subnet.CidrBlock
# aws: [ERROR]: An error occurred (InvalidSubnet.Range) when calling the CreateSubnet operation: The CIDR '10.30.0.0/24' is invalid.
aws ec2 create-subnet --vpc-id $vpc --cidr-block 10.20.30.0/28 --query Subnet.AvailableIpAddressCount
# 11
# Trade-off: quick for two of the mistakes, silent about the third.
```

#### 2. Check the Plan First **All three mistakes**

Turn each block into a first and a last number. Then ask three questions: is it inside the VPC, does it touch an existing subnet, and are there enough usable addresses? Only the `/27` passes: 27 usable for 20 servers.

```javascript
// Approach: compare the ranges as numbers before creating anything.
function range(cidr) {
    const [address, prefix] = cidr.split("/");
    const first = address.split(".").reduce((sum, part) => sum * 256 + Number(part), 0);
    return { first, last: first + 2 ** (32 - Number(prefix)) - 1 };
}

const vpc = range("10.20.0.0/16");
const used = ["10.20.0.0/24", "10.20.10.0/24", "10.20.20.0/24"].map(range);
const needed = 20;

function check(cidr) {
    const block = range(cidr);
    if (block.first < vpc.first || block.last > vpc.last) return "outside the VPC";
    if (used.some((other) => block.first <= other.last && other.first <= block.last)) return "overlaps";
    const usable = block.last - block.first + 1 - 5;
    return usable < needed ? `too small, ${usable} usable` : `fits, ${usable} usable`;
}

for (const cidr of ["10.20.10.128/25", "10.30.0.0/24", "10.20.30.0/28", "10.20.30.0/27"]) {
    console.log(`${cidr}: ${check(cidr)}`);
}
// 10.20.10.128/25: overlaps
// 10.30.0.0/24: outside the VPC
// 10.20.30.0/28: too small, 11 usable
// 10.20.30.0/27: fits, 27 usable
// Trade-off: a few lines of code, and no half-built network to clean up.
```

- **Tip:** leave room. A `/24` costs the same as a `/27` (nothing) and spares you a second subnet later.

---

<a id="9-security-groups-nacls"></a>

## 9. Security Groups and Network ACLs

### Theory

- **Security group** `stateful, allow only` <!-- great -->
- **Network ACL** `stateless, allow + deny` <!-- ok -->
- **Rules per security group** `60 each way` <!-- good -->
- **Extra charge** `none` <!-- great -->

A **security group** is a firewall around one network interface. A **network ACL** (access control list) is a firewall at the edge of one subnet. A firewall is a filter that decides which network traffic may pass. A packet must get past both.

[Topic 8](#8-vpc-basics) built the routes of the `kitepost-prod` VPC. A route says *where* a packet can go. These two firewalls say *whether* it may.

1. **Both must allow.** A security group cannot overrule a network ACL, and a network ACL cannot overrule a security group.
2. **A security group only allows.** What no rule allows is dropped.
3. **A security group remembers connections.** It is *stateful*: the reply to an allowed request passes by itself.
4. **A network ACL remembers nothing.** It is *stateless*: the reply needs a rule of its own.
5. **Network ACL rules have numbers.** The lowest number is checked first, and the first match decides.
6. **Start with security groups.** Keep network ACLs for broad blocks, such as one bad address.

> **Diagram:** `t09-layers` — Two Firewalls at Two Different Places. Traffic from the load balancer crosses the subnet's network ACL, then one interface's security group.

#### Security Groups: A Firewall Around Each Interface

A **network interface** (ENI) is the virtual network card of a resource. Servers, load balancers and databases each have at least one.

1. **The group sits on the interface.** It filters traffic even between two servers in the same subnet.
2. **A rule has three parts.** A protocol, a port range, and a source (inbound) or destination (outbound).
3. **A source can be four things.** An IPv4 range, an IPv6 range, a prefix list (a named set of ranges) or another security group. One single address is written `/32`.
4. **A new group has no inbound rules.** It has one outbound rule that allows everything. Remove that rule and nothing goes out.
5. **Several groups add up.** AWS joins the rules of all groups on the interface. There is no order: one matching allow is enough.
6. **A change applies to every resource that uses the group.** You do not restart anything.
7. **Each VPC has a `default` group.** It allows all inbound traffic from members of itself and all outbound traffic. You can edit it but not delete it. Make your own groups instead.

This creates the load balancer's group and opens HTTPS to the internet.

```bash
vpcId=$(aws ec2 create-vpc --cidr-block 10.20.0.0/16 --query 'Vpc.VpcId' --output text)
albSg=$(aws ec2 create-security-group --group-name alb-sg --description "Load balancer" \
    --vpc-id "$vpcId" --query GroupId --output text)

# A new group: no inbound rules, one outbound rule that allows everything
aws ec2 describe-security-groups --group-ids "$albSg" --output text \
    --query 'SecurityGroups[0].[length(IpPermissions), IpPermissionsEgress[0].IpRanges[0].CidrIp]'
# 0 0.0.0.0/0

aws ec2 authorize-security-group-ingress --group-id "$albSg" \
    --protocol tcp --port 443 --cidr 0.0.0.0/0 --query Return
# true

aws ec2 describe-security-groups --group-ids "$albSg" --output text \
    --query 'SecurityGroups[0].IpPermissions[].[IpProtocol, FromPort, ToPort, IpRanges[0].CidrIp]'
# tcp 443 443 0.0.0.0/0
```

#### Stateful: Replies Are Remembered

1. **Connection tracking.** The group keeps a note of each connection: both addresses, both ports and the protocol.
2. **The reply matches the note.** It passes even if no rule in that direction allows it.
3. **The same works outbound.** A server that calls an API gets the answer, without any inbound rule.
4. **Removing a rule may not cut a live connection.** A tracked connection continues. A network ACL deny cuts it, because the ACL checks every packet.
5. **Wide open flows are not tracked.** If a rule allows `0.0.0.0/0` in one direction and all reply ports are open to it in the other, removing the rule cuts the flow at once. ICMP (used by `ping`) is always tracked.
6. **Idle connections are forgotten.** For established TCP the default is 350 seconds on Nitro v6 instances and 432,000 seconds (5 days) on others. Send TCP keepalives more often than every 5 minutes on long-lived connections.
7. **The table is finite.** Each instance can track only so many connections. After that, new packets are dropped and the metric `conntrack_allowance_exceeded` rises.

> **Diagram:** `t09-stateful` — A Reply Needs a Rule Only at the Network ACL. The same request and reply pass a stateful group and a stateless list.

#### A Security Group as the Source

Kitepost's portal has three layers. Each layer accepts traffic from the layer in front of it, and from nothing else.

1. **`alb-sg`** allows TCP 443 from `0.0.0.0/0` (the whole internet). It is on the load balancer `portal-alb` ([topic 10](#10-load-balancing-auto-scaling)).
2. **`portal-sg`** allows TCP 3000 from `alb-sg`.
3. **`db-sg`** allows TCP 5432 from `portal-sg`. It is on the PostgreSQL database `kitepost-billing`.
4. **A group as source means its members.** Traffic is allowed from the private addresses of the interfaces in that group. No rules are copied.
5. **It follows scaling.** `portal-asg` grows from 3 to 12 servers and `db-sg` needs no change. The reference counts as one rule.
6. **It has limits.** It works inside one VPC, over VPC peering, and (inbound only) over a transit gateway. It does not work when a middle appliance, such as a firewall server, forwards the traffic. Use address ranges there.

```javascript
import { EC2Client, CreateVpcCommand, CreateSecurityGroupCommand,
    AuthorizeSecurityGroupIngressCommand, DescribeSecurityGroupsCommand } from "@aws-sdk/client-ec2";
const ec2 = new EC2Client({});
const { Vpc } = await ec2.send(new CreateVpcCommand({ CidrBlock: "10.20.0.0/16" }));
const ids = {};
for (const name of ["alb-sg", "portal-sg", "db-sg"]) {
    const created = await ec2.send(new CreateSecurityGroupCommand(
        { GroupName: name, Description: name, VpcId: Vpc.VpcId }));
    ids[name] = created.GroupId;
}
const allow = (group, port, source) => ec2.send(new AuthorizeSecurityGroupIngressCommand({
    GroupId: ids[group],
    IpPermissions: [{ IpProtocol: "tcp", FromPort: port, ToPort: port, ...source }],
}));

await allow("alb-sg", 443, { IpRanges: [{ CidrIp: "0.0.0.0/0" }] });
await allow("portal-sg", 3000, { UserIdGroupPairs: [{ GroupId: ids["alb-sg"] }] });
await allow("db-sg", 5432, { UserIdGroupPairs: [{ GroupId: ids["portal-sg"] }] });

const describe = new DescribeSecurityGroupsCommand({ GroupIds: Object.values(ids) });
const { SecurityGroups } = await ec2.send(describe);
const nameOf = (id) => Object.keys(ids).find((name) => ids[name] === id);
for (const group of SecurityGroups) {
    const rule = group.IpPermissions[0];
    const source = rule.IpRanges?.[0]?.CidrIp ?? nameOf(rule.UserIdGroupPairs[0].GroupId);
    console.log(`${group.GroupName}: tcp ${rule.FromPort} from ${source}`);
}
// alb-sg: tcp 443 from 0.0.0.0/0
// portal-sg: tcp 3000 from alb-sg
// db-sg: tcp 5432 from portal-sg
```

> **Diagram:** `t09-chain` — Each Layer Admits Only the Layer in Front. Internet to alb-sg to portal-sg to db-sg; a direct call to the database is dropped.

#### Network ACLs: Numbered Rules on the Subnet

1. **One list per subnet.** Each subnet has exactly one network ACL. One list can serve many subnets.
2. **It acts at the border only.** It checks traffic that enters or leaves the subnet, not traffic between two servers inside it.
3. **Inbound and outbound lists are separate.** Each rule has a number from 1 to 32766, a protocol, a port range, an address range, and `allow` or `deny`.
4. **First match wins.** AWS starts at the lowest number and stops at the first rule that matches.
5. **The last rule is `*`.** It denies everything that nothing else matched. You cannot remove it.
6. **The default ACL allows everything** (rule 100 for IPv4, rule 101 for IPv6). A **custom** ACL that you create denies everything until you add rules.
7. **Number in steps.** Use 100, 110, 120, so that you can insert a rule later. A deny needs a lower number than the allow it cuts into.

```bash
vpcId=$(aws ec2 create-vpc --cidr-block 10.20.0.0/16 --query 'Vpc.VpcId' --output text)
aclId=$(aws ec2 create-network-acl --vpc-id "$vpcId" --query 'NetworkAcl.NetworkAclId' --output text)

# A new custom network ACL denies everything. Open 443 inbound:
aws ec2 create-network-acl-entry --network-acl-id "$aclId" --ingress --rule-number 100 \
    --protocol tcp --port-range From=443,To=443 --cidr-block 0.0.0.0/0 --rule-action allow

aws ec2 describe-network-acls --network-acl-ids "$aclId" --output text \
    --query 'NetworkAcls[0].Entries[?Egress==`false` && RuleNumber<`32767`].[RuleNumber, RuleAction, PortRange.From]'
# 100 allow 443

# Replies to those requests still need an outbound rule
aws ec2 create-network-acl-entry --network-acl-id "$aclId" --egress --rule-number 100 \
    --protocol tcp --port-range From=1024,To=65535 --cidr-block 0.0.0.0/0 --rule-action allow
```

> **Diagram:** `t09-nacl-order` — The Lowest Matching Number Decides. A deny rule at 90 stops one address before rule 100 can allow it.

#### Ephemeral Ports: Where Replies Go

A connection has a port at each end. The server listens on a known port, such as 443. The client picks a temporary one for this connection. That is an **ephemeral port**.

```text
request:  203.0.113.25 port 51744  ->  10.20.0.37 port 443
reply:    10.20.0.37 port 443      ->  203.0.113.25 port 51744
```

1. **The reply goes to the client's ephemeral port.** It does not go to port 443. A network ACL must allow it.
2. **Linux, including Amazon Linux,** picks from 32768 to 61000.
3. **Windows Server 2008 and later** picks from 49152 to 65535.
4. **A load balancer, a NAT gateway and Lambda** pick from 1024 to 65535.
5. **To serve any client,** allow 1024 to 65535 for the replies. Put deny rules with lower numbers for ports that must stay closed.
6. **It applies in both roles.** For a server that *answers*, open the ephemeral ports outbound. For a server that *calls out*, open them inbound.

> **Diagram:** `t09-ephemeral` — Open the Whole Range That Your Clients Use. Port ranges of Linux, Windows and AWS services drawn on one scale.

#### One Request, Four Checks

Take one HTTPS request from a client to an interface in a public subnet.

1. **Inbound network ACL** of the subnet: is port 443 from this address allowed?
2. **Inbound security group** of the interface: does any rule allow it?
3. **Outbound security group**: skipped for the reply, because the connection is tracked.
4. **Outbound network ACL**: is the client's ephemeral port allowed?

The same four checks, written as a small program. It is a model of the rules, not an AWS call.

```javascript
const inCidr = (address, cidr) => {
    const toNumber = (ip) => ip.split(".").reduce((total, part) => total * 256 + Number(part), 0);
    const [network, bits] = cidr.split("/");
    const blockSize = 2 ** (32 - Number(bits));
    return Math.floor(toNumber(address) / blockSize) === Math.floor(toNumber(network) / blockSize);
};
const matches = (rule, address, port) =>
    port >= rule.from && port <= rule.to && inCidr(address, rule.cidr);

// Network ACL: lowest rule number first, the first match decides, otherwise deny
const nacl = (rules, address, port) =>
    [...rules].sort((a, b) => a.number - b.number)
        .find((rule) => matches(rule, address, port))?.action ?? "deny";
// Security group: allow rules only, any match is enough
const securityGroup = (rules, address, port) =>
    rules.some((rule) => matches(rule, address, port)) ? "allow" : "deny";

const naclIn = [{ number: 100, action: "allow", from: 443, to: 443, cidr: "0.0.0.0/0" }];
const naclOut = [{ number: 100, action: "allow", from: 1024, to: 65535, cidr: "0.0.0.0/0" }];
const groupIn = [{ from: 443, to: 443, cidr: "0.0.0.0/0" }];
const client = { address: "203.0.113.25", port: 51744 };

console.log("1 NACL in  :", nacl(naclIn, client.address, 443));         // 1 NACL in  : allow
console.log("2 group in :", securityGroup(groupIn, client.address, 443)); // 2 group in : allow
console.log("3 group out: allow (reply of a tracked connection)");
// 3 group out: allow (reply of a tracked connection)
console.log("4 NACL out :", nacl(naclOut, client.address, client.port));  // 4 NACL out : allow
console.log("without it :", nacl([], client.address, client.port));       // without it : deny
```

Between `portal-alb` and a portal server there are two subnets, so each direction passes two network ACLs and two security groups.

#### Limits, Defaults and What They Cannot Filter

1. **Security groups:** 2,500 per Region, 60 inbound and 60 outbound rules each, IPv4 and IPv6 counted separately.
2. **Groups per interface:** 5 by default, up to 16. The groups times the rules per group must stay within 1,000.
3. **Network ACLs:** 200 per VPC, 20 rules per direction, which can be raised to 40. Very long lists may affect performance.
4. **Some traffic passes both unfiltered:** Amazon DNS, DHCP, instance metadata, ECS task metadata, Windows licence activation, the Amazon Time Sync Service and the reserved VPC router addresses. Filter DNS queries with Route 53 Resolver DNS Firewall.
5. **New since 2024:** one security group can be used in several VPCs of a Region, and shared with other accounts of the organization. Older material says a group belongs to exactly one VPC.
6. **New on 18 December 2026:** a group can carry `MaxRules`, a smaller rule limit of its own. An interface with such a group can hold up to 16 groups, as long as the limits add up to no more than the interface's rule quota (300 by default, up to 1,000).
7. **A wider switch:** *VPC Block Public Access* can cut internet gateway traffic for a whole account and Region, whatever your rules say.
8. **Not covered by these two:** filtering web requests by their content is AWS WAF, and deep inspection of traffic is AWS Network Firewall ([topic 33](#33-waf-shield)).

> **Analogy** 🎬
>
> **Picture it — a depot with a gate and a doorman**
>
> The **gate guard** at `DEP-CMH` has a numbered list and no memory. He checks each van on the way in and again on the way out. The **doorman** at the parcel room has a guest list and a good memory: whoever he let in, he lets out. The guard is the network ACL. The doorman is the security group.

> **Interactive animation:** `t09-request`

#### When to Use It & How to Approach Problems with It

1. **Make one security group per role,** such as `alb-sg`, `portal-sg`, `db-sg`. Not one large group for everything.
2. **Name a group as the source** between your own layers. Use address ranges only for things outside AWS.
3. **Never open port 22 (SSH) or 3389 (remote desktop) to `0.0.0.0/0` or `::/0`.** Allow your own address only.
4. **Leave the default network ACL alone** until you have a reason. A block on a bad address range is a good reason.
5. **Limit who may change these rules.** The IAM permission to edit a security group can open your whole network ([topic 4](#4-iam-basics)).
6. **To debug a "cannot connect", walk the path:** route, public address, security group, network ACL both ways, operating system firewall, the program itself. A *timeout* usually means something dropped the packet. A *refused* connection usually means the packet arrived and nothing listened on the port.
7. **Let tools look for you.** VPC Flow Logs record `ACCEPT` or `REJECT` per flow. Reachability Analyzer reads the configuration and names the blocking part, without sending a packet ([topic 27](#27-vpc-design)).

- **Strength — Groups follow your servers.** A reference to a group stays right when servers come and go.
- **Strength — Free and built in.** Neither firewall costs extra or needs software on the server.
- **Weakness — No deny in a security group.** To block one address you need a network ACL or another tool.
- **Weakness — Stateless rules are easy to get wrong.** One missing reply rule looks like a dead server.

> **Key idea**
>
> A security group asks "who may start a conversation with me?". A network ACL asks "may this one packet cross the subnet border?".

> **Tip**
>
> Read a timeout in a Flow Log. One `REJECT` alone points at an inbound rule. An `ACCEPT` for the request and a `REJECT` for the reply points at a network ACL.

> **Warning**
>
> A new custom network ACL denies all traffic. Attach it to a live subnet before you add rules, and that subnet is cut off.

> **Interview**
>
> "Security group or network ACL?" Say: interface or subnet, allow only or allow and deny, stateful or stateless, all rules or first match. Then add one example of when you need the deny.

### Questions

1. A new test server in a public subnet times out on SSH

Tomas starts a server in the public subnet `10.20.0.0/24` and runs `ssh` from the office. After a while he gets `Connection timed out`. Its security group already allows TCP 22 from the office's public address, `203.0.113.25/32`.

#### 1. Open Everything and Retry **Exposes the server**

The tempting move is to widen the security group until it works. It cannot fix a problem outside the group, and it often stays in place afterwards. Every address on the internet may now try your server on every port.

```bash
# Not run here: the wrong fix, shown so that you can recognise it in a review
aws ec2 authorize-security-group-ingress --group-id "$testSg" \
    --protocol -1 --cidr 0.0.0.0/0
```

#### 2. Walk the Path in Order **Finds the gap**

Picture the packet from the office to the SSH program and name each place that can stop it. Check them in that order and stop at the first gap. Here the subnet is not a default one, so new servers get no public IPv4 address unless someone asks for it.

```javascript
// Approach: check the path from the outside to the program, and stop at the first gap
const testServer = {
    instanceRunning: true,
    internetGatewayAttached: true,
    routeToInternetGateway: true,
    publicIpv4: null,
    groupAllowsPort22: true,
    naclAllowsBothDirections: true,
    osFirewallAllows: true,
    sshServiceListening: true,
};
const checks = [
    ["instanceRunning", "Start the instance and wait for its status checks"],
    ["internetGatewayAttached", "Attach an internet gateway to the VPC"],
    ["routeToInternetGateway", "Add 0.0.0.0/0 -> internet gateway to the subnet route table"],
    ["publicIpv4", "Give it a public IPv4 address (an Elastic IP)"],
    ["groupAllowsPort22", "Allow tcp 22 from your address in the security group"],
    ["naclAllowsBothDirections", "Allow 22 inbound and 1024-65535 outbound in the network ACL"],
    ["osFirewallAllows", "Open the port in the firewall of the operating system"],
    ["sshServiceListening", "Start the service that listens on the port"],
];
const broken = checks.findIndex(([name]) => !testServer[name]);
console.log(`first gap at step ${broken + 1} of ${checks.length}`);  // first gap at step 4 of 8
console.log(checks[broken][1]);  // Give it a public IPv4 address (an Elastic IP)
// Trade-off: eight short looks, and nothing is opened that did not need to be
```

> **Diagram:** `t09-checklist` — Check the Path in Order and Stop at the Gap. Instance, gateway, route, public address, group, network ACL, firewall, program.

- **Tip:** a public IPv4 address costs $0.005 per hour ($3.65 a month). EC2 Instance Connect Endpoint reaches a server without one.
- **Tip:** `Permission denied (publickey)` is a different problem. The network works; the key or the user name is wrong.

> **Interactive animation:** `t09-q-connect`

2. The portal stops answering after a custom network ACL is added

Maya puts a custom network ACL on the three app subnets. It allows TCP 3000 inbound from the public subnets. Requests through `portal-alb` now fail, and the health checks fail too.

#### 1. Open Port 3000 Outbound **Wrong port**

The inbound rule names port 3000, so it feels natural to add the same outbound. But an outbound rule matches the *destination* port of the packet. The reply goes to the load balancer's ephemeral port, here `40112`.

```javascript
// Approach: add an outbound rule for the port the application listens on
const outboundRules = [{ number: 100, action: "allow", from: 3000, to: 3000, cidr: "10.20.0.0/22" }];
const reply = { from: "portal 10.20.10.15", sourcePort: 3000, to: "ALB 10.20.0.37", destinationPort: 40112 };

const rule = outboundRules.find((r) => reply.destinationPort >= r.from && reply.destinationPort <= r.to);
console.log(`reply goes to port ${reply.destinationPort}`);  // reply goes to port 40112
console.log(rule ? rule.action : "deny by the * rule");      // deny by the * rule
// Trade-off: looks symmetric with the inbound rule, and drops every reply
```

#### 2. Allow the Ephemeral Ports **Replies pass**

For each conversation, write down who starts it and where the reply goes. The portal answers the load balancer, and it calls the database. That gives two rules for each. `10.20.0.0/22` covers the three public subnets and `10.20.20.0/22` the three data subnets.

```bash
# Approach: allow both directions of both conversations of the app subnets
vpcId=$(aws ec2 create-vpc --cidr-block 10.20.0.0/16 --query 'Vpc.VpcId' --output text)
aclId=$(aws ec2 create-network-acl --vpc-id "$vpcId" --query 'NetworkAcl.NetworkAclId' --output text)
add() {  # direction, rule number, from port, to port, the other side
    aws ec2 create-network-acl-entry --network-acl-id "$aclId" "$1" --rule-number "$2" \
        --protocol tcp --port-range "From=$3,To=$4" --cidr-block "$5" --rule-action allow
}
add --ingress 100  3000  3000 10.20.0.0/22    # requests from the load balancer
add --egress  100  1024 65535 10.20.0.0/22    # replies to the load balancer
add --egress  110  5432  5432 10.20.20.0/22   # queries to the database
add --ingress 110 32768 61000 10.20.20.0/22   # replies from the database
aws ec2 describe-network-acls --network-acl-ids "$aclId" --output text --query \
 'sort_by(NetworkAcls[0].Entries[?RuleNumber<`32767`], &RuleNumber)[]
  .[RuleNumber, Egress, PortRange.From, PortRange.To, CidrBlock]'
# 100 False 3000 3000 10.20.0.0/22
# 100 True 1024 65535 10.20.0.0/22
# 110 True 5432 5432 10.20.20.0/22
# 110 False 32768 61000 10.20.20.0/22
# Trade-off: four rules to keep right, for a guard the security groups already give
```

- **Tip:** this list covers only these two conversations. A server that also calls the internet or AWS APIs needs rules for those too.

> **Interactive animation:** `t09-q-return`

3. One address floods the portal with login attempts

The logs show thousands of sign-in attempts on `portal.kitepost.example` from `198.51.100.7`. Maya wants it blocked now.

#### 1. Look for a Deny in the Security Group **Not possible**

`alb-sg` allows 443 from `0.0.0.0/0`, and that includes the attacker. A security group has no deny rules, so you cannot cut one address out of an allow. Listing every address range except this one would take 32 rules in place of one, and each new attacker adds more.

#### 2. Add a Deny Rule to the Public Network ACL **Blocked at once**

The load balancer sits in the public subnets, which use the default ACL. Its rule 100 allows everything. A rule with a lower number is checked first, and because the ACL is stateless it also cuts connections that are already open.

```bash
# Approach: one deny rule with a number below the allow rule
vpcId=$(aws ec2 create-vpc --cidr-block 10.20.0.0/16 --query 'Vpc.VpcId' --output text)
aclId=$(aws ec2 describe-network-acls --filters "Name=vpc-id,Values=$vpcId" \
    --query 'NetworkAcls[0].NetworkAclId' --output text)

aws ec2 create-network-acl-entry --network-acl-id "$aclId" --ingress --rule-number 90 \
    --protocol -1 --cidr-block 198.51.100.7/32 --rule-action deny

aws ec2 describe-network-acls --network-acl-ids "$aclId" --output text \
    --query 'sort_by(NetworkAcls[0].Entries[?Egress==`false`], &RuleNumber)[].[RuleNumber, RuleAction, CidrBlock]'
# 90 deny 198.51.100.7/32
# 100 allow 0.0.0.0/0
# 32767 deny 0.0.0.0/0
# Trade-off: blocks at once, but a few numbered rules cannot hold a long list of attackers
```

- **Tip:** for many addresses, request rates or patterns in the request, use AWS WAF on the load balancer ([topic 33](#33-waf-shield)).

---

<a id="10-load-balancing-auto-scaling"></a>

## 10. Load Balancers and Auto Scaling

### Theory

- **Portal group** `2 / 3 / 12 instances` <!-- great -->
- **ALB hour** `$0.0225` <!-- good -->
- **Unhealthy after** `2 failed checks` <!-- good -->
- **Auto Scaling fee** `$0` <!-- great -->

A **load balancer** is one front door that shares incoming requests among several servers. An **Auto Scaling group** keeps the right number of those servers running. It adds servers when there is more work, removes them when there is less, and replaces broken ones.

The Kitepost merchant portal uses both: the load balancer `portal-alb` in front of the group `portal-asg`.

1. **One server is one point of failure.** If it dies, the portal is down until someone repairs it.
2. **Run several copies, in several Availability Zones.** An Availability Zone is a separate group of data centres inside a Region.
3. **Clients see one name.** The load balancer picks a healthy copy for each request.
4. **The group holds a number.** You say how many instances you want. The group launches or terminates instances until that is true.
5. **Instances are replaceable.** Anything that must survive lives outside them.

#### Why One Server Is Not Enough

There are two ways to get more capacity.

1. **Vertical scaling: a bigger server.** You swap an [EC2 instance](#6-ec2) for a larger type. You must stop it to change the type, the largest type is a hard ceiling, and it is still one server.
2. **Horizontal scaling: more servers.** You run more copies side by side. You can add and remove copies while the portal runs, and one failed copy takes away only its share.
3. **Horizontal scaling has a price of entry.** Something must spread the requests, and the copies must be interchangeable.

```text
Normal day:   3 x m7g.large (2 vCPU, 8 GiB each) behind portal-alb
One dies:     2 keep serving, the group launches a third
Peak season:  the same template, up to 12 instances
```

> **Diagram:** `t10-one-vs-many` — One Server Fails Whole, Three Fail by a Third. One server dies and the portal is down; behind a load balancer one of three dies and two keep serving.

#### The Application Load Balancer

An **Application Load Balancer** (ALB) understands HTTP and HTTPS. It has three parts you must know.

1. **Listener.** A port and protocol that the ALB listens on, such as HTTPS 443.
2. **Rule.** A condition and an action, checked in priority order. The default rule has no condition and comes last. The usual action is `forward`; the others that end a rule are `redirect` and `fixed-response`.
3. **Target group.** The list of servers (**targets**) that receive the requests, with the port and the health check. Targets can be EC2 instances, IP addresses or one Lambda function.
4. **At least two Availability Zones.** The ALB puts a node in each zone you enable, and it spreads requests over the targets of all of them.
5. **Use the DNS name.** The node addresses change. Point `portal.kitepost.example` at the ALB's DNS name, never at an IP address.
6. **Security groups chain.** `alb-sg` allows 443 from the internet. `portal-sg` allows 3000 only from `alb-sg` ([topic 9](#9-security-groups-nacls)). The ALB reaches the instances on private addresses, so they need no public IP.

```text
https://portal.kitepost.example/invoices
  listener  HTTPS 443            on portal-alb (public subnets)
  rule      default: forward     to target group portal-tg
  target    one healthy instance, port 3000 (private app subnets)
```

> **Diagram:** `t10-alb-path` — One Request Through Listener, Rule and Target Group. A browser calls portal-alb on 443; the listener's default rule forwards to portal-tg, which picks one of three instances on port 3000 in three zones.

Here is the smallest version in code. It uses HTTP on port 80 and two subnets to stay short. The real portal listens on HTTPS with a certificate.

```javascript
import { EC2Client, CreateVpcCommand, CreateSubnetCommand } from "@aws-sdk/client-ec2";
import { ElasticLoadBalancingV2Client, CreateLoadBalancerCommand, CreateTargetGroupCommand,
    CreateListenerCommand } from "@aws-sdk/client-elastic-load-balancing-v2";

const ec2 = new EC2Client({});
const elb = new ElasticLoadBalancingV2Client({});
const { Vpc } = await ec2.send(new CreateVpcCommand({ CidrBlock: "10.20.0.0/16" }));
const subnet = async (CidrBlock, AvailabilityZone) => (await ec2.send(
    new CreateSubnetCommand({ VpcId: Vpc.VpcId, CidrBlock, AvailabilityZone }))).Subnet.SubnetId;
const Subnets = [await subnet("10.20.0.0/24", "us-east-1a"), await subnet("10.20.1.0/24", "us-east-1b")];

const balancer = (await elb.send(new CreateLoadBalancerCommand({
    Name: "portal-alb", Type: "application", Subnets }))).LoadBalancers[0];
const group = (await elb.send(new CreateTargetGroupCommand({
    Name: "portal-tg", Protocol: "HTTP", Port: 3000, VpcId: Vpc.VpcId, TargetType: "instance",
    HealthCheckPath: "/health", HealthCheckIntervalSeconds: 30,
    HealthyThresholdCount: 5, UnhealthyThresholdCount: 2 }))).TargetGroups[0];
const listener = (await elb.send(new CreateListenerCommand({
    LoadBalancerArn: balancer.LoadBalancerArn, Protocol: "HTTP", Port: 80,
    DefaultActions: [{ Type: "forward", TargetGroupArn: group.TargetGroupArn }] }))).Listeners[0];

console.log(balancer.LoadBalancerName, balancer.Type);  // portal-alb application
console.log(`listener ${listener.Protocol}:${listener.Port} -> ${listener.DefaultActions[0].Type}`);
// listener HTTP:80 -> forward
console.log(`${group.TargetGroupName} port ${group.Port}, check ${group.HealthCheckPath}`);
// portal-tg port 3000, check /health
console.log(`every ${group.HealthCheckIntervalSeconds} s, unhealthy after ${group.UnhealthyThresholdCount}`);
// every 30 s, unhealthy after 2
```

Elastic Load Balancing has three current types:

1. **Application Load Balancer.** HTTP and HTTPS, routing by host name, path, headers and more. Use it for web apps and APIs.
2. **Network Load Balancer.** TCP, UDP and TLS connections, with one static IP address per zone.
3. **Gateway Load Balancer.** Sends traffic through virtual appliances such as firewalls.

The older **Classic Load Balancer** is a previous generation, and AWS recommends moving off it. There is also a newer managed proxy called Elastic Load Balancing for Envoy; AWS's ALB and NLB remain the choice for most needs. Internals, TLS, sticky sessions and error codes are in [topic 30](#30-load-balancers).

#### Health Checks

The ALB calls every target again and again. Only targets that answer well get requests. These are the defaults for instance targets:

1. **Request:** `GET /` on the traffic port. Kitepost changes the path to `/health`.
2. **Interval:** 30 seconds (range 5–300). **Timeout:** 5 seconds (range 2–120).
3. **Unhealthy threshold:** 2 failed checks in a row (range 2–10).
4. **Healthy threshold:** 5 good checks in a row to bring an unhealthy target back (range 2–10).
5. **Success code:** 200.
6. **A new target** needs only one good check before it gets requests.
7. **If every target is unhealthy, the ALB sends requests to all of them.** This is called **failing open**: a doubtful answer is better than none.

```text
Dead instance:  check fails, 30 s later it fails again   -> unhealthy
Recovery:       5 good checks x 30 s = about 150 s       -> healthy
```

So the ALB needs roughly a minute to stop using a dead instance. Some requests sent to it in that window fail.

> **Diagram:** `t10-health-states` — Out After Two Failures, Back After Five Successes. initial → healthy after one good check; healthy → unhealthy after two failures; unhealthy → healthy after five good checks.

To see why a target is out, run `aws elbv2 describe-target-health`. The reason code tells you where to look: `Target.Timeout` (no answer: check the security group and the app), `Target.ResponseCodeMismatch` (the app answered with another status), `Target.FailedHealthChecks` (connection error or bad response).

#### Auto Scaling Groups

An Auto Scaling group needs a recipe and three numbers.

1. **Launch template.** The recipe for one instance: machine image (AMI), instance type, security group, role, start-up script. It has numbered versions that never change; you add a new version. The older "launch configurations" are obsolete.
2. **Minimum.** The group never goes below it. `portal-asg`: 2.
3. **Desired capacity.** The number the group is aiming for right now. Normal: 3.
4. **Maximum.** A ceiling for scaling and for your bill. Peak: 12.
5. **Subnets.** The group spreads instances evenly over the zones of its subnets.
6. **Target group.** New instances are registered with `portal-tg` automatically, and leaving ones are removed.
7. **Health checks.** By default the group replaces an instance only when EC2 says it is not running or its status checks stay failed. ALB health results are **ignored** until you turn on ELB health checks.
8. **Grace period.** Time for a new instance to start before health results count. The console sets 300 seconds. The CLI and SDKs set 0.

```text
portal-asg
  template  portal-lt   m7g.large, Amazon Linux 2023, portal-sg, portal-ec2-role
  zones     us-east-1a, us-east-1b, us-east-1c
  size      min 2   desired 3   max 12
```

> **Diagram:** `t10-asg-size` — Desired Capacity Moves Only Between Min and Max. A scale of 0 to 12 instances: minimum 2, desired 3 on a normal day, maximum 12 at peak.

The same group as a CloudFormation template. It creates a launch template, the group and a scaling policy inside existing subnets.

```yaml
AWSTemplateFormatVersion: "2010-09-09"
Parameters:
  AppSubnets: { Type: "List<AWS::EC2::Subnet::Id>" }
  PortalSecurityGroup: { Type: "AWS::EC2::SecurityGroup::Id" }
  PortalTargetGroupArn: { Type: String }
  PortalAmi:
    Type: AWS::SSM::Parameter::Value<AWS::EC2::Image::Id>
    Default: /aws/service/ami-amazon-linux-latest/al2023-ami-kernel-default-arm64
Resources:
  PortalTemplate:
    Type: AWS::EC2::LaunchTemplate
    Properties:
      LaunchTemplateName: portal-lt
      LaunchTemplateData:
        ImageId: !Ref PortalAmi
        InstanceType: m7g.large
        SecurityGroupIds: [!Ref PortalSecurityGroup]
        IamInstanceProfile: { Name: portal-ec2-role }
  PortalGroup:
    Type: AWS::AutoScaling::AutoScalingGroup
    Properties:
      AutoScalingGroupName: portal-asg
      MinSize: "2"
      DesiredCapacity: "3"
      MaxSize: "12"
      VPCZoneIdentifier: !Ref AppSubnets
      TargetGroupARNs: [!Ref PortalTargetGroupArn]
      HealthCheckType: ELB
      HealthCheckGracePeriod: 300
      DefaultInstanceWarmup: 300
      LaunchTemplate:
        LaunchTemplateId: !Ref PortalTemplate
        Version: !GetAtt PortalTemplate.LatestVersionNumber
  PortalCpuPolicy:
    Type: AWS::AutoScaling::ScalingPolicy
    Properties:
      AutoScalingGroupName: !Ref PortalGroup
      PolicyType: TargetTrackingScaling
      TargetTrackingConfiguration:
        TargetValue: 50
        PredefinedMetricSpecification:
          PredefinedMetricType: ASGAverageCPUUtilization
```

#### Scaling Out and In

**Scale out** means add instances. **Scale in** means remove them. Without a scaling policy the group keeps a fixed size. The policy to start with is **target tracking**.

1. **You name a metric and a target.** For example: keep average CPU of the group at 50%. It works like a thermostat.
2. **AWS creates and manages the CloudWatch alarms** for it. Do not edit them.
3. **It scales out quickly and scales in more gradually**, to protect availability.
4. **It stays inside min and max.**
5. **Use 1-minute metrics.** EC2 publishes CPU every 5 minutes by default. Turn on **detailed monitoring** (extra charge) to react sooner.
6. **Set the default instance warm-up.** It is the time a new instance needs before its numbers count. It is not set by default, and AWS strongly recommends setting it.

```text
3 instances at 80% CPU, target 50%
  work      3 x 80 = 240
  needed    240 / 50 = 4.8      -> round up to 5
  after     240 / 5  = 48% each
```

This arithmetic is a good estimate of what happens, not AWS's exact algorithm. It assumes the load spreads evenly and grows or shrinks with the number of instances.

> **Diagram:** `t10-target-tracking` — Add Instances Until Average CPU Is Back Under Target. Three instances at 80% CPU become five instances at 48% with a 50% target.

You can also track `ALBRequestCountPerTarget`, the number of requests each target receives. Step, scheduled and predictive scaling are in [topic 36](#36-auto-scaling).

#### When an Instance Dies

Here is the whole loop for one broken portal instance, with ELB health checks turned on.

1. **Checks fail.** After two in a row the ALB marks the target unhealthy and sends requests to the others.
2. **The group notices** at its next health check and marks the instance unhealthy.
3. **It drains, then terminates.** By default the ALB gives requests in progress up to 300 seconds to finish (**deregistration delay**).
4. **It launches a replacement** from the launch template, because desired capacity is still 3.
5. **The new instance joins** the target group and gets requests after its first good check.
6. **An instance that is no longer running** (stopped or terminated) is replaced at once. A failed EC2 status check gets a few minutes first.

The replacement is a new machine. Its disk and memory start empty. So the servers must be **stateless**: no instance holds anything that only it knows.

1. **Sign-in sessions** go to a shared store such as a [DynamoDB table](#13-dynamodb-basics) or [ElastiCache](#53-elasticache).
2. **Uploaded files** go to S3, and business data goes to the database `kitepost-billing`.
3. **Logs** are shipped to CloudWatch Logs while the instance runs ([topic 17](#17-cloudwatch)).
4. **Set-up is automatic.** The AMI and start-up script must produce a working server with nobody logging in.

```text
Kept on the instance:   lost when it is replaced, unknown to the other two
Kept outside:           DynamoDB sessions, S3 files, RDS rows -> any instance can serve
```

> **Diagram:** `t10-stateless` — State Outside Means Any Server Can Answer. Left: the session sits in the memory of one instance. Right: three instances read it from a shared session table.

> **Analogy** 🛒
>
> **Picture it — supermarket checkouts**
>
> One door greeter (the ALB) sends each shopper to a till that is open. The shift manager (the Auto Scaling group) opens tills when queues grow, closes them when it is quiet, and replaces a till that jams. This works because a shopper keeps their own basket: no till holds anything that the next one needs.

> **Interactive animation:** `t10-instance-dies`

#### What It Costs

1. **Auto Scaling has no extra fee.** You pay for the instances and CloudWatch.
2. **An ALB costs money while it exists,** even with no traffic: $0.0225 per hour, plus $0.008 per LCU-hour. An **LCU** (load balancer capacity unit) measures how much traffic it handles.
3. **An internet-facing ALB uses public IPv4 addresses,** at least one per zone, at $0.005 per hour each.
4. **Instances are usually the largest part.** An `m7g.large` costs $0.0816 per hour.

```text
Idle portal-alb, 730 hours, 3 zones
  ALB hours     $0.0225 x 730        = $16.43
  public IPv4   $0.005  x 730 x 3    = $10.95
  before LCUs                          $27.38 a month

portal-asg      3 x $0.0816 x 730    = $178.70 a month (normal size)
                2 x $0.0816 x 730    = $119.14 a month (minimum)
```

For an ALB there is no charge for traffic that crosses zones, and traffic from the ALB to instances over private addresses in the same VPC is free. Delete test load balancers you no longer use. Cheaper ways to buy the instance hours are in [topic 35](#35-buying-compute).

#### When to Use It & How to Approach Problems with It

1. **A web app or API on servers that must stay up?** Use an ALB and a group over at least two zones, three if you can.
2. **A single server that only needs to restart itself?** A group with min 1, max 1 replaces it. There is downtime while the new one starts.
3. **Background workers that read a queue?** A group without a load balancer. Scale on the backlog per instance ([topic 36](#36-auto-scaling)).
4. **Plain TCP or UDP, or a static IP?** A Network Load Balancer.
5. **No wish to run servers at all?** Containers on [Fargate](#37-ecs-fargate) or [Lambda](#14-lambda).
6. **Debugging "the site is down"?** Ask in this order: are targets healthy and why not, is the group launching, what does its activity history say (`aws autoscaling describe-scaling-activities`), do the security groups allow ALB to instance.

- **Strength — Survives a dead server or zone.** Other copies keep serving while the group replaces what was lost.
- **Strength — Follows demand.** Peak season needs no manual server work, up to the maximum you set.
- **Weakness — Needs stateless apps.** An app that keeps sessions or files on disk must change first.
- **Weakness — Not instant.** A new instance takes minutes to boot and warm up.
- **Weakness — A fixed cost floor.** The load balancer and the minimum instances cost money at 3 a.m. too.

> **Key idea**
>
> Treat servers as identical and disposable. The load balancer chooses among them; the group keeps their number.

> **Tip**
>
> Keep `/health` shallow: it should say whether this server can serve. If it also fails when the database is down, every instance turns unhealthy at once and the group starts replacing servers that are fine.

> **Warning**
>
> A group made with the CLI or an SDK has a grace period of 0. With ELB health checks on, a slow-starting instance can be terminated before it is ready, again and again. Set the grace period and the warm-up to more than your start-up time.

> **Interview**
>
> "The ALB shows a target as unhealthy but Auto Scaling does not replace it. Why?" Because the group uses only EC2 health checks until you turn on ELB health checks.

### Questions

1. The portal process hangs on one instance and the group never replaces it

At 03:00 one `portal-asg` instance stops answering on port 3000. The EC2 instance is still `running` and its status checks pass. The ALB marks it unhealthy. In the morning it is still there, and the group has only two useful servers.

#### 1. Rely on EC2 Checks **Broken instance stays**

Look at the group's health check type. `EC2` means the group asks only "is the machine running and well?". A hung web process does not change that answer. The ALB stops sending requests, but nobody replaces the server.

```javascript
// Approach: create the group and leave the health check type at its default.
import { EC2Client, CreateVpcCommand, CreateSubnetCommand,
    CreateLaunchTemplateCommand } from "@aws-sdk/client-ec2";
import { AutoScalingClient, CreateAutoScalingGroupCommand,
    DescribeAutoScalingGroupsCommand } from "@aws-sdk/client-auto-scaling";

const ec2 = new EC2Client({});
const autoScaling = new AutoScalingClient({});
const { Vpc } = await ec2.send(new CreateVpcCommand({ CidrBlock: "10.20.0.0/16" }));
const { Subnet } = await ec2.send(new CreateSubnetCommand({
    VpcId: Vpc.VpcId, CidrBlock: "10.20.10.0/24", AvailabilityZone: "us-east-1a" }));
await ec2.send(new CreateLaunchTemplateCommand({ LaunchTemplateName: "portal-lt",
    LaunchTemplateData: { ImageId: "ami-12c6146b", InstanceType: "m7g.large" } }));
await autoScaling.send(new CreateAutoScalingGroupCommand({
    AutoScalingGroupName: "portal-asg", MinSize: 2, DesiredCapacity: 3, MaxSize: 12,
    LaunchTemplate: { LaunchTemplateName: "portal-lt", Version: "$Latest" },
    VPCZoneIdentifier: Subnet.SubnetId }));

const { AutoScalingGroups } = await autoScaling.send(new DescribeAutoScalingGroupsCommand({
    AutoScalingGroupNames: ["portal-asg"] }));
console.log(AutoScalingGroups[0].HealthCheckType);  // EC2
// Trade-off: nothing to set up, but a hung app is never replaced.
```

#### 2. Turn On ELB Health Checks **Replaced automatically**

Let the group use the ALB's verdict as well. EC2 checks stay on. Give new instances 300 seconds of grace, so that a server that is still starting is not killed.

```javascript
// Approach: add ELB health checks and a grace period to the group.
import { EC2Client, CreateVpcCommand, CreateSubnetCommand,
    CreateLaunchTemplateCommand } from "@aws-sdk/client-ec2";
import { AutoScalingClient, CreateAutoScalingGroupCommand, UpdateAutoScalingGroupCommand,
    DescribeAutoScalingGroupsCommand } from "@aws-sdk/client-auto-scaling";

const ec2 = new EC2Client({});
const autoScaling = new AutoScalingClient({});
const { Vpc } = await ec2.send(new CreateVpcCommand({ CidrBlock: "10.20.0.0/16" }));
const { Subnet } = await ec2.send(new CreateSubnetCommand({
    VpcId: Vpc.VpcId, CidrBlock: "10.20.10.0/24", AvailabilityZone: "us-east-1a" }));
await ec2.send(new CreateLaunchTemplateCommand({ LaunchTemplateName: "portal-lt",
    LaunchTemplateData: { ImageId: "ami-12c6146b", InstanceType: "m7g.large" } }));
await autoScaling.send(new CreateAutoScalingGroupCommand({
    AutoScalingGroupName: "portal-asg", MinSize: 2, DesiredCapacity: 3, MaxSize: 12,
    LaunchTemplate: { LaunchTemplateName: "portal-lt", Version: "$Latest" },
    VPCZoneIdentifier: Subnet.SubnetId }));

await autoScaling.send(new UpdateAutoScalingGroupCommand({
    AutoScalingGroupName: "portal-asg", HealthCheckType: "ELB", HealthCheckGracePeriod: 300 }));
const { AutoScalingGroups } = await autoScaling.send(new DescribeAutoScalingGroupsCommand({
    AutoScalingGroupNames: ["portal-asg"] }));
const group = AutoScalingGroups[0];
console.log(group.HealthCheckType, group.HealthCheckGracePeriod);  // ELB 300
// Trade-off: a bad /health page can now get healthy servers replaced.
```

- **Tip:** if many instances fail the check at once, the group replaces them in small batches (about 10% at a time by default), not all together.

> **Interactive animation:** `t10-q-health`

2. Merchants are logged out at random since the portal got a second server

The portal keeps each sign-in in the memory of the Node.js process. It worked with one server. With several behind the ALB, a merchant signs in and the next click asks them to sign in again.

#### 1. Pin Users with Sticky Sessions **Quick but fragile**

The session exists on one server only, and the ALB picks a server per request. **Sticky sessions** (off by default) make the ALB set a cookie and send that browser to the same target. The symptom goes away, but the session still dies with its instance.

```javascript
// Approach: keep sessions in memory and pin each browser to one target.
import { EC2Client, CreateVpcCommand } from "@aws-sdk/client-ec2";
import { ElasticLoadBalancingV2Client, CreateTargetGroupCommand,
    ModifyTargetGroupAttributesCommand } from "@aws-sdk/client-elastic-load-balancing-v2";

const ec2 = new EC2Client({});
const elb = new ElasticLoadBalancingV2Client({});
const { Vpc } = await ec2.send(new CreateVpcCommand({ CidrBlock: "10.20.0.0/16" }));
const { TargetGroups } = await elb.send(new CreateTargetGroupCommand({
    Name: "portal-tg", Protocol: "HTTP", Port: 3000, VpcId: Vpc.VpcId }));
const { Attributes } = await elb.send(new ModifyTargetGroupAttributesCommand({
    TargetGroupArn: TargetGroups[0].TargetGroupArn, Attributes: [
        { Key: "stickiness.enabled", Value: "true" },
        { Key: "stickiness.type", Value: "lb_cookie" }] }));
for (const { Key, Value } of Attributes.filter((item) => item.Key.startsWith("stickiness."))) {
    console.log(Key, Value);
}
// stickiness.enabled true
// stickiness.type lb_cookie
// Trade-off: no code change, but uneven load after scale-out and logouts when a server goes.
```

#### 2. Keep Sessions Outside **Any server answers**

Ask of every piece of data: "what if this instance vanished now?". Put the session in a shared table. The browser holds only the session id, and every instance can look it up.

```javascript
// Approach: all servers read and write sessions in one DynamoDB table.
import { DynamoDBClient, CreateTableCommand } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, PutCommand, GetCommand } from "@aws-sdk/lib-dynamodb";

const client = new DynamoDBClient({});
const db = DynamoDBDocumentClient.from(client);
await client.send(new CreateTableCommand({
    TableName: "PortalSessions", BillingMode: "PAY_PER_REQUEST",
    AttributeDefinitions: [{ AttributeName: "sessionId", AttributeType: "S" }],
    KeySchema: [{ AttributeName: "sessionId", KeyType: "HASH" }] }));

const server = (name) => ({
    async signIn(sessionId, merchantId) {
        await db.send(new PutCommand({ TableName: "PortalSessions", Item: { sessionId, merchantId } }));
        console.log(`${name}: signed in ${merchantId}`);
    },
    async invoices(sessionId) {
        const { Item } = await db.send(new GetCommand({ TableName: "PortalSessions", Key: { sessionId } }));
        console.log(`${name}: ${Item ? `invoices of ${Item.merchantId}` : "please sign in"}`);
    },
});
await server("server A").signIn("s-81f2", "M-1042");  // server A: signed in M-1042
await server("server B").invoices("s-81f2");  // server B: invoices of M-1042
await server("server C").invoices("s-81f2");  // server C: invoices of M-1042
// Trade-off: one extra read per request, and a store you must keep available.
```

> **Interactive animation:** `t10-q-sessions`

3. What does the portal cost if it runs at peak size all month, and if it follows the load

Priya asks why the group does not just run 12 instances all the time, "to be safe". Suppose that on a busy day the portal needs 12 `m7g.large` for 4 hours and 3 for the other 20 hours. Count a month of 730 hours.

#### 1. Run Twelve All the Time **Pays for idle**

Fixed capacity is simple to picture: the bill is instances times price times hours. You pay for the peak in every hour, including the quiet ones.

```text
12 x $0.0816 x 730 = $714.82 a month
```

#### 2. Scale with the Load **About $268 a month**

Work out the average number of instances, then multiply. Keep the maximum at 12, so the peak is still covered.

```javascript
// Approach: price the average group size over one day.
const hourly = 0.0816;  // m7g.large, us-east-1, On-Demand
const month = (instances) => (instances * hourly * 730).toFixed(2);
const average = (4 * 12 + 20 * 3) / 24;

console.log(average);  // 4.5
console.log(`follow the load: $${month(average)}`);  // follow the load: $268.06
console.log(`always twelve:   $${month(12)}`);  // always twelve:   $714.82
console.log(`saved:           $${(month(12) - month(average)).toFixed(2)}`);  // saved:           $446.76
// Cost: the load balancer adds $16.43 plus LCU-hours in both designs.
```

- **Tip:** scaling reacts after the load arrives. For a peak with a known date, such as the four weeks before 25 December, also raise capacity ahead of time with a schedule ([topic 36](#36-auto-scaling)).

---

<a id="11-s3"></a>

## 11. S3: Object Storage

### Theory

- **Designed durability** `11 nines` <!-- great -->
- **Largest object** `50 TB` <!-- good -->
- **Largest single PUT** `5 GB` <!-- ok -->
- **Read after write** `strong` <!-- great -->

**Amazon S3** (Simple Storage Service) keeps files for you and hands them back over HTTPS. You do not create disks or servers. You create a **bucket** (a named container in one Region) and put **objects** into it (the bytes of a file plus some facts about them). Kitepost keeps its delivery photos and label PDFs there.

1. **Everything is a bucket, a key and bytes.** The **key** is the object's full name inside the bucket.
2. **You work on whole objects.** You cannot change a few bytes in the middle. You upload the object again.
3. **Private by default.** Nobody outside your account can read a new bucket.
4. **No size to choose in advance.** A bucket has no maximum size and no limit on the number of objects.
5. **You pay for use.** Storage, requests and data that leaves AWS.

#### Buckets, Objects and Keys

1. **A key is one flat string.** `2026/12/02/KP-7F3K9Q.jpg` is a single name of up to 1,024 bytes. Upper and lower case differ.
2. **Folders are not real.** A **prefix** is just the start of a key. The console draws folders by cutting keys at `/`. To "rename a folder" you copy every object and delete the old one.
3. **The bucket name is 3 to 63 characters:** lowercase letters, digits, dots and hyphens. You cannot rename a bucket or move it to another Region.
4. **Global namespace (the default).** A name can belong to only one account in the world (more exactly: in one AWS partition). Kitepost adds its account id: `kitepost-pod-photos-123456789012`.
5. **If you delete a global bucket, someone else can take the name** and receive requests meant for you. Empty it and keep it.
6. **Account-regional namespace (new in 2026).** A name of the form `prefix-accountid-region-an` can only ever be created by your account.
7. **Each object also has metadata:** system fields such as `Content-Type`, your own `x-amz-meta-` fields (2 KB in total) and up to 10 **tags** (key and value labels that rules can match).
8. **An account can have 10,000 general purpose buckets** by default. Older material says 100.

```text
Bucket:  kitepost-pod-photos-123456789012        (Region us-east-1)
Key:     2026/12/02/KP-7F3K9Q.jpg
Address: https://kitepost-pod-photos-123456789012.s3.us-east-1.amazonaws.com/2026/12/02/KP-7F3K9Q.jpg
```

> **Diagram:** `t11-keys` — A Bucket Is a Flat List of Keys; Folders Are Drawn from Prefixes. Keys such as 2026/12/02/KP-7F3K9Q.jpg are listed with a prefix and a delimiter, and S3 groups what lies deeper.

"General purpose" is the normal bucket type, and the one this topic means. AWS also has special bucket types for very low latency, tables and vectors.

#### Writing, Reading and Listing

1. **Five calls do most of the work:** `PutObject`, `GetObject`, `HeadObject` (facts only, no bytes), `ListObjectsV2` and `DeleteObject`.
2. **One list reply holds at most 1,000 keys.** Ask again with the continuation token until there is no more.
3. **`Prefix` narrows the list.** `Delimiter: "/"` groups deeper keys into `CommonPrefixes`, the "folders".
4. **`aws s3` is for files:** `cp`, `mv`, `rm`, `sync`, `ls`, `mb`, `presign`. `sync` copies only new and changed files, and deletes only with `--delete`.
5. **`aws s3api` is one command per API call,** with JSON output. Use it for versions, settings and special request options.

```javascript
import { S3Client, CreateBucketCommand, PutObjectCommand, GetObjectCommand,
    ListObjectsV2Command } from "@aws-sdk/client-s3";

const s3 = new S3Client({});
const Bucket = "kitepost-pod-photos-123456789012";
await s3.send(new CreateBucketCommand({ Bucket }));

for (const Key of ["2026/12/01/KP-2M8XTD.jpg", "2026/12/02/KP-7F3K9Q.jpg"]) {
    await s3.send(new PutObjectCommand({ Bucket, Key, Body: "jpeg bytes", ContentType: "image/jpeg" }));
}

const page = await s3.send(new ListObjectsV2Command({ Bucket, Prefix: "2026/12/", Delimiter: "/" }));
console.log(page.CommonPrefixes.map((item) => item.Prefix));
// [ '2026/12/01/', '2026/12/02/' ]

const photo = await s3.send(new GetObjectCommand({ Bucket, Key: "2026/12/02/KP-7F3K9Q.jpg" }));
console.log(photo.ContentType, await photo.Body.transformToString());  // image/jpeg jpeg bytes
```

The same work from a terminal, first with the file commands and then with one API command:

```bash
aws s3 mb s3://kitepost-labels-123456789012
# make_bucket: kitepost-labels-123456789012
echo "label" > KP-7F3K9Q.pdf
aws s3 cp KP-7F3K9Q.pdf s3://kitepost-labels-123456789012/M-1042/KP-7F3K9Q.pdf
# upload: ./KP-7F3K9Q.pdf to s3://kitepost-labels-123456789012/M-1042/KP-7F3K9Q.pdf
aws s3 ls s3://kitepost-labels-123456789012/
#                            PRE M-1042/
aws s3api list-objects-v2 --bucket kitepost-labels-123456789012 \
  --query 'Contents[].[Key,Size]' --output text
# M-1042/KP-7F3K9Q.pdf 6
```

One object can be up to 50 TB (older material says 5 TB). A single upload stops at 5 GB. Above that you must use **multipart upload** (sending the object in parts), and AWS recommends it from 100 MB. See [topic 46](#46-s3-performance-events).

#### What S3 Promises

1. **Strong read-after-write consistency.** After a successful write or delete, the next read and the next list show it. This covers overwrites too. Older material says S3 is "eventually consistent": that is no longer true.
2. **Two writers on one key: the last one wins.** S3 does not lock. There is no transaction over several keys. Conditional writes can refuse an overwrite ([topic 46](#46-s3-performance-events)).
3. **Bucket settings are slower.** They are eventually consistent. After you turn on versioning for the first time, wait about 15 minutes before writing.
4. **Durability is about not losing data.** S3 Standard is designed for 99.999999999% (11 nines) over a year. With 10 million objects, the arithmetic is one lost object in 10,000 years.
5. **Availability is about reaching the data now.** Standard is designed for 99.99%. The service agreement promises less, 99.9%, and pays credits below that.
6. **Standard keeps copies in at least 3 Availability Zones** (separate data centres of a Region). One Zone classes keep data in one zone only.
7. **Durability does not protect you from yourself.** If your code deletes or overwrites a photo, S3 does that very reliably. Versioning is the protection.

```text
12:00:00  PutObject  KP-7F3K9Q.jpg  version A      -> 200
12:00:01  GetObject                                -> A   (never the old state)
12:00:02  PutObject  KP-7F3K9Q.jpg  version B      -> 200
12:00:03  GetObject                                -> B
```

> **Diagram:** `t11-az` — Durability Is Not Availability. One photo is stored across three Availability Zones; durability means it is not lost, availability means you can reach it now.

#### Storage Classes and Lifecycle

A **storage class** is a price plan for one object. Cheaper storage costs more to read, or makes you wait.

1. **Standard.** The default. No minimum time and no fee per GB read.
2. **Standard-IA** (infrequent access). Reads in milliseconds but with a fee per GB. You pay for at least 30 days and at least 128 KB per object. **One Zone-IA** is cheaper and kept in one zone: use it only for data you can make again.
3. **Intelligent-Tiering.** S3 moves each object to a cheaper tier after 30 and 90 days without access, and back when it is read. No retrieval fee, but a small monitoring fee per object. Objects under 128 KB stay in the top tier.
4. **Glacier Instant Retrieval.** Reads in milliseconds. 90 days minimum. For data read about once a quarter.
5. **Glacier Flexible Retrieval and Deep Archive.** Archives. You must **restore** an object before you can read it: minutes to 12 hours, or 9 to 48 hours. Minimum 90 and 180 days.

> **Diagram:** `t11-classes` — Cheaper to Keep Means Dearer or Slower to Read. Price of one GB for a month by storage class, from 2.3 cents in Standard to about 0.1 cent in Deep Archive.

You choose a class when you upload, or let a **lifecycle rule** do it later. A rule says: for objects with this prefix or tag, after N days, move them or delete them. Days count from creation. The work happens in the background and can be late. By default, objects under 128 KB are not moved.

```json
{
  "Rules": [
    {
      "ID": "pod-photos",
      "Status": "Enabled",
      "Filter": { "Prefix": "" },
      "Transitions": [{ "Days": 30, "StorageClass": "GLACIER_IR" }],
      "Expiration": { "Days": 548 },
      "NoncurrentVersionExpiration": { "NoncurrentDays": 30 },
      "AbortIncompleteMultipartUpload": { "DaysAfterInitiation": 7 }
    }
  ]
}
```

This is Kitepost's photo rule: photos are busy for 30 days, must be kept 18 months (548 days), then go. The last two lines clean up old versions and unfinished uploads. The rest of lifecycle is in [topic 44](#44-s3-data-management).

#### Versioning in Short

1. **Off by default.** Without it, an overwrite or delete destroys the old bytes.
2. **Once enabled it can never be removed,** only **suspended** (paused).
3. **Every write makes a new version** with its own version ID. Each version is a full copy and is billed as one.
4. **A plain delete removes nothing.** It adds a **delete marker**, a small entry that says "this key is deleted". Reads then get a 404.
5. **Undo** by deleting the delete marker. Deleting a specific version ID removes that version for good.

```javascript
import { S3Client, CreateBucketCommand, PutBucketVersioningCommand, PutObjectCommand,
    DeleteObjectCommand, ListObjectVersionsCommand, GetObjectCommand } from "@aws-sdk/client-s3";

const s3 = new S3Client({});
const Bucket = "kitepost-pod-photos-123456789012";
const Key = "2026/12/02/KP-7F3K9Q.jpg";
await s3.send(new CreateBucketCommand({ Bucket }));
await s3.send(new PutBucketVersioningCommand({ Bucket, VersioningConfiguration: { Status: "Enabled" } }));
await s3.send(new PutObjectCommand({ Bucket, Key, Body: "the photo" }));
await s3.send(new DeleteObjectCommand({ Bucket, Key }));  // only adds a marker

const read = () => s3.send(new GetObjectCommand({ Bucket, Key }))
    .then((reply) => reply.Body.transformToString(), (error) => error.name);
console.log(await read());  // NoSuchKey

const { DeleteMarkers, Versions } = await s3.send(new ListObjectVersionsCommand({ Bucket, Prefix: Key }));
console.log(Versions.length, DeleteMarkers.length);  // 1 1
await s3.send(new DeleteObjectCommand({ Bucket, Key, VersionId: DeleteMarkers[0].VersionId }));
console.log(await read());  // the photo
```

#### Who May Read and Write

1. **Block Public Access is on** for new buckets. Its four switches refuse or ignore public policies and public ACLs.
2. **ACLs are off.** An ACL (access control list) is the old per-object way of granting access. With ACLs off, the bucket owner owns every object.
3. **Every new object is encrypted** on disk with keys that S3 manages (called **SSE-S3**), at no charge. Using your own KMS key is [topic 24](#24-kms).
4. **An IAM policy** sits on a user or role and says what *that identity* may do ([topic 4](#4-iam-basics)).
5. **A bucket policy** sits on the bucket and says who may do what *with this bucket*. It names a `Principal` (the caller).
6. **Inside one account either one can allow.** From another account you need both. An explicit `Deny` in any of them wins.
7. **Two kinds of ARN.** `s3:ListBucket` works on the bucket (`arn:aws:s3:::name`). `s3:GetObject` and `s3:PutObject` work on objects (`arn:aws:s3:::name/*`).

The portal's role may read labels. This is its IAM policy:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "ReadLabels",
      "Effect": "Allow",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::kitepost-labels-123456789012/*"
    }
  ]
}
```

And the labels bucket carries a bucket policy that refuses plain HTTP for everyone:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "HttpsOnly",
      "Effect": "Deny",
      "Principal": "*",
      "Action": "s3:*",
      "Resource": [
        "arn:aws:s3:::kitepost-labels-123456789012",
        "arn:aws:s3:::kitepost-labels-123456789012/*"
      ],
      "Condition": { "Bool": { "aws:SecureTransport": "false" } }
    }
  ]
}
```

> **Diagram:** `t11-access` — A Request Needs One Allow and No Deny. The portal role asks for a label; S3 looks for a Deny, then for an Allow in the IAM policy or the bucket policy, within one account.

To give a person or a phone access to **one** object for a few minutes, you do not write a policy. You create a **presigned URL** (a link that carries your permission in it). The first question below builds one. Access control in depth is [topic 45](#45-s3-security).

#### What You Pay For

1. **Storage** per GB-month. Standard in us-east-1: $0.023 for the first 50 TB.
2. **Requests.** Standard: $0.005 per 1,000 PUT, COPY, POST or LIST; $0.0004 per 1,000 GET.
3. **Data out to the internet.** Data in is free. The first 100 GB out a month is free across all of AWS, then $0.09 per GB (first 10 TB).
4. **Extras by class:** retrieval fees, minimum days, transition requests.
5. **What you forget about:** old versions, unfinished multipart uploads and small objects in classes that bill 128 KB.

```text
Kitepost photos, one normal 30-day month
  New data:   40,000 photos a day x 400 KB x 30 = 480 GB
  Storing it: 480 GB x $0.023                   = $11.04
  Uploading:  1,200,000 PUT x $0.005 / 1,000    = $6.00
  Upload traffic into AWS                       = $0.00
```

Note that $11.04 is for one month's photos. Kitepost keeps 18 months of them, so the bill grows until the oldest photos expire. The second question works that out. More on reading the bill: [topic 18](#18-costs-support).

> **Analogy** 🎬
>
> **Picture it — a cloakroom with numbered tickets**
>
> You hand over a coat and get a ticket. The ticket is the **key**, the coat is the **object**, the cloakroom is the **bucket**. Coats hang on one long rail: a ticket that starts `2026-` does not mean there is a separate room. You can swap or take back a whole coat, but you cannot sew a button on it at the counter. Old coats can be sent to a warehouse across town: cheaper to keep, slower to fetch.

> **Interactive animation:** `t11-versions`

#### When to Use It & How to Approach Problems with It

1. **A file that is written once and read whole?** Use S3: photos, PDFs, backups, logs, website files.
2. **Data you change in small pieces or query by field?** Use a database: [topic 12](#12-rds) or [topic 13](#13-dynamodb-basics).
3. **A disk for one server, with a file system?** Use EBS ([topic 7](#7-ebs)). Shared folders for many servers: [topic 47](#47-file-storage-backup).
4. **A public website?** Keep the bucket private and put CloudFront in front ([topic 16](#16-route53-cloudfront)).

To design a bucket, answer five questions in order:

1. **What is the key?** Start it the way you will list it (`M-1042/` for one merchant's labels).
2. **Who writes and who reads?** Give each role only its actions. Use a presigned URL for people outside AWS.
3. **What if someone deletes it?** Turn on versioning, and expire old versions.
4. **How often is it read after a month?** That picks the storage class.
5. **When must it go?** That is the expiry rule.

- **Strength — No capacity planning.** 16 GB a day or 80 GB a day at peak, the bucket is set up the same way.
- **Strength — Very durable and reachable over HTTPS.** Any program with permission can use it.
- **Weakness — Whole objects only.** No appending to a log line by line and no editing in place.
- **Weakness — Not a database.** You can list by prefix, not search by content.

> **Key idea**
>
> S3 is a very large key-value store for files. The key is one string, the value is the whole object, and "folders" are only how the keys are spelled.

> **Tip**
>
> Add a lifecycle rule to every bucket on the day you create it, at least to abort unfinished multipart uploads. They do not show in an object listing but you pay for them.

> **Warning**
>
> With versioning on, `Expiration` only adds a delete marker. Without `NoncurrentVersionExpiration` the old bytes stay, and you keep paying. Also, `aws s3 rb --force` does not remove old versions, so it fails on such a bucket.

> **Interview**
>
> "What is the difference between durability and availability?" Durability (11 nines) is the chance your object still exists. Availability (99.99% for Standard) is the chance you can fetch it right now.

### Questions

1. The driver's phone must upload the delivery photo

The driver app runs on a phone outside AWS. It has to store one 400 KB JPEG per parcel in the private photo bucket: 16 GB a day normally, 80 GB at peak. The phone must not hold AWS keys.

#### 1. Upload Through Your Own Server **Every byte twice**

The phone sends the photo to your API, and your code writes it to S3. It is easy to picture, and you can check the photo before saving it. But your servers or functions now receive and resend every byte, up to 80 GB a day, and you pay for that compute time. A slow mobile network keeps a request open for the whole upload.

- **Tip:** making the bucket public for writing is not the way out. Block Public Access refuses it, and anyone could then fill your bucket.

#### 2. Hand Out a Presigned URL **Phone to S3**

Your function checks that driver `DRV-118` may deliver this parcel, then signs a URL for one method and one key. The phone sends the photo straight to S3 with an ordinary HTTP `PUT`. S3 checks the signature and the expiry, and acts with the permissions of whoever signed.

```javascript
// Approach: sign a short-lived PUT for one key; the phone uploads with plain HTTP.
import { S3Client, CreateBucketCommand, PutObjectCommand, HeadObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

// "WHEN_REQUIRED": do not sign a checksum for a body the signer does not have.
const s3 = new S3Client({ requestChecksumCalculation: "WHEN_REQUIRED" });
const Bucket = "kitepost-pod-photos-123456789012";
const Key = "2026/12/02/KP-7F3K9Q.jpg";
await s3.send(new CreateBucketCommand({ Bucket }));

// On the server:
const command = new PutObjectCommand({ Bucket, Key, ContentType: "image/jpeg" });
const url = await getSignedUrl(s3, command, { expiresIn: 300 });
console.log(new URL(url).searchParams.get("X-Amz-Expires"));  // 300

// On the phone: no AWS SDK and no keys.
const headers = { "Content-Type": "image/jpeg" };
const reply = await fetch(url, { method: "PUT", headers, body: "jpeg bytes" });
console.log(reply.status);  // 200

const stored = await s3.send(new HeadObjectCommand({ Bucket, Key }));
console.log(stored.ContentLength, stored.ContentType);  // 10 image/jpeg
// Trade-off: no bytes through your servers, but you check the photo only after it arrived.
```

- **Treat the URL like a password.** Anyone who has it can use it, as often as they like, until it expires. A second `PUT` overwrites the photo.
- **It cannot outlive the signer.** The longest life is 7 days with an IAM user's keys. Signed by a function's role, it dies when the role's session ends.
- **Keep the checksum setting.** Current SDKs add checksums by default. Without the setting, the URL carries the checksum of an empty body, and the photo will not match it.
- **For downloads** sign a `GetObjectCommand` the same way, or run `aws s3 presign`, which makes download links only.

> **Diagram:** `t11-presign` — The Phone Gets a Link, Not a Key. Phone asks the API, the API signs a URL, the phone uploads straight to S3, S3 checks the signature.

> **Interactive animation:** `t11-q-upload`

2. What do 18 months of photos cost, and what does a lifecycle rule change?

Kitepost stores 480 GB of photos a month (1,200,000 photos). It keeps each for 18 months. They are looked at mostly in the first 30 days; later only for a claim, and then a person is waiting.

#### 1. Leave Everything in Standard **$204.72 a month**

Picture a stack of 18 monthly blocks of 480 GB. Once the stack is full, one block is added and one expires each month, so you always pay for 8,640 GB.

```javascript
// Approach: all 18 months of photos stay in S3 Standard.
const heldGB = 18 * 480;
const storage = heldGB * 0.023;
const uploads = 1_200_000 / 1000 * 0.005;
console.log(heldGB);  // 8640
console.log(storage.toFixed(2), uploads.toFixed(2), (storage + uploads).toFixed(2));  // 198.72 6.00 204.72
// Cost: simplest, and 8,160 GB of it is almost never read.
```

#### 2. Move to Glacier Instant Retrieval on Day 30 **$73.68 a month**

The reader of an old photo is waiting, so an archive that needs a restore is wrong. Glacier Instant Retrieval answers in milliseconds. The photos live 548 days, far beyond its 90-day minimum, and 400 KB is above the 128 KB minimum. Do not forget that each move is a request you pay for.

```javascript
// Approach: 30 days in Standard, then Glacier Instant Retrieval until expiry.
const standard = 480 * 0.023;
const archive = 17 * 480 * 0.004;
const moves = 1_200_000 / 1000 * 0.02;
const uploads = 1_200_000 / 1000 * 0.005;
console.log(standard.toFixed(2), archive.toFixed(2));  // 11.04 32.64
console.log(moves.toFixed(2), uploads.toFixed(2));  // 24.00 6.00
console.log((standard + archive + moves + uploads).toFixed(2));  // 73.68
// Cost: reading an old photo adds $0.03 per GB retrieved, plus $0.01 per 1,000 GET.
```

```bash
# Approach: the same plan as a lifecycle rule on the bucket.
aws s3 mb s3://kitepost-pod-photos-123456789012
# make_bucket: kitepost-pod-photos-123456789012
cat > lifecycle.json <<'RULES'
{ "Rules": [ { "ID": "pod-photos", "Status": "Enabled", "Filter": { "Prefix": "" },
  "Transitions": [ { "Days": 30, "StorageClass": "GLACIER_IR" } ],
  "Expiration": { "Days": 548 } } ] }
RULES
aws s3api put-bucket-lifecycle-configuration --bucket kitepost-pod-photos-123456789012 \
  --lifecycle-configuration file://lifecycle.json > /dev/null
aws s3api get-bucket-lifecycle-configuration --bucket kitepost-pod-photos-123456789012 \
  --query 'Rules[0].[Transitions[0].Days,Transitions[0].StorageClass,Expiration.Days]' --output text
# 30 GLACIER_IR 548
# Trade-off: one rule, but it applies to old and new objects alike, so check the filter.
```

- **The saving is $131.04 a month,** about 64%.
- **The move fee matters.** $24.00 of the $73.68 is the transition requests. With many tiny files it can cost more than it saves.
- **With versioning on,** add `NoncurrentVersionExpiration` as in the rule shown in Theory. An expired photo then stays as an old version for 30 more days, so agree that with Priya.

> **Diagram:** `t11-lifecycle` — One Photo's 18 Months. Upload to Standard, move to Glacier Instant Retrieval on day 30, delete on day 548.

> **Interactive animation:** `t11-q-cost`

3. Why does a missing photo answer "AccessDenied" and not "not found"?

The portal asks for the photo of a parcel that was never delivered. The log shows `AccessDenied` (403), although the role may read every object in the photo bucket.

#### 1. Give the Role s3:* on Everything **Hides the cause**

The error says "denied", so the tempting fix is to allow more. It may make the message go away, but the portal can now delete photos and change every bucket in the account. Nothing was wrong with reading.

#### 2. Know What S3 Reveals **One missing permission**

S3 does not tell a caller whether a key exists unless that caller may list the bucket. With `s3:ListBucket` a missing key gives 404 `NoSuchKey`. Without it the answer is 403 `AccessDenied`. So either treat 403 as "maybe missing", or grant `s3:ListBucket` on the bucket ARN.

```javascript
// Approach: a model of the answer S3 gives to GetObject.
const bucket = new Set(["2026/12/02/KP-7F3K9Q.jpg"]);

function getObject(allowed, key) {
    if (!allowed.has("s3:GetObject")) return "403 AccessDenied";
    if (bucket.has(key)) return "200 OK";
    return allowed.has("s3:ListBucket") ? "404 NoSuchKey" : "403 AccessDenied";
}

const readOnly = new Set(["s3:GetObject"]);
const readAndList = new Set(["s3:GetObject", "s3:ListBucket"]);
console.log(getObject(readOnly, "2026/12/02/KP-7F3K9Q.jpg"));  // 200 OK
console.log(getObject(readOnly, "2026/12/02/KP-2M8XTD.jpg"));  // 403 AccessDenied
console.log(getObject(readAndList, "2026/12/02/KP-2M8XTD.jpg"));  // 404 NoSuchKey
// Trade-off: ListBucket lets the role see all key names, so grant it only if that is acceptable.
```

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": "s3:ListBucket",
      "Resource": "arn:aws:s3:::kitepost-pod-photos-123456789012"
    },
    {
      "Effect": "Allow",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::kitepost-pod-photos-123456789012/*"
    }
  ]
}
```

- **Tip:** if a 403 stays for a key that does exist, check in turn: the key's spelling, a `Deny` in the bucket policy, KMS permissions for a KMS-encrypted object, and an organisation policy. Current 403 messages often name the kind of policy that refused.

---

<a id="unit-3"></a>

## Unit 3 — Managed Building Blocks

Services where AWS runs the software for you: databases, functions, queues, DNS, a content delivery network and monitoring. Then the bill, and a recap.

---

<a id="12-rds"></a>

## 12. RDS: Managed Relational Databases

### Theory

- **Engines** `6` <!-- good -->
- **Backup retention** `0 to 35 days` <!-- good -->
- **Read replicas** `up to 15` <!-- good -->
- **Multi-AZ failover** `60 to 120 s` <!-- ok -->

Amazon RDS (Relational Database Service) runs a relational database for you. A **relational database** keeps data in tables with rows and columns, and you ask it questions in SQL. Kitepost keeps its money records in one: the tables `merchants`, `shipments` and `invoices` live in an RDS for PostgreSQL database called `kitepost-billing`.

1. **A DB instance is the basic unit.** It is one database server with a chosen size, its own storage and its own network address. It can hold several databases.
2. **You connect to a DNS name, not to an IP address.** This name is the **endpoint**. The address behind it can change.
3. **You never log in to the server.** You get a database login, not an operating system login.
4. **Multi-AZ is for staying up. Read replicas are for reading more.** They are two different features.
5. **A restore always creates a new instance.** RDS never rewinds the database you already have.

#### What Managed Means

**Managed** means AWS operates the machine and the database software. You still own the data and the way you use it.

1. **AWS does:** hardware, operating system and database patching, automated backups, replacing a failed server in a Multi-AZ setup, and changing the size when you ask.
2. **You do:** tables, indexes and queries, database users and grants, security group rules, the instance size, and deciding the backup and upgrade settings.
3. **Engines.** You pick one of six: PostgreSQL, MySQL, MariaDB, Oracle, Microsoft SQL Server and Db2. [Aurora](#49-aurora) is AWS's own MySQL- and PostgreSQL-compatible engine family with a different storage design.
4. **No host access.** There is no SSH, and some high-privilege database procedures are restricted. If you must control the operating system, run the database yourself on [EC2](#6-ec2). (RDS Custom gave OS access for Oracle and SQL Server; the Oracle variant is closed to new customers since 31 March 2026.)

```text
Task: "the disk of the database server is filling up"
On EC2 you manage:  add a volume, grow the file system, watch it yourself
On RDS:             raise the allocated storage, or let storage autoscaling do it
Still yours:        finding out WHY a table grew so fast
```

> **Diagram:** `t12-managed` — RDS Takes Over the Server Work, Not the Data Work. Six jobs: with a database on EC2 all are yours; with RDS, AWS does the server jobs and you keep schema, queries and access.

#### Instance Class, Storage and Versions

A DB instance has two main dials: the **instance class** (CPU and memory) and the **storage** (disk).

1. **Class names** read like EC2 names with `db.` in front. `db.t4g.…` is **burstable**: cheap, for small or quiet databases. `db.m7g.…` is general purpose. `db.r…` has extra memory.
2. **Kitepost's sizes:** `db.m7g.large` (2 vCPUs, 8 GiB) for billing in production, `db.t4g.medium` (2 vCPUs, 4 GiB) for development.
3. **Memory limits connections.** For PostgreSQL the default `max_connections` is the instance memory in bytes divided by 9,531,392, at most 5,000. For 8 GiB that is a bit under 900.
4. **Storage type.** `gp3` is the normal choice. It gives 3,000 IOPS (reads and writes per second) and 125 MiB per second on volumes below 400 GiB, for PostgreSQL. `io2` is for heavy, latency-sensitive work. Magnetic storage is gone.
5. **Storage grows, never shrinks.** The most for PostgreSQL is 64 TiB. With **storage autoscaling** (you set a maximum) RDS adds space when 10% or less has been free for at least 5 minutes. A big data load can still fill the disk first.
6. **Versions have end dates.** PostgreSQL 18 is the newest major version. PostgreSQL 13 left standard support on 28 February 2026, and 14 leaves on 28 February 2027.
7. **Staying past the date costs money.** By default RDS enrols you in **Extended Support**, paid patches for up to 3 more years. To refuse, set engine lifecycle support to `open-source-rds-extended-support-disabled`; RDS then schedules a major upgrade.

```text
Extended Support for a db.m7g.large Multi-AZ database (PostgreSQL 13 rate, years 1-2)
2 vCPUs x 2 instances (primary + standby) x $0.10 x 730 h = $292 a month, on top of the instance
```

#### Creating kitepost-billing in Private Subnets

The database must not be reachable from the internet. It goes into the private data subnets of the `kitepost-prod` [VPC](#8-vpc-basics), and only the portal may talk to it.

1. **DB subnet group.** A named list of subnets RDS may use. It needs subnets in at least two Availability Zones.
2. **Security group `db-sg`.** It allows port 5432 from `portal-sg` only. See [security groups](#9-security-groups-nacls).
3. **Not publicly accessible.** Say so explicitly with `--no-publicly-accessible`.
4. **Encryption at rest.** Add `--storage-encrypted`. The CLI and API do **not** encrypt unless you ask, and you cannot switch it on later for an existing instance. To fix that you create a new, encrypted one (from a copied snapshot, for example). See [KMS](#24-kms).
5. **Master password in Secrets Manager.** With `--manage-master-user-password` RDS creates the password, stores it as a secret and rotates it every 7 days by default. Nobody types it. Know one limit: RDS for PostgreSQL cannot create a read replica while this is on.
6. **TLS in transit.** Connect with TLS and check the certificate against the RDS certificate bundle.
7. **Deletion protection** is off by default in the API. Turn it on for production.
8. **The application gets its own database user.** Its login is kept in the secret `prod/billing/db`, not the master login. See [secrets](#25-secrets-certificates).

```bash
# Network first: two private data subnets and the database security group
VPC=$(aws ec2 create-vpc --cidr-block 10.20.0.0/16 --query Vpc.VpcId --output text)
A=$(aws ec2 create-subnet --vpc-id $VPC --cidr-block 10.20.20.0/24 --availability-zone us-east-1a \
  --query Subnet.SubnetId --output text)
B=$(aws ec2 create-subnet --vpc-id $VPC --cidr-block 10.20.21.0/24 --availability-zone us-east-1b \
  --query Subnet.SubnetId --output text)
SG=$(aws ec2 create-security-group --group-name db-sg --description "billing db" --vpc-id $VPC \
  --query GroupId --output text)
aws rds create-db-subnet-group --db-subnet-group-name kitepost-data \
  --db-subnet-group-description "private data subnets" --subnet-ids $A $B \
  --query DBSubnetGroup.DBSubnetGroupName --output text
# kitepost-data
aws rds create-db-instance --db-instance-identifier kitepost-billing --engine postgres \
  --db-instance-class db.m7g.large --storage-type gp3 --allocated-storage 100 --storage-encrypted \
  --multi-az --backup-retention-period 7 --master-username dbadmin --manage-master-user-password \
  --db-subnet-group-name kitepost-data --vpc-security-group-ids $SG --no-publicly-accessible \
  --deletion-protection --output text \
  --query 'DBInstance.[DBInstanceIdentifier,MultiAZ,StorageEncrypted,PubliclyAccessible,DeletionProtection]'
# kitepost-billing    True    True    False    True
```

The endpoint looks like `kitepost-billing.abc123example.us-east-1.rds.amazonaws.com`. Put this name in the application's settings.

> **Diagram:** `t12-create` — The Database Sits in Private Data Subnets. Portal on EC2 (portal-sg) → port 5432 → db-sg → primary in us-east-1a, synchronous standby in us-east-1b; the password is in Secrets Manager.

#### Multi-AZ and Read Replicas Are Different Things

This is the classic confusion. Both make a second copy of the database. They solve different problems.

1. **Multi-AZ DB instance: a standby for failover.** RDS keeps one standby in another [Availability Zone](#2-regions-zones-edge). Every commit is copied to it **synchronously**: the commit returns only when both have it. The standby answers **no queries**.
2. **Failover is automatic.** If the primary fails, RDS points the same endpoint at the standby. It typically takes 60 to 120 seconds. Open connections break, so the application must connect again.
3. **Read replica: a copy for reads.** It has its own endpoint and accepts read-only queries. It is copied **asynchronously**, so it can be behind. This delay is **replica lag**.
4. **A replica does not take over by itself.** You **promote** it by hand. It reboots and becomes a separate, writable database.
5. **Neither one is a backup.** A wrong `DELETE` is copied to the standby and to every replica.
6. **You can have both.** Kitepost billing is Multi-AZ. A replica is added only when reads need it.

A third form, the **Multi-AZ DB cluster**, has two standbys that do accept reads. It, and replicas in other Regions, are in [RDS in depth](#48-rds-availability).

> **Diagram:** `t12-standby-replica` — A Standby Waits, a Replica Answers Reads. Left: primary → synchronous copy → standby that serves no queries. Right: primary → asynchronous copy → replica with its own endpoint for reports.

The application helps a failover by retrying long enough, with growing waits:

```javascript
// The database is unreachable for the first 100 seconds of a failover.
const failoverSeconds = 100;
let clock = 0;
let wait = 1;
let attempt = 1;
while (clock < failoverSeconds) {
    console.log(`attempt ${attempt} at ${clock} s: refused`);
    clock += wait;
    wait = Math.min(wait * 2, 30);
    attempt += 1;
}
console.log(`attempt ${attempt} at ${clock} s: connected`);
// attempt 1 at 0 s: refused
// attempt 2 at 1 s: refused
// attempt 3 at 3 s: refused
// attempt 4 at 7 s: refused
// attempt 5 at 15 s: refused
// attempt 6 at 31 s: refused
// attempt 7 at 61 s: refused
// attempt 8 at 91 s: refused
// attempt 9 at 121 s: connected
```

A client that gives up after three tries would have failed here. Also keep DNS caching short (AWS suggests under 30 seconds), or the application keeps calling the old address.

#### Backups, Snapshots and Point-in-Time Recovery

1. **Automated backups** are a daily snapshot of the storage, taken in the **backup window**, plus the database's **transaction logs** (the record of every change), sent to S3 every 5 minutes.
2. **Point-in-time recovery (PITR)** builds a **new instance** as the database was at any second within the retention period. The newest moment you can pick is usually about 5 minutes ago.
3. **Retention** is 0 to 35 days. The default is 1 day with the CLI and API and 7 days in the console. 0 turns backups off, and switching between 0 and another value causes an outage.
4. **Manual snapshots** are the ones you take yourself. They never expire, and they survive deleting the instance. Automated backups are deleted with the instance unless you choose to retain them.
5. **A restored instance gets default parameter and option groups** unless you name your own. (A **parameter group** holds the engine's settings.) It has a new endpoint, so check the security group and point the application at it.
6. **Price.** Backup storage up to 100% of your database storage in the Region is free. More costs $0.095 per GB-month.
7. **Brief pause.** A snapshot of a Single-AZ instance stops I/O for seconds to minutes. Multi-AZ PostgreSQL takes it from the standby.

> **Diagram:** `t12-pitr` — Point-in-Time Recovery Replays Logs Onto a Snapshot. Daily snapshot → logs every 5 minutes → a wrong delete at 10:00 → restore to 09:59 creates a new instance beside the old one.

Billing must lose at most 15 minutes of data (its recovery point objective, RPO). Logs shipped every 5 minutes meet that.

#### Maintenance, Upgrades and Stopping

1. **Maintenance window:** 30 minutes each week for pending work such as patches. If you do not choose it, RDS picks a random time. It decides when work starts, not when it ends.
2. **Minor upgrades** (18.6 to 18.7) can be automatic, and that setting is on by default. **Major upgrades** (17 to 18) you start yourself. Both need downtime; Blue/Green deployments in [topic 48](#48-rds-availability) shorten it.
3. **Parameter changes.** A **dynamic** parameter applies at once. A **static** one waits for a reboot that you must do.
4. **Stopping** saves the instance hours. Storage, provisioned IOPS and backup storage are still billed.
5. **The 7-day rule.** A stopped instance starts again by itself after 7 days, so that it does not miss maintenance.
6. **What cannot stop:** an instance that has a read replica or is one, and SQL Server in Multi-AZ.

> **Diagram:** `t12-stop` — A Stopped Database Comes Back After 7 Days. available → stop → stopped (storage still billed) → after 7 days RDS starts it → available, hours billed again.

#### What It Costs

You pay for instance hours, for storage, and for extras such as additional backup storage. Instances are billed per second, with a 10-minute minimum after a create, start or class change. Prices here are us-east-1, the same for PostgreSQL and MySQL.

```javascript
const perHour = {
    "db.t4g.micro":  { single: 0.016, multi: 0.032 },
    "db.t4g.medium": { single: 0.065, multi: 0.129 },
    "db.m7g.large":  { single: 0.168, multi: 0.337 },
};
for (const [instanceClass, price] of Object.entries(perHour)) {
    const single = (price.single * 730).toFixed(2);
    const multi = (price.multi * 730).toFixed(2);
    console.log(`${instanceClass}: $${single} single, $${multi} Multi-AZ`);
}
// db.t4g.micro: $11.68 single, $23.36 Multi-AZ
// db.t4g.medium: $47.45 single, $94.17 Multi-AZ
// db.m7g.large: $122.64 single, $246.01 Multi-AZ
```

1. **Storage** (`gp3`) is $0.115 per GB-month Single-AZ and $0.23 Multi-AZ.
2. **Kitepost billing**, `db.m7g.large` Multi-AZ with 100 GB: $246.01 + 100 × $0.23 = **$269.01 a month**.
3. **One read replica** (Single-AZ, same size) adds $122.64 + $11.50 = **$134.14 a month**. Copying data to it inside the Region is free.

> **Diagram:** `t12-cost` — Multi-AZ Roughly Doubles the Database Bill. Monthly cost with 100 GB of storage: Single-AZ $134.14, Multi-AZ $269.01, Multi-AZ plus one replica $403.15.

The [RDS service level agreement](https://aws.amazon.com/rds/sla/) promises 99.95% a month for Multi-AZ and 99.5% for a single instance. In a 730-hour month that is about 22 minutes against 219 minutes before AWS owes a credit.

> **Analogy** 🏦
>
> **Picture it — a bank branch with a second ledger**
>
> The clerk writes each entry in the ledger, and a colleague in another building copies it **before** the customer gets a receipt: that is the standby. If the branch floods, the colleague opens the counter under the same phone number. A photocopy sent over later, for the auditors to read, is the read replica. The dated copies in the vault are the backups. If the clerk crosses out the wrong line, both ledgers show it, and only the vault can help.

> **Interactive animation:** `t12-failover`

#### When to Use It & How to Approach Problems with It

1. **Do you need joins, transactions across tables, or questions you have not thought of yet?** Use a relational database. Invoices by merchant and month are such questions.
2. **Do you know every lookup in advance and need it at very large scale?** Use [DynamoDB](#13-dynamodb-basics). Kitepost keeps parcels and scans there, keyed by `parcelId`, and billing in RDS. There is no server size to choose for DynamoDB on demand; RDS runs instances you size. More in [choosing a database](#54-choosing-database).
3. **Must it survive the loss of a server or zone?** Turn on Multi-AZ. It does not protect against losing a whole Region.
4. **Too many reads?** Check the queries and indexes first, then add a read replica for reads that may be slightly old. For repeated identical reads, consider a [cache](#53-elasticache).
5. **Can the data be a few minutes old?** If not, read from the primary.
6. **Can the application not connect?** Check in this order: the endpoint and port, the security group rule from the application's group, the subnet routing, then the instance status.
7. **Status `storage-full`?** Raise the allocated storage, then turn on autoscaling and alarm on the metric `FreeStorageSpace`.
8. **"Too many connections"?** Watch `DatabaseConnections`. Reuse connections in a pool. Many short-lived clients, such as [Lambda](#14-lambda) functions, call for [RDS Proxy](#48-rds-availability).

- **Strength — Little server work.** Patching, backups and failover are settings, not projects.
- **Strength — Familiar engines.** Your SQL, drivers and tools work as before.
- **Weakness — You still size it.** A too-small class runs out of memory or connections.
- **Weakness — Writes go to one primary.** Replicas add read capacity only.
- **Weakness — No host access.** Some extensions and operating system tricks are not possible.

> **Key idea**
>
> Multi-AZ answers "what if the server dies?". A read replica answers "what if there are too many reads?". Backups answer "what if the data is wrong?". One never replaces another.

> **Tip**
>
> Create databases from a command or a template with encryption, private subnets, retention and deletion protection written down. The defaults differ between console and CLI.

> **Warning**
>
> A forgotten stopped instance starts again after 7 days and bills instance hours from then on.

> **Interview**
>
> "What is the difference between Multi-AZ and a read replica?" Synchronous standby, automatic failover, no reads; against asynchronous copy, own endpoint, readable, manual promotion.

### Questions

1. Month-end reports slow down the merchant portal. What do you change?

Priya runs heavy invoice reports on the last day of the month. The CPU of `kitepost-billing` goes high and shipment pages become slow. Tomas says: "We already pay for a second copy. Send the reports there."

#### 1. Point the Reports at the Standby **Not possible**

It sounds reasonable because the bill shows two instances. Picture the standby as a locked room: it receives every change, but it has no endpoint you can query. RDS gives you one endpoint, and it leads to the primary.

```text
kitepost-billing (Multi-AZ DB instance)
  endpoint  kitepost-billing.abc123example.us-east-1.rds.amazonaws.com  -> primary
  standby   us-east-1b, no endpoint, serves no reads
Result: the reports still run on the primary. Nothing changes.
```

- **Tip:** readable standbys exist only in the other form, the Multi-AZ DB cluster.

#### 2. Add a Read Replica for Reports **Separate CPU, data slightly old**

Reads that may be a little behind belong on a replica. Reports about last month do not care about the last few seconds. One catch: RDS cannot create a PostgreSQL replica while it manages the master password, so first take that password back and keep it in your own secret.

```bash
# Approach: give the reports their own copy of the database.
# Set-up: a small stand-in for the existing database
aws rds create-db-instance --db-instance-identifier kitepost-billing --engine postgres \
  --db-instance-class db.m7g.large --allocated-storage 100 --multi-az --master-username dbadmin \
  --manage-master-user-password --query DBInstance.MultiAZ
# true
PASSWORD=$(aws secretsmanager get-random-password --exclude-punctuation \
  --query RandomPassword --output text)
aws rds modify-db-instance --db-instance-identifier kitepost-billing --no-manage-master-user-password \
  --master-user-password "$PASSWORD" --apply-immediately --query DBInstance.DBInstanceIdentifier
# "kitepost-billing"
aws rds create-db-instance-read-replica --db-instance-identifier kitepost-billing-replica \
  --source-db-instance-identifier kitepost-billing --output text \
  --query 'DBInstance.[DBInstanceIdentifier,ReadReplicaSourceDBInstanceIdentifier]'
# kitepost-billing-replica    kitepost-billing
# Trade-off: one more instance to pay for, and reports can lag behind the primary.
```

The report job connects to the replica's endpoint; the portal keeps the primary's. Store the new master password in Secrets Manager before you lose it, and alarm on the replica metric `ReplicaLag` (seconds). The replica costs about $134.14 a month.

> **Interactive animation:** `t12-q-reports`

2. A script deleted last week's invoices at 10:00. How do you get them back?

Tomas ran a cleanup script against production on a Tuesday. At 10:00 it removed invoices it should have kept. Retention is 7 days, and last night's backup ran at 03:00.

#### 1. Restore Last Night's Snapshot **Loses seven hours**

A snapshot is the tempting choice because it is a single clear object. It holds the database as it was at 03:00. Everything written between 03:00 and 10:00 is missing from it.

```text
03:00  daily backup taken
03:00 to 10:00  new shipments and invoices written   <- not in the snapshot
10:00  bad delete
Restore of the 03:00 snapshot: new instance, 7 hours of work absent (RPO allowed: 15 minutes)
```

#### 2. Restore to 09:59 and Copy the Rows **Loses almost nothing**

Point-in-time recovery replays the logs on top of the snapshot, up to the second you name. It creates a second instance, so production keeps running. Copy only the deleted invoices back with your database tools.

```bash
# Approach: build a copy as of one minute before the mistake, next to production.
# Set-up: a small stand-in for the existing database
aws rds create-db-instance --db-instance-identifier kitepost-billing --engine postgres \
  --db-instance-class db.m7g.large --allocated-storage 100 --master-username dbadmin \
  --manage-master-user-password --backup-retention-period 7 --query DBInstance.BackupRetentionPeriod
# 7
aws rds restore-db-instance-to-point-in-time --source-db-instance-identifier kitepost-billing \
  --target-db-instance-identifier kitepost-billing-0959 --restore-time 2026-12-29T09:59:00Z \
  --query DBInstance.DBInstanceIdentifier
# "kitepost-billing-0959"
aws rds describe-db-instances --query 'length(DBInstances)'
# 2
# Trade-off: you pay for the extra instance until you delete it, and you copy rows yourself.
```

In a real run, also pass the subnet group and `db-sg`, so that the copy is private and reachable. The restored disks keep loading from S3 in the background, so the first queries can be slow.

> **Interactive animation:** `t12-q-restore`

3. The development database was stopped, so why is it on the bill?

The development database is a `db.t4g.medium`, Single-AZ, with 20 GB of `gp3`. Maya stopped it on the first day of the month and expected to pay for storage only.

#### 1. Stop It Once and Forget It **Restarts after a week**

The clue is the 7-day rule. After 168 hours RDS starts the instance, and it runs for the other 562 hours of a 730-hour month.

```javascript
// Approach: price one month of the forgotten instance.
const hourly = 0.065;
const storage = 20 * 0.115;
const bill = (hours) => (hours * hourly + storage).toFixed(2);
console.log(`never stopped: $${bill(730)}`);
console.log(`stopped once, restarted after 7 days: $${bill(730 - 7 * 24)}`);
console.log(`what Maya expected: $${bill(0)}`);
// never stopped: $49.75
// stopped once, restarted after 7 days: $38.83
// what Maya expected: $2.30
// Trade-off: no work to set up, but most of the saving is lost.
```

#### 2. Run It Only in Working Hours **About a third of the price**

Decide when it is needed, not when to stop it: 10 hours on each of 22 working days. A schedule starts and stops it every day, so it never stays stopped for 7 days. See [EventBridge](#56-eventbridge) for schedules.

```javascript
// Approach: pay instance hours only for the hours the team works.
const hours = 10 * 22;
const cost = hours * 0.065 + 20 * 0.115;
console.log(`${hours} hours: $${cost.toFixed(2)} a month`);
console.log(`saved against always on: $${(49.75 - cost).toFixed(2)}`);
// 220 hours: $16.60 a month
// saved against always on: $33.15
// Trade-off: the database is unavailable at night, and starting takes minutes or longer.
```

- **Tip:** for a database unused for weeks, take a final snapshot and delete it. You then pay for the snapshot only, and only above the free backup allowance.

---

<a id="13-dynamodb-basics"></a>

## 13. DynamoDB Basics

### Theory

- **Largest item** `400 KB` <!-- ok -->
- **Capacity mode** `On-demand` <!-- great -->
- **Default read** `Eventual` <!-- ok -->
- **Availability SLA** `99.99%` <!-- great -->

**Amazon DynamoDB** is a database that AWS runs for you. You create a table and read and write it through API calls. There is no server to size, patch or restart. It is a **NoSQL** database: it has no joins, and you find data by its key. It stores **key-value** data (one key, one record) and **documents** (records with nested lists and maps). DynamoDB copies your data to three Availability Zones of the Region.

Kitepost keeps the tracking data of every parcel in one table, `Parcels`.

1. **You find data by its key.** Every item has a primary key, and no two items share one.
2. **The partition key decides where an item lives.** The sort key keeps related items in order.
3. **`Query` reads one partition key. `Scan` reads the whole table.** Build on `Query`.
4. **You pay for the size of what you read and write,** not for the size of what you get back.
5. **A condition makes a write safe.** DynamoDB checks it and writes in one step.

#### Tables, Items and Attributes

1. **Table.** A collection of items. There is no limit on the number of items.
2. **Item.** One record, like a row. It can be up to 400 KB, counting attribute names and values.
3. **Attribute.** One named value in an item, like a column. Only the key attributes are fixed: two items of one table may have completely different attributes.
4. **Types.** String, number, binary, boolean and null. Also map (nested object), list, and sets of strings, numbers or binary values.
5. **No date type.** Store a time as an ISO 8601 string (readable, and it sorts correctly) or as a number of seconds since 1970.

```text
The summary item of one parcel

parcelId    "KP-7F3K9Q"                   string   partition key
sk          "META"                        string   sort key
merchantId  "M-1042"                      string
createdAt   "2026-12-01T08:02:11Z"        string
status      "DELIVERED"                   string
recipient   { "city": "Columbus" }        map
```

> **Diagram:** `t13-item` — One Table, Items With Different Attributes. The summary item and a scan item of KP-7F3K9Q share the key attributes parcelId and sk and differ in the rest.

#### Partition Key and Sort Key

A **primary key** is either a partition key alone, or a partition key plus a **sort key**. The API calls them `HASH` and `RANGE`. You choose them when you create the table, and you cannot change them later.

1. **Partition key.** DynamoDB runs its value through a hash function. The result picks the **partition**, a slice of storage that DynamoDB manages for you.
2. **Sort key.** All items with the same partition key stay together, sorted by the sort key. Such a group is an **item collection**.
3. **Kitepost's choice.** The partition key is `parcelId`. The sort key `sk` is `META` for the summary and `SCAN#<scannedAt>` for each scan.
4. **Order comes free.** Strings sort byte by byte. `META` comes before `SCAN#`, and ISO 8601 times sort from old to new.
5. **Spread the load.** A good partition key has many different values that get similar traffic. A parcel id is good. A status or today's date is bad, because everyone hits the same value.

```bash
aws dynamodb create-table --table-name Parcels --billing-mode PAY_PER_REQUEST \
  --attribute-definitions AttributeName=parcelId,AttributeType=S AttributeName=sk,AttributeType=S \
  --key-schema AttributeName=parcelId,KeyType=HASH AttributeName=sk,KeyType=RANGE \
  --query 'TableDescription.KeySchema[].[AttributeName,KeyType]' --output text
aws dynamodb describe-table --table-name Parcels \
  --query 'Table.BillingModeSummary.BillingMode' --output text
# parcelId HASH
# sk RANGE
# PAY_PER_REQUEST
```

> **Diagram:** `t13-partitions` — The Partition Key Picks the Partition. parcelId goes through a hash function; all items of KP-7F3K9Q land in one partition, sorted by sk, and other parcels land elsewhere.

#### Writing and Reading One Item

1. **`PutItem`** creates an item. If the key exists, it **replaces the whole item**.
2. **`GetItem`** reads one item. You must give the full key: `parcelId` and `sk`.
3. **`UpdateItem`** changes the attributes you name. If the item does not exist, it creates it.
4. **`DeleteItem`** removes one item. Deleting an item that is not there is not an error.
5. **One item, one step.** Each of these four calls is atomic: it happens completely or not at all.
6. **Two SDK clients.** `DynamoDBClient` speaks DynamoDB's typed JSON, such as `{"S": "M-1042"}`. The **Document client** (`@aws-sdk/lib-dynamodb`) takes plain JavaScript objects and converts them. Use the Document client.

```javascript
import { DynamoDBClient, CreateTableCommand } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, PutCommand, GetCommand, QueryCommand } from "@aws-sdk/lib-dynamodb";

const client = new DynamoDBClient({});
const db = DynamoDBDocumentClient.from(client);
const TableName = "Parcels";
await client.send(new CreateTableCommand({
    TableName,
    BillingMode: "PAY_PER_REQUEST",
    AttributeDefinitions: ["parcelId", "sk"].map((name) => ({ AttributeName: name, AttributeType: "S" })),
    KeySchema: [{ AttributeName: "parcelId", KeyType: "HASH" }, { AttributeName: "sk", KeyType: "RANGE" }],
}));

const parcelId = "KP-7F3K9Q";
const put = (Item) => db.send(new PutCommand({ TableName, Item: { parcelId, ...Item } }));
await put({ sk: "META", merchantId: "M-1042", status: "PICKED_UP" });
await put({ sk: "SCAN#2026-12-01T21:15:03Z", status: "AT_DEPOT", depotId: "DEP-PIT" });
await put({ sk: "SCAN#2026-12-01T14:40:52Z", status: "PICKED_UP" });

const { Item } = await db.send(new GetCommand({ TableName, Key: { parcelId, sk: "META" } }));
console.log(Item.merchantId, Item.status);
const { Items } = await db.send(new QueryCommand({
    TableName,
    KeyConditionExpression: "parcelId = :id",
    ExpressionAttributeValues: { ":id": parcelId },
}));
console.log(Items.map((item) => item.sk));
// M-1042 PICKED_UP
// [ 'META', 'SCAN#2026-12-01T14:40:52Z', 'SCAN#2026-12-01T21:15:03Z' ]
```

The two scans were written in the wrong order. The query still returns them sorted by `sk`.

A read comes in two strengths:

1. **Eventually consistent** (the default). It may miss a write that finished a moment ago.
2. **Strongly consistent** (`ConsistentRead: true`). It shows every write that succeeded before it. It costs twice as much.
3. **Indexes differ.** A global secondary index, such as `byMerchant`, can only be read eventually consistently. See [topic 50](#50-dynamodb-modelling).

```text
12:05:19.000  write  status = OUT_FOR_DELIVERY   -> success
12:05:19.010  read   (eventual)                  -> may still say AT_DEPOT
12:05:19.010  read   (ConsistentRead: true)      -> OUT_FOR_DELIVERY
```

> **Diagram:** `t13-consistency` — A Read Right After a Write. The app writes OUT_FOR_DELIVERY; an eventual read may return the old AT_DEPOT, a strong read returns the new status.

A public tracking page can live with an answer that is a moment old. A step that decides what to do from the value it just wrote cannot.

#### Conditional Writes

A **condition expression** is a rule that travels with a write. DynamoDB checks it against the latest version of the item. If it is false, nothing changes and the call fails with `ConditionalCheckFailedException`.

1. **Create only once.** `attribute_not_exists(parcelId)` stops `PutItem` from replacing an existing item.
2. **Move only forward.** `lastScanAt < :at` refuses an older value.
3. **Count safely.** `stock > :zero` stops a counter from going below zero.
4. **No read needed first.** Reading and then writing leaves a gap where another writer can slip in. A condition has no gap.
5. **Placeholders.** `:at` stands for a value. `#status` stands for a name, and you need it when the name is a **reserved word** such as `status`.
6. **It costs even when it fails.** A refused write still uses write capacity.

```javascript
import { DynamoDBClient, CreateTableCommand } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, PutCommand } from "@aws-sdk/lib-dynamodb";

const client = new DynamoDBClient({});
const db = DynamoDBDocumentClient.from(client);
await client.send(new CreateTableCommand({
    TableName: "Parcels",
    BillingMode: "PAY_PER_REQUEST",
    AttributeDefinitions: ["parcelId", "sk"].map((name) => ({ AttributeName: name, AttributeType: "S" })),
    KeySchema: [{ AttributeName: "parcelId", KeyType: "HASH" }, { AttributeName: "sk", KeyType: "RANGE" }],
}));

async function createParcel(merchantId) {
    try {
        await db.send(new PutCommand({
            TableName: "Parcels",
            Item: { parcelId: "KP-7F3K9Q", sk: "META", merchantId, status: "CREATED" },
            ConditionExpression: "attribute_not_exists(parcelId)",
        }));
        return "created";
    } catch (error) {
        return error.name;
    }
}

console.log(await createParcel("M-1042"));
console.log(await createParcel("M-0077"));
// created
// ConditionalCheckFailedException
```

> **Diagram:** `t13-condition` — A Condition Refuses the Second Create. The first PutItem finds no item and writes; the second one, from another merchant, finds it and is refused.

Changes to several items that must all happen or none use a **transaction**. See [topic 51](#51-dynamodb-capacity).

#### Query and Scan

1. **`Query`** needs one exact partition key value. It may also narrow the sort key: `=`, `<`, `>`, `BETWEEN` or `begins_with`. `begins_with(sk, "SCAN#")` returns only the scans.
2. **`Scan`** reads every item of the table. A filter only removes items from the answer.
3. **A filter saves nothing.** In both calls DynamoDB applies it after reading, so you pay for all items read.
4. **Pages of 1 MB.** One call reads at most 1 MB. If the reply has `LastEvaluatedKey`, call again and pass it as `ExclusiveStartKey`. An empty page with that key is not the end.
5. **Latest first.** `ScanIndexForward: false` with `Limit: 1` gives the newest item of a collection.

```text
30 days of parcels: 1.2 million parcels, about 6 KB of items each

Query one parcel   reads 6 KB          1 read unit
Scan the table     reads about 6.9 GB  900,000 read units, over 7,000 pages
```

> **Diagram:** `t13-query-scan` — Query Reads One Collection, Scan Reads Everything. Both find the same parcel: the query uses 1 read unit, the scan 900,000.

A question the key cannot answer, such as "all parcels of `M-1042`", needs an **index**, not a scan. Kitepost's index `byMerchant` does this. See [topic 50](#50-dynamodb-modelling).

#### Capacity Units and the Bill

A table has one of two **capacity modes**:

1. **On-demand** (`PAY_PER_REQUEST`). You pay per request. An idle table costs nothing for requests. The docs call it the default and recommended mode.
2. **Provisioned.** You set reads and writes per second and pay per hour, used or not. See [topic 51](#51-dynamodb-capacity).

On-demand counts **request units**, and item sizes are rounded up:

1. **Write request unit:** one write of up to 1 KB. A 0.6 KB scan item costs 1 unit. The 1.2 KB summary costs 2.
2. **Read request unit:** one strongly consistent read of up to 4 KB, or two eventually consistent reads. A `Query` adds up all items it reads, then rounds up to 4 KB.
3. **Updates** are charged on the larger of the old and the new item, even if you change one attribute.

```text
One normal day in us-east-1

Writes  320,000 scans x (1 unit scan item + 2 units summary) =   960,000 units
Reads   480,000 lookups x 1 unit (6 KB, eventual)            =   480,000 units

30 days writes  28.8 million x $0.625 per million = $18.00
30 days reads   14.4 million x $0.125 per million =  $1.80
```

Storage costs $0.25 per GB-month (Standard class), and the first 25 GB are free. Each item also counts 100 bytes of overhead. Thirty days of parcels add about 7.9 GB, which is about $1.97 a month at the list price.

> **Diagram:** `t13-units` — Sizes Are Rounded Up to Units. A 0.6 KB scan item costs 1 write unit, the 1.2 KB summary 2, and a 400 KB photo would cost 400.

The last bar is why Kitepost's photos are not stored in the table. An average photo is 400 KB, which already fills the whole item limit. It goes to [S3](#11-s3), and the item keeps only its key, such as `2026/12/02/KP-7F3K9Q.jpg`.

#### Errors, Safety and Limits

The errors you will meet first:

1. **`ValidationException`.** The request is wrong: a key attribute is missing or has the wrong type, the item is over 400 KB, or an expression uses a reserved word without a `#` name.
2. **`ResourceNotFoundException`.** Wrong table name or Region. A table that has only just been created can answer this too.
3. **`ConditionalCheckFailedException`.** Your condition was false. This is often an expected result, so handle it.
4. **`ThrottlingException` or `ProvisionedThroughputExceededException`.** Too many requests. The SDK retries them for you (3 attempts in total by default). The error carries a reason that says which limit you hit.

Limits and safety settings:

1. **New on-demand table:** it can sustain 4,000 writes and 12,000 reads per second from the start. Kitepost's peak hour is about 44 scans per second, or 132 write units.
2. **One partition:** at most 3,000 read units and 1,000 write units per second. This is why a good partition key matters.
3. **Encryption at rest** is always on. The default key is owned by AWS and free.
4. **Point-in-time recovery** is off by default. Turn it on to restore, into a new table, any moment of the last 1 to 35 days.
5. **Deletion protection** is off by default. Turn it on for production tables.
6. **Access** is controlled by [IAM](#4-iam-basics) policies on the table's ARN.

> **Warning**
>
> In CloudFormation, a table without `BillingMode` is created in `PROVISIONED` mode. Write `BillingMode: PAY_PER_REQUEST` when you want on-demand.

> **Analogy** 🗄️
>
> **Picture it — a wall of parcel pigeonholes**
>
> A depot has a wall of boxes. The number on the parcel label (the partition key) tells you which box to open, so you walk straight to it. Inside, the slips are stacked in time order (the sort key). To find every slip from one shop, you would have to open every box on the wall. That is a `Scan`. A second wall, sorted by shop, is an index.

> **Interactive animation:** `t13-day`

#### When to Use It & How to Approach Problems with It

1. **Write down the questions first.** Kitepost asks "show parcel X" and "add a scan to parcel X". Design the key to answer them.
2. **Every main question has a key?** DynamoDB fits well.
3. **People ask new questions every week, with joins and totals?** Use a relational database: see [RDS](#12-rds). Kitepost's billing lives there.
4. **Search words inside text, or analyse all data?** Use a search or analytics service, not a `Scan`.
5. **Records over 400 KB?** Put the content in [S3](#11-s3) and the key in the table.
6. **Still unsure?** [Topic 54](#54-choosing-database) compares the databases.

- **Strength — No servers.** No instance to size or patch, and on-demand charges nothing for idle throughput.
- **Strength — Predictable speed.** A read by key takes single-digit milliseconds, and the table can keep growing.
- **Weakness — Keys first.** A question you did not design for needs an index or a costly scan.
- **Weakness — No joins or totals.** You store data together, or compute totals yourself as you write.

> **Key idea**
>
> Design the key from the questions. A good key turns every frequent question into a `GetItem` or a `Query`.

> **Tip**
>
> Add `ReturnConsumedCapacity: "TOTAL"` to a call while you develop. The reply then shows the units it cost.

> **Interview**
>
> "What is the difference between `Query` and `Scan`?" `Query` reads the items of one partition key value. `Scan` reads the whole table. A filter changes the answer, not the cost.

### Questions

1. Show the whole history of parcel KP-7F3K9Q to a customer

The tracking page needs all items of one parcel: its summary and five scans. The table holds many other parcels.

#### 1. Scan and Filter **Reads everything**

It looks easy: ask for all items whose `parcelId` matches. Picture a clerk who opens every box on the wall and keeps only the right slips. In this tiny table the waste is 2 items, but after 30 days it is about 10.8 million items.

```javascript
// Approach: read the whole table and keep only the items of one parcel.
import { DynamoDBClient, CreateTableCommand } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, PutCommand, ScanCommand } from "@aws-sdk/lib-dynamodb";

const client = new DynamoDBClient({});
const db = DynamoDBDocumentClient.from(client);
await client.send(new CreateTableCommand({
    TableName: "Parcels",
    BillingMode: "PAY_PER_REQUEST",
    AttributeDefinitions: ["parcelId", "sk"].map((name) => ({ AttributeName: name, AttributeType: "S" })),
    KeySchema: [{ AttributeName: "parcelId", KeyType: "HASH" }, { AttributeName: "sk", KeyType: "RANGE" }],
}));
const times = ["12-01T14:40:52", "12-01T21:15:03", "12-02T05:48:37", "12-02T12:05:19", "12-02T16:31:44"];
const keys = [["KP-7F3K9Q", "META"], ...times.map((t) => ["KP-7F3K9Q", `SCAN#2026-${t}Z`]),
    ["KP-2M8XTD", "META"], ["KP-2M8XTD", "SCAN#2026-12-02T09:00:00Z"]];
for (const [parcelId, sk] of keys) {
    await db.send(new PutCommand({ TableName: "Parcels", Item: { parcelId, sk } }));
}

const page = await db.send(new ScanCommand({
    TableName: "Parcels",
    FilterExpression: "parcelId = :id",
    ExpressionAttributeValues: { ":id": "KP-7F3K9Q" },
}));
console.log(`read ${page.ScannedCount}, returned ${page.Count}`);
// read 8, returned 6
// Trade-off: the cost grows with the table, not with the answer.
```

#### 2. Query the Partition Key **Reads one collection**

The question names the partition key, so it is a `Query`. DynamoDB goes to one partition and reads the items of this parcel, already in time order. The cost stays the same however large the table gets.

```javascript
// Approach: go straight to one partition key value.
import { DynamoDBClient, CreateTableCommand } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, PutCommand, QueryCommand } from "@aws-sdk/lib-dynamodb";

const client = new DynamoDBClient({});
const db = DynamoDBDocumentClient.from(client);
await client.send(new CreateTableCommand({
    TableName: "Parcels",
    BillingMode: "PAY_PER_REQUEST",
    AttributeDefinitions: ["parcelId", "sk"].map((name) => ({ AttributeName: name, AttributeType: "S" })),
    KeySchema: [{ AttributeName: "parcelId", KeyType: "HASH" }, { AttributeName: "sk", KeyType: "RANGE" }],
}));
const times = ["12-01T14:40:52", "12-01T21:15:03", "12-02T05:48:37", "12-02T12:05:19", "12-02T16:31:44"];
const keys = [["KP-7F3K9Q", "META"], ...times.map((t) => ["KP-7F3K9Q", `SCAN#2026-${t}Z`]),
    ["KP-2M8XTD", "META"], ["KP-2M8XTD", "SCAN#2026-12-02T09:00:00Z"]];
for (const [parcelId, sk] of keys) {
    await db.send(new PutCommand({ TableName: "Parcels", Item: { parcelId, sk } }));
}

const page = await db.send(new QueryCommand({
    TableName: "Parcels",
    KeyConditionExpression: "parcelId = :id",
    ExpressionAttributeValues: { ":id": "KP-7F3K9Q" },
}));
console.log(`read ${page.ScannedCount}, returned ${page.Count}`);
console.log(page.Items[0].sk, page.Items.at(-1).sk);
// read 6, returned 6
// META SCAN#2026-12-02T16:31:44Z
// Cost: 1 read unit for up to 8 KB, eventually consistent.
```

> **Interactive animation:** `t13-q-history`

2. A late scan must not move a delivered parcel back to the depot

A driver's van had no signal. The scan "`AT_DEPOT` at `2026-12-02T05:48:37Z`" reaches Kitepost after the parcel is already marked `DELIVERED` at `16:31:44Z`. The `scan-ingest` function updates the `status` in the `META` item.

#### 1. Update Without a Condition **Status goes backwards**

The last writer wins, and "last to arrive" is not the same as "newest". The customer now sees a delivered parcel at the depot.

```javascript
// Approach: every scan overwrites the status, in the order of arrival.
let meta = { status: "CREATED" };
const arrivals = [
    { status: "DELIVERED", scannedAt: "2026-12-02T16:31:44Z" },
    { status: "AT_DEPOT", scannedAt: "2026-12-02T05:48:37Z" },
];
for (const scan of arrivals) meta = { status: scan.status, lastScanAt: scan.scannedAt };
console.log(meta.status);  // AT_DEPOT
// Trade-off: simple, and wrong as soon as one message is late.
```

#### 2. Update Only If Newer **History stays right**

Ask what must stay true: the summary shows the newest scan. Write that rule as a condition, comparing the stored time `lastScanAt` with the time of this scan. The first scan has no stored time, so allow that case with `attribute_not_exists`.

```javascript
import { DynamoDBClient, CreateTableCommand } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, PutCommand, UpdateCommand, GetCommand } from "@aws-sdk/lib-dynamodb";

const client = new DynamoDBClient({});
const db = DynamoDBDocumentClient.from(client);
await client.send(new CreateTableCommand({
    TableName: "Parcels",
    BillingMode: "PAY_PER_REQUEST",
    AttributeDefinitions: ["parcelId", "sk"].map((name) => ({ AttributeName: name, AttributeType: "S" })),
    KeySchema: [{ AttributeName: "parcelId", KeyType: "HASH" }, { AttributeName: "sk", KeyType: "RANGE" }],
}));
const Key = { parcelId: "KP-7F3K9Q", sk: "META" };
await db.send(new PutCommand({ TableName: "Parcels", Item: { ...Key, status: "CREATED" } }));

async function applyScan(status, scannedAt) {
    try {
        await db.send(new UpdateCommand({
            TableName: "Parcels",
            Key,
            UpdateExpression: "SET #status = :status, lastScanAt = :at",
            ConditionExpression: "attribute_not_exists(lastScanAt) OR lastScanAt < :at",
            ExpressionAttributeNames: { "#status": "status" },
            ExpressionAttributeValues: { ":status": status, ":at": scannedAt },
        }));
        return "applied";
    } catch (error) {
        return error.name;
    }
}

console.log(await applyScan("DELIVERED", "2026-12-02T16:31:44Z"));
console.log(await applyScan("AT_DEPOT", "2026-12-02T05:48:37Z"));
const { Item } = await db.send(new GetCommand({ TableName: "Parcels", Key, ConsistentRead: true }));
console.log(Item.status);
// applied
// ConditionalCheckFailedException
// DELIVERED
// Trade-off: the refused write still costs 2 write units (the item is 1.2 KB).
```

- **Tip:** still save the late scan as its own `SCAN#…` item. It belongs in the history. Only the summary must refuse it.

> **Interactive animation:** `t13-q-late`

3. What does the Parcels table cost in a normal month

Priya asks what the table costs for a normal month of 30 days, and what changes if tracking used strong reads.

#### 1. Count Units, Then Price Them **About $22 a month**

Start from one event, round its size to units, then multiply by the events. Writes per scan are 1 unit for the scan item plus 2 for the summary. A lookup reads at most 6 KB of items, which is 2 units strong or 1 unit eventual.

```javascript
// Approach: units per action x actions per month x price per unit (us-east-1).
const units = (sizeKB, blockKB) => Math.ceil(sizeKB / blockKB);
const writesPerScan = units(0.6, 1) + units(1.2, 1);
const unitsPerLookup = units(1.2 + 8 * 0.6, 4) / 2;
const writes = 320_000 * writesPerScan * 30;
const reads = 480_000 * unitsPerLookup * 30;
const storedGB = (40_000 * 30 * (1.2 * 1024 + 8 * 0.6 * 1024 + 9 * 100)) / 1024 ** 3;

const bill = {
    writes: (writes / 1e6) * 0.625,
    reads: (reads / 1e6) * 0.125,
    storage: storedGB * 0.25,
};
for (const [line, dollars] of Object.entries(bill)) console.log(line.padEnd(8), dollars.toFixed(2));
console.log("strong reads instead", (bill.reads * 2).toFixed(2));
console.log("table", storedGB.toFixed(1), "GB");
// writes   18.00
// reads    1.80
// storage  1.97
// strong reads instead 3.60
// table 7.9 GB
// Cost: about $21.77 a month; strong reads would add $1.80. Writes dominate.
```

- **Tip:** the storage line ignores the 25 GB free allowance and assumes 30 days of data. Each further month kept adds about the same again.

---

<a id="14-lambda"></a>

## 14. Lambda: Functions Without Servers

### Theory

- **Max run time** `30 min` <!-- good -->
- **Memory** `128 MB to 10,240 MB` <!-- good -->
- **Free every month** `1M requests` <!-- great -->
- **Time billed in steps of** `1 ms` <!-- great -->

**AWS Lambda** runs your code when something happens, without a server that you manage. You upload a **function**: a piece of code plus a few settings. A request, a queue message, a new file or a timer then calls it. The Lambda documentation now calls this classic kind an **Event Function**, to tell it apart from newer compute types. Most people still say "Lambda function".

1. **You give code, AWS runs it.** There is no operating system to patch and no instance to size. You choose memory, a timeout and a runtime (the language version).
2. **An event starts each run.** The event is a JSON object that says what happened.
3. **One environment handles one request at a time.** Ten requests at the same moment need ten environments. Lambda creates them for you.
4. **Nothing in memory is promised to stay.** Keep data in a database or a bucket, not in the function.
5. **You pay for requests and for running time.** A function that nobody calls has no request or running-time charge.

At [EC2](#6-ec2) you rent a server and it costs money every hour. With Lambda you rent nothing until an event arrives.

#### The Handler: Event and Context

The **handler** is the function that Lambda calls. The setting `index.handler` means: open the file `index` and call its export named `handler`. That is also the default.

1. **Use an ES module and an async handler.** Name the file `index.mjs`, or set `"type": "module"` in `package.json`.
2. **`event` is the input.** Its shape depends on who called you.
3. **`context` describes this run.** It has `functionName`, `awsRequestId`, `memoryLimitInMB` and `getRemainingTimeInMillis()`.
4. **Code outside the handler runs once per environment.** Put SDK clients and settings there. Later calls reuse them.
5. **Finish your work before you return.** Unfinished background work freezes with the environment and resumes on a later call.
6. **The return value goes back to the caller** when the caller waits for it.

> **Diagram:** `t14-anatomy` — Set-Up Runs Once, the Handler Runs Every Time. One environment: the code outside the handler runs first, then call 1, call 2 and call 3 reuse its client.

```javascript
// index.mjs of a first function
const table = process.env.TABLE_NAME ?? "Parcels"; // runs once per environment
let invocations = 0;                               // lives as long as the environment

export const handler = async (event, context) => {
    invocations += 1;
    console.log(`${context.functionName} call ${invocations}: ${event.parcelId} in ${table}`);
    return { found: true };
};

// Lambda calls the handler for you. Here we call it ourselves, twice.
const context = { functionName: "get-parcel" };
await handler({ parcelId: "KP-7F3K9Q" }, context);  // get-parcel call 1: KP-7F3K9Q in Parcels
await handler({ parcelId: "KP-2M8XTD" }, context);  // get-parcel call 2: KP-2M8XTD in Parcels
```

Node.js **runtimes** you can choose today are `nodejs26.x`, `nodejs24.x` and `nodejs22.x`. `nodejs20.x` was deprecated on 30 April 2026. From Node.js 24 the old style with a `callback` argument no longer works, so write `async` handlers. Every supported Node.js runtime includes the AWS SDK for JavaScript v3. AWS still recommends that you package the SDK clients you need, so that a runtime update cannot surprise you.

#### Triggers: Who Calls Your Function

A **trigger** is whatever calls the function. It decides the shape of the event and who tries again after a failure. Kitepost uses four.

1. **API request, `get-parcel`.** The HTTP API `kitepost-api` calls the function and **waits** for the answer. This is a **synchronous** call. Lambda does not retry an error; the caller decides.
2. **Queue, `scan-ingest`.** Lambda itself reads the SQS queue `scan-events` and passes a **batch** of messages, 10 by default. The part of Lambda that reads is an **event source mapping**.
3. **S3 event, `photo-resize`.** S3 reports a new photo and does **not wait**. This is an **asynchronous** call: Lambda stores the event in an internal queue. After a function error it tries 2 more times by default.
4. **Schedule, nightly report.** EventBridge Scheduler calls the function at a set time, also asynchronously. The event is whatever input you wrote into the schedule.

> **Diagram:** `t14-triggers` — Four Triggers, Three Ways of Calling. The API waits; S3 and the scheduler hand over and leave; Lambda polls the queue and passes batches.

```javascript
// photo-resize: told by S3 that a photo arrived
const photoResize = async (event) => event.Records.map((record) => {
    const key = decodeURIComponent(record.s3.object.key.replace(/\+/g, " ")); // keys arrive URL-encoded
    if (key.startsWith("thumbnails/")) return `skip ${key}`;                  // our own output
    return `resize s3://${record.s3.bucket.name}/${key}`;
});

// A nightly job: EventBridge Scheduler sends the input you wrote in the schedule
const nightlyReport = async (event) => `report for depot ${event.depotId}`;

const s3Event = { Records: [{ eventSource: "aws:s3", eventName: "ObjectCreated:Put", s3: {
    bucket: { name: "kitepost-pod-photos-123456789012" }, object: { key: "2026/12/02/KP-7F3K9Q.jpg" } } }] };

console.log((await photoResize(s3Event))[0]);
// resize s3://kitepost-pod-photos-123456789012/2026/12/02/KP-7F3K9Q.jpg
console.log(await nightlyReport({ depotId: "DEP-CMH" }));  // report for depot DEP-CMH
```

A function that writes into the place that triggers it can call itself for ever. Lambda detects some such loops, including loops through S3 and SQS, and stops them after about 16 runs. Do not rely on that: write output somewhere else, or skip your own files as above. [Topic 40](#40-lambda-events) covers retries, dead-letter queues and event source mappings.

#### The Execution Role: What the Function May Do

A function has no access key in its code. It gets temporary credentials from an **IAM role** ([topic 4](#4-iam-basics)) called its **execution role**. Two different policies are involved, and mixing them up is a common mistake.

1. **Execution role: what the function may do.** Its trust policy must name `lambda.amazonaws.com`. Lambda assumes the role for you.
2. **Resource-based policy: who may call the function.** It sits on the function. API Gateway and S3 need a permission there.
3. **Logs need permission too.** The managed policy `AWSLambdaBasicExecutionRole` allows writing to CloudWatch Logs.
4. **A queue trigger needs read access.** For SQS, the managed policy `AWSLambdaSQSQueueExecutionRole` provides it.
5. **Give each function its own small role.** `scan-ingest` may write to `Parcels`. It has no reason to read the billing database.

> **Diagram:** `t14-doors` — Two Policies: Who Gets In, and What Goes Out. API Gateway passes the resource-based policy to call get-parcel; get-parcel uses its execution role to read the Parcels table and to write logs.

```bash
# The execution role of scan-ingest: who may wear it, then what it may do
aws iam create-role --role-name scan-ingest-role --query Role.RoleName --output text \
  --assume-role-policy-document '{"Version":"2012-10-17","Statement":[{"Effect":"Allow",
    "Principal":{"Service":"lambda.amazonaws.com"},"Action":"sts:AssumeRole"}]}'
# scan-ingest-role

# Write logs, and read messages from SQS (two policies that AWS maintains)
for name in AWSLambdaBasicExecutionRole AWSLambdaSQSQueueExecutionRole; do
  aws iam attach-role-policy --role-name scan-ingest-role \
    --policy-arn "arn:aws:iam::aws:policy/service-role/$name"
done

# Write scan items into one table, and nothing else
aws iam put-role-policy --role-name scan-ingest-role --policy-name write-scans \
  --policy-document '{"Version":"2012-10-17","Statement":[{"Effect":"Allow",
    "Action":"dynamodb:PutItem",
    "Resource":"arn:aws:dynamodb:us-east-1:123456789012:table/Parcels"}]}'
aws iam list-attached-role-policies --role-name scan-ingest-role \
  --query 'length(AttachedPolicies)'
# 2
```

#### Memory, Timeout and Other Settings

1. **Memory: 128 MB to 10,240 MB**, default **128 MB**. CPU and network grow with memory. At **1,769 MB** a function has the power of one vCPU (one virtual processor). So memory is also your speed dial.
2. **Timeout: default 3 seconds, maximum 1,800 seconds (30 minutes).** Lambda stops a run that takes longer. Older material, including some AWS pages, still says 15 minutes.
3. **Environment variables: 4 KB in total.** Use them for names and switches, such as a table name. Put passwords in Secrets Manager ([topic 25](#25-secrets-certificates)).
4. **Temporary disk `/tmp`: 512 MB by default, up to 10,240 MB.** It belongs to one environment.
5. **Payload: 6 MB** for a request and for a response in a synchronous call, **1 MB** for an asynchronous event (older material says 256 KB).
6. **Package:** a `.zip` of up to 50 MB when uploaded directly and 250 MB unzipped, or a container image of up to 10 GB.
7. **Processor:** `x86_64`, or `arm64` (AWS Graviton), which has a lower price per GB-second.

> **Diagram:** `t14-memory` — More Memory Also Means More CPU. 128 MB has about 7 per cent of a vCPU, 512 MB about 29 per cent, 1,024 MB about 58 per cent, 1,769 MB one vCPU.

```bash
# Create label-maker, look at the defaults, then change them
aws iam create-role --role-name label-maker-role --query Role.RoleName --output text \
  --assume-role-policy-document '{"Version":"2012-10-17","Statement":[{"Effect":"Allow",
    "Principal":{"Service":"lambda.amazonaws.com"},"Action":"sts:AssumeRole"}]}'
# label-maker-role
echo 'export const handler = async () => "ok";' > index.mjs
python3 -m zipfile -c function.zip index.mjs
aws lambda create-function --function-name label-maker --runtime nodejs24.x --handler index.handler \
  --role arn:aws:iam::123456789012:role/label-maker-role --zip-file fileb://function.zip \
  --query '[Timeout,MemorySize]' --output text
# 3 128
aws lambda update-function-configuration --function-name label-maker --memory-size 1024 --timeout 10 \
  --environment 'Variables={LABEL_BUCKET=kitepost-labels-123456789012}' \
  --query '[Timeout,MemorySize,Environment.Variables.LABEL_BUCKET]' --output text
# 10 1024 kitepost-labels-123456789012
```

#### Cold Starts and Warm Calls

An **execution environment** is the small, isolated machine-like space in which your code runs. Lambda creates one when it needs one.

1. **Cold start.** No free environment exists. Lambda fetches your code, starts the runtime, and runs the code outside the handler. This set-up is called **Init**. Only then does the handler run.
2. **Warm call.** A free environment exists. Lambda calls the handler at once. Your clients and `/tmp` files are still there.
3. **How often and how long.** The documentation says cold starts are typically under 1% of calls, and last from under 100 ms to over 1 second.
4. **No promise of reuse.** Lambda removes idle environments after a time that it does not publish. It also replaces busy ones every few hours.
5. **Init has a limit of 10 seconds** for an ordinary on-demand function, and you pay for it.

> **Diagram:** `t14-coldwarm` — A Cold Call Pays for Set-Up, a Warm Call Does Not. Cold: get code, start runtime, run Init, run handler. Warm: run handler only.

How many environments can exist at once, and how to reduce cold starts, is [topic 39](#39-lambda-execution). By default an account may run 1,000 at the same time in one Region, shared by all functions, and a new account starts with less.

#### Logs Go to CloudWatch

Everything your code prints with `console.log` goes to **CloudWatch Logs** ([topic 17](#17-cloudwatch)), if the execution role allows it.

1. **Where:** a log group named `/aws/lambda/<function-name>` by default.
2. **When:** it can take 5 to 10 minutes for logs to appear.
3. **The `REPORT` line** ends each run. It shows duration, billed duration, memory size and the most memory used. `Init Duration` appears after a cold start.
4. **Failures** show a status. A run that hits the timeout ends with `Status: timeout`. Older logs say `Task timed out after 3.00 seconds`.
5. **Metrics to watch:** `Invocations`, `Errors`, `Throttles` (calls refused because no environment was allowed) and `Duration`. `Duration` does not include the cold start.

```text
REPORT RequestId: 527cb862-...  Duration: 3016.78 ms  Billed Duration: 3101 ms
Memory Size: 128 MB  Max Memory Used: 31 MB  Init Duration: 84.00 ms  Status: timeout

Read it as: a cold start (Init Duration), then the 3-second timeout ended the run.
(Example line from the Lambda documentation, wrapped here.)
```

#### What You Pay For

1. **Requests:** $0.20 per million.
2. **Duration:** memory in GB × seconds = **GB-seconds**. $0.0000166667 each on x86, $0.0000133334 on arm64 (us-east-1, first price tier). Time is rounded up to 1 ms.
3. **Free each month:** 1 million requests and 400,000 GB-seconds.

Kitepost on a normal day, as an estimate. We assume full batches of 10 scans, 512 MB and 200 ms for `scan-ingest`, and 256 MB and 40 ms for `get-parcel`. We count the whole free allowance for these two functions.

> **Diagram:** `t14-bill` — Kitepost's Monthly Lambda Estimate. List price 7.07 dollars: requests 3.07 and duration 4.00. The free allowance removes all duration and one million requests, leaving 2.87 dollars.

```javascript
// Monthly Lambda cost on x86: requests plus GB-seconds (us-east-1, 30-day month)
const workloads = [
    { name: "scan-ingest", calls: 320_000 / 10 * 30, memoryMb: 512, ms: 200 },
    { name: "get-parcel", calls: 480_000 * 30, memoryMb: 256, ms: 40 },
];
let calls = 0;
let gbSeconds = 0;
for (const work of workloads) {
    const used = work.calls * (work.memoryMb / 1024) * (work.ms / 1000);
    console.log(`${work.name}: ${work.calls} requests, ${Math.round(used)} GB-s`);
    calls += work.calls;
    gbSeconds += used;
}
// scan-ingest: 960000 requests, 96000 GB-s
// get-parcel: 14400000 requests, 144000 GB-s
const price = (requests, seconds) => requests / 1e6 * 0.20 + seconds * 0.0000166667;
console.log(`list price: $${price(calls, gbSeconds).toFixed(2)}`);  // list price: $7.07
const billed = price(Math.max(0, calls - 1e6), Math.max(0, gbSeconds - 400_000));
console.log(`after the free allowance: $${billed.toFixed(2)}`);     // after the free allowance: $2.87
```

This is only the Lambda part. The API, the queue, the table and the logs have their own prices; see [topic 18](#18-costs-support).

> **Analogy** 🎬
>
> **Picture it — sorters on call at a depot**
>
> A depot keeps no sorters waiting. When parcels arrive, it calls one in. A new sorter first puts on a vest and reads the instructions: that is a cold start. A sorter who is still at the bench takes the next parcel at once: that is a warm call. Each sorter handles one parcel at a time, and the depot pays only for the time worked.

> **Interactive animation:** `t14-cold-warm`

#### When to Use It & How to Approach Problems with It

1. **Ask what the event is.** A request, a message, a file or a time? If you can name it, Lambda fits the shape.
2. **Ask how long one run takes.** Lambda works best with short runs. Over 30 minutes, use durable functions, [Step Functions](#57-step-functions) or [containers](#37-ecs-fargate).
3. **Ask how steady the load is.** Uneven or rare work suits Lambda. A heavy, flat load all day may be cheaper on containers or servers; compare with numbers ([topic 43](#43-choosing-compute)).
4. **Ask what must survive between calls.** Put it in [DynamoDB](#13-dynamodb-basics), [S3](#11-s3) or another store.
5. **Do not make one function wait for another.** You pay for the waiting. Put a queue between them ([topic 15](#15-sqs-sns)).
6. **Plan for a second delivery.** Queue and asynchronous events can arrive twice. Make the write safe to repeat.

The route planner of Kitepost stays in containers: it is a long nightly job. The newer compute types (durable functions, Managed Instances, Web Functions, MicroVMs) are introduced in [topic 39](#39-lambda-execution).

- **Strength — No servers to run.** No patching and no capacity to plan for each instance.
- **Strength — Scales with events.** More events at once simply means more environments, up to your limits.
- **Weakness — Cold starts.** Some calls are slower, which matters for strict response times.
- **Weakness — Short and stateless.** Long jobs and data held in memory do not fit.

> **Key idea**
>
> A Lambda function is a handler, a role and a few settings. Events call it, and you pay per request and per GB-second.

> **Tip**
>
> Create SDK clients outside the handler. It is a one-line habit that saves set-up time on every warm call.

> **Warning**
>
> The default timeout is only 3 seconds. A function that calls a database or builds a file can hit it, especially on a cold start with 128 MB.

> **Interview**
>
> "What survives between two calls?" Variables outside the handler, connections and `/tmp`, but only inside the same environment, and never guaranteed.

### Questions

1. A shop asks where parcel KP-7F3K9Q is and the function must answer

`GET /parcels/{parcelId}` on `kitepost-api` calls `get-parcel`. The HTTP API sends an event with `pathParameters`, and expects `statusCode`, `headers` and a `body` that is a string. This is payload format 2.0.

#### 1. Check, Read One Item, Reply **One read per request**

Picture the handler as three steps: check the input, read by the full key, shape the answer. The client is created outside the handler, so warm calls reuse it. We call the handler ourselves with sample events, which is also how you test it on your own machine. The set-up lines at the bottom are not part of the deployed function.

```javascript
// Approach: read one item by its full key and answer in the shape the HTTP API expects.
import { DynamoDBClient, CreateTableCommand } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, PutCommand, GetCommand } from "@aws-sdk/lib-dynamodb";

const client = new DynamoDBClient({});                 // created once, reused while warm
const database = DynamoDBDocumentClient.from(client);

export const handler = async (event) => {
    const parcelId = event.pathParameters?.parcelId;
    if (!/^KP-[A-Z0-9]{6}$/.test(parcelId ?? "")) return reply(400, { error: "bad parcel id" });
    const { Item } = await database.send(new GetCommand({
        TableName: "Parcels",
        Key: { parcelId, sk: "META" },
    }));
    return Item ? reply(200, { parcelId, status: Item.status }) : reply(404, { error: "unknown parcel" });
};
const reply = (statusCode, body) => ({
    statusCode, headers: { "content-type": "application/json" }, body: JSON.stringify(body) });

// Test set-up: the table, one parcel, and two sample events
await client.send(new CreateTableCommand({ TableName: "Parcels", BillingMode: "PAY_PER_REQUEST",
    AttributeDefinitions: [{ AttributeName: "parcelId", AttributeType: "S" },
        { AttributeName: "sk", AttributeType: "S" }],
    KeySchema: [{ AttributeName: "parcelId", KeyType: "HASH" },
        { AttributeName: "sk", KeyType: "RANGE" }] }));
await database.send(new PutCommand({ TableName: "Parcels",
    Item: { parcelId: "KP-7F3K9Q", sk: "META", status: "DELIVERED" } }));
for (const parcelId of ["KP-7F3K9Q", "KP-000000"]) {
    const answer = await handler({ version: "2.0", pathParameters: { parcelId } });
    console.log(answer.statusCode, answer.body);
}
// 200 {"parcelId":"KP-7F3K9Q","status":"DELIVERED"}
// 404 {"error":"unknown parcel"}
// Trade-off: one read per lookup, which is cheap and fast, and the handler does nothing else.
```

- **Tip:** a missing parcel is a normal answer (404), not a thrown error. A thrown error reaches the client as a 502 from the API.

2. One scan message in a batch of three is broken

The queue `scan-events` hands `scan-ingest` three messages. The second one is cut off and is not valid JSON. What happens to each message?

#### 1. Catch the Error and Carry On **Loses a scan**

It looks careful, because nothing crashes. But when the handler finishes without an error, Lambda treats the whole batch as done and deletes the messages. The only trace is one log line.

```javascript
// Approach: catch every error inside the loop and finish normally.
const saved = [];
export const handler = async (event) => {
    for (const record of event.Records) {
        try {
            saved.push(JSON.parse(record.body).parcelId);
        } catch (error) {
            console.log(`skipped ${record.messageId}: ${error.name}`);
        }
    }
};

const scan = (parcelId) => JSON.stringify({ parcelId, status: "AT_DEPOT", depotId: "DEP-CMH" });
const event = { Records: [
    { messageId: "msg-1", body: scan("KP-7F3K9Q") },
    { messageId: "msg-2", body: '{"parcelId":"KP-2M8XTD"' },   // cut off: not valid JSON
    { messageId: "msg-3", body: scan("KP-2M8XTD") },
] };
const result = await handler(event);  // skipped msg-2: SyntaxError
console.log(`saved ${saved.length} of 3, returned ${result}`);  // saved 2 of 3, returned undefined
// Trade-off: Lambda sees success and deletes all 3 messages. msg-2 is gone for good.
```

#### 2. Report the Failed Message **Only one returns**

Return the ids of the messages that failed. Lambda deletes the others, and the failed one becomes visible in the queue again. The event source mapping must have `ReportBatchItemFailures` switched on. If you throw instead, all three come back, and the good scans run again.

```javascript
// Approach: save what you can, then name the messages that failed.
import { DynamoDBClient, CreateTableCommand } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, PutCommand } from "@aws-sdk/lib-dynamodb";

const client = new DynamoDBClient({});
const database = DynamoDBDocumentClient.from(client);

export const handler = async (event) => {
    const batchItemFailures = [];
    for (const record of event.Records) {
        try {
            const scan = JSON.parse(record.body);
            await database.send(new PutCommand({ TableName: "Parcels",
                Item: { ...scan, sk: `SCAN#${scan.scannedAt}` } }));   // same scan, same key
        } catch (error) {
            console.log(`failed ${record.messageId}: ${error.name}`);
            batchItemFailures.push({ itemIdentifier: record.messageId });
        }
    }
    return { batchItemFailures };
};

await client.send(new CreateTableCommand({ TableName: "Parcels", BillingMode: "PAY_PER_REQUEST",
    AttributeDefinitions: [{ AttributeName: "parcelId", AttributeType: "S" },
        { AttributeName: "sk", AttributeType: "S" }],
    KeySchema: [{ AttributeName: "parcelId", KeyType: "HASH" },
        { AttributeName: "sk", KeyType: "RANGE" }] }));
const scan = (parcelId) =>
    JSON.stringify({ parcelId, status: "AT_DEPOT", scannedAt: "2026-12-02T05:48:37Z" });
const result = await handler({ Records: [
    { messageId: "msg-1", body: scan("KP-7F3K9Q") },
    { messageId: "msg-2", body: '{"parcelId":"KP-2M8XTD"' },
    { messageId: "msg-3", body: scan("KP-2M8XTD") },
] });                                        // failed msg-2: SyntaxError
console.log(JSON.stringify(result));         // {"batchItemFailures":[{"itemIdentifier":"msg-2"}]}
// Trade-off: needs ReportBatchItemFailures on the event source mapping, or the answer is ignored.
```

- **Tip:** a message that can never succeed would return for ever. A **dead-letter queue** (`scan-events-dlq`) takes it after a set number of tries, at least 5 is the advice for Lambda ([topic 40](#40-lambda-events)).

> **Interactive animation:** `t14-q-batch`

3. The label-maker function stops with a timeout

`label-maker` has the default settings, 128 MB and 3 seconds. The log shows `Status: timeout`. Assume that tests show one label takes 4.2 s at 128 MB and 0.6 s at 1,024 MB, because building a PDF needs CPU.

#### 1. Only Raise the Timeout **Works, but slow**

Set the timeout to 10 seconds and the error goes away. Each label still takes 4.2 s, so the merchant waits. The cause, too little CPU, is untouched.

#### 2. Give More Memory and Set a Sensible Timeout **7 times faster**

Recognise a CPU-bound function: it uses little of its memory but runs long. More memory brings more CPU, so the run gets shorter, and GB-seconds grow much less than memory does. Set the timeout above the slowest run you measured, with room for a cold start.

```javascript
// Approach: more memory means more CPU, so measure, then compare the money.
const labelsPerMonth = 40_000 * 30;                 // one label per parcel
const measured = [                                  // assumed test results for one label
    { memoryMb: 128, seconds: 4.2 },
    { memoryMb: 1024, seconds: 0.6 },
];
for (const { memoryMb, seconds } of measured) {
    const gbSeconds = labelsPerMonth * (memoryMb / 1024) * seconds;
    const dollars = gbSeconds * 0.0000166667;
    console.log(`${memoryMb} MB: ${seconds} s, ${Math.round(gbSeconds)} GB-s, $${dollars.toFixed(2)}`);
}
// 128 MB: 4.2 s, 630000 GB-s, $10.50
// 1024 MB: 0.6 s, 720000 GB-s, $12.00
// Trade-off: $1.50 more a month buys labels that are 7 times faster.
```

- **Tip:** measure at several sizes. The open-source tool AWS Lambda Power Tuning does it for you.

> **Interactive animation:** `t14-q-timeout`

---

<a id="15-sqs-sns"></a>

## 15. SQS and SNS: Queues and Notifications

### Theory

- **SQS** `a queue: work waits for a worker` <!-- great -->
- **SNS** `a topic: one publish, many copies` <!-- great -->
- **Delivery (standard queue)** `at least once` <!-- ok -->
- **Price (standard queue)** `$0.40 per million requests` <!-- good -->

**Amazon SQS** (Simple Queue Service) is a managed queue. One program puts a message in, and another takes it out when it is ready. **Amazon SNS** (Simple Notification Service) is a managed publish/subscribe service. A program publishes a message to a **topic**, and SNS pushes a copy to every subscriber.

A **message** is a small piece of data, usually JSON. The **producer** sends it. The **consumer** does the work it describes.

1. **A queue separates two speeds.** The producer goes on even when the consumer is slow or broken.
2. **Receiving does not remove a message.** It hides it for a while. Only your delete removes it.
3. **Expect every message more than once.** A standard queue promises at least one delivery, not exactly one.
4. **One message in a queue is for one worker.** If three teams each need it, use a topic with three queues.
5. **Give failures a place to go.** A dead-letter queue keeps the messages that keep failing.

#### Why Put a Queue in Between

Kitepost's depot scanners send 320,000 scan events on a normal day. In the busiest peak hour that is about 44 per second.

1. **Without a queue the scanner waits for the database.** If the write is slow or fails, the person with the scanner sees the delay or the error.
2. **With a queue the scanner waits only for the send.** SQS stores the message on several servers before it confirms the send.
3. **Bursts become a backlog.** A backlog is the messages still waiting. It has no size limit, and the workers clear it at their own pace.
4. **A broken consumer loses nothing at first.** Messages wait until they are deleted or their retention time ends (4 days by default).
5. **The price is delay.** The work happens a little later, so the scanner gets "accepted", not "saved in the database".

```text
Scanner SCN-0419 → POST /scans → API → queue scan-events → Lambda scan-ingest → table Parcels
Database slow for 10 minutes in the peak hour:
  scanner       still gets "accepted" at once
  scan-events   grows by about 44 × 600 = 26,400 messages if nothing is processed
  afterwards    the backlog is worked off; no scan is lost
```

> **Diagram:** `t15-decouple` — A Queue Keeps the Scanner Away from a Slow Database. Without a queue the scanner waits for the database; with scan-events it only waits for the send.

#### The Life of a Message: Send, Receive, Delete

1. **Send.** `SendMessage` stores the body and returns a message id.
2. **Receive.** `ReceiveMessage` returns up to 10 messages. Each comes with a **receipt handle**, a ticket for this one delivery.
3. **Work.** The message stays in the queue, but other consumers cannot see it. It is now **in flight**.
4. **Delete.** `DeleteMessage` with the newest receipt handle removes it for good.
5. **No delete.** When the hiding time ends, the message becomes visible again and somebody receives it once more.

```javascript
import { SQSClient, CreateQueueCommand, SendMessageCommand, ReceiveMessageCommand,
    DeleteMessageCommand, GetQueueAttributesCommand } from "@aws-sdk/client-sqs";

const sqs = new SQSClient({});
const { QueueUrl } = await sqs.send(new CreateQueueCommand({ QueueName: "scan-events" }));
const scanEvent = {
    parcelId: "KP-7F3K9Q", status: "AT_DEPOT", depotId: "DEP-CMH", eventId: "evt-01JE2Q7M4K",
};
await sqs.send(new SendMessageCommand({ QueueUrl, MessageBody: JSON.stringify(scanEvent) }));

const { Messages = [] } = await sqs.send(new ReceiveMessageCommand({ QueueUrl, WaitTimeSeconds: 20 }));
for (const message of Messages) {
    const { parcelId, status } = JSON.parse(message.Body);
    console.log(parcelId, status);
    // KP-7F3K9Q AT_DEPOT
    // delete only after the work has succeeded
    await sqs.send(new DeleteMessageCommand({ QueueUrl, ReceiptHandle: message.ReceiptHandle }));
}
const { Attributes } = await sqs.send(new GetQueueAttributesCommand({ QueueUrl, AttributeNames: ["All"] }));
console.log("left:", Attributes.ApproximateNumberOfMessages);
// left: 0
console.log("visibility timeout:", Attributes.VisibilityTimeout);
// visibility timeout: 30
console.log("retention:", Attributes.MessageRetentionPeriod);
// retention: 345600
```

> **Diagram:** `t15-states` — The Three Places a Message Can Be. Visible → receive → in flight → delete; or the timeout ends and it is visible again.

A Lambda function can be the consumer. Lambda then polls the queue for you, calls your function with a batch (10 messages by default), and deletes the batch when the function succeeds. See [topic 40](#40-lambda-events).

#### Visibility Timeout and Duplicates

The **visibility timeout** is how long a received message stays hidden. The clock starts when the message is delivered.

1. **Default 30 seconds**, from 0 to 12 hours. Set it on the queue, on one receive call, or later with `ChangeMessageVisibility`.
2. **Too short:** the worker is still busy, the message reappears, and a second worker does the same job.
3. **Too long:** when a worker crashes, its message waits that long before anyone retries it.
4. **Unknown job length:** use a short timeout and extend it while you work. This is called a **heartbeat**.
5. **With Lambda:** make the queue's timeout at least 6 times the function timeout. A 10-second function needs at least 60 seconds.

Duplicates can happen even with a good timeout. SQS keeps copies of a message on several servers. If one of them is unreachable during your delete, that copy survives and is delivered again. So a consumer must be **idempotent**: handling the same message twice has the same result as handling it once.

```text
Not idempotent:  "add 1 to the parcels delivered today"   two deliveries count 2
Idempotent:      "set status of KP-7F3K9Q to DELIVERED"   two deliveries leave DELIVERED
Idempotent:      "write item SCAN#2026-12-02T05:48:37Z"   the second write replaces the same item
```

> **Diagram:** `t15-timeout` — A 30-Second Timeout on a 45-Second Job Sends Twice. Worker A receives at 0 s; the message reappears at 30 s and worker B receives it; A finishes at 45 s.

#### Polling, Batching, Retention, Size and Cost

A consumer has to ask for messages. This is **polling**.

1. **Short polling** is the default (`WaitTimeSeconds` 0). SQS asks only some of its servers and answers at once, sometimes with nothing although messages exist.
2. **Long polling** waits up to 20 seconds. SQS asks all servers and answers as soon as a message is there. Use it almost always.
3. **Retention:** 4 days by default, from 60 seconds to 14 days. After that SQS deletes the message, processed or not.
4. **Size:** up to 1 MiB (1,048,576 bytes) per message. Older material says 256 KB. For bigger data, store the file in S3 and send its key.
5. **Delay:** a queue or a single message can stay hidden for 0 to 15 minutes before its first delivery.
6. **In flight:** about 120,000 messages at once per standard queue. This limit can be raised.
7. **Batches:** send, receive and delete up to 10 messages in one call (1 MiB in total for one send batch).

You pay per request: $0.40 per million on a standard queue, and the first million each month is free. Each 64 KB chunk of a message counts as one request, so a 1 MiB message counts as 16. An empty receive is a request too.

```text
One idle worker thread for 30 days (2,592,000 seconds)
  short polling, 10 calls a second    25.92 million requests × $0.40 per million = about $10.37
  long polling, one call per 20 s     0.13 million requests × $0.40 per million  = about $0.05
(prices before the free million)
```

> **Diagram:** `t15-polling` — Long Polling Asks Once Where Short Polling Asks Many Times. In one quiet minute, one call per second gives 60 calls, one 20-second long poll at a time gives 3.

#### Dead-Letter Queues in Short

Some messages can never succeed, for example broken JSON from one faulty scanner. Such a **poison message** comes back after every timeout until its retention ends.

1. **A dead-letter queue (DLQ) is an ordinary second queue** in the same account and Region. Kitepost's is `scan-events-dlq`.
2. **The source queue names it in its redrive policy**, with `maxReceiveCount`. When a message has been received more often than that, SQS moves it to the DLQ.
3. **Do not set `maxReceiveCount` to 1.** One lost network answer would then send a good message to the DLQ. For Lambda consumers, use at least 5.
4. **Give the DLQ a longer retention**, for example 14 days. On a standard queue the age is counted from the first send, not from the move.
5. **Raise an alarm on it.** Watch `ApproximateNumberOfMessagesVisible` of the DLQ; anything above 0 needs a person.
6. **Fix first, then move the messages back.** This is called redrive, and [topic 55](#55-queues-topics) covers it.

The same setup as a template. It creates the two queues:

```yaml
AWSTemplateFormatVersion: "2010-09-09"
Resources:
  ScanEventsDlq:
    Type: AWS::SQS::Queue
    Properties:
      QueueName: scan-events-dlq
      MessageRetentionPeriod: 1209600 # 14 days
  ScanEvents:
    Type: AWS::SQS::Queue
    Properties:
      QueueName: scan-events
      ReceiveMessageWaitTimeSeconds: 20 # long polling
      VisibilityTimeout: 60
      RedrivePolicy:
        deadLetterTargetArn: !GetAtt ScanEventsDlq.Arn
        maxReceiveCount: 5
```

And this is what it looks like when one message keeps failing:

```javascript
import { SQSClient, CreateQueueCommand, GetQueueAttributesCommand, SendMessageCommand,
    ReceiveMessageCommand } from "@aws-sdk/client-sqs";

const sqs = new SQSClient({});
const create = (QueueName, Attributes) => sqs.send(new CreateQueueCommand({ QueueName, Attributes }));
const count = async (QueueUrl, name) => (await sqs.send(
    new GetQueueAttributesCommand({ QueueUrl, AttributeNames: [name] }))).Attributes[name];

const dlq = await create("scan-events-dlq", { MessageRetentionPeriod: "1209600" });
const deadLetterTargetArn = await count(dlq.QueueUrl, "QueueArn");
const { QueueUrl } = await create("scan-events", {
    RedrivePolicy: JSON.stringify({ deadLetterTargetArn, maxReceiveCount: 5 }),
});
await sqs.send(new SendMessageCommand({ QueueUrl, MessageBody: "{ broken json" }));

for (let attempt = 1; attempt <= 6; attempt += 1) {
    // VisibilityTimeout 0: the message is visible again at once, as after a failed attempt
    const { Messages = [] } = await sqs.send(new ReceiveMessageCommand({
        QueueUrl, VisibilityTimeout: 0, MessageSystemAttributeNames: ["ApproximateReceiveCount"],
    }));
    console.log(attempt, Messages[0]?.Attributes.ApproximateReceiveCount ?? "nothing");
}
// 1 1
// 2 2
// 3 3
// 4 4
// 5 5
// 6 nothing
console.log("in DLQ:", await count(dlq.QueueUrl, "ApproximateNumberOfMessages"));
// in DLQ: 1
```

> **Diagram:** `t15-dlq` — Five Failed Receives, Then the Message Is Set Aside. Receives 1 to 5 fail on scan-events; at the next receive the message moves to scan-events-dlq.

#### SNS Topics: One Publish, Many Copies

When a parcel is delivered, several parts of Kitepost want to know. The producer should not have to know who they are.

1. **Publish once** to the topic `parcel-delivered`. SNS pushes a copy to every **subscription**.
2. **Subscribers** can be SQS queues, Lambda functions, HTTPS endpoints, email addresses, SMS, mobile push or Amazon Data Firehose.
3. **SNS to SQS is the usual fan-out.** Each team gets its own queue, so a slow team delays only itself.
4. **The queue must allow it.** Its queue policy lets `sns.amazonaws.com` call `sqs:SendMessage`, limited to this topic's ARN. Without it, nothing arrives.
5. **A topic keeps nothing for later.** A queue that subscribes tomorrow does not get today's messages.
6. **Envelope or raw.** By default the queue gets the message wrapped in SNS JSON. With `RawMessageDelivery` it gets your body only.
7. **Failed deliveries** to SQS and Lambda are retried 100,015 times over 23 days. A permanent error, such as a policy that denies SNS, is not retried. A dead-letter queue on the **subscription** keeps what could not be delivered.
8. **Size:** a topic accepts 256 KiB per message by default and can be raised to 1 MiB. Above 256 KiB only SQS, Lambda and Firehose subscriptions are allowed.

A **filter policy** on a subscription says which messages it wants. Without one it gets everything. Oakline Ceramics wants only its own parcels:

```json
{ "merchantId": ["M-1042"] }
```

This filter reads the message **attributes** (small named values sent beside the body), which is the default. It can read the body instead. A change to a filter policy can take up to 15 minutes to apply everywhere. Question 2 runs the whole fan-out.

> **Diagram:** `t15-fanout` — One Publish Reaches Each Queue, Filtered per Subscription. lambda → topic parcel-delivered → three queues; delivered-oakline takes only merchant M-1042.

#### Queue or Topic, Standard or FIFO

1. **Queue:** consumers pull; each message is handled by one of them; messages wait. Use it for a job that must be done once.
2. **Topic:** SNS pushes; every subscription gets a copy; nothing waits for later subscribers. Use it to announce that something happened.
3. **Both together:** topic first, then one queue per team. This gives fan-out and buffering.

Both services also have a **FIFO** (first in, first out) type:

1. **Standard** is the default: nearly unlimited throughput, at-least-once delivery, order not guaranteed.
2. **FIFO** keeps order within a **message group** (for example one parcel) and drops a repeated send within 5 minutes; its name ends in `.fifo`.
3. **FIFO has throughput limits and costs more** ($0.50 per million SQS requests). Choose it only when order or send-side deduplication matters. See [topic 55](#55-queues-topics).

```text
scan-events             standard   each scan carries its own time, so arrival order does not matter
parcel-status.fifo      FIFO       group KP-7F3K9Q: OUT_FOR_DELIVERY must not overtake AT_DEPOT
SNS price for parcel-delivered, 40,000 publishes a day, 30 days
  1.2 million publishes − 1 million free = 0.2 million × $0.50 per million = about $0.10
  delivery to SQS queues: $0.00
```

> **Diagram:** `t15-choose` — Pick by Who Needs the Message. One job for one worker → queue; news for many → topic; many who must not lose it → topic plus queues; order per parcel → FIFO.

> **Analogy** 📮
>
> **Picture it — the depot's in-tray and loudspeaker**
>
> A queue is the in-tray of parcel slips. A sorter takes a slip and holds it. If it is not marked done in time, it goes back into the tray. A topic is the loudspeaker: everyone listening hears the announcement once, and someone who arrives later hears nothing.

> **Interactive animation:** `t15-lifecycle`

#### When to Use It & How to Approach Problems with It

1. **Must the caller wait for the result?** If yes, call the service directly. If "accepted" is enough, use a queue.
2. **Who needs the message?** One worker: SQS. Several independent teams: SNS with one SQS queue each.
3. **Can the work run twice?** If not safely, make it idempotent before anything else.
4. **How long does one job take?** Set the visibility timeout above the slowest normal run.
5. **Where do failures go?** Add a DLQ and an alarm on it on the first day.
6. **Is the backlog growing?** Watch `ApproximateNumberOfMessagesVisible` and `ApproximateAgeOfOldestMessage`. Add workers or find the slow part.
7. **Need to route by content from many AWS or SaaS sources?** Look at EventBridge, [topic 56](#56-eventbridge).
8. **Need to replay a stream with several readers?** Look at Kinesis, [topic 58](#58-streaming).

- **Strength — Absorbs bursts.** A peak hour turns into a backlog, not into errors.
- **Strength — Nothing to run.** No broker servers; you pay per request.
- **Weakness — Duplicates.** Standard queues can deliver twice, so consumers carry the care.
- **Weakness — No replay.** A deleted message is gone, and a queue is not a history of events.

> **Key idea**
>
> Receive, do the work, then delete. A message that is not deleted comes back.

> **Tip**
>
> Turn on long polling (`ReceiveMessageWaitTimeSeconds` 20) when you create the queue. New queues are also encrypted at rest by default with keys that SQS owns.

> **Warning**
>
> If a queue subscribed to a topic stays empty, check in this order: the queue policy, the filter policy, and encryption. An SNS topic cannot write to a queue that uses a KMS key unless it is your own (customer managed) key and its key policy allows SNS.

> **Interview**
>
> "What if the consumer crashes after doing the work but before deleting?" The message is delivered again. That is why the work must be idempotent; no queue setting removes this case, not even FIFO.

### Questions

1. Why did the recipient of KP-7F3K9Q get two "delivered" messages?

The function `notify-recipient` reads the queue `delivered-notify`. A run usually takes 5 seconds, but 45 seconds when the message provider is slow. The queue still has the default visibility timeout of 30 seconds, and a small worker script polls it.

#### 1. Give the Job More Time **Fewer duplicates**

Recognise it by a receive count above 1 and a job that sometimes outlasts the timeout. Picture a kitchen timer that rings while the cook is still cooking. Set the timeout above the slowest normal run, or extend it from inside the job.

```javascript
// Approach: watch one message come back, then give the consumer more time.
import { SQSClient, CreateQueueCommand, SendMessageCommand, ReceiveMessageCommand,
    ChangeMessageVisibilityCommand, DeleteMessageCommand } from "@aws-sdk/client-sqs";
import { setTimeout as sleep } from "node:timers/promises";

const sqs = new SQSClient({});
const { QueueUrl } = await sqs.send(new CreateQueueCommand({
    QueueName: "delivered-notify", Attributes: { VisibilityTimeout: "1" },
}));
await sqs.send(new SendMessageCommand({ QueueUrl, MessageBody: "KP-7F3K9Q delivered" }));
const receive = async () => (await sqs.send(new ReceiveMessageCommand({
    QueueUrl, MessageSystemAttributeNames: ["ApproximateReceiveCount"],
}))).Messages ?? [];
const show = (who, messages) => console.log(who, messages.length
    ? `receive #${messages[0].Attributes.ApproximateReceiveCount}` : "gets nothing");

show("worker A:", await receive());   // worker A: receive #1
// A needs longer than the timeout (here 1 second stands for 30)
await sleep(1500);
const second = await receive();
show("worker B:", second);            // worker B: receive #2

await sqs.send(new ChangeMessageVisibilityCommand({
    QueueUrl, ReceiptHandle: second[0].ReceiptHandle, VisibilityTimeout: 60,
}));
await sleep(1500);
show("worker C:", await receive());   // worker C: gets nothing
await sqs.send(new DeleteMessageCommand({ QueueUrl, ReceiptHandle: second[0].ReceiptHandle }));
// Trade-off: a long timeout stops early retries, but a crashed worker's message also waits that long.
```

- **Tip:** with a Lambda consumer, follow the 6 × function timeout rule. This longer timeout makes duplicates rare, not impossible.

#### 2. Make the Job Safe to Repeat **Duplicate becomes harmless**

Picture a list of parcels already told. Before sending, write the parcel id into the list with a condition: write only if it is not there yet. The second delivery fails the condition and sends nothing. The marker says "somebody took this job", not "the text was sent".

```javascript
// Approach: remember what was already done, in the same table as the parcel.
import { DynamoDBClient, CreateTableCommand } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, PutCommand, DeleteCommand } from "@aws-sdk/lib-dynamodb";

const client = new DynamoDBClient({});
const db = DynamoDBDocumentClient.from(client);
await client.send(new CreateTableCommand({
    TableName: "Parcels", BillingMode: "PAY_PER_REQUEST",
    AttributeDefinitions: [{ AttributeName: "parcelId", AttributeType: "S" },
        { AttributeName: "sk", AttributeType: "S" }],
    KeySchema: [{ AttributeName: "parcelId", KeyType: "HASH" }, { AttributeName: "sk", KeyType: "RANGE" }],
}));

let sent = 0;
async function notify(parcelId) {
    const key = { parcelId, sk: "NOTIFIED#DELIVERED" };
    try {
        await db.send(new PutCommand({ TableName: "Parcels", Item: key,
            ConditionExpression: "attribute_not_exists(parcelId)" }));
    } catch (error) {
        if (error.name === "ConditionalCheckFailedException") return "skipped, already sent";
        throw error;
    }
    try {
        sent += 1; // the real call to the message provider goes here
        return "message sent";
    } catch (error) {
        await db.send(new DeleteCommand({ TableName: "Parcels", Key: key })); // let the retry try again
        throw error;
    }
}

console.log(await notify("KP-7F3K9Q"));  // message sent
console.log(await notify("KP-7F3K9Q"));  // skipped, already sent
console.log("messages sent:", sent);     // messages sent: 1
// Trade-off: one extra write per message. A crash between the write and the send loses the text,
// and so does a failed send after the second worker has already deleted the message.
```

- **Tip:** do both. With the longer timeout, the second delivery rarely arrives while the first worker is still busy. [Topic 55](#55-queues-topics) goes further with idempotency patterns.

> **Interactive animation:** `t15-q-twice`

2. How should three teams learn that a parcel was delivered?

Billing adds the parcel to the invoice, the notify team messages the recipient, and Oakline Ceramics wants a feed of its own parcels only.

#### 1. Call Each Team in Turn **One failure blocks all**

This is the tempting first version: the function that records the delivery calls billing, then notify, then Oakline. Picture a chain: when one link breaks, everything behind it waits. A retry calls the earlier teams again, and a fourth team means changing the function.

```javascript
// Approach: call the three receivers one after the other.
const calls = [];
const teams = {
    billing: () => calls.push("billing"),
    notify: () => { throw new Error("provider timeout"); },
    oakline: () => calls.push("oakline"),
};
for (let attempt = 1; attempt <= 2; attempt += 1) {
    try {
        for (const call of Object.values(teams)) call();
    } catch (error) {
        console.log(`attempt ${attempt}: ${error.message}`);
    }
}
console.log(calls.join(", "));
// attempt 1: provider timeout
// attempt 2: provider timeout
// billing, billing
// Trade-off: billing runs twice and Oakline never hears anything.
```

#### 2. Publish to a Topic with One Queue Each **Each on its own**

Recognise it by the words "several receivers, independent of each other". Picture the loudspeaker feeding three in-trays. The producer knows only the topic. A new team adds a queue and a subscription.

```javascript
// Approach: publish once to a topic; every team reads its own queue.
import { SNSClient, CreateTopicCommand, SubscribeCommand, PublishCommand } from "@aws-sdk/client-sns";
import { SQSClient, CreateQueueCommand, GetQueueAttributesCommand, SetQueueAttributesCommand,
    ReceiveMessageCommand } from "@aws-sdk/client-sqs";

const sns = new SNSClient({});
const sqs = new SQSClient({});
const { TopicArn } = await sns.send(new CreateTopicCommand({ Name: "parcel-delivered" }));

async function subscribe(QueueName, filterPolicy) {
    const { QueueUrl } = await sqs.send(new CreateQueueCommand({ QueueName }));
    const { Attributes } = await sqs.send(
        new GetQueueAttributesCommand({ QueueUrl, AttributeNames: ["QueueArn"] }));
    // the queue must allow this one topic to send to it
    const Policy = JSON.stringify({ Version: "2012-10-17", Statement: [{
        Effect: "Allow", Principal: { Service: "sns.amazonaws.com" }, Action: "sqs:SendMessage",
        Resource: Attributes.QueueArn, Condition: { ArnEquals: { "aws:SourceArn": TopicArn } },
    }] });
    await sqs.send(new SetQueueAttributesCommand({ QueueUrl, Attributes: { Policy } }));
    const options = { RawMessageDelivery: "true" };
    if (filterPolicy) options.FilterPolicy = JSON.stringify(filterPolicy);
    await sns.send(new SubscribeCommand(
        { TopicArn, Protocol: "sqs", Endpoint: Attributes.QueueArn, Attributes: options }));
    return QueueUrl;
}
const queues = {
    notify: await subscribe("delivered-notify"),
    billing: await subscribe("delivered-billing"),
    oakline: await subscribe("delivered-oakline", { merchantId: ["M-1042"] }),
};
for (const [parcelId, merchantId] of [["KP-7F3K9Q", "M-1042"], ["KP-2M8XTD", "M-0077"]]) {
    await sns.send(new PublishCommand({ TopicArn, Message: parcelId,
        MessageAttributes: { merchantId: { DataType: "String", StringValue: merchantId } } }));
}
for (const [name, QueueUrl] of Object.entries(queues)) {
    const { Messages = [] } = await sqs.send(
        new ReceiveMessageCommand({ QueueUrl, MaxNumberOfMessages: 10 }));
    console.log(name, Messages.map((message) => message.Body).sort().join(" "));
}
// notify KP-2M8XTD KP-7F3K9Q
// billing KP-2M8XTD KP-7F3K9Q
// oakline KP-7F3K9Q
// Trade-off: more resources to create, but no team can break another one's delivery.
```

- **Tip:** each real queue should also get its own DLQ.

> **Interactive animation:** `t15-q-fanout`

3. What does the scan queue cost at normal volume, and how do you lower it?

Each of the 320,000 daily scan events is sent, received and deleted. Count a 30-day month. Assume no other queue uses the free million.

#### 1. One Message per Call **About $11 a month**

Count the calls, not the messages. Three calls per message give 28.8 million requests. A 600-byte message is far below one 64 KB chunk, so size adds nothing.

```javascript
// Approach: count the requests of one month, then price them.
const messages = 320_000 * 30;
const price = (requests) => (Math.max(0, requests - 1_000_000) / 1_000_000) * 0.40;
for (const [name, batch] of [["one by one", 1], ["batches of 10", 10]]) {
    const requests = 3 * (messages / batch); // send, receive, delete
    console.log(name, `${requests / 1e6} million`, `$${price(requests).toFixed(2)}`);
}
// one by one 28.8 million $11.12
// batches of 10 2.88 million $0.75
// Trade-off: batching needs a little buffering code, and a batch can partly fail: check every entry.
```

#### 2. Stop Paying for Empty Receives **Long polling**

A worker that asks in a tight loop pays even when the queue is empty. Picture ringing a doorbell ten times a second instead of waiting at the door. Set the wait time to 20 seconds.

```javascript
// Approach: what an idle worker costs in a 30-day month.
const seconds = 30 * 24 * 3600;
const cost = (requests) => {
    const millions = requests / 1e6;
    return `${millions.toFixed(2)} million requests, $${(millions * 0.40).toFixed(2)}`;
};
console.log("short polling, 10 calls a second:", cost(seconds * 10));
console.log("long polling, 20 s wait:", cost(seconds / 20));
// short polling, 10 calls a second: 25.92 million requests, $10.37
// long polling, 20 s wait: 0.13 million requests, $0.05
// Trade-off: none worth the name; long polling still returns at once when a message is there.
```

- **Tip:** batch full groups where you can, but do not hold a scan back for minutes to fill a batch.

---

<a id="16-route53-cloudfront"></a>

## 16. Route 53 and CloudFront Basics

### Theory

- **Route 53** `DNS + health checks` <!-- good -->
- **CloudFront** `cache near the viewer` <!-- great -->
- **Certificate region** `us-east-1` <!-- ok -->
- **Alias queries** `free` <!-- great -->

Kitepost has names that people type, such as `track.kitepost.example`, and files that people download. **Amazon Route 53** is AWS's DNS service: it turns a name into an address. **Amazon CloudFront** is AWS's content delivery network, or CDN: it keeps copies of files in many places near viewers.

1. **DNS only answers "where".** It hands out an address. The web request then goes to that address, not through Route 53.
2. **Answers are cached.** A change is not seen at once by everyone.
3. **Use alias records for AWS resources.** An alias works at the top of a domain and its queries are free.
4. **Keep the S3 bucket private.** Only CloudFront reads it, with origin access control.
5. **Change the file name when the file changes.** Then you rarely need to clear the cache.

#### DNS in Two Paragraphs

Computers talk using IP addresses, such as `192.0.2.44`. People use names. The **Domain Name System (DNS)** connects the two. Your browser asks a **resolver**, a server usually run by your internet provider or your company. If the resolver does not know the answer, it asks in steps: first a root name server, then the name server for the ending of the name (`.example`), then the name servers of the domain itself. For `kitepost.example`, those last ones are Route 53.

The answer travels back to the browser, and the resolver keeps it for a while. That time is the **TTL** (time to live), in seconds. While the answer is cached, the resolver does not ask Route 53 again. So a busy name costs few queries, and a change takes up to one TTL to reach everyone. The browser then connects to the address it was given.

1. **Root and ending.** They only say who to ask next.
2. **Your zone.** Route 53 gives the final answer.
3. **Resolver cache.** The next person behind the same resolver gets the stored answer.

```text
Question:  where is portal.kitepost.example?
Resolver:  asks root, then .example, then the Route 53 name servers
Answer:    two IP addresses of the load balancer, keep for 60 seconds
Next ask within 60 seconds: answered from the cache
```

> **Diagram:** `t16-dns-lookup` — A Resolver Asks Once, Then Remembers. Browser → resolver → root → .example → Route 53, and the answer comes back with a TTL.

#### Hosted Zones, Records and Aliases

1. **Hosted zone.** The container for the records of one domain. A **public** hosted zone answers the whole internet. A private one answers only inside your VPCs; [topic 31](#31-route53) covers it.
2. **Name servers.** A new public zone gets an `NS` record with four name servers, and an `SOA` record. If the domain is registered elsewhere, set those four at the registrar (the company where you bought the name).
3. **Record.** A name, a type and a value. `A` gives an IPv4 address. `AAAA` gives an IPv6 address. `CNAME` says "this name is another name for that one".
4. **CNAME limits.** It cannot exist at the **zone apex** (`kitepost.example` itself). A name with a CNAME cannot have any other record, and the apex already has `NS` and `SOA`.
5. **Alias record.** A Route 53 extension. It is an `A` or `AAAA` record that points to an AWS resource, such as a load balancer or a CloudFront distribution. Route 53 follows the resource when its addresses change. It works at the apex.
6. **Alias TTL.** You cannot set it for an AWS resource; the resource's default applies. A load balancer's name has a TTL of 60 seconds.

```text
portal.kitepost.example   A      alias → portal-alb            (load balancer)
track.kitepost.example    A      alias → d111111abcdef8.cloudfront.net
track.kitepost.example    AAAA   alias → the same, only if the distribution has IPv6 on
kitepost.example          A      alias → d111111abcdef8.cloudfront.net   (apex)
status.kitepost.example   CNAME  kitepost.statuspage.example   TTL 300   (not AWS)
```

> **Diagram:** `t16-alias-apex` — At the Top of a Domain, Use an Alias. A CNAME at kitepost.example is refused; an alias A record answers with addresses.

This script builds a small load balancer, then points `portal.kitepost.example` at it. `UPSERT` means "create it, or replace it if it exists".

```javascript
import { EC2Client, CreateVpcCommand, CreateSubnetCommand } from "@aws-sdk/client-ec2";
import { ElasticLoadBalancingV2Client, CreateLoadBalancerCommand }
  from "@aws-sdk/client-elastic-load-balancing-v2";
import { Route53Client, CreateHostedZoneCommand, ChangeResourceRecordSetsCommand,
  ListResourceRecordSetsCommand } from "@aws-sdk/client-route-53";

const ec2 = new EC2Client({});
const { Vpc } = await ec2.send(new CreateVpcCommand({ CidrBlock: "10.20.0.0/16" }));
const subnet = async (CidrBlock, AvailabilityZone) => (await ec2.send(new CreateSubnetCommand(
  { VpcId: Vpc.VpcId, CidrBlock, AvailabilityZone }))).Subnet.SubnetId;
const Subnets = [await subnet("10.20.0.0/24", "us-east-1a"), await subnet("10.20.1.0/24", "us-east-1b")];
const { LoadBalancers: [alb] } = await new ElasticLoadBalancingV2Client({}).send(
  new CreateLoadBalancerCommand({ Name: "portal-alb", Subnets }));

const route53 = new Route53Client({});
const { HostedZone } = await route53.send(new CreateHostedZoneCommand(
  { Name: "kitepost.example", CallerReference: "kitepost-zone-1" }));
const AliasTarget = { DNSName: alb.DNSName, HostedZoneId: alb.CanonicalHostedZoneId,
  EvaluateTargetHealth: true };
const change = { Action: "UPSERT",
  ResourceRecordSet: { Name: "portal.kitepost.example", Type: "A", AliasTarget } };
await route53.send(new ChangeResourceRecordSetsCommand(
  { HostedZoneId: HostedZone.Id, ChangeBatch: { Changes: [change] } }));
const { ResourceRecordSets } = await route53.send(
  new ListResourceRecordSetsCommand({ HostedZoneId: HostedZone.Id }));
for (const record of ResourceRecordSets) {
  console.log(record.Type, record.Name, record.AliasTarget ? "alias" : `TTL ${record.TTL}`);
}
// NS kitepost.example. TTL 172800
// SOA kitepost.example. TTL 900
// A portal.kitepost.example. alias
```

#### TTL: Why a Change Takes Time

1. **Route 53 is quick.** A change usually reaches all its name servers in under one minute. `GetChange` shows `INSYNC` when it has.
2. **Caches are slower.** A resolver keeps the old answer until its TTL ends. What people call "DNS propagation" is mostly this.
3. **Lower the TTL first.** Before a planned move, set a low TTL and wait for the old one to run out. Then change the value.
4. **Sensible range.** AWS recommends 60 to 172,800 seconds (2 days). Use 60 or 120 for failover records, and 3,600 to 86,400 for records that rarely change.
5. **"No such name" is cached too.** This is **negative caching**. With the default `SOA` record it lasts 900 seconds. If you look up a name before you create it, you may keep getting `NXDOMAIN` (the DNS answer for "no such name").

```text
09:00:00  record status.kitepost.example has TTL 300 and value A
09:00:10  a resolver asks and caches A until 09:05:10
09:01:00  you change the value to B; Route 53 is INSYNC about 09:02:00
09:05:09  that resolver still answers A
09:05:11  it asks again and gets B
```

#### Health Checks and Failover

1. **Health check.** Route 53 asks your endpoint again and again from several places in the world. By default it asks every 30 seconds (or every 10, at extra cost) and changes its mind after 3 results in a row.
2. **Healthy.** More than 18% of the checkers must report success (AWS says this figure may change). For HTTPS, the reply must be a `2xx` or `3xx` status. The certificate is not checked.
3. **Failover routing.** Two records with the same name: a **primary** and a **secondary**. Route 53 answers with the primary while it is healthy.
4. **Evaluate target health.** On an alias to a load balancer, this copies the balancer's own health. It is not available for a CloudFront target.
5. **Fail open.** If both records are unhealthy, Route 53 answers with the primary. A secondary without a health check is always used when the primary fails.
6. **Check the thing itself.** Point the check at the load balancer's own DNS name, not at `portal.kitepost.example`. Otherwise, after a failover, the check would test the backup page and report the portal healthy.

Kitepost's example: the primary is `portal-alb`. The secondary is a small "the portal is down" page on a second CloudFront distribution. That distribution needs `portal.kitepost.example` as an alternate domain name and a certificate for it.

```javascript
import { Route53Client, CreateHostedZoneCommand, CreateHealthCheckCommand,
  ChangeResourceRecordSetsCommand, ListResourceRecordSetsCommand } from "@aws-sdk/client-route-53";

const route53 = new Route53Client({});
const { HostedZone } = await route53.send(new CreateHostedZoneCommand(
  { Name: "kitepost.example", CallerReference: "kitepost-zone-1" }));
const albName = "portal-alb-1234567890.us-east-1.elb.amazonaws.com";
const { HealthCheck } = await route53.send(new CreateHealthCheckCommand({ CallerReference: "portal-1",
  HealthCheckConfig: { Type: "HTTPS", FullyQualifiedDomainName: albName, Port: 443,
    ResourcePath: "/health", RequestInterval: 30, FailureThreshold: 3 } }));
const record = (Failover, DNSName, ZoneId, extra) => ({ Action: "UPSERT", ResourceRecordSet: {
  Name: "portal.kitepost.example", Type: "A", SetIdentifier: Failover.toLowerCase(), Failover,
  AliasTarget: { DNSName, HostedZoneId: ZoneId, EvaluateTargetHealth: Failover === "PRIMARY" },
  ...extra } });
await route53.send(new ChangeResourceRecordSetsCommand({ HostedZoneId: HostedZone.Id,
  ChangeBatch: { Changes: [
  // use the CanonicalHostedZoneId of your load balancer (describe-load-balancers) for the first one
  record("PRIMARY", albName, "ZALBEXAMPLE", { HealthCheckId: HealthCheck.Id }),
  record("SECONDARY", "d222222abcdef8.cloudfront.net", "Z2FDTNDATAQYW2") ] } }));
const { ResourceRecordSets } = await route53.send(
  new ListResourceRecordSetsCommand({ HostedZoneId: HostedZone.Id }));
for (const item of ResourceRecordSets.filter((entry) => entry.Failover)) {
  console.log(item.Failover, item.AliasTarget.DNSName, item.HealthCheckId ? "checked" : "no check");
}
// PRIMARY portal-alb-1234567890.us-east-1.elb.amazonaws.com checked
// SECONDARY d222222abcdef8.cloudfront.net no check
```

> **Diagram:** `t16-failover` — Route 53 Switches the Answer When the Primary Fails. Healthy portal-alb gets the name; when its check fails, the maintenance page does.

Simple, weighted, latency and the other routing policies are in [topic 31](#31-route53).

#### CloudFront: Copies Near the Viewer

A **CDN** is a network of servers in many cities that keep copies of your files. Without one, every viewer of the tracking site fetches from one bucket in `us-east-1`. With one, most requests end at a server close to the viewer.

1. **Distribution.** Your CDN setup. It has a domain name such as `d111111abcdef8.cloudfront.net`.
2. **Origin.** Where the real files live. Here it is the private bucket `kitepost-web-123456789012`.
3. **Edge location.** A server site near viewers. On a miss it asks a larger **regional edge cache**, and only then the origin.
4. **Origin access control (OAC).** CloudFront signs its requests to S3. The bucket policy allows only the CloudFront service, and only for your distribution. The older origin access identity (OAI) is legacy; do not start with it.
5. **HTTPS and your name.** Add `track.kitepost.example` as an alternate domain name, attach an ACM certificate (AWS Certificate Manager) from **us-east-1**, and create the alias records. The certificate is free. ACM proves you own the name with a `CNAME` you add once, and renews the certificate while it is in use and that record stays. More in [topic 25](#25-secrets-certificates).
6. **Root page.** Set the default root object to `index.html`. It applies only to `/`, not to sub-folders.

```text
First viewer in a city:  edge (miss) → regional cache (miss) → S3 → copies stored
Second viewer:           edge (hit)  → answered at once, S3 not asked
```

> **Diagram:** `t16-oac` — Only CloudFront May Read the Bucket. Viewer → edge → regional edge cache → private S3 bucket; a direct request is refused.

This template creates the OAC, the distribution and the bucket policy. It assumes the bucket exists and takes the certificate's ARN as a parameter.

```yaml
AWSTemplateFormatVersion: "2010-09-09"
Parameters:
  CertificateArn:
    Type: String # an ACM certificate in us-east-1 for track.kitepost.example
Resources:
  WebAccess:
    Type: AWS::CloudFront::OriginAccessControl
    Properties:
      OriginAccessControlConfig:
        Name: kitepost-web-oac
        OriginAccessControlOriginType: s3
        SigningBehavior: always
        SigningProtocol: sigv4
  Site:
    Type: AWS::CloudFront::Distribution
    Properties:
      DistributionConfig:
        Enabled: true
        DefaultRootObject: index.html
        Aliases: [track.kitepost.example]
        ViewerCertificate:
          AcmCertificateArn: !Ref CertificateArn
          SslSupportMethod: sni-only
          MinimumProtocolVersion: TLSv1.2_2021
        Origins:
          - Id: web
            DomainName: kitepost-web-123456789012.s3.us-east-1.amazonaws.com
            OriginAccessControlId: !GetAtt WebAccess.Id
            S3OriginConfig: {}
        DefaultCacheBehavior:
          TargetOriginId: web
          ViewerProtocolPolicy: redirect-to-https
          CachePolicyId: 658327ea-f89d-4fab-a63d-7e88639e58f6 # managed CachingOptimized
  SiteReadPolicy:
    Type: AWS::S3::BucketPolicy
    Properties:
      Bucket: kitepost-web-123456789012
      PolicyDocument:
        Version: "2012-10-17"
        Statement:
          - Effect: Allow
            Principal:
              Service: cloudfront.amazonaws.com
            Action: s3:GetObject
            Resource: arn:aws:s3:::kitepost-web-123456789012/*
            Condition:
              StringEquals:
                AWS:SourceArn: !Sub arn:aws:cloudfront::${AWS::AccountId}:distribution/${Site}
```

#### Caching: Hit, Miss and New Versions

1. **Hit.** The edge has a fresh copy and answers at once. **Miss.** It has none and must fetch it.
2. **How long a copy lives.** The origin's `Cache-Control: max-age` header sets it, within the minimum and maximum of the cache policy. With the managed policy `CachingOptimized`, the default is 86,400 seconds (24 hours) when S3 sends no header, the minimum 1 second and the maximum 365 days.
3. **Expired is not gone.** The next request makes CloudFront check with the origin. If the file is unchanged, the origin answers `304 Not Modified`.
4. **Unpopular files leave early.** The edge may drop a file to make room.
5. **Invalidation.** You tell CloudFront to drop paths, such as `/index.html` or `/*`. It does not clear the viewer's browser cache. The first 1,000 paths a month are free per account; a `*` pattern counts as one path.
6. **Versioned names.** Upload `app.3f9c1a.js`, not a new `app.js`. A new name can never be stale. AWS recommends this for files you update often.

This model of one edge location shows the rule with `max-age=60`.

```javascript
// One edge location, one file, max-age 60 seconds. Times are seconds.
const maxAge = 60;
let expiresAt = null;
for (const now of [0, 5, 40, 59, 61, 90]) {
  let result = "Hit";
  if (expiresAt === null) result = "Miss";
  else if (now >= expiresAt) result = "Expired: check with S3";
  if (result !== "Hit") expiresAt = now + maxAge;
  console.log(`t=${now}s ${result}`);
}
// t=0s Miss
// t=5s Hit
// t=40s Hit
// t=59s Hit
// t=61s Expired: check with S3
// t=90s Hit
```

> **Diagram:** `t16-cache-life` — One Copy, Fetched Once, Served Many Times. Miss at 0 s, hits until 60 s, then a check with S3 and hits again.

Cache keys, cache policies, signed URLs and edge functions are in [topic 32](#32-cloudfront). Blocking attacks with AWS WAF is in [topic 33](#33-waf-shield).

#### What It Costs

1. **Route 53.** $0.50 per hosted zone a month. Standard queries are $0.40 per million. Alias queries to AWS resources are free.
2. **Health checks.** Up to 50 basic checks of AWS endpoints are free. HTTPS is an optional feature at $1.00 a month per check.
3. **CloudFront data out.** $0.085 per GB to viewers in the US and Europe, for the first 10 TB. HTTPS requests in the US are $0.01 per 10,000.
4. **Free each month.** 1,024 GB out and 10 million requests.
5. **Free between AWS parts.** Data from S3 to CloudFront costs nothing.
6. **Flat-rate plans.** CloudFront also offers monthly plans (Free, Pro, Business, Premium) with no overage charges; [topic 32](#32-cloudfront) covers them.

An example month for the tracking site, pay-as-you-go. Assume one page visit per tracking lookup, about 200 KB and 5 files per visit, and US viewers.

```javascript
const visits = 480_000 * 30;               // one tracking-page visit per lookup, 30 days
const gigabytes = visits * 200 / 1_000_000; // about 200 KB per visit
const requests = visits * 5;                // about 5 files per visit
const dataCost = Math.max(gigabytes - 1024, 0) * 0.085;        // first 1,024 GB free
const requestCost = Math.max(requests - 10_000_000, 0) / 10_000 * 0.01; // first 10 million free
console.log(`${gigabytes} GB, ${requests / 1_000_000} million requests`);
// 2880 GB, 72 million requests
console.log(`data $${dataCost.toFixed(2)}, requests $${requestCost.toFixed(2)}`);
// data $157.76, requests $62.00
console.log(`hosted zone $0.50, total $${(dataCost + requestCost + 0.5).toFixed(2)}`);
// hosted zone $0.50, total $220.26
```

> **Diagram:** `t16-cost` — Data Out Is the Largest Line. Monthly bars: data $157.76, requests $62.00, hosted zone $0.50, alias queries $0.

> **Analogy** 🗺️
>
> **Picture it — an address book and local depots**
>
> Route 53 is the address book: you look up a name and get an address, then you go there yourself. CloudFront is a chain of local depots. The main warehouse (S3) sends a box to a depot once. Neighbours then collect their copy from the depot, not from the warehouse. A label with a date on it (the TTL) says when the depot must ask the warehouse again.

The animation follows the first and the second visitor of `track.kitepost.example`.

> **Interactive animation:** `t16-first-visit`

#### When to Use It & How to Approach Problems with It

1. **A name for an AWS resource?** Make an alias record.
2. **A static site or downloads for people far away?** Put CloudFront in front of a private bucket.
3. **A backup answer when one endpoint fails?** Failover records with a health check.
4. **"I changed it and still see the old one."** Ask which cache holds it: resolver (DNS TTL), edge (CloudFront TTL) or browser.
5. **"Access Denied" through CloudFront?** Check the bucket policy, the OAC, the path and the root object.
6. **Not the right tool:** DNS cannot spread requests evenly between servers. Use a load balancer for that ([topic 10](#10-load-balancing-auto-scaling)).

```text
Symptom               Look first at
NXDOMAIN              zone, registrar, negative cache
old address           record TTL
old file              CloudFront TTL, browser cache
403 from CloudFront   bucket policy, OAC, path, domain name
502 from CloudFront   TLS or connection to a custom origin
504 from CloudFront   origin slow or blocked by a firewall
```

- **Strength — Fast for viewers.** Most files are served from a nearby edge.
- **Strength — Small bucket surface.** The bucket stays private behind OAC.
- **Weakness — Caches delay changes.** DNS and CDN caches both hold old data for a while.
- **Weakness — DNS failover is not instant.** It waits for detection and then for caches.

> **Key idea**
>
> Route 53 tells the client where to go. CloudFront decides whether your origin has to be asked at all.

> **Tip**
>
> Give hashed file names a one-year `max-age`, and `index.html` a short one. New deploys then show within a minute.

> **Warning**
>
> A CloudFront certificate must be in **us-east-1**. A certificate in another Region does not appear in the list.

> **Interview**
>
> "CNAME or alias?" An alias works at the apex, its queries to AWS targets are free, and you cannot set its TTL for an AWS resource. A CNAME can point anywhere, but not from the apex.

### Questions

1. You deployed a new tracking page, but viewers still see the old one. Why, and what do you change?

Tomas uploaded a new `index.html` and `app.js` to `kitepost-web-123456789012`. S3 holds the new files. An hour later the site still looks old. The uploads had no `Cache-Control` header, so the edge keeps each copy for up to 24 hours.

#### 1. Invalidate Everything After Each Deploy **Works, but fragile**

The sign is "S3 is new, the site is old". Picture the copies on the edges: an invalidation tells them all to drop theirs. It does not reach a browser or a company proxy that already saved the file. The script below creates a distribution and clears all paths.

```bash
# Approach: clear every cached path of the distribution after the upload.
cat > distribution.json <<'JSON'
{ "CallerReference": "kitepost-web-1", "Comment": "tracking site", "Enabled": true,
  "Origins": { "Quantity": 1, "Items": [ { "Id": "web",
    "DomainName": "kitepost-web-123456789012.s3.us-east-1.amazonaws.com",
    "S3OriginConfig": { "OriginAccessIdentity": "" } } ] },
  "DefaultCacheBehavior": { "TargetOriginId": "web", "ViewerProtocolPolicy": "redirect-to-https",
    "CachePolicyId": "658327ea-f89d-4fab-a63d-7e88639e58f6" } }
JSON
id=$(aws cloudfront create-distribution --distribution-config file://distribution.json \
  --query Distribution.Id --output text)
aws cloudfront create-invalidation --distribution-id $id --paths "/*" \
  --query Invalidation.InvalidationBatch.Paths.Items --output text
# /*
# Trade-off: browsers keep their own copy, and each deploy depends on this extra step.
```

#### 2. Version the File Names **Never stale**

Picture each release as new boxes with new labels. `app.3f9c1a.js` has never been cached anywhere, so nobody can hold an old one. Only `index.html` keeps its name, so give it a short lifetime.

```bash
# Approach: long life for versioned files, short life for the page that names them.
echo '<h1>Track your parcel</h1>' > index.html
echo 'console.log("v42");' > app.3f9c1a.js
aws s3 mb s3://kitepost-web-123456789012
aws s3 cp index.html s3://kitepost-web-123456789012/ --cache-control "max-age=60"
aws s3 cp app.3f9c1a.js s3://kitepost-web-123456789012/ --cache-control "max-age=31536000"
for key in index.html app.3f9c1a.js; do
  aws s3api head-object --bucket kitepost-web-123456789012 --key $key --query CacheControl --output text
done
# make_bucket: kitepost-web-123456789012
# upload: ./index.html to s3://kitepost-web-123456789012/index.html
# upload: ./app.3f9c1a.js to s3://kitepost-web-123456789012/app.3f9c1a.js
# max-age=60
# max-age=31536000
# Trade-off: the build must rename files, and old files stay in the bucket until you delete them.
```

- **Tip:** after this change, invalidate `/index.html` only when you cannot wait 60 seconds.

> **Interactive animation:** `t16-q-stale`

2. The new CloudFront site answers 403 Access Denied for every page. How do you fix it safely?

The distribution `E1KITEPOSTWEB` points at `kitepost-web-123456789012`. The bucket is private and has no bucket policy. S3 refuses CloudFront, and the viewer sees `403`.

#### 1. Make the Bucket Public **Tempting and wrong**

The error says "denied", so opening the bucket seems to be the cure. It would let everyone read the files directly from S3, going around CloudFront, HTTPS on your name and any protection you add there. S3 Block Public Access also stops such a policy while it is on ([topic 11](#11-s3)).

#### 2. Allow Only This Distribution **Private and working**

Picture a door with one named visitor. The policy names the CloudFront service **and** the ARN of your distribution. Also check that the origin has the OAC attached with signing set to `always`. The function shows which requests pass.

```javascript
// Approach: read the policy the way S3 does for a request that CloudFront signs.
const distributionArn = "arn:aws:cloudfront::123456789012:distribution/E1KITEPOSTWEB";
function allowed({ principal, action, sourceArn }) {
  return principal === "cloudfront.amazonaws.com" && action === "s3:GetObject"
    && sourceArn === distributionArn;
}
const fromCloudFront = { principal: "cloudfront.amazonaws.com", action: "s3:GetObject" };
console.log(allowed({ ...fromCloudFront, sourceArn: distributionArn }));
// true
console.log(allowed({ ...fromCloudFront, sourceArn: distributionArn.replace("WEB", "DEV") }));
// false
console.log(allowed({ principal: "anonymous", action: "s3:GetObject" }));
// false
// Trade-off: only this distribution can read; a second distribution needs its own statement.
```

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "AllowCloudFrontRead",
      "Effect": "Allow",
      "Principal": { "Service": "cloudfront.amazonaws.com" },
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::kitepost-web-123456789012/*",
      "Condition": {
        "StringEquals": { "AWS:SourceArn": "arn:aws:cloudfront::123456789012:distribution/E1KITEPOSTWEB" }
      }
    }
  ]
}
```

- **Tip:** with only `s3:GetObject` allowed, S3 answers `403`, not `404`, for a file that does not exist. So one wrong path also looks like "denied".

3. The portal fails. How long until users reach the backup page?

The primary record is checked over HTTPS every 30 seconds with a failure threshold of 3. The portal's recovery target (RTO) is 4 hours. Priya asks for the real figure.

#### 1. Detection Plus Cached Answers **About 150 seconds**

Picture two clocks in a row. First Route 53 must see three failures. Then resolvers must drop the old address, which they keep for up to 60 seconds. This is a model, not a promise: a client that caches longer than the TTL takes longer.

```javascript
// Approach: add up the time to notice the failure and the time old answers live in caches.
const resolverCacheSeconds = 60; // TTL of the load balancer's DNS name
for (const interval of [30, 10]) {
  const detection = interval * 3; // failure threshold 3
  const worst = detection + resolverCacheSeconds;
  console.log(`every ${interval}s: detect ${detection}s, last old answer gone after about ${worst}s`);
}
// every 30s: detect 90s, last old answer gone after about 150s
// every 10s: detect 30s, last old answer gone after about 90s
// Trade-off: the 10-second interval is faster, costs extra and cannot be changed later.
```

- **Tip:** both figures are far inside the portal's 4 hours. They would also fit the 15 minutes of tracking.

> **Interactive animation:** `t16-q-failover`

---

<a id="17-cloudwatch"></a>

## 17. CloudWatch: Metrics, Logs and Alarms

### Theory

- **Log retention default** `never expire` <!-- bad -->
- **EC2 free metrics** `every 5 min` <!-- ok -->
- **Alarm states** `3` <!-- good -->
- **Log ingestion** `$0.50 per GB` <!-- ok -->

**Amazon CloudWatch** is the AWS service that collects numbers and text about your running system, shows them, and tells you when something is wrong. Without it, Maya learns that scans are stuck when a merchant phones. With it, a message arrives a few minutes after the queue starts to grow.

1. **A metric is a number over time.** Example: the age in seconds of the oldest message in the `scan-events` queue.
2. **A log is a line of text about one thing that happened.** Example: `ERROR unknown status for KP-7F3K9Q`.
3. **An alarm watches a metric and has a state.** It can act when the state changes.
4. **Many AWS metrics arrive for free.** Your own business numbers are yours to send, and they cost money.
5. **You pay for logs by volume.** Every byte you write is billed, and it stays until you set a retention period.

#### Three Signals, One Service

People who run software talk about three **signals**: three kinds of evidence about what the system is doing.

1. **Metrics** answer "how much, how fast, how many?". They are small, cheap to keep and good for graphs and alarms.
2. **Logs** answer "what exactly happened?". They are detailed, and they are the signal that grows the bill.
3. **Traces** answer "where did this one request spend its time?" as it passes from service to service. They are taught in [topic 64](#64-observability).

```text
Question from the depot: "Scans from DEP-CMH look slow."
Metric : oldest message in scan-events is 190 s old        (something is wrong)
Log    : ERROR unknown status for KP-7F3K9Q                (why it is wrong)
Trace  : 40 ms in the API, 2,900 ms in one database call   (where the time goes)
```

CloudWatch is not the record of **who changed what** in your account. That is CloudTrail, in [topic 26](#26-audit-threat-detection).

> **Diagram:** `t17-signals` — Numbers Raise the Alarm, Text Explains It. Kitepost services send metrics and logs to CloudWatch; metrics feed alarms and dashboards, logs are searched.

#### Metrics: Names, Dimensions and Statistics

1. **Namespace.** A folder for metrics. AWS services use `AWS/<service>`, such as `AWS/SQS`. Yours can be `Kitepost`.
2. **Metric name.** What is measured, such as `ApproximateAgeOfOldestMessage`.
3. **Dimensions.** Name and value pairs that say *which one*, such as `QueueName=scan-events`. A metric can have 0 to 30.
4. **Each combination is its own metric.** `Depot=DEP-CMH` and `Depot=DEP-PIT` are two metrics. CloudWatch never adds up your custom metric across dimensions for you, so you must ask for exactly the dimensions you sent.
5. **Period.** The length of the time bucket, in seconds: 1, 5, 10, 30 or a multiple of 60. The default is 60.
6. **Statistic.** How the values in one bucket become one number: `SampleCount`, `Sum`, `Average`, `Minimum`, `Maximum`, or a percentile such as `p99`. `p99` is the value that 99 of 100 samples do not exceed.
7. **Retention.** 1-minute data is kept 15 days, 5-minute data 63 days and 1-hour data 455 days (15 months). Data finer than 1 minute is kept 3 hours. You cannot delete a metric; it expires on its own.

An average hides the slow cases. Four label builds take 180, 200, 220 and 2,400 ms. The average says 750 ms, which describes none of them.

```javascript
import {
    CloudWatchClient, PutMetricDataCommand, GetMetricStatisticsCommand,
} from "@aws-sdk/client-cloudwatch";

const cloudwatch = new CloudWatchClient({});
const metric = { Namespace: "Kitepost", MetricName: "LabelBuildTime" };
const Dimensions = [{ Name: "Function", Value: "label-maker" }];
const at = new Date(Date.now() - 60_000);
await cloudwatch.send(new PutMetricDataCommand({ Namespace: metric.Namespace, MetricData: [
    { MetricName: metric.MetricName, Dimensions, Timestamp: at, Unit: "Milliseconds",
      Values: [180, 200, 220, 2400] }] }));

const { Datapoints } = await cloudwatch.send(new GetMetricStatisticsCommand({
    ...metric, Dimensions, Period: 3600, Statistics: ["SampleCount", "Average", "Maximum"],
    StartTime: new Date(at - 600_000), EndTime: new Date(Date.now() + 600_000) }));
for (const point of Datapoints) {
    console.log(point.SampleCount, point.Average, point.Maximum, point.Unit);  // 4 750 2400 Milliseconds
}
```

In a real account a new metric can take up to 2 minutes before you can read it, and up to 15 minutes before it appears in the metric list.

> **Diagram:** `t17-metric-name` — Namespace, Name and Dimensions Pick One Line of Numbers. Kitepost namespace → LabelBuildTime → one metric per dimension value → one minute of samples and its statistics.

#### What Arrives Free, and What Needs the Agent

AWS services publish their own metrics. You switch nothing on.

1. **EC2 sends basic monitoring by default.** Status check metrics come every 1 minute; the other default metrics, such as `CPUUtilization` and network traffic, every 5 minutes. It is free.
2. **Detailed monitoring** is an option you pay for. It sends the EC2 default metrics every 1 minute.
3. **Memory used and disk space used are not in the list.** The default `AWS/EC2` metrics have neither.
4. **The CloudWatch agent** is a program you install on the server. It reads numbers inside the operating system, such as `mem_used_percent`, `disk_used_percent` and `swap_used_percent`, and sends them to the `CWAgent` namespace by default. These are custom metrics, so they are billed.
5. **The agent needs permission.** Attach the AWS managed policy `CloudWatchAgentServerPolicy` to the instance role, `portal-ec2-role` for the portal. It also needs HTTPS access to the CloudWatch endpoints.
6. **SQS sends its queue metrics every 1 minute** while a queue is active. A queue that has been empty and unused for more than six hours stops sending them, and after it wakes up they can be up to 15 minutes late.

> **Diagram:** `t17-ec2-agent` — EC2 Sees the CPU From Outside; Memory Needs the Agent Inside. Instance → default metrics to AWS/EC2; agent inside the operating system → memory and disk to CWAgent.

#### Alarms: From a Number to an Action

A **metric alarm** compares one metric with a threshold, again and again.

1. **Three states.** `OK` means within the threshold. `ALARM` means outside it. `INSUFFICIENT_DATA` means there is not enough data to say; every new alarm starts there.
2. **Period** is the bucket size. **Evaluation periods** (N) is how many recent buckets the alarm looks at. **Datapoints to alarm** (M) is how many of them must break the threshold. "3 of 5" means any 3 of the last 5; they need not be next to each other.
3. **Missing data** has four settings. `missing` is the default: if there is no data at all, the state becomes `INSUFFICIENT_DATA`. `notBreaching` counts a gap as good, `breaching` counts it as bad, and `ignore` keeps the current state.
4. **Actions fire when the state changes**, not every minute while it stays bad. (Auto Scaling actions are the exception: they repeat.)
5. **Actions** include a message to an Amazon SNS topic ([topic 15](#15-sqs-sns)), a Lambda function, stopping or rebooting an EC2 instance, and an Auto Scaling policy.
6. **Test the wiring.** `set-alarm-state` forces a state for a moment. CloudWatch does not check that your action works, and an email subscription sends nothing until the person confirms it.

The best alarm for the scan queue watches the **age** of the oldest message. A long queue that drains quickly is fine. An old message means scans are late.

```bash
topic=$(aws sns create-topic --name kitepost-alerts --query TopicArn --output text)
aws cloudwatch put-metric-alarm --alarm-name scan-events-age \
  --namespace AWS/SQS --metric-name ApproximateAgeOfOldestMessage \
  --dimensions Name=QueueName,Value=scan-events --statistic Maximum --period 60 \
  --evaluation-periods 5 --datapoints-to-alarm 3 \
  --threshold 60 --comparison-operator GreaterThanThreshold \
  --treat-missing-data notBreaching --alarm-actions "$topic"
# Force the state once, to test the action
aws cloudwatch set-alarm-state --alarm-name scan-events-age \
  --state-value ALARM --state-reason "wiring test"
aws cloudwatch describe-alarms --alarm-names scan-events-age \
  --query 'MetricAlarms[0].StateValue' --output text
# ALARM
```

The age metric has a blind spot. In a standard queue, a message received 3 or more times is left out of it. Give the dead-letter queue `scan-events-dlq` its own alarm on `ApproximateNumberOfMessagesVisible`.

> **Diagram:** `t17-alarm-states` — An Alarm Is a State Machine; Only the Arrows Send Messages. INSUFFICIENT_DATA → OK ↔ ALARM, with the rule on each arrow.

#### CloudWatch Logs: Groups, Streams and Retention

1. **Log event.** One timestamp and one message.
2. **Log stream.** The events from one source, such as one copy of a Lambda function.
3. **Log group.** Streams that share settings: retention, access and encryption. A Lambda function writes what it prints to the group `/aws/lambda/<function-name>` by default ([topic 14](#14-lambda)).
4. **Retention defaults to never expire.** Set it on every group, for example 30 days. Expired events are usually deleted within 72 hours, not at once.
5. **Two log classes.** `Standard` has every feature. `Essentials` (called "Infrequent Access" in older material) costs half as much to ingest but has no metric filters, subscription filters or Live Tail. You cannot change the class of a group later.

```bash
aws logs create-log-group --log-group-name /aws/lambda/scan-ingest
aws logs put-retention-policy --log-group-name /aws/lambda/scan-ingest --retention-in-days 30
aws logs create-log-stream --log-group-name /aws/lambda/scan-ingest --log-stream-name demo
now=$(date +%s000)
aws logs put-log-events --log-group-name /aws/lambda/scan-ingest --log-stream-name demo \
  --log-events "timestamp=$now,message=INFO stored KP-2M8XTD" --query rejectedLogEventsInfo >/dev/null
aws logs describe-log-groups --query 'logGroups[0].retentionInDays'
# 30
```

> **Diagram:** `t17-log-tree` — Retention Belongs to the Group, Not the Stream. Log group /aws/lambda/scan-ingest → two streams → events; a 30-day setting covers them all.

#### Searching Logs and Building Dashboards

1. **`aws logs tail`** prints recent events of one group. By default it looks back 10 minutes. Add `--since 1h`, `--follow` to keep watching, or `--filter-pattern ERROR`.
2. **Logs Insights** is a query language over one or many groups. You pick the time range, and you pay for the data scanned, $0.005 per GB. A query stops after 60 minutes, and its result is kept for 7 days.
3. **Queries are asynchronous.** `start-query` returns an id. `get-query-results` returns the rows when they are ready. Its times are in **seconds** since 1970; log event timestamps are in milliseconds.
4. **Log in JSON.** Logs Insights then finds the fields by itself, so you can write `filter level = "ERROR"`.
5. **Dashboards** are pages of graphs. A custom dashboard is global, not tied to one Region, and can show metrics from several Regions. Kitepost's page for peak season shows queue age, errors and latency side by side.

```bash
# Not run here: the local emulator does not evaluate Logs Insights queries
query='fields @timestamp, parcelId, @message
  | filter level = "ERROR"
  | sort @timestamp desc
  | limit 20'
id=$(aws logs start-query --log-group-name /aws/lambda/scan-ingest \
  --start-time $(($(date +%s) - 3600)) --end-time $(date +%s) \
  --query-string "$query" --query queryId --output text)
aws logs get-query-results --query-id "$id"
```

#### What It Costs

Prices are for `us-east-1`.

1. **Custom metric:** $0.30 per metric per month for the first 10,000, billed by the hour and only for hours in which you send data.
2. **Alarm:** $0.10 per month per alarm metric at standard resolution.
3. **Dashboard:** $3.00 per month.
4. **Logs:** $0.50 per GB ingested (Standard class), $0.03 per GB-month stored, $0.005 per GB scanned by a query.
5. **Free each month:** 10 metrics, 10 alarms, 3 dashboards, 5 GB of log ingestion, 5 GB of log storage and 5 GB of query scanning.

The classic surprise is the log bill. Suppose `scan-ingest` prints the whole request at debug level, about 5 KB for each of the 320,000 daily scans.

```text
Per day   : 320,000 x 5 KB   = 1.6 GB        per 30 days = 48 GB
Ingestion : 48 GB x $0.50    = $24 a month   (peak month, 5 times: $120)
INFO only : 320,000 x 0.5 KB = 4.8 GB a month x $0.50 = $2.40
```

Storage is billed on the compressed size, so it is smaller than the raw figure. But with "never expire" it only ever grows.

> **Diagram:** `t17-log-cost` — One Log Level Decides the Ingestion Bill. 48 GB at debug level costs $24 a month; 4.8 GB at info level costs $2.40.

> **Analogy** 🎬
>
> **Picture it — the dashboard of a delivery van**
>
> The speedometer and fuel gauge are metrics: one number each, read at a glance. The warning light is an alarm: it stays dark until a number crosses a line. The driver's notebook is the log: it says what happened at which door. You look at the light first, then open the notebook.

The animation follows one bad morning from the queue to Maya's inbox. The message counts are made up for the story.

> **Interactive animation:** `t17-alarm-path`

#### When to Use It & How to Approach Problems with It

1. **"Tell me when users are hurt."** Alarm on what they feel: message age, error count, slow responses. A busy CPU alone may be harmless.
2. **"Something broke; why?"** Start at the metric graph to find the minute it began. Then query the logs for that time range only.
3. **"Why is there no data?"** Check the namespace, the exact dimensions, the Region and the period. An alarm period should not be shorter than the interval at which the metric arrives.
4. **"Why did nobody get the message?"** Check the alarm history, whether the state really changed, and whether the email subscription was confirmed.
5. **"Why is the bill high?"** Look for log groups with no retention, debug logging, and metrics with a dimension that takes thousands of values.

- **Strength — Already connected.** AWS services publish metrics without any code from you.
- **Strength — Alarms can act.** A state change can notify people or change capacity.
- **Weakness — Guest numbers need the agent.** Memory and disk space of a server do not arrive by default.
- **Weakness — Cost follows volume.** Chatty logs and detailed dimensions are easy to create and easy to miss.

> **Key idea**
>
> Metrics tell you **that** something is wrong, logs tell you **why**. Alarm on a few metrics that matter, and set retention on every log group.

> **Tip**
>
> Put the next step in the alarm description, such as a link to the page that says how to drain `scan-events`. The person woken at night needs it.

> **Warning**
>
> Never write passwords, tokens or personal data into logs. Anyone who can read the log group can read them.

> **Interview**
>
> "Your EC2 server is out of memory but CloudWatch shows nothing. Why?" Memory is not among the default EC2 metrics. Install the CloudWatch agent and give the instance role `CloudWatchAgentServerPolicy`.

### Questions

1. Which alarm should wake Maya when scans pile up

The `scan-ingest` function takes messages from `scan-events`. Kitepost wants a message when scans are late, meaning the oldest one is older than 60 seconds. It must not wake anyone for a single slow minute. These are the values of `ApproximateAgeOfOldestMessage` for 12 minutes:

```text
minute : 1  2   3  4  5   6    7    8    9  10  11  12
age (s): 5  8  95  6  7  70  130  190  250  40  30  10
```

#### 1. Alarm on the First Bad Minute **Wakes you for noise**

It looks safe to react at once: one period, one datapoint. Picture the line at 60 seconds and count every time the graph goes up through it. A spike of one minute is enough to page. The code is a simple model that assumes every minute has a value.

```javascript
// Approach: 1 of 1, page on every minute above the threshold.
const ages = [5, 8, 95, 6, 7, 70, 130, 190, 250, 40, 30, 10];

function pages(evaluationPeriods, datapointsToAlarm, threshold = 60) {
    let state = "OK";
    const minutes = [];
    ages.forEach((age, index) => {
        const window = ages.slice(Math.max(0, index + 1 - evaluationPeriods), index + 1);
        const breaching = window.filter((value) => value > threshold).length;
        const next = breaching >= datapointsToAlarm ? "ALARM" : "OK";
        if (next === "ALARM" && state === "OK") minutes.push(index + 1);
        state = next;
    });
    return minutes;
}

console.log(pages(1, 1));  // [ 3, 6 ]
console.log(pages(3, 3));  // [ 8 ]
console.log(pages(5, 3));  // [ 7 ]
// Trade-off: fastest to react, but the spike at minute 3 pages for nothing.
```

- **Tip:** `3 of 3` also ignores the spike, but it needs three bad minutes in a row. `3 of 5` still fires when a good minute sits between bad ones.

#### 2. Three of the Last Five **One page, real problem**

Look at the last five minutes and ask whether three were bad. The spike at minute 3 is one of five, so nothing happens. The real pile-up starts at minute 6. The alarm fires at minute 7, when minutes 3, 6 and 7 count as three of the last five. Missing data is `notBreaching`, because a queue that is asleep has no late scans.

```javascript
// Approach: 3 of 5 on the age of the oldest message, then tell an SNS topic.
import { SNSClient, CreateTopicCommand } from "@aws-sdk/client-sns";
import { CloudWatchClient, PutMetricAlarmCommand, DescribeAlarmsCommand } from "@aws-sdk/client-cloudwatch";

const sns = new SNSClient({});
const cloudwatch = new CloudWatchClient({});
const { TopicArn } = await sns.send(new CreateTopicCommand({ Name: "kitepost-alerts" }));

await cloudwatch.send(new PutMetricAlarmCommand({
    AlarmName: "scan-events-age",
    AlarmDescription: "Scans are late. Check scan-ingest errors and scan-events-dlq.",
    Namespace: "AWS/SQS",
    MetricName: "ApproximateAgeOfOldestMessage",
    Dimensions: [{ Name: "QueueName", Value: "scan-events" }],
    Statistic: "Maximum", Period: 60,
    EvaluationPeriods: 5, DatapointsToAlarm: 3,
    Threshold: 60, ComparisonOperator: "GreaterThanThreshold",
    TreatMissingData: "notBreaching",
    AlarmActions: [TopicArn], OKActions: [TopicArn],
}));

const { MetricAlarms } = await cloudwatch.send(
    new DescribeAlarmsCommand({ AlarmNames: ["scan-events-age"] }));
const [alarm] = MetricAlarms;
console.log(`${alarm.DatapointsToAlarm} of ${alarm.EvaluationPeriods}, ${alarm.TreatMissingData}`);
// 3 of 5, notBreaching
// Trade-off: a few minutes slower, far fewer false pages. Still within the 15-minute recovery target.
```

- **Tip:** if scanners should never be silent for 15 minutes, add an alarm on a `NumberOfMessagesSent` sum of 0. An age alarm cannot see scans that never arrive.

> **Interactive animation:** `t17-q-alarm`

2. Priya asks why the log bill keeps rising

The `scan-ingest` log group has no retention setting, and the function logs at debug level: about 5 KB per scan, 48 GB per 30 days.

#### 1. Keep Everything, Read It Later **Grows every month**

Nobody chose this; it is what the defaults do. Picture a shelf that gets 48 GB of new boxes each month and never loses one. The figures below are for raw bytes, so the storage part is an upper limit.

```javascript
// Approach: debug level, retention never expire. Month by month for one year.
const gbPerMonth = 320_000 * 5 * 30 / 1_000_000;
let storedGb = 0;
let total = 0;
for (let month = 1; month <= 12; month++) {
    storedGb += gbPerMonth;
    total += gbPerMonth * 0.50 + storedGb * 0.03;
}
console.log(gbPerMonth, storedGb);  // 48 576
console.log((storedGb * 0.03).toFixed(2));  // 17.28
console.log(total.toFixed(2));  // 400.32
// Cost: up to $400 in year one, and the storage line is still climbing.
```

#### 2. Log Less and Set Retention **Under a tenth**

Two different fixes for two different lines of the bill. Logging at info level, about 0.5 KB per scan, cuts ingestion. A 30-day retention stops storage from growing. Do both.

```javascript
// Approach: info level and 30 days retention, same year.
const gbPerMonth = 320_000 * 0.5 * 30 / 1_000_000;
const storedGb = gbPerMonth;
const monthly = gbPerMonth * 0.50 + storedGb * 0.03;
console.log(gbPerMonth);  // 4.8
console.log(monthly.toFixed(2));  // 2.54
console.log((monthly * 12).toFixed(2));  // 30.53
// Cost: about $31 a year, but older lines are gone. Export first what you must keep.
```

- **Tip:** set the retention in the template that creates the function, so a new group never starts at "never expire".

> **Interactive animation:** `t17-q-bill`

3. Count scans per merchant without a surprise bill

Priya wants a graph of scans. Tomas proposes one custom metric with two dimensions: merchant and depot. Kitepost has 1,800 merchants and 3 depots.

#### 1. A Dimension per Merchant **5,400 metrics**

Ask how many different value combinations can occur, because each one is billed as a metric. Here it is 1,800 × 3. The figure is the most it can be: every pair sends data in every hour of the month.

```javascript
// Approach: dimensions Merchant and Depot.
const metrics = 1_800 * 3;
const billed = metrics - 10;
console.log(metrics);  // 5400
console.log((billed * 0.30).toFixed(2));  // 1617.00
// Cost: up to about $1,617 a month for one graph.
```

A `parcelId` dimension would be far worse: 40,000 new values every day.

#### 2. A Few Dimensions, Ids in the Logs **3 metrics**

Keep dimensions to values you can count on one hand: the depot. Put the merchant id and parcel id in the log line. When Priya asks about Oakline Ceramics, a Logs Insights query answers it.

```javascript
// Approach: metric per depot, merchantId stays inside the log line.
const scan = { level: "INFO", depotId: "DEP-CMH", merchantId: "M-1042", parcelId: "KP-7F3K9Q" };
const metric = { name: "ScansStored", dimensions: { Depot: scan.depotId }, value: 1 };

console.log(Object.keys(metric.dimensions).join(","));  // Depot
console.log(JSON.stringify(scan));
// {"level":"INFO","depotId":"DEP-CMH","merchantId":"M-1042","parcelId":"KP-7F3K9Q"}
console.log((4.8 * 0.005).toFixed(3));  // 0.024
// Cost: 3 metrics fit in the free 10; a query over a month of 4.8 GB costs about $0.02.
// Trade-off: no ready-made graph per merchant; each question is a query.
```

CloudWatch can also build metrics out of log lines for you. That is the embedded metric format, taught in [topic 64](#64-observability).

---

<a id="18-costs-support"></a>

## 18. Costs, the Free Tier and Support

### Theory

- **Data in from the internet** `$0` <!-- great -->
- **Free data out each month** `100 GB` <!-- good -->
- **Credits for a new customer** `up to $200` <!-- good -->
- **Cheapest plan with engineers** `$29/month minimum` <!-- ok -->

AWS is **pay as you go**: it measures what you use, then multiplies each measurement by a unit price. Nobody sends you a quote first. So you need to know what is measured, how to read the result, and how to hear early that it is growing.

1. **Four meters run.** Time, storage, requests and data transfer.
2. **Idle is not free.** A server, a database or a NAT gateway bills for every hour it exists, busy or not.
3. **Data in is free, data out and across mostly is not.** The direction of a byte decides its price.
4. **Alerts do not stop spending.** A budget tells you; you still have to act.
5. **Delete what you no longer need.** Leftovers keep billing until someone removes them.

#### The Four Things AWS Bills

A meter is one thing AWS counts. Almost every line on a bill belongs to one of these.

1. **Time.** Something exists for some hours. An `m7g.large` server costs $0.0816 an hour. Lambda counts a finer version: memory used multiplied by running time, in GB-seconds.
2. **Storage.** Gigabytes kept for a month (GB-month). S3 Standard starts at $0.023 per GB-month. Half a month of 100 GB counts as about 50 GB-months.
3. **Requests.** Each call you make. An HTTP API costs $1.00 per million requests.
4. **Data transfer.** Gigabytes that move from one place to another.

```text
One proof-of-delivery photo of KP-7F3K9Q (400 KB)
Requests : 1 PUT into S3                     $0.000005
Storage  : 0.0004 GB kept for one month      about $0.0000092
Transfer : uploaded from the driver's phone  $0 (data in is free)
```

> **Diagram:** `t18-four-meters` — One Service Call Can Turn Several Meters. A server, a bucket, an API and the network each show the unit AWS counts and one real price.

#### Data Transfer: In Is Free, Out and Across Are Not

Prices below are for `us-east-1`.

1. **Internet to AWS:** free.
2. **AWS to the internet:** the first 100 GB a month is free, counted over all services and Regions together. After that, $0.09 per GB for the first 10 TB, with lower steps above.
3. **Between Availability Zones** of one Region: $0.01 per GB, charged on both ends. So 1 GB sent from a server in `us-east-1a` to one in `us-east-1b` costs $0.02. Some services do not charge for this; check the service's price page.
4. **Between Regions:** the sending Region pays. `us-east-1` to `us-west-2` is $0.02 per GB.
5. **Public addresses change the price.** Traffic between two of your servers through public or Elastic IP addresses is billed, even when a private path would be cheaper.
6. **Through a NAT gateway:** $0.045 per GB processed, on top of any transfer charge. A NAT gateway lets private servers reach outwards, see [topic 8](#8-vpc-basics).
7. **AWS origin to CloudFront:** free. You pay for the leg from CloudFront to the viewer.

> **Diagram:** `t18-transfer-map` — Direction Decides the Price of a Byte. Internet, two Availability Zones of us-east-1 and us-west-2, with the price per GB on each arrow.

#### Reading Kitepost's Monthly Bill

The **Bills** page shows one month. While the month runs it says `Pending`, which is an estimate from usage counted so far. After it closes it says `Issued`, and that is the invoice. Lines are grouped by service, and each has a **usage type** that names the meter.

```text
NatGateway-Hours            hours a NAT gateway existed
PublicIPv4:InUseAddress     hours of public IPv4 addresses in use
DataTransfer-Regional-Bytes GB between Availability Zones
TimedStorage-ByteHrs        CloudWatch log storage
(most carry a Region prefix, such as USE1-)
```

You can also estimate a bill before it arrives. The sizes below are assumptions for a normal month of 30 days, once the system has run long enough to reach its full size. Prices are list prices with no Free Tier or credits, except the 100 GB of free data out. Hourly items use 730 hours.

1. **Portal:** 3 `m7g.large` servers with 30 GB disks, a load balancer, a `db.m7g.large` Multi-AZ PostgreSQL database with 100 GB.
2. **Network:** 3 NAT gateways and 6 public IPv4 addresses (assumed: one of each kind per Availability Zone).
3. **Scans and tracking:** 9.6 million scan events and 14.4 million lookups a month; 15.36 million Lambda calls using 240,000 GB-seconds (see [topic 14](#14-lambda)).
4. **Traffic:** 300 GB out to the internet, 200 GB between zones, 100 GB through NAT, 100 GB of logs.
5. **Files:** 1.2 million photos and 1.2 million labels a month. After 30 days a lifecycle rule moves photos to Glacier Instant Retrieval (IR), a cheaper class.

```javascript
const items = [
    // [meter, what it is, quantity, unit price in USD]
    ["time", "3 portal servers, m7g.large", 3 * 730, 0.0816],
    ["time", "db.m7g.large database, Multi-AZ", 730, 0.337],
    ["time", "3 NAT gateways", 3 * 730, 0.045],
    ["time", "6 public IPv4 addresses", 6 * 730, 0.005],
    ["time", "load balancer: hours + 1 LCU", 730, 0.0225 + 0.008],
    ["time", "Lambda GB-seconds", 240000, 0.0000166667],
    ["storage", "server disks, 90 GB gp3", 90, 0.08],
    ["storage", "database disk, 100 GB", 100, 0.23],
    ["storage", "photos, Standard 480 GB", 480, 0.023],
    ["storage", "photos, Glacier IR 8,160 GB", 8160, 0.004],
    ["storage", "labels, 216 GB", 216, 0.023],
    ["storage", "DynamoDB, 7.9 GB", 7.9, 0.25],
    ["storage", "logs, 100 GB", 100, 0.03],
    ["requests", "HTTP API, million", 24, 1.0],
    ["requests", "Lambda, million", 15.36, 0.2],
    ["requests", "SQS, million", 28.8, 0.4],
    ["requests", "DynamoDB writes, million units", 28.8, 0.625],
    ["requests", "DynamoDB reads, million units", 14.4, 0.125],
    ["requests", "photo uploads, thousand", 1200, 0.005],
    ["requests", "photo moves to IR, thousand", 1200, 0.02],
    ["requests", "label uploads, thousand", 1200, 0.005],
    ["data", "log ingestion, GB", 100, 0.5],
    ["data", "internet out, 300 GB - 100 free", 200, 0.09],
    ["data", "between zones, 200 GB x 2 ends", 400, 0.01],
    ["data", "NAT processing, GB", 100, 0.045],
    ["other", "1 KMS key, 1 secret, 1 DNS zone", 1, 1.0 + 0.4 + 0.5],
];
const totals = {};
let sum = 0;
for (const [meter, name, quantity, price] of items) {
    const cost = quantity * price;
    totals[meter] = (totals[meter] ?? 0) + cost;
    sum += cost;
    console.log(`${meter.padEnd(9)}${name.padEnd(33)}${cost.toFixed(2).padStart(7)}`);
}
// time     3 portal servers, m7g.large       178.70
// time     db.m7g.large database, Multi-AZ   246.01
// time     3 NAT gateways                     98.55
// time     6 public IPv4 addresses            21.90
// time     load balancer: hours + 1 LCU       22.27
// time     Lambda GB-seconds                   4.00
// storage  server disks, 90 GB gp3             7.20
// storage  database disk, 100 GB              23.00
// storage  photos, Standard 480 GB            11.04
// storage  photos, Glacier IR 8,160 GB        32.64
// storage  labels, 216 GB                      4.97
// storage  DynamoDB, 7.9 GB                    1.98
// storage  logs, 100 GB                        3.00
// requests HTTP API, million                  24.00
// requests Lambda, million                     3.07
// requests SQS, million                       11.52
// requests DynamoDB writes, million units     18.00
// requests DynamoDB reads, million units       1.80
// requests photo uploads, thousand             6.00
// requests photo moves to IR, thousand        24.00
// requests label uploads, thousand             6.00
// data     log ingestion, GB                  50.00
// data     internet out, 300 GB - 100 free    18.00
// data     between zones, 200 GB x 2 ends      4.00
// data     NAT processing, GB                  4.50
// other    1 KMS key, 1 secret, 1 DNS zone     1.90
for (const [meter, cost] of Object.entries(totals)) console.log(`${meter}: ${cost.toFixed(2)}`);
console.log(`total: ${sum.toFixed(2)}`);
// time: 571.43
// storage: 83.82
// requests: 94.39
// data: 76.50
// other: 1.90
// total: 828.04
```

The total is **about $828 a month**. Time is $571.43 of it, about 69%. Those charges are the same on a quiet night as at noon.

> **Diagram:** `t18-bill-bars` — Most of Kitepost's Bill Is Charged by the Hour. Five meters drawn to scale, then the four largest single lines.

The estimate leaves out CloudFront, alarms, the route planner, the other accounts and tax. The photo lines are for a full bucket: photos are kept 18 months, so it grows to 8,640 GB and then levels off. With the lifecycle rule photos cost $73.68 a month, and with everything in S3 Standard $204.72. See [topic 11](#11-s3) and [topic 44](#44-s3-data-management).

#### The Free Tier Today

The Free Tier changed in July 2025. Older pages say "12 months free"; that applies only to accounts created before 15 July 2025.

1. **Credits.** A new customer gets $100 at sign-up and can earn up to $100 more, $20 per activity, such as creating a cost budget or a DynamoDB table.
2. **Free account plan.** No charges. It ends after 6 months or when the credits are used up, whichever comes first. Then the account closes. AWS keeps the content for 90 days, and upgrading in that time restores it.
3. **Paid account plan.** All services, pay as you go. Credits are used first and the account does not close when they run out.
4. **Always free.** More than 30 services give a monthly allowance on both plans, for example 1 million Lambda requests with 400,000 GB-seconds, 1 million SQS requests, 25 GB of DynamoDB storage and 100 GB of data out.
5. **Limits of the free plan.** Services that could use up the credits quickly are blocked, such as Savings Plans. Joining AWS Organizations upgrades the account to Paid.
6. **Warnings.** AWS can email you when a service passes 85% of its free allowance. A "zero spend budget" template warns you about the first charge.

AWS also began a second sign-up path in 2026, built around "projects". On its Paid plan you can set a monthly **spend limit**, from $20, that pauses the project when it is reached. The classic account used in this course has no such stop. Accounts are covered in [topic 3](#3-accounts-root-console).

> **Diagram:** `t18-free-plans` — The Free Plan Ends, the Paid Plan Continues. Two panels: what starts each plan, what it allows and what happens when credits run out.

#### Seeing and Capping Spend: Calculator, Budgets, Cost Explorer and Tags

1. **AWS Pricing Calculator** (`calculator.aws`): free, needs no account, saves a link to your estimate, excludes tax. Use it *before* you build.
2. **Cost Explorer:** charts of what you spent, by service, account, Region, usage type or tag. The console is free; each API request costs $0.01. It holds the current month and the previous 13, refreshed at least once a day.
3. **AWS Budgets:** a number you expect, plus alerts when actual or forecast spend crosses a share of it. Budget data updates up to three times a day, typically 8–12 hours apart.
4. **Cost Anomaly Detection:** set up automatically with Cost Explorer. By default it writes a daily summary when something unusual is both over $100 and 40% above the expected spend.
5. **Cost allocation tags:** a tag is a key and a value on a resource. To group the bill by a tag key you must **activate** it in the management account (for Kitepost, `111111111111`).

Activation is not instant. A new key can take 24 hours to appear and 24 more to take effect. It does not reach back in time unless you ask for a backfill (at most 12 months), and no backfill can tag usage from before the resource had the tag. Keys are case sensitive: `Project` and `project` are two keys.

```bash
volumeId=$(aws ec2 create-volume --availability-zone us-east-1a --size 30 --volume-type gp3 \
  --query VolumeId --output text)
aws ec2 create-tags --resources "$volumeId" \
  --tags Key=project,Value=kitepost Key=env,Value=prod Key=owner,Value=maya
aws ec2 describe-tags --filters Name=resource-id,Values="$volumeId" \
  --query 'Tags[].[Key,Value]' --output text
# project  kitepost
# env  prod
# owner  maya
```

> **Diagram:** `t18-alert-lag` — An Alert Arrives Hours After the Money Is Spent. Usage, billing data, budget check and email on one path, with the delay written under it.

#### The Classic Bill Shocks

Each of these bills quietly. Figures are list prices for 730 hours.

1. **Idle NAT gateway:** $32.85 a month before any data, plus $3.65 for its public address.
2. **Public IPv4 address:** $3.65 a month each, attached or not. "Elastic IPs are free while attached" is no longer true.
3. **Unattached EBS volume:** a 500 GB `gp3` disk is $40 a month. A volume can survive the server it belonged to, see [topic 7](#7-ebs).
4. **Old snapshots:** $0.05 per GB-month. Deleting a volume does not delete them.
5. **Logs:** CloudWatch Logs keeps data forever by default. Ingestion is $0.50 per GB and storage $0.03 per GB-month, see [topic 17](#17-cloudwatch).
6. **Cross-AZ chatter:** 1 TB (1,024 GB) a month between zones is $20.48.
7. **Forgotten Regions and accounts:** the console shows one Region at a time. A closed account can still be billed for commitments such as Savings Plans.
8. **Stopped is not deleted:** a stopped server still pays for its disks and any Elastic IP.

The first move is always the same: group Cost Explorer by service, then by usage type, and find the line that grew. Deeper savings work is in [topic 69](#69-cost-optimisation). Discounts for steady use (Savings Plans and Spot) are in [topic 35](#35-buying-compute).

#### Support Plans, Trusted Advisor and AWS Health

1. **Basic:** every account, no extra cost. Account and billing questions, quota increases, forums and documentation. **No technical support cases.**
2. **Business Support+:** engineers by phone, web and chat at any hour, under 30 minutes for a business-critical system down. $29 a month minimum per account.
3. **Enterprise Support:** adds a named Technical Account Manager and a 15-minute critical response. $5,000 a month minimum.
4. **Unified Operations:** a designated team and a 5-minute critical response. Priced by requirement.
5. **Ending on 1 January 2027:** Developer, Business and Enterprise On-Ramp (they stay in GovCloud). Older material still lists them.

**Trusted Advisor** checks your account and recommends changes to cost, performance, security, fault tolerance, service limits and operations. Basic gets all service-limit checks and a few security ones, such as MFA on the root user. All checks need Business Support+ or higher. The **AWS Health Dashboard**, free to everyone, shows AWS-side events and planned changes that affect your account.

> **Diagram:** `t18-support-plans` — Pay More to Get a Person Sooner. Four plans as steps, with monthly minimum and response time for a business-critical outage.

> **Analogy** 🏠
>
> **Picture it — the meters in a rented flat**
>
> The flat has several meters. The rent runs every hour whether you are home or not (time). The storage cage in the cellar costs by size (storage). Each parcel you send costs a stamp (requests). Water costs you as it leaves the tap, while rain that falls in costs nothing (data out and data in). A note from the bank that you have spent a lot does not turn off the tap.

> **Interactive animation:** `t18-one-parcel`

#### When to Use It & How to Approach Problems with It

1. **Planning something new?** List its four meters, multiply by real volumes, then check the Pricing Calculator.
2. **New account?** Set a budget with a forecast alert, turn on Cost Explorer, agree on the tags `project`, `env` and `owner`, and activate them.
3. **"Why is the bill higher?"** Cost Explorer by service, then by usage type, then by tag or account. Daily view shows when it started.
4. **After a test?** Look for leftovers that bill by the hour or by the gigabyte.
5. **Need a person from AWS?** Choose the support plan before the outage, not during it.

- **Strength — No up-front purchase.** You can try an idea for a few dollars and delete it.
- **Strength — Every line has a meter.** A surprising number can be traced to a usage type.
- **Weakness — Nothing stops by itself.** A classic account keeps billing until you remove the resource.
- **Weakness — The figures lag.** Budgets and Cost Explorer are hours behind the real usage.

> **Key idea**
>
> Ask four questions of any design: what runs by the hour, what is stored, what is called, and where the bytes go.

> **Tip**
>
> Put `project`, `env` and `owner` tags on resources from the first day. Untagged usage cannot be sorted out later.

> **Warning**
>
> A budget is not a spending cap. It sends an alert, and can run an action you set up, but the data is hours old and other spending goes on.

> **Interview**
>
> "Is inbound data free? Is cross-AZ traffic free?" Inbound from the internet is free. Traffic between Availability Zones is charged in each direction, except where a service says otherwise. Between Regions the sender pays.

### Questions

1. A private server reads 2,000 GB of photos from S3 each month. What does that path cost?

It is a nightly job. It runs on a server with no public address. Its subnet sends everything outward through an existing NAT gateway.

#### 1. Leave It on the NAT Gateway **$90 a month extra**

Follow the bytes: server, NAT gateway, S3. The NAT gateway charges $0.045 for every GB it processes, by day and by night. Nothing is broken, so nobody looks.

```javascript
// Approach: keep the default route and price the gigabytes.
const gigabytes = 2000;
const natProcessing = gigabytes * 0.045;
console.log(natProcessing.toFixed(2));
// 90.00
console.log((natProcessing * 12).toFixed(2));
// 1080.00
// Trade-off: no change to make, but the cost grows with every photo read.
```

#### 2. Add a Gateway Endpoint for S3 **No processing charge**

A **gateway endpoint** is an entry in a route table that sends S3 traffic straight to S3 inside the AWS network. It has no hourly and no per-GB charge, and exists for S3 and DynamoDB only. Picture a second door that only leads to S3.

```bash
# Approach: create a gateway endpoint and attach it to the private route table.
vpcId=$(aws ec2 create-vpc --cidr-block 10.20.0.0/16 --query Vpc.VpcId --output text)
routeTableId=$(aws ec2 create-route-table --vpc-id "$vpcId" --query RouteTable.RouteTableId --output text)
aws ec2 create-vpc-endpoint --vpc-id "$vpcId" --service-name com.amazonaws.us-east-1.s3 \
  --vpc-endpoint-type Gateway --route-table-ids "$routeTableId" \
  --query 'VpcEndpoint.[VpcEndpointType,ServiceName]' --output text
# Gateway  com.amazonaws.us-east-1.s3
# Trade-off: S3 requests cost the same. A bucket policy that allows only the NAT address must change.
```

- **Tip:** the NAT gateway may still be needed for other traffic, so its hourly charge can stay. More on endpoints in [topic 28](#28-vpc-endpoints).

> **Interactive animation:** `t18-q-endpoint`

2. The load test in kitepost-dev is over and the servers are terminated. Why is the account still being billed?

The test used one NAT gateway, a second Elastic IP that was never attached, a 500 GB data volume and a log group.

#### 1. Terminate the Servers and Stop There **Leaves $80 a month**

It feels finished, because the server list is empty. But the servers were only one kind of resource. The NAT gateway, the addresses, the detached volume and the logs have their own meters.

#### 2. Sweep Every Billable Leftover **Finds all of them**

Ask one question per meter: what exists by the hour, and what still holds gigabytes? A volume with status `available` is attached to nothing. A log group without a retention setting is kept forever.

```javascript
// Approach: ask the API for each kind of resource that bills while nobody uses it.
import { EC2Client, CreateVpcCommand, CreateSubnetCommand, AllocateAddressCommand, CreateNatGatewayCommand,
    CreateVolumeCommand, DescribeVolumesCommand, DescribeAddressesCommand,
    DescribeNatGatewaysCommand } from "@aws-sdk/client-ec2";
import { CloudWatchLogsClient, CreateLogGroupCommand,
    DescribeLogGroupsCommand } from "@aws-sdk/client-cloudwatch-logs";
const ec2 = new EC2Client({});
const logs = new CloudWatchLogsClient({});

// Set-up: what a finished load test left behind in kitepost-dev.
const { Vpc } = await ec2.send(new CreateVpcCommand({ CidrBlock: "10.30.0.0/16" }));
const { Subnet } = await ec2.send(new CreateSubnetCommand({ VpcId: Vpc.VpcId, CidrBlock: "10.30.0.0/24" }));
const natAddress = await ec2.send(new AllocateAddressCommand({ Domain: "vpc" }));
await ec2.send(new CreateNatGatewayCommand(
    { SubnetId: Subnet.SubnetId, AllocationId: natAddress.AllocationId }));
await ec2.send(new AllocateAddressCommand({ Domain: "vpc" }));
await ec2.send(new CreateVolumeCommand({ AvailabilityZone: "us-east-1a", Size: 500, VolumeType: "gp3" }));
await logs.send(new CreateLogGroupCommand({ logGroupName: "/kitepost/dev/load-test" }));

// The hunt.
const findings = [];
const { NatGateways } = await ec2.send(new DescribeNatGatewaysCommand({}));
for (const gateway of NatGateways.filter((item) => item.State === "available")) {
    findings.push(["NAT gateway with its address", (0.045 + 0.005) * 730]);
}
const { Volumes } = await ec2.send(new DescribeVolumesCommand(
    { Filters: [{ Name: "status", Values: ["available"] }] }));
for (const volume of Volumes) findings.push([`unattached ${volume.Size} GB volume`, volume.Size * 0.08]);
const { Addresses } = await ec2.send(new DescribeAddressesCommand({}));
const natIds = NatGateways.flatMap(
    (item) => item.NatGatewayAddresses.map((entry) => entry.AllocationId));
const idle = Addresses.filter((item) => !item.AssociationId && !natIds.includes(item.AllocationId));
for (const address of idle) {
    findings.push(["idle Elastic IP", 0.005 * 730]);
}
for (const [name, cost] of findings) console.log(`${name}: $${cost.toFixed(2)} a month`);
console.log(`total: $${findings.reduce((sum, finding) => sum + finding[1], 0).toFixed(2)} a month`);
const { logGroups } = await logs.send(new DescribeLogGroupsCommand({}));
for (const group of logGroups.filter((item) => !item.retentionInDays)) {
    console.log(`${group.logGroupName}: kept forever`);
}
// NAT gateway with its address: $36.50 a month
// unattached 500 GB volume: $40.00 a month
// idle Elastic IP: $3.65 a month
// total: $80.15 a month
// /kitepost/dev/load-test: kept forever
// Trade-off: the script only reports. A person checks each finding before anything is deleted.
```

- **Tip:** repeat the check in every Region you use. Give log groups a retention time with `aws logs put-retention-policy`.

> **Interactive animation:** `t18-q-leftovers`

3. Daily spend jumps on day 11. When does a $900 monthly budget tell Priya?

Priya's budget is $900 a month, a little above the normal $828 or so. A normal day costs about $28. On day 11 a debug log is left on, and daily spend jumps to $53. Without the mistake a 30-day month ends near $840. With it, the month ends at $1,340.

#### 1. One Alert at 100 Percent **Too late: day 22**

An actual-spend alert fires only after the money is gone. Picture a fuel light that turns on when the tank is empty. On day 22 there are still eight days of extra spending ahead.

```javascript
// Approach: add up daily spend and see when it passes the budget.
let spent = 0;
let alertDay = 0;
for (let day = 1; day <= 30; day += 1) {
    spent += day <= 10 ? 28 : 53;
    if (spent > 900 && alertDay === 0) alertDay = day;
}
console.log(`alert on day ${alertDay}, month ends at $${spent}`);
// alert on day 22, month ends at $1340
// Trade-off: no false alarms, and no time left to react.
```

#### 2. Forecast Alert Plus an Early Actual Alert **Early: days ahead**

A **forecast** alert compares the expected month-end total with the budget, so it can fire soon after the daily rate jumps. Add an actual alert at 80% ($720) as a backstop. A normal month passes $720 around day 26, so read that one as a reminder and the forecast as the warning. A forecast needs about 5 weeks of history, so a new account has only the actual alerts at first.

```bash
# Approach: one budget, a forecast alert and an actual alert at 80 percent.
cat > budget.json <<'JSON'
{ "BudgetName": "monthly-cost", "BudgetType": "COST", "TimeUnit": "MONTHLY",
  "BudgetLimit": { "Amount": "900", "Unit": "USD" } }
JSON
cat > alerts.json <<'JSON'
[ { "Notification": { "NotificationType": "ACTUAL", "ComparisonOperator": "GREATER_THAN",
      "Threshold": 80, "ThresholdType": "PERCENTAGE" },
    "Subscribers": [ { "SubscriptionType": "EMAIL", "Address": "priya@kitepost.example" } ] },
  { "Notification": { "NotificationType": "FORECASTED", "ComparisonOperator": "GREATER_THAN",
      "Threshold": 100, "ThresholdType": "PERCENTAGE" },
    "Subscribers": [ { "SubscriptionType": "EMAIL", "Address": "maya@kitepost.example" } ] } ]
JSON
aws budgets create-budget --account-id 123456789012 --budget file://budget.json \
  --notifications-with-subscribers file://alerts.json
aws budgets describe-budgets --account-id 123456789012 \
  --query 'Budgets[0].[BudgetName,BudgetLimit.Amount,TimeUnit]' --output text
aws budgets describe-notifications-for-budget --account-id 123456789012 --budget-name monthly-cost \
  --query 'Notifications[].[NotificationType,Threshold]' --output text
# monthly-cost  900  MONTHLY
# ACTUAL  80
# FORECASTED  100
# Trade-off: a forecast can be wrong, and both alerts still arrive hours after the usage.
```

- **Tip:** an actual alert fires once per budget period. For an unusual jump in one service, keep Cost Anomaly Detection on as well.

> **Interactive animation:** `t18-q-budget`
