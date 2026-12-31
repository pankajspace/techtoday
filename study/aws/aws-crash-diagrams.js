/* ==========================================================================
   AWS Crash Course - whiteboard SVG diagrams
   Fills every <div class="cs-diagram" data-cs-diagram="key"></div>.
   Same visual language as study/dsa/dsa-my-diagrams.js. No dependencies.
   ========================================================================== */
(() => {
    const F = 'font-family="ui-monospace,SFMono-Regular,Consolas,monospace"';
    const C = { bg: "#0d1116", text: "#f3f8fc", muted: "#94a0ad" };
    const P = {
        b: ["#8cc8ff", "rgba(140,200,255,0.12)", "blue"],
        a: ["#e0af68", "rgba(224,175,104,0.12)", "amber"],
        g: ["#73c991", "rgba(115,201,145,0.14)", "green"],
        p: ["#c586c0", "rgba(197,134,192,0.12)", "purple"],
        r: ["#f7768e", "rgba(247,118,142,0.12)", "red"],
        s: ["#8ea0b5", C.bg, "slate"],
    };
    const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

    const box = (x, y, w, h, k = "b", rx = 7, sw = 1.6) =>
        `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${P[k][1]}" stroke="${P[k][0]}" stroke-width="${sw}"/>`;
    const txt = (x, y, s, fill = C.text, size = 11, anchor = "middle") =>
        `<text x="${x}" y="${y}" fill="${fill}" ${F} font-size="${size}" font-weight="700" text-anchor="${anchor}">${esc(s)}</text>`;
    const note = (x, y, s, k = "", anchor = "start", size = 10.2) => txt(x, y, s, k === "w" ? C.text : k ? P[k][0] : C.muted, size, anchor);
    const mid = (x, y, s, k = "", size = 10.2) => note(x, y, s, k, "middle", size);
    const card = (x, y, w, h, label, k = "b", size = 11.2) => box(x, y, w, h, k) + txt(x + w / 2, y + h / 2 + 4, label, k === "s" ? C.muted : C.text, size);
    const card2 = (x, y, w, h, label, sub, k = "b") =>
        box(x, y, w, h, k, 9, 1.8) + txt(x + w / 2, y + h / 2 - 3, label, C.text, 11) + txt(x + w / 2, y + h / 2 + 12, sub, P[k][0], 9.4);
    const panel = (x, y, w, h, title, k = "b") =>
        box(x, y, w, h, k, 10) + txt(x + w / 2, y + 20, title, P[k][0], 10.4) +
        `<line x1="${x + 12}" y1="${y + 28}" x2="${x + w - 12}" y2="${y + 28}" stroke="${P[k][0]}" stroke-opacity="0.35"/>`;
    const pill = (x, y, w, h, label, k = "b", size = 10.2) => box(x, y, w, h, k, 7, 1.4) + txt(x + w / 2, y + h / 2 + 4, label, P[k][0], size);

    const seg = (x1, y1, x2, y2, k = "s", dash = "", sw = 1.6) =>
        `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${P[k][0]}" stroke-width="${sw}"${dash ? ` stroke-dasharray="${dash}"` : ""}/>`;
    const arr = (x1, y1, x2, y2, k = "s", dash = "") => seg(x1, y1, x2, y2, k, dash, 1.8).replace("/>", ` marker-end="url(#arr-${P[k][2]})"/>`);

    let uid = 0;
    const diagram = (title, H, draw, takeaway, k = "b") => ({
        title,
        render() {
            const id = `dg${++uid}-arr-`;
            const defs = Object.values(P).map(([col, , name]) =>
                `<marker id="arr-${name}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="${col}"/></marker>`).join("");
            const inner = `<defs>${defs}</defs>` + draw() + pill(18, H - 44, 684, 32, takeaway, k);
            return `<svg viewBox="0 0 720 ${H}" width="720" height="${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(`${title}. ${takeaway}`)}">` +
                inner.replace(/id="arr-/g, `id="${id}`).replace(/url\(#arr-/g, `url(#${id}`) + "</svg>";
        },
    });

    const DIAGRAMS = {
        /* 1. AWS in One Picture */
        "c01-aws-map": diagram("Every AWS Tool Sends Signed HTTPS Calls Into Seven Service Families", 286, () => {
            let s = panel(16, 14, 150, 210, "4 WAYS TO CALL", "b");
            ["Console", "AWS CLI", "SDK v3", "IaC (CFN/CDK)"].forEach((t, i) => {
                s += card(28, 40 + i * 44, 126, 32, t, i === 2 ? "a" : "b", 10.6);
            });
            s += arr(168, 120, 214, 120, "a");
            s += card2(218, 86, 146, 68, "SigV4 HTTPS", "Auth + IAM check", "p");
            s += arr(366, 120, 412, 120, "g");
            s += panel(416, 14, 288, 210, "7 CORE AWS FAMILIES", "g");
            const fams = [
                ["Compute", "EC2 · ECS · Lambda"],
                ["Storage", "S3 · EBS · EFS"],
                ["Databases", "RDS · DynamoDB · Valkey"],
                ["Network/Edge", "VPC · ALB · Route 53 · CF"],
                ["Security", "IAM · KMS · CloudTrail"],
                ["Integration", "SQS · SNS · EventBridge"],
                ["Ops & IaC", "CloudWatch · X-Ray · SSM"],
            ];
            fams.forEach(([k, v], i) => {
                const y = 38 + i * 25;
                s += note(428, y + 11, k, "g", "start", 10) + note(522, y + 11, v, "", "start", 9.6);
            });
            return s;
        }, "Console, CLI, SDK and IaC all call the same SigV4-signed regional HTTPS APIs", "a"),

        /* 2. Global Infrastructure */
        "c02-global-infra": diagram("Regions Isolate Geography, AZs Isolate Buildings, Edge Cuts User Latency", 268, () => {
            let s = panel(16, 14, 466, 194, "REGION: us-east-1 (Northern Virginia)", "b");
            ["AZ 1 (use1-az1)", "AZ 2 (use1-az2)", "AZ 3 (use1-az3)"].forEach((az, i) => {
                const x = 30 + i * 148;
                s += panel(x, 40, 138, 154, az, i === 2 ? "s" : "g");
                s += card(x + 12, 82, 114, 34, "EC2 / Lambda", i === 2 ? "s" : "b", 10.4);
                s += card(x + 12, 128, 114, 34, i === 0 ? "RDS Primary" : i === 1 ? "RDS Standby" : "S3 Replica", i === 0 ? "a" : "g", 10.2);
            });
            s += arr(484, 110, 526, 110, "a", "5 4");
            s += panel(530, 34, 174, 154, "EDGE LOCATION", "p");
            s += card2(544, 74, 146, 44, "CloudFront", "Cached tracking UI", "p");
            s += card2(544, 130, 146, 44, "Route 53", "DNS near London", "b");
            return s;
        }, "Deploy across 2+ AZs for building-fault survival; use Edge Locations for global speed", "g"),

        /* 3. IAM Role Flow */
        "c03-iam-role-flow": diagram("Roles Issue Short-Lived Credentials Instead of Static Keys", 244, () => {
            let s = card2(18, 72, 136, 56, "EC2 Instance", "Kitepost Portal", "b");
            s += arr(156, 100, 212, 100, "a") + mid(184, 88, "IMDSv2", "a", 9.6);
            s += card2(216, 72, 148, 56, "AWS STS", "AssumeRole", "p");
            s += arr(366, 100, 424, 100, "g") + mid(395, 88, "ASIA... key", "g", 9.6);
            s += card2(428, 72, 128, 56, "Temp Creds", "Auto-rotates", "g");
            s += arr(558, 100, 594, 100, "b");
            s += card2(598, 72, 106, 56, "S3 Bucket", "PutObject", "b");
            s += mid(360, 36, "Zero hardcoded AKIA access keys in code or .env files", "g", 10.6);
            return s;
        }, "Always attach IAM Roles to EC2/ECS/Lambda and use IAM Identity Center for humans", "g"),

        /* 4. VPC Tiers */
        "c04-vpc-tiers": diagram("Public Subnets Route to an IGW, Private Subnets Reach Out via NAT", 280, () => {
            let s = card2(16, 98, 92, 52, "Internet", "Users/npm", "s");
            s += arr(110, 124, 146, 124, "a");
            s += panel(150, 14, 554, 206, "VPC 10.0.0.0/16  (5 IPs reserved per subnet)", "b");
            s += card2(166, 98, 66, 52, "IGW", "Edge", "a");
            s += arr(234, 124, 266, 124, "a");
            s += panel(270, 42, 130, 164, "PUBLIC /24", "a");
            s += card(282, 82, 106, 36, "ALB", "a", 11);
            s += card(282, 132, 106, 36, "NAT GW", "p", 10.8);
            s += arr(402, 100, 434, 100, "g");
            s += panel(438, 42, 120, 164, "PRIVATE APP", "g");
            s += card(450, 96, 96, 44, "EC2 / ECS", "g", 10.6);
            s += arr(560, 118, 586, 118, "b");
            s += panel(590, 42, 102, 164, "ISOLATED", "r");
            s += card(600, 96, 82, 44, "RDS DB", "r", 10.6);
            return s;
        }, "Public = route to IGW + public IP  •  Private = 0.0.0.0/0 -> NAT  •  Data = no internet", "b"),

        /* 5. Security Groups vs NACLs */
        "c05-sg-vs-nacl": diagram("Security Groups Follow Instances Statefully; NACLs Filter Subnets", 254, () => {
            const side = (x, title, k, rows) => panel(x, 14, 336, 180, title, k) + rows.map(([l, v, c], i) =>
                note(x + 16, 66 + i * 34, l, "", "start", 10) + card(x + 114, 48 + i * 34, 206, 28, v, c, 10.2)).join("");
            return side(16, "SECURITY GROUP (ENI)", "g", [
                ["State", "Stateful (reply auto)", "g"],
                ["Rules", "Allow only", "b"],
                ["Eval", "All rules checked", "b"],
                ["Target", "Chain by SG ID", "a"],
            ]) + side(368, "NETWORK ACL (SUBNET)", "p", [
                ["State", "Stateless (needs reply)", "r"],
                ["Rules", "Allow AND Deny", "p"],
                ["Eval", "Lowest rule # wins", "a"],
                ["Use", "Explicit IP blocklist", "s"],
            ]);
        }, "Do 99% of firewall rules with SG chaining (sg-alb -> sg-app -> sg-rds); leave NACL open", "g"),

        /* 6. EC2 & EBS */
        "c06-ec2-ebs": diagram("EC2 Instances Attach Zonal EBS Volumes and Snapshot to Regional S3", 254, () => {
            let s = panel(16, 14, 434, 182, "AVAILABILITY ZONE: us-east-1a", "b");
            s += card2(32, 64, 166, 64, "EC2 m7g.large", "Graviton · IMDSv2", "a");
            s += arr(200, 96, 250, 96, "g") + mid(225, 84, "attach", "g", 9.6);
            s += card2(254, 64, 178, 64, "EBS gp3 (50 GB)", "3,000 IOPS · 125 MiB/s", "g");
            s += note(32, 164, "Instance Store NVMe = fast, wiped on stop", "r", "start", 9.8);
            s += arr(434, 96, 488, 96, "p", "5 4") + mid(461, 84, "incr.", "p", 9.6);
            s += panel(492, 14, 212, 182, "REGIONAL S3", "p");
            s += card2(512, 64, 172, 64, "EBS Snapshots", "Restore in ANY AZ", "p");
            s += note(512, 164, "Cross-AZ copy -> new volume", "g", "start", 9.8);
            return s;
        }, "EBS volumes are zonal; take incremental S3 snapshots to move disks across AZs", "a"),

        /* 7. ALB & ASG */
        "c07-alb-asg": diagram("An ALB Routes Across Zones While an ASG Replaces Failed Servers", 268, () => {
            let s = card2(16, 86, 98, 52, "Merchants", "HTTPS", "b") + arr(116, 112, 154, 112, "b");
            s += card2(158, 80, 122, 64, "ALB (L7)", "GET /healthz", "a");
            s += arr(282, 98, 356, 66, "g") + arr(282, 126, 356, 158, "r", "5 4");
            s += panel(360, 14, 344, 194, "AUTO SCALING GROUP (ELB Health Checks)", "g");
            s += card2(378, 44, 138, 48, "AZ-a: Portal #1", "Healthy (200)", "g");
            s += card2(546, 44, 140, 48, "AZ-a: Portal #2", "Healthy (200)", "g");
            s += card2(378, 134, 138, 48, "AZ-b: Portal #3", "500 -> Replacing", "r");
            s += arr(518, 158, 542, 158, "a");
            s += card2(546, 134, 140, 48, "AZ-b: Portal #4", "New from LT", "a");
            return s;
        }, "Enable HealthCheckType=ELB on the ASG so hung apps get replaced automatically", "g"),

        /* 8. Lambda Model */
        "c08-lambda-model": diagram("Events Trigger Stateless Lambda MicroVMs Governed by Two IAM Policies", 254, () => {
            let s = card2(16, 36, 136, 46, "API Gateway", "Sync (6 MB)", "b");
            s += card2(16, 112, 136, 46, "SQS / S3", "Poll / Async", "b");
            s += arr(154, 59, 224, 92, "a") + arr(154, 135, 224, 108, "a");
            s += card2(228, 64, 128, 68, "Resource Policy", "Who can invoke", "p");
            s += arr(358, 98, 392, 98, "g");
            s += card2(396, 64, 138, 68, "Lambda MicroVM", "128MB-10GB · 30m", "a");
            s += arr(536, 98, 570, 98, "g");
            s += card2(574, 64, 130, 68, "Exec Role -> DB", "What fn can call", "g");
            return s;
        }, "1,769 MB = 1 vCPU  •  Max timeout 1,800 s (30 min)  •  Pay only when running", "a"),

        /* 9. S3 Presigned */
        "c09-s3-presigned": diagram("Presigned URLs Let Clients Upload Directly to Private S3", 252, () => {
            let s = card2(18, 76, 126, 56, "Driver Phone", "4 MB Photo", "b");
            s += arr(146, 92, 246, 58, "p") + mid(196, 56, "1. ask URL", "p", 9.6);
            s += card2(250, 28, 172, 54, "Kitepost API", "Signs URL (5 min)", "p");
            s += arr(248, 74, 148, 108, "p", "5 4") + mid(210, 108, "2. signed URL", "p", 9.6);
            s += arr(146, 122, 494, 144, "g") + mid(336, 152, "3. Direct HTTPS PUT (skips Lambda)", "g", 10);
            s += card2(498, 108, 204, 64, "Private S3 Bucket", "Block Public Access: ON", "g");
            return s;
        }, "50 TB max object (5 GB single PUT)  •  11 nines durability  •  Strong read-after-write", "g"),

        /* 10. RDS Multi-AZ vs Read Replica */
        "c10-rds-multiaz-vs-replica": diagram("Multi-AZ Protects Against Zone Failure; Read Replicas Scale Reads", 268, () => {
            let s = card2(18, 36, 118, 48, "Portal App", "Writes + Reads", "b");
            s += card2(18, 134, 118, 48, "BI Dashboard", "Heavy Reads", "p");
            s += arr(138, 60, 204, 60, "a");
            s += card2(208, 32, 166, 56, "RDS Primary (AZ-a)", "Writer endpoint", "a");
            s += arr(376, 60, 484, 60, "g") + mid(430, 48, "sync HA", "g", 9.6);
            s += card2(488, 32, 214, 56, "Multi-AZ Standby (AZ-b)", "Auto failover (no reads)", "g");
            s += arr(291, 90, 291, 130, "p", "5 4") + note(300, 114, "async", "p", "start", 9.6);
            s += arr(138, 158, 204, 158, "p");
            s += card2(208, 134, 166, 54, "Read Replica", "Offloads SELECTs", "p");
            s += card2(488, 134, 214, 54, "Aurora Option", "6 copies / 3 AZs + Serverless", "b");
            return s;
        }, "Multi-AZ is HA, NOT a backup (mistakes replicate too)  •  Use PITR for accidental deletes", "a"),

        /* 11. DynamoDB Partition */
        "c11-dynamodb-partition": diagram("DynamoDB Hashes the Partition Key to Jump Directly to One Partition", 264, () => {
            let s = card2(18, 84, 132, 52, "Query(PK)", "KP-7F3K9Q", "a") + arr(152, 110, 196, 110, "a");
            s += card2(200, 84, 128, 52, "Hash(PK)", "O(1) route", "p") + arr(330, 110, 384, 110, "a");
            ["Partition 0 (idle)", "Partition 1 (idle)", "Partition 2 (HIT)", "Partition 3 (idle)"].forEach((p, i) => {
                const y = 18 + i * 46, hit = i === 2;
                s += box(388, y, 314, 36, hit ? "g" : "s", 6);
                s += note(402, y + 22, p, hit ? "g" : "", "start", 10.4);
                if (hit) s += note(534, y + 22, "SK sorted: 08:10 -> 14:22", "w", "start", 9.8);
            });
            return s;
        }, "Max 400 KB/item  •  3,000 RCU / 1,000 WCU per partition  •  Query by PK, avoid Scan", "g"),

        /* 12. SNS + SQS Fan-Out */
        "c12-sns-sqs-fanout": diagram("SNS Fans One Event Out to Independent SQS Queues With DLQs", 266, () => {
            let s = card2(16, 86, 120, 52, "confirm-delivery", "Lambda", "b") + arr(138, 112, 174, 112, "a");
            s += card2(178, 86, 118, 52, "SNS Topic", "parcel-delivered", "p");
            s += arr(298, 98, 354, 54, "g") + arr(298, 126, 354, 162, "g");
            s += card2(358, 28, 146, 52, "SQS: billing", "Long poll 20 s", "g") + arr(506, 54, 548, 54, "b");
            s += card2(552, 28, 150, 52, "Billing Worker", "Idempotent", "b");
            s += card2(358, 136, 146, 52, "SQS: sms-notify", "DLQ after 5 fails", "g") + arr(506, 162, 548, 162, "r", "5 4");
            s += card2(552, 136, 150, 52, "DLQ: sms-dlq", "Alarm on depth > 0", "r");
            return s;
        }, "SQS max 1 MiB, 14d retention  •  Set VisibilityTimeout >= 6x Lambda timeout", "g"),

        /* 13. Route 53 & CloudFront */
        "c13-route53-cloudfront": diagram("Route 53 Resolves to Nearest CloudFront Edge, Reading Private S3 via OAC", 252, () => {
            let s = card2(16, 76, 112, 54, "Shopper", "London", "b");
            s += arr(130, 88, 184, 54, "p") + card2(188, 24, 152, 52, "Route 53", "A Alias (apex)", "p");
            s += arr(130, 116, 366, 116, "a") + mid(250, 106, "HTTPS (~15 ms)", "a", 9.6);
            s += card2(370, 86, 144, 60, "CloudFront Edge", "ACM cert (us-east-1)", "a");
            s += arr(516, 116, 566, 116, "g", "5 4") + mid(541, 104, "OAC", "g", 9.6);
            s += card2(570, 86, 134, 60, "Private S3", "Origin miss only", "g");
            return s;
        }, "Use Route 53 Alias (not CNAME) at apex; keep S3 private behind CloudFront OAC", "a"),

        /* 14. CloudWatch Loop */
        "c14-cloudwatch-loop": diagram("Services Emit Metrics and Logs to CloudWatch, Firing Alarms to Actions", 254, () => {
            let s = card2(16, 28, 138, 48, "ALB / Lambda", "5xx · latency", "b");
            s += card2(16, 112, 138, 48, "SQS / DLQ", "Oldest msg age", "b");
            s += arr(156, 52, 224, 86, "a") + arr(156, 136, 224, 104, "a");
            s += card2(228, 62, 166, 68, "CloudWatch", "Metrics + 30d Logs", "p");
            s += arr(396, 96, 444, 96, "r");
            s += card2(448, 62, 116, 68, "Alarm", "2/3 breach", "r");
            s += arr(566, 82, 604, 58, "g") + arr(566, 110, 604, 134, "a");
            s += card(608, 36, 96, 40, "SNS Page", "g", 10.6);
            s += card(608, 114, 96, 40, "Scale ASG", "a", 10.6);
            return s;
        }, "Set Log retention (default Never Expire)  •  Install CW Agent for EC2 RAM/disk", "p"),

        /* 15. Cost Meters */
        "c15-cost-meters": diagram("Compute, Storage, and Hidden Network Egress Drive the AWS Bill", 258, () => {
            const bars = [
                ["EC2 + RDS Compute", 420, "b", "Hourly / GB-s"],
                ["S3 + EBS Storage", 240, "g", "$0.023 / $0.08 GB-mo"],
                ["NAT + Egress + IPv4", 310, "r", "$0.09/GB out · $0.045 NAT"],
                ["Logs + Idle Waste", 170, "a", "Retention + Budgets fix"],
            ];
            let s = "";
            bars.forEach(([label, w, k, sub], i) => {
                const y = 20 + i * 46;
                s += note(18, y + 22, label, "w", "start", 10.4);
                s += box(196, y + 4, w, 28, k, 6);
                s += note(206 + w, y + 22, sub, k, "start", 9.6);
            });
            return s;
        }, "Data IN is free; Data OUT ($0.09/GB), Cross-AZ ($0.01/GB) and NAT surprise teams most", "r"),

        /* 16. IAM Policy Eval */
        "c16-policy-eval": diagram("Every Request Passes Guardrails and Needs an Allow With Zero Explicit Denies", 254, () => {
            const steps = [
                ["1. Explicit Deny?", "STOP -> DENY", "r"],
                ["2. SCP & RCP", "Org ceiling", "p"],
                ["3. Perm Boundary", "Identity cap", "p"],
                ["4. Identity / Res", "Must Allow", "g"],
            ];
            let s = "";
            steps.forEach(([t, sub, k], i) => {
                const x = 18 + i * 174;
                s += card2(x, 66, 152, 68, t, sub, k);
                if (i < 3) s += arr(x + 154, 100, x + 170, 100, "a");
            });
            s += mid(360, 32, "Default = Implicit Deny  •  Effective = Intersection of Guardrails & Grants", "a", 10.4);
            return s;
        }, "Explicit Deny ALWAYS wins  •  SCPs/RCPs/Boundaries never grant permissions on their own", "r"),

        /* 17. KMS Envelope */
        "c17-kms-envelope": diagram("Envelope Encryption Protects Large Files Locally Using a KMS Data Key", 262, () => {
            let s = card2(18, 72, 134, 58, "AWS KMS", "Master Key (HSM)", "p");
            s += arr(154, 88, 224, 58, "a") + arr(154, 114, 224, 146, "g");
            s += card2(228, 30, 156, 52, "Plaintext Data Key", "Encrypts 5 GB file", "a");
            s += card2(228, 120, 156, 52, "Encrypted Data Key", "Stored with file", "g");
            s += arr(386, 56, 444, 86, "a") + arr(386, 146, 444, 116, "g");
            s += card2(448, 64, 252, 74, "S3 Object + Ciphertext", "Plaintext key wiped from RAM", "b");
            return s;
        }, "KMS direct limit = 4 KB  •  Use S3 Bucket Keys to cut SSE-KMS API costs up to 99%", "p"),

        /* 18. Private Networking */
        "c18-private-networking": diagram("Gateway Endpoints Route S3/DDB Free While Transit Gateway Links VPCs", 268, () => {
            let s = panel(16, 14, 204, 194, "PRIVATE SUBNET", "b");
            s += card2(34, 54, 168, 48, "Kitepost App", "10.0.10.15", "b");
            s += card2(34, 128, 168, 48, "Route Table", "S3 -> vpce-gw", "a");
            s += arr(222, 66, 294, 48, "g") + arr(222, 112, 294, 112, "p") + arr(222, 156, 294, 174, "a");
            s += card2(298, 20, 186, 50, "Gateway Endpoint", "S3 & DynamoDB (FREE)", "g");
            s += card2(298, 86, 186, 50, "Interface Endpoint", "PrivateLink (Secrets/ECR)", "p");
            s += card2(298, 152, 186, 50, "Transit Gateway", "Hub for VPCs & Depot", "a");
            s += arr(486, 177, 534, 177, "a");
            s += card2(538, 152, 164, 50, "VPN / Direct Conn", "On-prem Depot", "b");
            return s;
        }, "Always add free S3/DDB Gateway Endpoints; use PrivateLink for overlapping CIDRs", "g"),

        /* 19. Edge Defense */
        "c19-edge-defense": diagram("Shield, WAF, and API Gateway Filter Attacks Before Compute Runs", 248, () => {
            const chain = [
                ["AWS Shield", "Free L3/L4 DDoS", "b"],
                ["AWS WAF", "L7 SQLi / Rate", "r"],
                ["API Gateway", "HTTP $1/M · 30s", "p"],
                ["Cognito JWT", "Auth check", "a"],
                ["Lambda", "Clean traffic", "g"],
            ];
            let s = "";
            chain.forEach(([t, sub, k], i) => {
                const x = 14 + i * 141;
                s += card2(x, 68, 126, 66, t, sub, k);
                if (i < 4) s += arr(x + 128, 101, x + 139, 101, "a");
            });
            return s;
        }, "Default to HTTP API ($1/M); reject floods with WAF rate rules before Lambda bills", "r"),

        /* 20. ECS Fargate */
        "c20-ecs-fargate": diagram("ECR Stores Images While ECS on Fargate Runs Serverless Tasks Across AZs", 258, () => {
            let s = card2(16, 26, 136, 52, "Amazon ECR", "portal:v42", "p");
            s += arr(154, 52, 232, 76, "p") + mid(194, 46, "Exec Role", "p", 9.6);
            s += card2(16, 124, 136, 52, "ALB (HTTPS)", "Port 443", "b");
            s += arr(154, 150, 232, 124, "b");
            s += panel(236, 16, 268, 184, "ECS SERVICE (FARGATE)", "a");
            s += card2(256, 56, 228, 52, "Task #1 (AZ-a)", "0.5 vCPU · 1 GB · arm64", "g");
            s += card2(256, 126, 228, 52, "Task #2 (AZ-b)", "Zero EC2 hosts to patch", "g");
            s += arr(506, 108, 558, 108, "g") + mid(532, 96, "Task Role", "g", 9.6);
            s += card2(562, 78, 140, 60, "DynamoDB / S3", "App data", "b");
            return s;
        }, "ECS Fargate = simplest AWS containers; Execution Role pulls image, Task Role runs app", "a"),

        /* 21. Lambda Lifecycle */
        "c21-lambda-lifecycle": diagram("Cold Starts Run Init Once; Warm Invocations Reuse Clients Immediately", 252, () => {
            let s = note(18, 56, "Cold Start", "r", "start", 10.6);
            s += card(112, 34, 150, 36, "1. Init MicroVM", "r", 10.4) + arr(264, 52, 286, 52, "a");
            s += card(290, 34, 168, 36, "2. Top-level SDK", "a", 10.4) + arr(460, 52, 482, 52, "g");
            s += card(486, 34, 212, 36, "3. Invoke handler()", "g", 10.4);
            s += note(18, 140, "Warm Reuse", "g", "start", 10.6);
            s += card(112, 118, 346, 36, "Init & SDK client ALREADY warm (0 ms)", "s", 10.2) + arr(460, 136, 482, 136, "g");
            s += card(486, 118, 212, 36, "Invoke handler() (~15 ms)", "g", 10.4);
            return s;
        }, "Init SDK clients outside handler()  •  Enable ReportBatchItemFailures for SQS batches", "g"),

        /* 22. S3 Lifecycle */
        "c22-s3-lifecycle": diagram("Lifecycle Rules Automatically Move Aging Data to Cheaper S3 Tiers", 250, () => {
            const tiers = [
                ["Day 0", "S3 Standard", "$0.023/GB", "b"],
                ["Day 30", "Standard-IA", "$0.0125/GB", "a"],
                ["Day 180", "Deep Archive", "$0.00099/GB", "g"],
                ["Day 2555", "Expire", "$0.00", "s"],
            ];
            let s = "";
            tiers.forEach(([day, name, price, k], i) => {
                const x = 18 + i * 174;
                s += mid(x + 76, 40, day, k, 10.4);
                s += card2(x, 54, 152, 68, name, price, k);
                if (i < 3) s += arr(x + 154, 88, x + 170, 88, "a");
            });
            s += mid(360, 162, "+ Always add: Abort Incomplete Multipart Uploads after 7 days", "r", 10.4);
            return s;
        }, "Combine Lifecycle transitions with NoncurrentVersionExpiration on versioned buckets", "g"),

        /* 23. Cache-Aside */
        "c23-cache-aside": diagram("Cache-Aside Checks ElastiCache First and Hits DynamoDB Only on Miss", 256, () => {
            let s = card2(18, 76, 120, 52, "Tracking API", "KP-7F3K9Q", "b") + arr(140, 102, 218, 102, "b");
            s += card2(222, 76, 134, 52, "App Logic", "Check cache", "p");
            s += arr(358, 90, 514, 46, "g") + mid(430, 52, "1. GET (<1 ms)", "g", 9.6);
            s += card2(518, 18, 182, 54, "ElastiCache Valkey", "Hit returns fast", "g");
            s += arr(358, 114, 514, 156, "a", "5 4") + mid(424, 154, "2. On miss only", "a", 9.6);
            s += card2(518, 130, 182, 54, "DynamoDB / RDS", "Source of truth", "a");
            s += arr(609, 128, 609, 76, "a", "5 4") + note(598, 104, "3. SET + TTL", "a", "end", 9.4);
            return s;
        }, "Add random jitter to TTLs to prevent cache stampedes when hot keys expire", "g"),

        /* 24. Messaging Decision */
        "c24-messaging-decision": diagram("Pick the Integration Service by Who Reads and Whether Replay Matters", 272, () => {
            const rows = [
                ["One worker pulls bursts", "Amazon SQS", "1 MiB · DLQ · 14d", "b"],
                ["Broadcast to all teams", "Amazon SNS", "Pub/Sub fan-out", "p"],
                ["Filter JSON by content", "EventBridge", "Rules + Scheduler", "a"],
                ["Multi-step + rollback", "Step Functions", "Saga · 256 KiB", "g"],
                ["Ordered replay stream", "Kinesis / Firehose", "1 MB/s per shard", "b"],
            ];
            let s = "";
            rows.forEach(([need, svc, meta, k], i) => {
                const y = 16 + i * 40;
                s += card(18, y, 224, 32, need, "s", 10.2) + arr(244, y + 16, 286, y + 16, k);
                s += card(290, y, 174, 32, svc, k, 10.8) + note(478, y + 20, meta, k, "start", 10);
            });
            return s;
        }, "SQS = buffer  •  SNS = fan-out  •  EventBridge = route  •  Step Functions = orchestrate", "a"),

        /* 25. Data Lake & Bedrock */
        "c25-lake-and-bedrock": diagram("S3 Parquet + Athena Power Serverless SQL While Bedrock Adds Private AI", 258, () => {
            const top = panel(16, 14, 688, 88, "SERVERLESS DATA LAKE", "b") +
                card(32, 48, 162, 40, "S3 (Parquet/Date)", "g", 10.4) + arr(196, 68, 246, 68, "a") +
                card(250, 48, 176, 40, "AWS Glue Catalog", "b", 10.4) + arr(428, 68, 478, 68, "a") +
                card(482, 48, 204, 40, "Athena ($5/TB) / Redshift", "a", 10.2);
            const bot = panel(16, 112, 688, 88, "PRIVATE GENERATIVE AI", "p") +
                card(32, 146, 162, 40, "S3 Policy PDFs", "b", 10.4) + arr(196, 166, 246, 166, "p") +
                card(250, 146, 176, 40, "Bedrock KB (RAG)", "p", 10.4) + arr(428, 166, 478, 166, "g") +
                card(482, 146, 204, 40, "Claude / Nova + Guardrails", "g", 10.2);
            return top + bot;
        }, "Parquet + partitioning cuts Athena cost ~95%; Bedrock keeps your data private", "p"),

        /* 26. IaC & CI/CD */
        "c26-iac-cicd": diagram("Git Push Synthesises IaC Into a Change Set and Rolls Out via Canary", 248, () => {
            const steps = [
                ["Git Commit", "CDK / SAM / YAML", "b"],
                ["Change Set", "Check Replacement!", "r"],
                ["Deploy Stack", "CloudFormation", "p"],
                ["Canary 10%", "Watch Alarms", "a"],
                ["100% Live", "Or Auto-Rollback", "g"],
            ];
            let s = "";
            steps.forEach(([t, sub, k], i) => {
                const x = 14 + i * 141;
                s += card2(x, 66, 126, 66, t, sub, k);
                if (i < 4) s += arr(x + 128, 99, x + 139, 99, "a");
            });
            return s;
        }, "Set DeletionPolicy: Retain on DBs/buckets and avoid manual console drift", "g"),

        /* 27. X-Ray & SSM */
        "c27-xray-ssm": diagram("X-Ray Traces Every Latency Hop While SSM Replaces SSH Bastions", 260, () => {
            const left = panel(16, 14, 340, 186, "X-RAY TRACE WATERFALL", "a") +
                note(30, 66, "API GW", "b", "start", 10) + box(112, 50, 32, 24, "b", 4) + note(152, 66, "14 ms", "b", "start", 9.6) +
                note(30, 108, "Lambda", "g", "start", 10) + box(144, 92, 46, 24, "g", 4) + note(198, 108, "22 ms", "g", "start", 9.6) +
                note(30, 150, "DynamoDB", "r", "start", 10) + box(190, 134, 148, 24, "r", 4) + note(198, 174, "418 ms BOTTLENECK", "r", "start", 9.8);
            const right = panel(370, 14, 334, 186, "SSM SESSION MANAGER", "g") +
                card2(388, 54, 128, 50, "Engineer CLI", "IAM + CloudTrail", "b") +
                arr(518, 79, 558, 79, "g") +
                card2(562, 54, 124, 50, "Private EC2", "Port 22 CLOSED", "g") +
                card(388, 134, 298, 42, "Outbound HTTPS only — zero bastion host", "p", 10.2);
            return left + right;
        }, "Combine Metrics + Logs + X-Ray Traces; replace SSH keys & bastions with SSM", "a"),

        /* 28. DR Spectrum */
        "c28-dr-spectrum": diagram("Lowering RTO and RPO Raises Both Cost and Architectural Complexity", 258, () => {
            const tiers = [
                ["Backup & Restore", "RTO/RPO: Hours", "$", "s", 56],
                ["Pilot Light", "RTO: 10s min", "$$", "b", 84],
                ["Warm Standby", "RTO: Minutes", "$$$", "a", 112],
                ["Active-Active", "RTO: Near-zero", "$$$$", "r", 140],
            ];
            let s = "";
            tiers.forEach(([name, rto, cost, k, h], i) => {
                const x = 20 + i * 172;
                const y = 192 - h;
                s += mid(x + 77, y - 8, cost, k, 10.6);
                s += box(x, y, 154, h, k, 8);
                s += txt(x + 77, y + 22, name, C.text, 10.6);
                s += mid(x + 77, y + 40, rto, k, 9.6);
            });
            return s;
        }, "RTO = max downtime  •  RPO = max data loss  •  Always rehearse failover drills", "a"),

        /* 29. Compute Mix */
        "c29-compute-mix": diagram("Stack Savings Plans for Baseline, On-Demand for Peaks, Spot for Batch", 258, () => {
            let s = panel(16, 14, 688, 184, "KITEPOST COMPUTE PURCHASING STACK", "g");
            s += box(36, 44, 648, 40, "a", 6) + txt(360, 68, "SPOT INSTANCES (up to 90% off, 2-min warning) — Nightly Batch", C.text, 10.8);
            s += box(36, 94, 648, 40, "b", 6) + txt(360, 118, "ON-DEMAND (flexible) — December Peak Spikes (+9 servers)", C.text, 10.8);
            s += box(36, 144, 648, 40, "g", 6) + txt(360, 168, "1-YR COMPUTE SAVINGS PLAN + GRAVITON (~50% off) — 3 Steady Servers", C.text, 10.8);
            return s;
        }, "Cut waste first -> switch to Graviton (~20% off) -> cover 75% baseline with Savings Plan", "g"),
    };

    if (typeof document === "undefined") {
        module.exports = DIAGRAMS;
        return;
    }
    document.querySelectorAll(".cs-diagram[data-cs-diagram]").forEach((el) => {
        const spec = DIAGRAMS[el.dataset.csDiagram];
        if (!spec) return console.error(`Unknown diagram: ${el.dataset.csDiagram}`);
        el.innerHTML = `<div class="cs-diagram-title">${esc(spec.title)}</div><div class="cs-diagram-stage">${spec.render()}</div>`;
    });
})();
