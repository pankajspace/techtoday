/* ==========================================================================
   TechToday - AWS Crash Course Animations
   Registers onto window.COURSE_VIZ_PLUGINS before aws-study.js mounts them.
   ========================================================================== */

window.COURSE_VIZ_PLUGINS = window.COURSE_VIZ_PLUGINS || [];

window.COURSE_VIZ_PLUGINS.push((api) => {
    const { VIZ, cellsHTML, barsHTML, chipsHTML, rowHTML } = api;

    const reg = (key, title, legend, steps) => {
        VIZ[key] = {
            title,
            legend,
            build() {
                return steps.map(([stage, note]) => ({ stage, note }));
            },
        };
    };

    const chips = (pairs) => {
        const items = pairs.map((p) => p[0]);
        const marks = {};
        pairs.forEach((p, i) => { if (p[1]) marks[i] = p[1]; });
        return chipsHTML(items, marks);
    };

    const flow = (label, items, activeIdx, doneBefore = true, errIdx = -1) =>
        rowHTML(label, items.map((t, i) => {
            let c = "";
            if (i === errIdx) c = "is-out";
            else if (i === activeIdx) c = "is-act";
            else if (doneBefore && i < activeIdx) c = "is-done";
            return { t, c };
        }));

    /* 1. Signed API Call */
    reg("c01-signed-call", "Anatomy of a SigV4-Signed AWS API Request (CreateQueue)", [
        ["lg-act", "active step"], ["lg-done", "completed"], ["lg-cmp", "verified"]
    ], [
        [flow("Step 1/6", ["CLI/SDK Call", "Build HTTP", "Sign SigV4", "HTTPS Endpoint", "IAM Check", "200 OK"], 0),
         "Tomas runs <code>CreateQueueCommand({ QueueName: 'scan-events' })</code> from Node.js SDK v3."],
        [flow("Step 2/6", ["CLI/SDK Call", "Build HTTP", "Sign SigV4", "HTTPS Endpoint", "IAM Check", "200 OK"], 1),
         "The SDK serialises the request into a POST to <code>sqs.us-east-1.amazonaws.com</code>."],
        [flow("Step 3/6", ["CLI/SDK Call", "Build HTTP", "Sign SigV4", "HTTPS Endpoint", "IAM Check", "200 OK"], 2),
         "The SDK signs headers with HMAC-SHA256 scoped to date, <code>us-east-1</code>, and <code>sqs</code>—the secret key is never sent."],
        [flow("Step 4/6", ["CLI/SDK Call", "Build HTTP", "Sign SigV4", "HTTPS Endpoint", "IAM Check", "200 OK"], 3),
         "AWS receives the HTTPS request, checks the 5-minute clock window, and recomputes the signature."],
        [flow("Step 5/6", ["CLI/SDK Call", "Build HTTP", "Sign SigV4", "HTTPS Endpoint", "IAM Check", "200 OK"], 4),
         "IAM evaluates policies for the caller's role to confirm <code>sqs:CreateQueue</code> is allowed."],
        [flow("Step 6/6", ["CLI/SDK Call", "Build HTTP", "Sign SigV4", "HTTPS Endpoint", "IAM Check", "200 OK"], 5),
         "<b>Conclusion.</b> Every Console click, CLI command, SDK call, and IaC deploy executes the exact same SigV4-signed HTTPS API flow."],
    ]);

    /* 2. Multi-AZ Failover */
    reg("c02-az-failover", "Surviving an Availability Zone Outage in us-east-1", [
        ["lg-done", "healthy"], ["lg-act", "rerouting"], ["lg-out", "failed AZ"]
    ], [
        [chips([["ALB", "is-done"], ["AZ-a Portal", "is-done"], ["AZ-b Portal", "is-done"], ["RDS Primary (AZ-a)", "is-done"], ["RDS Standby (AZ-b)", "is-cmp"]]),
         "Normal state: ALB splits traffic across <code>AZ-a</code> and <code>AZ-b</code>; RDS writes synchronously to the standby."],
        [chips([["ALB", "is-act"], ["AZ-a Power Cut", "is-out"], ["AZ-b Portal", "is-done"], ["RDS Primary (LOST)", "is-out"], ["RDS Standby (AZ-b)", "is-cmp"]]),
         "A power event takes down <code>AZ-a</code> completely—both the portal server and RDS primary go unreachable."],
        [chips([["ALB Detects 500/Timeout", "is-act"], ["AZ-a Drained", "is-out"], ["AZ-b Portal 100%", "is-act"], ["RDS Failover Starts", "is-act"], ["RDS Standby (AZ-b)", "is-act"]]),
         "ALB marks <code>AZ-a</code> targets unhealthy and shifts 100% of HTTP traffic to healthy <code>AZ-b</code> instances."],
        [chips([["ALB -> AZ-b Only", "is-done"], ["AZ-a Down", "is-out"], ["AZ-b Portal", "is-done"], ["DNS Flips Endpoint", "is-act"], ["AZ-b Promoted Primary", "is-done"]]),
         "RDS automatically promotes the synchronous <code>AZ-b</code> standby and updates the DB DNS CNAME in ~60-120 seconds."],
        [chips([["ALB -> AZ-b + AZ-c", "is-done"], ["AZ-a Down", "is-out"], ["ASG Launches in AZ-c", "is-act"], ["RDS Primary (AZ-b)", "is-done"], ["New Standby (AZ-c)", "is-act"]]),
         "The Auto Scaling Group launches replacement portal servers in healthy zones while RDS builds a fresh standby."],
        [chips([["ALB Healthy", "is-done"], ["AZ-b Portal", "is-done"], ["AZ-c Portal", "is-done"], ["RDS Primary (AZ-b)", "is-done"], ["RDS Standby (AZ-c)", "is-done"]]),
         "<b>Conclusion.</b> Spreading compute and databases across 2+ AZs lets Kitepost survive a full data-centre outage automatically."],
    ]);

    /* 3. SDK Credential Chain */
    reg("c03-credential-chain", "AWS SDK v3 Default Credential Provider Chain on EC2", [
        ["lg-act", "checking"], ["lg-out", "not set"], ["lg-done", "credentials found"]
    ], [
        [flow("Check 1", ["Env Vars", "SSO / Profile", "ECS Task Role", "EC2 IMDSv2 Role"], 0),
         "SDK checks <code>AWS_ACCESS_KEY_ID</code> and <code>AWS_SECRET_ACCESS_KEY</code> environment variables first."],
        [flow("Check 2", ["Env Vars (empty)", "SSO / Profile", "ECS Task Role", "EC2 IMDSv2 Role"], 1, false, 0),
         "No env vars found (good practice on EC2!). SDK checks <code>~/.aws/credentials</code> and SSO profiles."],
        [flow("Check 3", ["Env Vars (empty)", "Profile (none)", "ECS Task Role", "EC2 IMDSv2 Role"], 2, false, 1),
         "No local profile on the server. SDK checks the ECS container credentials URI."],
        [flow("Check 4", ["Env Vars (empty)", "Profile (none)", "ECS (none)", "EC2 IMDSv2 Role"], 3, false, 2),
         "SDK requests a session token from <code>169.254.169.254</code> (IMDSv2) for the attached Instance Profile."],
        [chips([["IMDSv2 Token", "is-done"], ["kitepost-portal-role", "is-act"], ["ASIA... Temp Key", "is-act"], ["Auto-Refresh", "is-cmp"]]),
         "STS returns short-lived temporary credentials scoped strictly to <code>kitepost-portal-role</code>."],
        [chips([["Zero Static Keys", "is-done"], ["Temp Creds Active", "is-done"], ["S3 PutObject 200", "is-done"]]),
         "<b>Conclusion.</b> Relying on the default credential chain + IAM Roles eliminates hardcoded keys in code and <code>.env</code> files."],
    ]);

    /* 4. VPC Packet Routing */
    reg("c04-packet-routing", "Outbound HTTPS From Private Subnet via NAT Gateway", [
        ["lg-act", "packet here"], ["lg-done", "hop passed"], ["lg-cmp", "route table"]
    ], [
        [flow("Hop 1/6", ["Private EC2", "Private RT", "NAT GW (Public)", "Public RT", "IGW", "npm Registry"], 0),
         "Kitepost app at <code>10.0.10.15</code> sends an outbound HTTPS request to <code>registry.npmjs.org</code>."],
        [flow("Hop 2/6", ["Private EC2", "0.0.0.0/0 -> NAT", "NAT GW (Public)", "Public RT", "IGW", "npm Registry"], 1),
         "Private subnet route table finds no local <code>10.0.0.0/16</code> match and routes <code>0.0.0.0/0</code> to the NAT Gateway."],
        [flow("Hop 3/6", ["Private EC2", "Private RT", "SNAT -> Elastic IP", "Public RT", "IGW", "npm Registry"], 2),
         "NAT Gateway in the public subnet translates source IP <code>10.0.10.15</code> to its Elastic IP."],
        [flow("Hop 4/6", ["Private EC2", "Private RT", "NAT GW (Public)", "0.0.0.0/0 -> IGW", "IGW", "npm Registry"], 3),
         "Public subnet route table forwards internet-bound traffic to the Internet Gateway (IGW)."],
        [flow("Hop 5/6", ["Private EC2", "Private RT", "NAT GW (Public)", "Public RT", "IGW Outbound", "npm Registry"], 4),
         "IGW sends the packet onto the internet; unsolicited inbound packets from the internet are dropped by NAT."],
        [flow("Hop 6/6", ["Private EC2", "Private RT", "NAT GW (Public)", "Public RT", "IGW", "200 OK Reply"], 5),
         "<b>Conclusion.</b> NAT Gateway lets private servers reach out safely without ever exposing a public IP on the server itself."],
    ]);

    /* 5. SG vs NACL Evaluation */
    reg("c05-sg-nacl-eval", "Request & Reply Through Stateful SG vs Stateless NACL", [
        ["lg-act", "evaluating"], ["lg-done", "allowed"], ["lg-out", "blocked if forgotten"]
    ], [
        [chips([["Client -> :443", "is-act"], ["NACL Inbound #100", ""], ["SG Inbound :443", ""], ["Portal App", ""]]),
         "HTTPS request arrives at the subnet boundary heading for port <code>443</code>."],
        [chips([["Client -> :443", "is-done"], ["NACL #100 ALLOW", "is-act"], ["SG Inbound :443", ""], ["Portal App", ""]]),
         "NACL evaluates rules in ascending order: rule <code>#100</code> matches and allows TCP 443."],
        [chips([["Client -> :443", "is-done"], ["NACL #100 ALLOW", "is-done"], ["SG Inbound ALLOW", "is-act"], ["Portal App", ""]]),
         "Security Group finds an Allow rule for port 443 and records the active connection in its state table."],
        [chips([["Reply -> Ephemeral", "is-act"], ["SG Outbound (AUTO)", "is-done"], ["NACL Outbound ?", "is-act"], ["Client", ""]]),
         "App replies to the client's ephemeral port (<code>51234</code>). Security Group allows the reply automatically!"],
        [chips([["Reply -> :51234", "is-act"], ["SG Outbound (AUTO)", "is-done"], ["NACL Outbound 1024-65535", "is-act"], ["Client", ""]]),
         "Stateless NACL checks outbound rules fresh—if ephemeral ports <code>1024-65535</code> are missing, the reply is silently dropped."],
        [chips([["Request OK", "is-done"], ["SG Stateful OK", "is-done"], ["NACL Ephemeral OK", "is-done"], ["200 OK Delivered", "is-done"]]),
         "<b>Conclusion.</b> SGs remember return traffic automatically; NACLs are stateless and require explicit inbound AND outbound rules."],
    ]);

    /* 6. EC2 & EBS Lifecycle */
    reg("c06-ec2-lifecycle", "What Survives EC2 Stop, Start, and Cross-AZ Recovery", [
        ["lg-done", "preserved"], ["lg-act", "changing"], ["lg-out", "lost / cleared"]
    ], [
        [chips([["EC2 Running", "is-done"], ["Public IP 54.1.2.3", "is-done"], ["Instance Store NVMe", "is-done"], ["EBS gp3 (AZ-a)", "is-done"]]),
         "Running instance has compute billing, a dynamic public IP, local Instance Store, and an attached <code>gp3</code> EBS volume."],
        [chips([["EC2 Stopped", "is-act"], ["Public IP Released", "is-out"], ["Instance Store WIPED", "is-out"], ["EBS gp3 Kept", "is-done"]]),
         "Stopping the instance halts compute billing, releases its non-Elastic public IP, and wipes Instance Store—EBS survives."],
        [chips([["EC2 Started", "is-done"], ["New IP 3.88.4.1", "is-act"], ["Empty NVMe", "is-cmp"], ["EBS gp3 Intact", "is-done"]]),
         "Starting assigns a brand-new public IP (unless using an Elastic IP) while EBS data remains intact."],
        [chips([["AZ-a Fails", "is-out"], ["EBS gp3 Stuck in AZ-a", "is-out"], ["Snapshot -> S3", "is-act"], ["AZ-b Empty", ""]]),
         "An EBS volume cannot attach across AZs directly; take an incremental <b>EBS Snapshot</b> stored regionally in S3."],
        [chips([["Snapshot in S3", "is-done"], ["Create Vol in AZ-b", "is-act"], ["New EC2 (AZ-b)", "is-act"], ["Attach gp3", "is-act"]]),
         "Restore the snapshot into a fresh <code>gp3</code> volume in <code>us-east-1b</code> and attach it to a new instance."],
        [chips([["New EC2 Running", "is-done"], ["Restored EBS (AZ-b)", "is-done"], ["Data Preserved", "is-done"]]),
         "<b>Conclusion.</b> Never keep durable data on Instance Store; use EBS + automated snapshots for cross-AZ recovery."],
    ]);

    /* 7. ALB Health Check & Auto Scaling */
    reg("c07-alb-health-scale", "ALB Deregistering an Unhealthy Target & ASG Scale-Out", [
        ["lg-done", "healthy"], ["lg-act", "action"], ["lg-out", "unhealthy"]
    ], [
        [cellsHTML(["OK", "OK", "OK"], { 0: "is-done", 1: "is-done", 2: "is-done" }, { 0: "i-1", 1: "i-2", 2: "i-3" }),
         "Normal load (900 req/s): 3 portal servers pass <code>GET /healthz</code> with HTTP 200."],
        [cellsHTML(["OK", "OK", "500"], { 0: "is-done", 1: "is-done", 2: "is-out" }, { 0: "i-1", 1: "i-2", 2: "i-3" }),
         "<code>i-3</code> hits an uncaught exception and returns HTTP 500 on <code>/healthz</code>."],
        [cellsHTML(["OK", "OK", "DRAIN"], { 0: "is-done", 1: "is-done", 2: "is-active" }, { 0: "i-1", 1: "i-2", 2: "i-3" }),
         "ALB stops sending new requests to <code>i-3</code>; with <code>HealthCheckType=ELB</code>, ASG schedules replacement."],
        [cellsHTML(["OK", "OK", "NEW"], { 0: "is-done", 1: "is-done", 2: "is-active" }, { 0: "i-1", 1: "i-2", 2: "i-4" }),
         "ASG terminates <code>i-3</code> and launches healthy replacement <code>i-4</code> from the Launch Template."],
        [cellsHTML(["75%", "78%", "74%", "BOOT", "BOOT"], { 0: "is-cmp", 1: "is-cmp", 2: "is-cmp", 3: "is-active", 4: "is-active" }, { 0: "i-1", 1: "i-2", 2: "i-4", 3: "i-5", 4: "i-6" }),
         "Peak season spike pushes average CPU above 50% target; Target Tracking launches extra servers."],
        [cellsHTML(["46%", "48%", "45%", "47%", "44%"], { 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-done", 4: "is-done" }, { 0: "i-1", 1: "i-2", 2: "i-4", 3: "i-5", 4: "i-6" }),
         "<b>Conclusion.</b> ALB health checks + ASG Target Tracking self-heal crashed apps and absorb peak traffic automatically."],
    ]);

    /* 8. Lambda Invocation */
    reg("c08-lambda-invoke", "Event-Driven Scaling of Lambda MicroVMs Under Peak Load", [
        ["lg-act", "running"], ["lg-done", "finished"], ["lg-cmp", "queued"]
    ], [
        [chips([["Idle: 0 MicroVMs", "is-done"], ["Cost: $0.00/hr", "is-done"]]),
         "At 03:00 with zero parcel scans, Lambda runs zero microVMs and bills <code>$0.00</code>."],
        [chips([["Event 1 Arrives", "is-act"], ["Spin MicroVM #1", "is-act"], ["512 MB arm64", "is-cmp"]]),
         "First scan event triggers Lambda; Firecracker boots MicroVM #1 and runs <code>handler()</code>."],
        [chips([["Burst: 44 req/s", "is-act"], ["MicroVM #1", "is-act"], ["MicroVM #2", "is-act"], ["MicroVM #3", "is-act"]]),
         "Peak morning depot scans arrive in parallel; Lambda scales out separate microVMs automatically."],
        [chips([["MicroVM #1 -> DDB", "is-done"], ["MicroVM #2 -> DDB", "is-done"], ["MicroVM #3 -> DDB", "is-done"]]),
         "Each function uses its Execution Role to write to DynamoDB via HTTPS (no DB connection pool limits)."],
        [chips([["MicroVM #1 (warm)", "is-cmp"], ["MicroVM #2 (warm)", "is-cmp"], ["Next Scan Reuses", "is-act"]]),
         "Completed microVMs stay warm briefly so back-to-back scans skip Init and finish in ~15 ms."],
        [chips([["Traffic Drops -> 0", "is-done"], ["1.6M scans = $0.85", "is-done"]]),
         "<b>Conclusion.</b> Lambda scales from 0 to hundreds of concurrent executions in seconds and bills only per request + GB-second."],
    ]);

    /* 9. Presigned Upload */
    reg("c09-presigned-upload", "Direct-to-S3 Photo Upload via 5-Minute Presigned URL", [
        ["lg-act", "active step"], ["lg-done", "completed"]
    ], [
        [flow("Step 1/6", ["Driver App", "POST /upload-url", "Lambda Signs URL", "Return URL", "PUT -> S3", "200 Stored"], 0),
         "Driver snaps a 4 MB proof-of-delivery photo for parcel <code>KP-7F3K9Q</code>."],
        [flow("Step 2/6", ["Driver App", "POST /upload-url", "Lambda Signs URL", "Return URL", "PUT -> S3", "200 Stored"], 1),
         "App sends a tiny authenticated JSON request to Kitepost's API (never sends the 4 MB binary)."],
        [flow("Step 3/6", ["Driver App", "POST /upload-url", "Lambda Signs URL", "Return URL", "PUT -> S3", "200 Stored"], 2),
         "Lambda signs a 300-second <code>PutObject</code> URL using its IAM Execution Role."],
        [flow("Step 4/6", ["Driver App", "POST /upload-url", "Lambda Signs URL", "Return URL", "PUT -> S3", "200 Stored"], 3),
         "API returns the presigned HTTPS URL to the driver's phone in <30 ms."],
        [flow("Step 5/6", ["Driver App", "POST /upload-url", "Lambda Signs URL", "Return URL", "PUT -> S3", "200 Stored"], 4),
         "Phone uploads the 4 MB photo directly to the private S3 bucket—bypassing API Gateway and Lambda limits."],
        [flow("Step 6/6", ["Driver App", "POST /upload-url", "Lambda Signs URL", "Return URL", "PUT -> S3", "200 Stored"], 5),
         "<b>Conclusion.</b> Presigned URLs keep S3 Block Public Access ON while offloading heavy file transfers from your backend."],
    ]);

    /* 10. RDS Failover */
    reg("c10-rds-failover", "RDS Multi-AZ Automatic Failover Sequence (~60-120 s)", [
        ["lg-done", "active writer"], ["lg-act", "failover step"], ["lg-out", "failed primary"]
    ], [
        [chips([["DNS: billing.rds", "is-done"], ["Primary (AZ-a)", "is-done"], ["Sync Repl ->", "is-cmp"], ["Standby (AZ-b)", "is-cmp"]]),
         "App connects to the RDS DNS endpoint pointing at <code>Primary (AZ-a)</code>; every commit syncs to <code>AZ-b</code>."],
        [chips([["DNS: billing.rds", "is-act"], ["Primary (FAILED)", "is-out"], ["Repl Halted", "is-out"], ["Standby (AZ-b)", "is-cmp"]]),
         "<code>AZ-a</code> hardware fails; RDS health monitor detects consecutive failed heartbeats."],
        [chips([["RDS Control Plane", "is-act"], ["Primary (FAILED)", "is-out"], ["Promote Standby", "is-act"], ["Standby -> Primary", "is-act"]]),
         "RDS initiates automatic failover with zero data loss (RPO = 0) because replication was synchronous."],
        [chips([["DNS Updated -> AZ-b", "is-act"], ["Primary (OLD)", "is-out"], ["New Writer (AZ-b)", "is-done"], ["App Reconnects", "is-act"]]),
         "RDS flips the same DNS hostname to <code>AZ-b</code>; app connection pool reconnects without any code change."],
        [chips([["DNS -> AZ-b", "is-done"], ["New Writer (AZ-b)", "is-done"], ["Rebuild Standby", "is-act"], ["Writes Resumed", "is-done"]]),
         "Writes succeed against <code>AZ-b</code> while RDS automatically provisions a replacement standby in another AZ."],
        [chips([["Multi-AZ Restored", "is-done"], ["Failover ~90 s", "is-done"], ["RPO = 0", "is-done"]]),
         "<b>Conclusion.</b> Multi-AZ failover is automatic and keeps the same DNS endpoint; remember it is HA, not a backup against accidental SQL deletes."],
    ]);

    /* 11. DynamoDB Query vs Scan */
    reg("c11-ddb-query-vs-scan", "DynamoDB Query (O(1) Partition) vs Scan (Every Partition)", [
        ["lg-act", "reading"], ["lg-done", "matched"], ["lg-out", "wasted RCU"]
    ], [
        [cellsHTML(["P0", "P1", "P2 (KP-7F3K9Q)", "P3"], { 0: "is-out", 1: "is-out", 2: "is-out", 3: "is-out" }),
         "<b>Scan:</b> Starts reading every single item in Partition 0, even though <code>KP-7F3K9Q</code> is not there."],
        [cellsHTML(["P0 (billed)", "P1 (billed)", "P2 (KP-7F3K9Q)", "P3 (billed)"], { 0: "is-out", 1: "is-out", 2: "is-done", 3: "is-out" }),
         "<b>Scan</b> finishes reading all 4 partitions—burning RCUs on millions of unrelated items."],
        [cellsHTML(["P0 (skip)", "P1 (skip)", "Hash(PK) -> P2", "P3 (skip)"], { 2: "is-active" }),
         "<b>Query:</b> Hashes <code>PK = KP-7F3K9Q</code> and jumps straight to Partition 2."],
        [cellsHTML(["P0 (skip)", "P1 (skip)", "Read SK range", "P3 (skip)"], { 2: "is-cmp" }),
         "Inside Partition 2, DynamoDB binary-searches the sorted Sort Key (<code>eventTime</code>) range."],
        [cellsHTML(["P0 (0 RCU)", "P1 (0 RCU)", "3 scans found", "P3 (0 RCU)"], { 2: "is-done" }),
         "Only the 3 matching scan items are read and billed—zero RCU wasted on other partitions."],
        [cellsHTML(["Scan: Full Table", "Query: 1 Partition"], { 0: "is-out", 1: "is-done" }),
         "<b>Conclusion.</b> Always design Partition Keys and GSIs so production APIs use <code>GetItem</code> or <code>Query</code>, never <code>Scan</code>."],
    ]);

    /* 12. SQS Visibility Timeout */
    reg("c12-sqs-visibility", "SQS Message Lifecycle: Visibility Timeout & Dead-Letter Queue", [
        ["lg-act", "in-flight"], ["lg-done", "deleted"], ["lg-out", "failed -> DLQ"]
    ], [
        [chips([["Msg m-1 in Queue", "is-act"], ["ReceiveCount: 0", "is-cmp"], ["DLQ: empty", ""]]),
         "Scanner sends message <code>m-1</code> into <code>scan-events</code> SQS queue."],
        [chips([["Worker Polls m-1", "is-act"], ["Invisible (60 s)", "is-cmp"], ["ReceiveCount: 1", "is-cmp"]]),
         "Lambda polls <code>m-1</code>; SQS hides it from other workers for the 60-second Visibility Timeout."],
        [chips([["Worker Crashes!", "is-out"], ["Timeout Expires", "is-act"], ["m-1 Reappears", "is-act"]]),
         "Worker throws an error and never calls <code>DeleteMessage</code>; after 60 s, <code>m-1</code> becomes visible again."],
        [chips([["Retry #2..#5 Fail", "is-out"], ["ReceiveCount: 5", "is-out"], ["maxReceiveCount=5", "is-cmp"]]),
         "Poison message fails 5 consecutive attempts, hitting the Redrive Policy threshold."],
        [chips([["scan-events: Clean", "is-done"], ["Moved -> scan-events-dlq", "is-out"], ["CW Alarm Fires", "is-act"]]),
         "SQS moves <code>m-1</code> into <code>scan-events-dlq</code> (14-day retention) and fires a CloudWatch Alarm."],
        [chips([["Fix Bug", "is-done"], ["DLQ Redrive", "is-done"], ["DeleteMessage OK", "is-done"]]),
         "<b>Conclusion.</b> Visibility Timeout prevents duplicate work during normal runs, while a DLQ isolates poison messages for safe redrive."],
    ]);

    /* 13. CloudFront Cache Hit vs Miss */
    reg("c13-cdn-cache-hit", "CloudFront Edge Cache Miss -> Populate -> 15 ms Cache Hit", [
        ["lg-act", "request"], ["lg-done", "edge hit"], ["lg-cmp", "origin fetch"]
    ], [
        [flow("Req 1 (Miss)", ["London Shopper", "London Edge (MISS)", "Private S3 (OAC)", "Cache + Return"], 0),
         "First shopper in London requests <code>/app.9f2a1.js</code> from <code>track.kitepost.example</code>."],
        [flow("Req 1 (Miss)", ["London Shopper", "London Edge (MISS)", "Private S3 (OAC)", "Cache + Return"], 1),
         "London Edge Location checks its cache and gets a <code>X-Cache: Miss from cloudfront</code>."],
        [flow("Req 1 (Miss)", ["London Shopper", "London Edge (MISS)", "Private S3 (OAC)", "Cache + Return"], 2),
         "Edge signs an OAC request over the AWS backbone to fetch the file from the private S3 bucket in <code>us-east-1</code>."],
        [flow("Req 1 (Miss)", ["London Shopper", "London Edge (CACHED)", "Private S3 (OAC)", "200 OK (180 ms)"], 3),
         "Edge stores the file for its <code>Cache-Control</code> TTL and returns it to Shopper #1."],
        [flow("Req 2 (Hit)", ["London Shopper #2", "London Edge (HIT!)", "S3 Not Touched"], 1),
         "Shopper #2 requests the same file—London Edge serves <code>X-Cache: Hit from cloudfront</code> in ~15 ms."],
        [chips([["94% Edge Hits", "is-done"], ["Origin Load -94%", "is-done"], ["S3 Stays Private", "is-done"]]),
         "<b>Conclusion.</b> CloudFront + OAC delivers millisecond global latency, protects private S3 buckets, and slashes origin costs."],
    ]);

    /* 14. CloudWatch Alarm Eval */
    reg("c14-alarm-eval", "CloudWatch Alarm Evaluation (2 Out of 3 Periods > 60 s)", [
        ["lg-done", "OK"], ["lg-act", "breaching"], ["lg-out", "ALARM"]
    ], [
        [barsHTML([12, 0, 0], { 0: "is-done" }, { 0: "m1" }),
         "Minute 1: SQS oldest message age is <code>12 s</code> (below 60 s threshold) → State: <code>OK</code>."],
        [barsHTML([12, 75, 0], { 0: "is-done", 1: "is-act" }, { 0: "m1", 1: "m2" }),
         "Minute 2: Brief burst pushes age to <code>75 s</code> (1/3 breaching) → Still <code>OK</code> (no noisy page)."],
        [barsHTML([12, 75, 18], { 0: "is-done", 1: "is-act", 2: "is-done" }, { 0: "m1", 1: "m2", 2: "m3" }),
         "Minute 3: Workers catch up (<code>18 s</code>). Only 1/3 breached → Alarm stays <code>OK</code>."],
        [barsHTML([70, 0, 0], { 0: "is-act" }, { 0: "m4" }),
         "Minute 4: Database slows down; queue age jumps to <code>70 s</code> (1/3 breaching)."],
        [barsHTML([70, 88, 0], { 0: "is-out", 1: "is-out" }, { 0: "m4", 1: "m5" }),
         "Minute 5: Age climbs to <code>88 s</code> (2/3 breaching) → State flips to <b>ALARM</b>!"],
        [chips([["State: ALARM", "is-out"], ["SNS -> PagerDuty", "is-act"], ["Maya Investigates", "is-done"]]),
         "<b>Conclusion.</b> Requiring 2-of-3 breaching periods filters transient blips while paging rapidly on sustained backlog."],
    ]);

    /* 15. Bill Breakdown */
    reg("c15-bill-breakdown", "Spotting Hidden Network Waste in Kitepost's Monthly Bill", [
        ["lg-done", "core value"], ["lg-out", "avoidable waste"], ["lg-act", "optimised"]
    ], [
        [barsHTML([179, 246, 99, 90, 45], { 0: "is-done", 1: "is-done", 2: "is-act", 3: "is-out", 4: "is-out" }, { 0: "EC2", 1: "RDS", 2: "NAT hr", 3: "NAT S3", 4: "Old Logs" }),
         "Baseline monthly bill (~$659): EC2 ($179), RDS ($246), NAT hourly ($99), NAT S3 data ($90), infinite logs ($45)."],
        [barsHTML([179, 246, 99, 0, 45], { 0: "is-done", 1: "is-done", 2: "is-act", 3: "is-done", 4: "is-out" }, { 0: "EC2", 1: "RDS", 2: "NAT hr", 3: "GW EP $0", 4: "Old Logs" }),
         "Add free S3 & DynamoDB Gateway Endpoints: NAT data processing drops from <code>$90</code> to <code>$0</code>."],
        [barsHTML([179, 246, 99, 0, 8], { 0: "is-done", 1: "is-done", 2: "is-act", 3: "is-done", 4: "is-done" }, { 0: "EC2", 1: "RDS", 2: "NAT hr", 3: "GW EP $0", 4: "30d Logs" }),
         "Set 30-day CloudWatch Log retention: log storage falls from <code>$45</code> to <code>$8</code>."],
        [chips([["AWS Budget $600", "is-done"], ["50% / 80% / 100%", "is-act"], ["Anomaly Detection", "is-done"]]),
         "Attach an AWS Budget (actual + forecasted) and Cost Anomaly Detection to catch future spikes within 24 hours."],
        [chips([["Tag: env=prod", "is-done"], ["Tag: service=portal", "is-done"], ["Cost Explorer", "is-act"]]),
         "Enforce Cost Allocation Tags so Priya can slice every dollar by service and team."],
        [barsHTML([659, 532], { 0: "is-out", 1: "is-done" }, { 0: "Before", 1: "After" }),
         "<b>Conclusion.</b> Eliminating NAT-to-S3 waste and infinite log retention saves $127/mo before buying a single Savings Plan."],
    ]);

    /* 16. IAM Policy Evaluation Ladder */
    reg("c16-iam-eval-ladder", "IAM 7-Layer Policy Evaluation: Why SCP Blocks AdministratorAccess", [
        ["lg-act", "checking"], ["lg-done", "passed"], ["lg-out", "DENIED"]
    ], [
        [flow("Eval 1", ["Explicit Deny?", "Org SCP", "Org RCP", "Perm Boundary", "Identity Policy", "Result"], 0),
         "Tomas calls <code>ec2:RunInstances</code> in <code>ap-southeast-2</code>. Engine starts at Implicit Deny and checks for Explicit Deny."],
        [flow("Eval 2", ["No Explicit Deny", "Org SCP", "Org RCP", "Perm Boundary", "Identity Policy", "Result"], 1),
         "Engine evaluates the account's AWS Organizations <b>SCP</b> (Region restriction guardrail)."],
        [flow("Eval 3", ["No Explicit Deny", "SCP: DENY ap-se-2", "Org RCP", "Perm Boundary", "Identity Policy", "DENIED"], 1, true, 1),
         "SCP has an explicit Deny for regions outside <code>us-east-1/us-west-2</code>—request stops immediately!"],
        [flow("Retry us-east-1", ["No Explicit Deny", "SCP: Allow", "RCP: Allow", "Boundary: Allow", "Identity Policy", "Result"], 4),
         "Tomas retries in <code>us-east-1</code>: SCP, RCP, and Permissions Boundary all allow the action."],
        [flow("Retry us-east-1", ["No Explicit Deny", "SCP: Allow", "RCP: Allow", "Boundary: Allow", "Admin: ALLOW", "Result"], 4),
         "Identity Policy grants <code>Allow</code> for <code>ec2:RunInstances</code>."],
        [flow("Retry us-east-1", ["No Explicit Deny", "SCP: Allow", "RCP: Allow", "Boundary: Allow", "Admin: ALLOW", "ALLOWED"], 5),
         "<b>Conclusion.</b> Guardrails (SCP, RCP, Boundary) intersect with Identity/Resource policies—Explicit Deny always wins."],
    ]);

    /* 17. KMS Envelope Encryption */
    reg("c17-envelope-encrypt", "KMS Envelope Encryption of a 5 MB Shipping Manifest", [
        ["lg-act", "active"], ["lg-done", "secured"], ["lg-out", "wiped from RAM"]
    ], [
        [flow("Step 1/6", ["5 MB File", "KMS GenerateDataKey", "Plaintext Key", "AES-256 Encrypt", "Wipe Key", "Store in S3"], 0),
         "File is 5 MB (exceeds KMS 4 KB direct limit), so Kitepost uses Envelope Encryption."],
        [flow("Step 2/6", ["5 MB File", "KMS GenerateDataKey", "Plaintext Key", "AES-256 Encrypt", "Wipe Key", "Store in S3"], 1),
         "App calls <code>kms:GenerateDataKey</code>; KMS returns both a Plaintext Data Key and an Encrypted Data Key."],
        [flow("Step 3/6", ["5 MB File", "KMS GenerateDataKey", "Plaintext Key", "AES-256 Encrypt", "Wipe Key", "Store in S3"], 2),
         "App uses the Plaintext Data Key locally in memory to run fast AES-256-GCM encryption on all 5 MB."],
        [flow("Step 4/6", ["5 MB File", "KMS GenerateDataKey", "Plaintext Key", "Ciphertext Ready", "Wipe Key", "Store in S3"], 3),
         "The 5 MB payload never leaves the app unencrypted and never crosses the network to KMS."],
        [flow("Step 5/6", ["5 MB File", "KMS GenerateDataKey", "Plaintext WIPED", "Ciphertext Ready", "Wipe Key", "Store in S3"], 4, true, 2),
         "App zeroes out the Plaintext Data Key from memory immediately after encryption finishes."],
        [flow("Step 6/6", ["5 MB File", "KMS GenerateDataKey", "Plaintext WIPED", "Ciphertext Ready", "Wipe Key", "Ciphertext + EncKey"], 5, true, 2),
         "<b>Conclusion.</b> Storing ciphertext alongside the Encrypted Data Key lets authorised callers decrypt later via <code>kms:Decrypt</code>."],
    ]);

    /* 18. Gateway Endpoint vs NAT */
    reg("c18-endpoint-vs-nat", "Replacing Expensive NAT-to-S3 Traffic With a Free Gateway Endpoint", [
        ["lg-out", "billed NAT path"], ["lg-act", "updating RT"], ["lg-done", "free private path"]
    ], [
        [flow("Before", ["Private EC2", "0.0.0.0/0 -> NAT", "NAT ($0.045/GB)", "Public IGW", "S3 Bucket"], 2, false, 2),
         "Without an endpoint, 2 TB/mo of S3 downloads leave the VPC via NAT Gateway, costing <code>$90/mo</code>."],
        [chips([["Create Gateway EP", "is-act"], ["Service: com.amazonaws.us-east-1.s3", "is-cmp"], ["Cost: $0.00", "is-done"]]),
         "Maya creates a Gateway VPC Endpoint for S3 and attaches it to the private subnet route table."],
        [chips([["Route: pl-s3 -> vpce-gw", "is-done"], ["Route: 0.0.0.0/0 -> nat", "is-cmp"]]),
         "VPC inserts a more specific prefix-list route for S3 IPs pointing directly to <code>vpce-gw</code>."],
        [flow("After", ["Private EC2", "pl-s3 -> vpce-gw", "AWS Backbone ($0)", "S3 Bucket"], 1),
         "Longest-prefix match routes S3 traffic straight to the Gateway Endpoint, bypassing NAT completely."],
        [flow("After", ["Private EC2", "pl-s3 -> vpce-gw", "AWS Backbone ($0)", "S3 Bucket"], 2),
         "Traffic never touches the public internet and incurs zero NAT per-GB processing charges."],
        [flow("After", ["Private EC2", "pl-s3 -> vpce-gw", "AWS Backbone ($0)", "200 OK (Private)"], 3),
         "<b>Conclusion.</b> Always add free Gateway Endpoints for S3 and DynamoDB in every VPC; use Interface Endpoints for other AWS services."],
    ]);

    /* 19. WAF & API Gateway Flow */
    reg("c19-waf-api-flow", "Edge Protection: Blocking a Scraper Before It Invokes Lambda", [
        ["lg-out", "blocked"], ["lg-act", "inspecting"], ["lg-done", "allowed"]
    ], [
        [chips([["Scraper: 20k req/5m", "is-out"], ["Normal User: 12 req", "is-done"], ["AWS Shield", "is-act"]]),
         "Both a normal shopper and a scraper hit <code>api.kitepost.example</code>."],
        [chips([["AWS Shield Standard", "is-done"], ["L3/L4 SYN Flood OK", "is-done"], ["Pass to WAF", "is-act"]]),
         "Shield Standard absorbs volumetric network floods for free at the edge."],
        [chips([["WAF Rate Rule (500/5m)", "is-act"], ["Scraper -> 403 BLOCK", "is-out"], ["Normal User -> PASS", "is-done"]]),
         "AWS WAF rejects the scraper IP with <code>403 Forbidden</code>—zero Lambda invocations billed!"],
        [chips([["Normal User", "is-done"], ["API Gateway HTTP", "is-act"], ["Cognito JWT Valid", "is-done"]]),
         "HTTP API ($1/M) validates the shopper's Cognito JWT token before invoking backend code."],
        [chips([["API GW -> Lambda", "is-act"], ["Timeout <= 30 s", "is-cmp"], ["DynamoDB Read", "is-done"]]),
         "Lambda runs cleanly for legitimate users only and returns JSON within the 30-second gateway limit."],
        [chips([["Scraper Blocked at Edge", "is-done"], ["Lambda Bill Protected", "is-done"], ["200 OK to Shopper", "is-done"]]),
         "<b>Conclusion.</b> Layering Shield + WAF + API Gateway throttling stops bad traffic before it ever reaches compute."],
    ]);

    /* 20. ECS Rolling Deploy */
    reg("c20-ecs-rolling-deploy", "Zero-Downtime ECS Fargate Rolling Deployment (portal:v41 -> v42)", [
        ["lg-cmp", "old v41"], ["lg-act", "deploying v42"], ["lg-done", "healthy v42"]
    ], [
        [cellsHTML(["v41", "v41"], { 0: "is-cmp", 1: "is-cmp" }, { 0: "AZ-a", 1: "AZ-b" }),
         "Two healthy Fargate tasks run <code>portal:v41</code> behind the ALB (minHealthy 100%, max 200%)."],
        [cellsHTML(["v41", "v41", "v42 pull"], { 0: "is-cmp", 1: "is-cmp", 2: "is-active" }, { 0: "AZ-a", 1: "AZ-b", 2: "AZ-a" }),
         "ECS starts a new <code>v42</code> task using the Execution Role to pull the image from ECR."],
        [cellsHTML(["v41", "v41", "v42 OK", "v42 OK"], { 0: "is-cmp", 1: "is-cmp", 2: "is-done", 3: "is-done" }, { 0: "AZ-a", 1: "AZ-b", 2: "AZ-a", 3: "AZ-b" }),
         "Both new <code>v42</code> tasks pass ALB <code>/healthz</code> after the health check grace period."],
        [cellsHTML(["v41 drain", "v41 drain", "v42 OK", "v42 OK"], { 0: "is-out", 1: "is-out", 2: "is-done", 3: "is-done" }, { 0: "AZ-a", 1: "AZ-b", 2: "AZ-a", 3: "AZ-b" }),
         "ALB deregisters <code>v41</code> tasks and drains in-flight connections cleanly."],
        [cellsHTML(["v42 OK", "v42 OK"], { 0: "is-done", 1: "is-done" }, { 0: "AZ-a", 1: "AZ-b" }),
         "Old <code>v41</code> tasks stop; 100% of traffic now runs on <code>portal:v42</code>."],
        [chips([["Zero Downtime", "is-done"], ["Zero EC2 Patched", "is-done"], ["Circuit Breaker Ready", "is-done"]]),
         "<b>Conclusion.</b> ECS Fargate rolling deploys with circuit breaker automatically roll back if new tasks fail health checks."],
    ]);

    /* 21. Partial Batch Failures */
    reg("c21-partial-batch", "SQS + Lambda: ReportBatchItemFailures vs Retrying the Whole Batch", [
        ["lg-done", "succeeded"], ["lg-out", "failed item"], ["lg-act", "retrying"]
    ], [
        [cellsHTML(["m-1", "m-2 (bad)", "m-3", "m-4"], { 0: "is-active", 1: "is-active", 2: "is-active", 3: "is-active" }),
         "Lambda receives a batch of 4 SQS scan messages where <code>m-2</code> has missing <code>parcelId</code>."],
        [cellsHTML(["m-1 OK", "m-2 ERR", "m-3 OK", "m-4 OK"], { 0: "is-done", 1: "is-out", 2: "is-done", 3: "is-done" }),
         "Handler processes all 4 items in a try/catch loop: <code>m-1, m-3, m-4</code> save to DynamoDB; <code>m-2</code> fails."],
        [chips([["Without Flag:", "is-out"], ["All 4 Retried!", "is-out"], ["3 Duplicate Writes", "is-out"]]),
         "Without <code>ReportBatchItemFailures</code>, throwing an error returns all 4 messages to SQS."],
        [chips([["With Flag ON:", "is-done"], ["Return { batchItemFailures: [m-2] }", "is-act"]]),
         "With <code>ReportBatchItemFailures</code> enabled, Lambda returns only <code>m-2</code>'s messageId."],
        [cellsHTML(["m-1 DEL", "m-2 RETRY", "m-3 DEL", "m-4 DEL"], { 0: "is-done", 1: "is-active", 2: "is-done", 3: "is-done" }),
         "SQS deletes <code>m-1, m-3, m-4</code> permanently and retries only <code>m-2</code> (or sends it to the DLQ)."],
        [chips([["Zero Wasted Retries", "is-done"], ["Poison Msg Isolated", "is-done"]]),
         "<b>Conclusion.</b> Always turn on <code>ReportBatchItemFailures</code> on SQS Event Source Mappings."],
    ]);

    /* 22. S3 Storage Tiers */
    reg("c22-s3-storage-tiers", "S3 Lifecycle Cost Drop Over 7 Years (10 TB of Delivery Photos)", [
        ["lg-act", "active tier"], ["lg-done", "cheaper tier"], ["lg-out", "highest cost"]
    ], [
        [barsHTML([230, 0, 0], { 0: "is-out" }, { 0: "Day 0: Std" }),
         "Day 0: 10 TB uploaded to <code>S3 Standard</code> costs <code>$230/mo</code> for instant frequent reads."],
        [barsHTML([230, 125, 0], { 0: "is-out", 1: "is-act" }, { 0: "Std", 1: "Day 30: IA" }),
         "Day 30: Lifecycle moves photos to <code>Standard-IA</code> — cost drops 46% to <code>$125/mo</code>."],
        [barsHTML([230, 125, 40], { 0: "is-out", 1: "is-cmp", 2: "is-act" }, { 0: "Std", 1: "IA", 2: "Day 90: Glac" }),
         "Day 90: Rarely touched disputes move to <code>Glacier Instant Retrieval</code> (<code>$40/mo</code>)."],
        [barsHTML([230, 125, 10], { 0: "is-out", 1: "is-cmp", 2: "is-done" }, { 0: "Std", 1: "IA", 2: "Day 180: Deep" }),
         "Day 180: Compliance archive transitions to <code>Glacier Deep Archive</code> — just <code>$9.90/mo</code>!"],
        [chips([["Noncurrent Versions -> 30d Expire", "is-done"], ["Incomplete Multipart -> 7d Abort", "is-done"]]),
         "Companion lifecycle rules clean up old noncurrent versions and aborted multipart uploads automatically."],
        [barsHTML([230, 10], { 0: "is-out", 1: "is-done" }, { 0: "No Rule", 1: "Lifecycle" }),
         "<b>Conclusion.</b> Lifecycle rules cut long-term S3 storage bills by 95% with zero application code changes."],
    ]);

    /* 23. Cache-Aside Flow */
    reg("c23-cache-aside-flow", "ElastiCache Valkey Cache-Aside: Miss, Fill, Hit, and TTL Jitter", [
        ["lg-act", "checking"], ["lg-done", "cache hit"], ["lg-cmp", "DB read"]
    ], [
        [flow("Req 1", ["API", "GET Valkey (MISS)", "GET DynamoDB", "SET Valkey (TTL)", "Return"], 1),
         "First lookup for <code>KP-7F3K9Q</code> misses in ElastiCache Valkey."],
        [flow("Req 1", ["API", "GET Valkey (MISS)", "GET DynamoDB (8ms)", "SET Valkey (TTL)", "Return"], 2),
         "App falls back to DynamoDB to fetch the authoritative parcel record."],
        [flow("Req 1", ["API", "GET Valkey (MISS)", "GET DynamoDB", "SET TTL=60s+rand", "Return"], 3),
         "App writes the item to Valkey with jittered TTL (<code>60s + 0..10s</code>) to prevent stampedes."],
        [flow("Req 2", ["API", "GET Valkey (HIT <1ms)", "DynamoDB Skipped"], 1),
         "Next 500 shoppers refreshing <code>KP-7F3K9Q</code> hit Valkey directly in under 1 ms."],
        [chips([["TTL Expires", "is-act"], ["Jitter Spreads Refreshes", "is-done"], ["No DB Spike", "is-done"]]),
         "Randomised TTL jitter prevents thousands of keys from expiring on the exact same second."],
        [chips([["Sub-ms Reads", "is-done"], ["95% Less DB Load", "is-done"], ["Stale <= TTL", "is-cmp"]]),
         "<b>Conclusion.</b> Cache-aside is simple and resilient—if Valkey fails, requests degrade gracefully back to the database."],
    ]);

    /* 24. Step Functions Saga */
    reg("c24-step-functions-saga", "Step Functions Saga Rollback When Label Generation Fails", [
        ["lg-done", "succeeded"], ["lg-out", "failed"], ["lg-act", "compensating"]
    ], [
        [flow("Forward 1", ["Reserve Stock", "Charge Merchant", "Generate Label"], 0),
         "Step Functions starts shipment workflow: Step 1 reserves warehouse capacity."],
        [flow("Forward 2", ["Reserve Stock", "Charge Merchant", "Generate Label"], 1),
         "Step 1 succeeded. Step 2 charges the merchant's billing account."],
        [flow("Failure!", ["Reserve Stock", "Charge Merchant", "Label Service 500"], 2, true, 2),
         "Step 3 (<code>GenerateLabel</code>) fails after 3 built-in retries; <code>Catch</code> routes to compensation."],
        [flow("Undo 1", ["Reserve Stock", "Undo: Refund Merchant", "Label Failed"], 1, false, 2),
         "Compensation runs in reverse order: first refund the merchant charge."],
        [flow("Undo 2", ["Undo: Release Stock", "Refunded", "Label Failed"], 0, false, 2),
         "Next release the reserved warehouse capacity so inventory stays consistent."],
        [chips([["Consistent State", "is-done"], ["Full Visual Audit", "is-done"], ["Zero Orphan Charges", "is-done"]]),
         "<b>Conclusion.</b> Step Functions orchestrates multi-step retries and Saga rollbacks declaratively with full execution history."],
    ]);

    /* 25. Athena Partition Scan */
    reg("c25-athena-partition-scan", "Why Parquet + Date Partitioning Cuts Athena Cost by 99.6%", [
        ["lg-out", "full scan"], ["lg-act", "pruning"], ["lg-done", "scanned"]
    ], [
        [cellsHTML(["Day 1", "Day 2", "...", "Day 20", "...", "Day 30"], { 0: "is-out", 1: "is-out", 2: "is-out", 3: "is-out", 4: "is-out", 5: "is-out" }),
         "Unpartitioned raw JSON (1 TB): Athena reads every byte of all 30 days → <code>$5.00</code> per query."],
        [chips([["Convert JSON -> Parquet", "is-act"], ["Columnar + Snappy", "is-done"], ["1 TB -> 120 GB", "is-done"]]),
         "AWS Glue converts raw JSON into columnar Parquet, shrinking 1 TB down to ~120 GB."],
        [chips([["Partition by year/month/day", "is-act"], ["WHERE day='20'", "is-cmp"]]),
         "Organising S3 prefixes as <code>year=2026/month=12/day=20/</code> enables partition pruning."],
        [cellsHTML(["Day 1", "Day 2", "...", "Day 20", "...", "Day 30"], { 3: "is-active" }),
         "Athena skips 29 folders completely and reads only the <code>day=20</code> partition (4 GB)."],
        [chips([["SELECT parcelId, status", "is-act"], ["Reads 2 of 25 cols", "is-done"], ["Cost: $0.02", "is-done"]]),
         "Parquet column projection reads only the 2 requested columns instead of full JSON rows."],
        [barsHTML([500, 2], { 0: "is-out", 1: "is-done" }, { 0: "Raw $5.00", 1: "Parquet $0.02" }),
         "<b>Conclusion.</b> Partitioning + Parquet makes Athena ~250x cheaper and dramatically faster on S3 data lakes."],
    ]);

    /* 26. Canary Rollout */
    reg("c26-canary-rollout", "Canary Deployment: 10% Traffic Split With Alarm Guardrail", [
        ["lg-cmp", "v1 stable"], ["lg-act", "v2 canary"], ["lg-done", "100% live"]
    ], [
        [barsHTML([100, 0], { 0: "is-done" }, { 0: "v1: 100%", 1: "v2: 0%" }),
         "Baseline: 100% of Kitepost API traffic runs on stable <code>v1</code>."],
        [chips([["CloudFormation Change Set", "is-act"], ["Replacement: False", "is-done"], ["Deploy v2", "is-done"]]),
         "CI previews the Change Set, confirms zero unintended DB replacement, and deploys <code>v2</code> beside <code>v1</code>."],
        [barsHTML([90, 10], { 0: "is-cmp", 1: "is-act" }, { 0: "v1: 90%", 1: "v2: 10%" }),
         "ALB/Lambda Alias shifts <code>10%</code> of live traffic to <code>v2</code> for a 5-minute bake window."],
        [chips([["CW Alarm: 5xx = 0%", "is-done"], ["p99 Latency OK", "is-done"], ["Canary Healthy", "is-done"]]),
         "CloudWatch monitors error rate and latency; if alarms tripped, traffic would revert to 100% <code>v1</code> automatically."],
        [barsHTML([0, 100], { 1: "is-done" }, { 0: "v1: 0%", 1: "v2: 100%" }),
         "Bake window passes cleanly; traffic shifts 100% to <code>v2</code>."],
        [chips([["Blast Radius Capped 10%", "is-done"], ["Auto-Rollback Guard", "is-done"]]),
         "<b>Conclusion.</b> Canary rollouts limit bad releases to a tiny fraction of users and roll back automatically on alarm."],
    ]);

    /* 27. X-Ray Waterfall */
    reg("c27-xray-waterfall", "Tracing a 454 ms Request Across Three AWS Services in X-Ray", [
        ["lg-done", "fast hop"], ["lg-out", "bottleneck"], ["lg-act", "tracing"]
    ], [
        [chips([["Trace ID: 1-6773-abc", "is-act"], ["API Gateway", "is-act"]]),
         "Shopper calls <code>GET /parcels/KP-7F3K9Q</code>; API Gateway generates <code>X-Amzn-Trace-Id</code>."],
        [barsHTML([14, 0, 0], { 0: "is-done" }, { 0: "API GW 14ms", 1: "Lambda", 2: "DDB" }),
         "API Gateway auth + routing finishes in <code>14 ms</code> and forwards the trace header to Lambda."],
        [barsHTML([14, 22, 0], { 0: "is-done", 1: "is-done" }, { 0: "API GW 14ms", 1: "Lambda 22ms", 2: "DDB" }),
         "Lambda warm handler executes business logic in <code>22 ms</code> and calls DynamoDB."],
        [barsHTML([14, 22, 418], { 0: "is-done", 1: "is-done", 2: "is-out" }, { 0: "API GW 14ms", 1: "Lambda 22ms", 2: "DDB 418ms" }),
         "DynamoDB subsegment takes <code>418 ms</code> because of two SDK retries on a throttled GSI!"],
        [chips([["Fix: Switch GSI On-Demand", "is-act"], ["Retries -> 0", "is-done"]]),
         "X-Ray immediately points Tomas to the throttled GSI instead of guessing at Lambda cold starts."],
        [barsHTML([14, 22, 7], { 0: "is-done", 1: "is-done", 2: "is-done" }, { 0: "API GW 14ms", 1: "Lambda 22ms", 2: "DDB 7ms" }),
         "<b>Conclusion.</b> Distributed tracing pinpoints the exact slow hop across microservices in seconds."],
    ]);

    /* 28. Backoff + Full Jitter */
    reg("c28-backoff-jitter", "Exponential Backoff With Full Jitter Prevents Retry Storms", [
        ["lg-out", "retry storm"], ["lg-act", "backing off"], ["lg-done", "succeeded"]
    ], [
        [chips([["100 Clients Throttled", "is-out"], ["Fixed 100ms Retry", "is-out"], ["All Hit Together!", "is-out"]]),
         "Without jitter, 100 throttled clients retry at the exact same millisecond, knocking the service back down."],
        [barsHTML([50, 0, 0, 0], { 0: "is-act" }, { 0: "Try 1: 50ms" }),
         "With Full Jitter: Attempt 1 waits <code>random(0, 100 ms)</code> → <code>50 ms</code>."],
        [barsHTML([50, 100, 0, 0], { 0: "is-cmp", 1: "is-act" }, { 0: "T1: 50", 1: "T2: 100" }),
         "Still throttled: ceiling doubles to 200 ms; Attempt 2 waits <code>100 ms</code>."],
        [barsHTML([50, 100, 200, 0], { 0: "is-cmp", 1: "is-cmp", 2: "is-act" }, { 0: "T1", 1: "T2", 2: "T3: 200" }),
         "Ceiling doubles to 400 ms; Attempt 3 waits <code>200 ms</code>—clients are now spread smoothly over time."],
        [barsHTML([50, 100, 200, 400], { 0: "is-cmp", 1: "is-cmp", 2: "is-cmp", 3: "is-done" }, { 0: "T1", 1: "T2", 2: "T3", 3: "T4: 200 OK" }),
         "Attempt 4 succeeds with <code>200 OK</code> as backend capacity recovers."],
        [chips([["SDK Retries 3x Default", "is-done"], ["Never Stack 3x3=9", "is-done"], ["Retry Idempotent Only", "is-done"]]),
         "<b>Conclusion.</b> Always use exponential backoff with full jitter, and never wrap AWS SDK's built-in retries in a second retry loop."],
    ]);

    /* 29. Cost Optimisation Stack */
    reg("c29-cost-stack", "Step-by-Step Annual Compute Savings on Kitepost's Portal Servers", [
        ["lg-out", "unoptimised"], ["lg-act", "step applied"], ["lg-done", "final optimised"]
    ], [
        [barsHTML([2523, 0, 0], { 0: "is-out" }, { 0: "x86 On-Demand" }),
         "Start: 3 steady <code>m7i.large</code> (x86) servers on On-Demand cost <code>$2,523/yr</code>."],
        [barsHTML([2523, 2144, 0], { 0: "is-out", 1: "is-act" }, { 0: "x86 OD", 1: "Graviton OD" }),
         "Step 1 — Switch to AWS Graviton (<code>m7g.large</code> ARM64): instant ~15-20% cut to <code>$2,144/yr</code>, zero commitment."],
        [barsHTML([2523, 2144, 1394], { 0: "is-out", 1: "is-cmp", 2: "is-done" }, { 0: "x86 OD", 1: "Grav OD", 2: "Grav + 1yr SP" }),
         "Step 2 — Cover steady baseline with a 1-year Compute Savings Plan: drops to <code>$1,394/yr</code> (~45% total savings)."],
        [chips([["Baseline: 1yr SP", "is-done"], ["Dec Peak: On-Demand", "is-act"], ["Nightly Batch: Spot (-75%)", "is-done"]]),
         "Step 3 — Keep December spikes on On-Demand and move interruptible nightly batch jobs to Spot Instances."],
        [chips([["Compute Optimizer Checked", "is-done"], ["Idle Volumes Deleted", "is-done"], ["Logs Capped 30d", "is-done"]]),
         "Step 4 — Review Compute Optimizer monthly so you never lock a commitment onto oversized servers."],
        [barsHTML([2523, 1394], { 0: "is-out", 1: "is-done" }, { 0: "Before $2,523", 1: "After $1,394" }),
         "<b>Conclusion.</b> Always optimise in order: cut waste -> right-size & Graviton -> buy Savings Plans for steady baseline -> Spot for batch."],
    ]);
});
