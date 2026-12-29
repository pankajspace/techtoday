/* ==========================================================================
   AWS Course - whiteboard SVG diagrams
   Fills every <div class="cs-diagram" data-cs-diagram="key"></div>.
   Same visual language as study/dsa/dsa-my-diagrams.js. No dependencies.
   ========================================================================== */
(() => {
    const F = 'font-family="ui-monospace,SFMono-Regular,Consolas,monospace"';
    const C = { bg: "#0d1116", text: "#f3f8fc", muted: "#94a0ad" };
    /* One-letter colour key -> [stroke/label colour, fill, marker name] */
    const P = {
        b: ["#8cc8ff", "rgba(140,200,255,0.12)", "blue"],
        a: ["#e0af68", "rgba(224,175,104,0.12)", "amber"],
        g: ["#73c991", "rgba(115,201,145,0.14)", "green"],
        p: ["#c586c0", "rgba(197,134,192,0.12)", "purple"],
        r: ["#f7768e", "rgba(247,118,142,0.12)", "red"],
        s: ["#8ea0b5", C.bg, "slate"],
    };
    const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

    /* ---- primitives */
    const box = (x, y, w, h, k = "b", rx = 7, sw = 1.6) =>
        `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${P[k][1]}" stroke="${P[k][0]}" stroke-width="${sw}"/>`;
    const txt = (x, y, s, fill = C.text, size = 11, anchor = "middle") =>
        `<text x="${x}" y="${y}" fill="${fill}" ${F} font-size="${size}" font-weight="700" text-anchor="${anchor}">${esc(s)}</text>`;
    /* Free text. k: "" muted, "w" white, or a colour key */
    const note = (x, y, s, k = "", anchor = "start", size = 10.4) => txt(x, y, s, k === "w" ? C.text : k ? P[k][0] : C.muted, size, anchor);
    const mid = (x, y, s, k = "", size = 10.4) => note(x, y, s, k, "middle", size);
    /* Box with one centred label, or a label and a coloured sub-label */
    const card = (x, y, w, h, label, k = "b", size = 11.5) => box(x, y, w, h, k) + txt(x + w / 2, y + h / 2 + 4, label, k === "s" ? C.muted : C.text, size);
    const card2 = (x, y, w, h, label, sub, k = "b") =>
        box(x, y, w, h, k, 9, 1.8) + txt(x + w / 2, y + h / 2 - 3, label, C.text, 11.2) + txt(x + w / 2, y + h / 2 + 12, sub, P[k][0], 9.4);
    /* Titled region that groups other shapes */
    const panel = (x, y, w, h, title, k = "b") =>
        box(x, y, w, h, k, 10) + txt(x + w / 2, y + 21, title, P[k][0], 10.6) +
        `<line x1="${x + 12}" y1="${y + 30}" x2="${x + w - 12}" y2="${y + 30}" stroke="${P[k][0]}" stroke-opacity="0.35"/>`;
    const pill = (x, y, w, h, label, k = "b", size = 10.6) => box(x, y, w, h, k, 7, 1.4) + txt(x + w / 2, y + h / 2 + 4, label, P[k][0], size);

    /* ---- connectors: leave a 4px gap before the target box */
    const seg = (x1, y1, x2, y2, k = "s", dash = "", sw = 1.6) =>
        `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${P[k][0]}" stroke-width="${sw}"${dash ? ` stroke-dasharray="${dash}"` : ""}/>`;
    const arr = (x1, y1, x2, y2, k = "s", dash = "") => seg(x1, y1, x2, y2, k, dash, 1.8).replace("/>", ` marker-end="url(#arr-${P[k][2]})"/>`);
    const curve = (d, k = "g", dash = "") =>
        `<path d="${d}" fill="none" stroke="${P[k][0]}" stroke-width="1.8"${dash ? ` stroke-dasharray="${dash}"` : ""} marker-end="url(#arr-${P[k][2]})"/>`;

    /* ---- composites */
    /* Row of cells. opts: { k, hl: { index: colour }, idx: show indices above, h } */
    const cells = (list, x, y, cw, { k = "b", hl = {}, idx = false, h = 32 } = {}) =>
        list.map((v, i) => card(x + i * cw, y, cw - 6, h, v, hl[i] || k, 11.8) + (idx ? mid(x + i * cw + (cw - 6) / 2, y - 7, i, "", 9.4) : "")).join("");
    /* nodes: { id: [x, y, label, colour] }, edges: [[from, to, colour, dash]] */
    const net = (nodes, edges, directed = false, r = 18) => edges.map(([a, b, k = "s", dash = ""]) => {
        const [x1, y1] = nodes[a], [x2, y2] = nodes[b];
        const d = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / d, uy = (y2 - y1) / d;
        return (directed ? arr : seg)(x1 + ux * r, y1 + uy * r, x2 - ux * (r + (directed ? 4 : 0)), y2 - uy * (r + (directed ? 4 : 0)), k, dash);
    }).join("") + Object.values(nodes).map(([x, y, label, k = "b"]) =>
        `<circle cx="${x}" cy="${y}" r="${r}" fill="${P[k][1]}" stroke="${P[k][0]}" stroke-width="1.8"/>` + txt(x, y + 4, label, C.text, 11.4)).join("");

    /* ---- frame: 720 wide, arrow markers with unique ids, takeaway strip at the bottom */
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
        "zonal-regional-global": diagram("Who Copies Your Data? It Depends on Where the Service Lives", 292, () => {
            const col = (x, title, k, items, note1, note2) => panel(x, 12, 218, 218, title, k) +
                items.map((t, i) => card(x + 16, 54 + i * 36, 186, 28, t, k, 11)).join("") + mid(x + 109, 202, note1, "w", 10.6) + mid(x + 109, 218, note2, "", 9.8);
            return col(14, "ZONAL: one AZ", "a", ["EC2 instance", "EBS volume", "subnet"], "you run it twice or more", "one AZ down = this one down") +
                col(251, "REGIONAL: all AZs", "g", ["S3, DynamoDB", "SQS, Lambda", "KMS, load balancer"], "AWS already spreads it", "one AZ down = still working") +
                col(488, "GLOBAL: one control plane", "p", ["IAM", "Route 53", "CloudFront"], "works everywhere", "but is edited in us-east-1");
        }, "Ask of every service first: zonal, regional or global? The answer tells you what can fail", "b"),

        "vpc-three-questions": diagram("Three Checks Between Two Machines in a VPC", 290, () => {
            let s = card2(16, 84, 94, 48, "app", "10.0.48.7", "b") + arr(112, 108, 138, 108, "a");
            s += card2(142, 84, 130, 48, "route table", "is there a path?", "p") + arr(274, 108, 300, 108, "a");
            s += card2(304, 84, 130, 48, "network ACL", "allowed inbound?", "p") + arr(436, 108, 462, 108, "a");
            s += card2(466, 84, 130, 48, "security group", "app may use 5432?", "p") + arr(598, 108, 622, 108, "g");
            s += card2(626, 84, 80, 48, "database", "answers", "g");
            s += mid(360, 40, "request, checked three times", "a", 11);
            s += curve("M 666 136 L 666 190 L 372 190 L 372 138", "s", "5 4") + curve("M 366 138 L 366 190 L 63 190 L 63 138", "s", "5 4");
            s += mid(531, 208, "security group remembers: no check", "g") + mid(216, 208, "ACL forgets: checks the reply too", "r");
            return s + mid(360, 60, "wrong answer at any step = silence, and the client times out", "", 10);
        }, "Hang with no error? Check route, then ACL in both directions, then security group", "p"),

        "compute-ladder": diagram("Choose Compute by the First Yes", 356, () => {
            const rows = [["only static files?", "S3 + CloudFront", "nothing to run", "g"], ["short work, started by an event?", "Lambda", "you own the code", "g"],
                ["one container that needs a URL?", "ECS Express Mode", "+ the image", "b"], ["a normal production service?", "ECS on Fargate", "+ scaling and rollout", "b"],
                ["a NAMED need for Kubernetes?", "EKS", "+ cluster and add-ons", "a"], ["GPU fleet, licence, full control?", "EC2", "+ operating system", "r"]];
            return mid(152, 22, "QUESTION", "", 10) + mid(402, 22, "ANSWER", "", 10) + mid(606, 22, "WHAT YOU LOOK AFTER", "", 10) + rows.map(([q, a, own, k], i) => {
                const y = 32 + i * 44, w = 90 + i * 22;
                return card(24, y, 256, 32, q, "p", 11) + arr(282, y + 16, 318, y + 16, "g") + mid(300, y + 10, "yes", "g", 9.4) + card(322, y, 160, 32, a, k, 11.5) +
                    box(506, y + 5, w, 22, k, 4) + note(512, y + 20, own, "w", "start", 9.6) + (i < 5 ? arr(152, y + 34, 152, y + 42, "s") : "");
            }).join("");
        }, "Every step down gives more control and more work. Go down only when a reason forces you", "g"),

        "dual-write": diagram("The Dual-Write Gap, and the Outbox That Closes It", 306, () => {
            let s = panel(14, 12, 336, 232, "TWO SEPARATE WRITES", "r") + panel(370, 12, 336, 232, "OUTBOX: ONE TRANSACTION", "g");
            s += card(34, 58, 130, 32, "1. save order", "b", 11) + arr(166, 74, 196, 74, "b") + card(200, 58, 130, 32, "database  ok", "g", 11);
            s += card(34, 112, 296, 32, "process dies here", "r", 11);
            s += card(34, 166, 130, 32, "2. publish event", "s", 11) + arr(166, 182, 196, 182, "s", "4 4") + card(200, 166, 130, 32, "event bus", "s", 11);
            s += mid(182, 226, "order exists, warehouse never hears of it", "r");
            s += box(390, 54, 296, 62, "b") + mid(538, 70, "one commit: both or neither", "", 9.8) + card(402, 78, 130, 28, "order row", "b", 11) + card(544, 78, 130, 28, "outbox row", "a", 11);
            s += arr(609, 118, 609, 138, "a") + card(544, 142, 130, 32, "relay", "p", 11) + arr(542, 158, 520, 158, "a") + card(402, 142, 114, 32, "event bus", "g", 11);
            s += mid(538, 200, "relay dies? it publishes again later", "w") + mid(538, 226, "so consumers must accept duplicates", "g");
            return s;
        }, "Never lost, sometimes twice: that is the trade, and idempotent consumers make it safe", "g"),

        "account-tree": diagram("One Mistake Stays Inside One Account", 330, () => {
            const line = (x1, x2) => seg(x1, 100, x2, 100, "s") + "";
            let s = card2(270, 14, 180, 44, "management account", "billing and policies only", "p") + seg(360, 60, 360, 100, "s") + line(110, 610);
            [[110, "Security OU"], [277, "Infrastructure OU"], [443, "NonProd OU"], [610, "Prod OU"]].forEach(([x, t], i) => { s += seg(x, 100, x, 112, "s") + card(x - 74, 114, 148, 30, t, i === 2 ? "a" : "b", 11) + seg(x, 146, x, 164, "s"); });
            const acc = (x, y, t, k) => card(x - 70, y, 140, 30, t, k, 10.8);
            s += acc(110, 166, "log-archive", "b") + acc(110, 204, "security-tooling", "b") + acc(277, 166, "network", "b") + acc(277, 204, "shared-services", "b");
            s += acc(443, 166, "web-dev", "r") + acc(443, 204, "payments-dev", "b") + acc(610, 166, "web-prod", "g") + acc(610, 204, "payments-prod", "g");
            s += mid(443, 254, "leaked key: this account only", "r") + mid(610, 254, "not reachable", "g") + mid(194, 254, "an SCP on an OU limits all accounts below it", "p", 9.8);
            return s;
        }, "Accounts cost nothing. An account border is the strongest wall AWS gives you", "p"),

        "iam-gates": diagram("How One Request Becomes ALLOW or DENY", 350, () => {
            const g = (y, title, sub, no) => card2(40, y, 330, 42, title, sub, "p") + arr(372, y + 21, 466, y + 21, "r") + mid(420, y + 14, no, "r", 9.6);
            let s = g(14, "1. explicit Deny in ANY policy?", "SCP, RCP, identity, resource, boundary, session", "yes") + arr(205, 58, 205, 72, "g");
            s += g(76, "2. SCP and RCP allow it?", "the ceiling of the organization", "no") + arr(205, 120, 205, 134, "g");
            s += g(138, "3. does somebody say Allow?", "identity OR resource policy (other account: both)", "nobody") + arr(205, 182, 205, 196, "g");
            s += g(200, "4. boundary and session allow it?", "only if they exist", "no") + arr(205, 244, 205, 256, "g");
            s += card(105, 260, 200, 30, "ALLOW", "g", 13);
            s += box(470, 14, 226, 228, "r", 9) + txt(583, 110, "DENY", P.r[0], 20) + mid(583, 136, "gate 1: final, no Allow helps", "w", 10) + mid(583, 154, "gate 3: just add the Allow", "w", 10) + mid(583, 172, "gates 2, 4: raise the ceiling", "w", 10);
            return s;
        }, "Adding permissions repairs only gate 3. For the others, look outside the role's policy", "p"),

        "peering-vs-tgw": diagram("Five VPCs: Ten Peerings, or Five Attachments", 316, () => {
            const ring = (cx, cy, r) => [0, 1, 2, 3, 4].map((i) => { const t = -Math.PI / 2 + i * 2 * Math.PI / 5; return [Math.round(cx + r * Math.cos(t)), Math.round(cy + r * Math.sin(t))]; });
            const mesh = {}, hub = {}, me = [], he = [];
            ring(182, 152, 74).forEach(([x, y], i) => { mesh["m" + i] = [x, y, "ABCDE"[i], "b"]; for (let j = 0; j < i; j++) me.push(["m" + j, "m" + i, "r"]); });
            ring(538, 152, 74).forEach(([x, y], i) => { hub["h" + i] = [x, y, "ABCDE"[i], "b"]; he.push(["h" + i, "tgw", "g"]); });
            hub.tgw = [538, 152, "TGW", "g"];
            return panel(14, 12, 336, 244, "PEERING: every pair", "r") + net(mesh, me) + mid(182, 246, "n(n-1)/2:  5 VPCs = 10,  18 VPCs = 153", "r") +
                panel(370, 12, 336, 244, "TRANSIT GATEWAY: one hub", "g") + net(hub, he) + mid(538, 246, "n:  5 VPCs = 5,  18 VPCs = 18", "g");
        }, "Peering is cheaper per GB. The hub is cheaper in work, and its route tables separate spokes", "b"),

        "storage-choice": diagram("Which Storage? Ask Who Needs the Data, and How", 326, () => {
            const rows = [["one machine, a database or boot disk", "EBS", "one AZ, lowest latency", "b"], ["many Linux machines, one shared folder", "EFS", "a network trip per file", "b"],
                ["Windows shares, or very fast clusters", "FSx", "SMB, or Lustre for HPC", "b"], ["programs that can use an HTTP API", "S3", "cheapest, no size limit", "g"], ["a program needs a PATH to data in S3", "S3 Files", "S3 stays the original", "a"]];
            return rows.map(([q, a, n, k], i) => { const y = 18 + i * 50; return card(20, y, 296, 36, q, "p", 11) + arr(318, y + 18, 366, y + 18, k) + card(370, y, 120, 36, a, k, 13) + note(508, y + 22, n, k === "g" ? "g" : "", "start", 11); }).join("");
        }, "Can the program be changed to use the S3 API? Then do that: least cost, most scale", "g"),

        "multi-az-vs-replica": diagram("A Standby Protects, a Read Replica Helps", 306, () => {
            let s = panel(14, 12, 336, 232, "MULTI-AZ STANDBY", "g") + panel(370, 12, 336, 232, "READ REPLICA", "a");
            s += card2(34, 62, 120, 48, "primary", "AZ a", "b") + arr(156, 86, 206, 86, "g") + card2(210, 62, 120, 48, "standby", "AZ b", "s") + mid(182, 76, "sync", "g", 9.6);
            s += note(34, 144, "commit waits for both copies", "w") + note(34, 168, "failover: automatic, about 1-2 min", "w") + note(34, 192, "lost data: none", "g") + note(34, 216, "serves reads: no", "r");
            s += card2(390, 62, 120, 48, "primary", "all writes", "b") + arr(512, 86, 562, 86, "a", "5 4") + card2(566, 62, 120, 48, "replica", "reports, reads", "a") + mid(538, 76, "later", "a", 9.6);
            s += note(390, 144, "commit does not wait", "w") + note(390, 168, "promotion: by hand", "w") + note(390, 192, "lost data: the lag, perhaps seconds", "r") + note(390, 216, "serves reads: yes", "g");
            return s;
        }, "Neither is a backup: a wrong DELETE reaches both copies. Keep snapshots and test a restore", "p"),

        "cache-aside-flow": diagram("Cache-Aside: One Loads, the Others Wait", 300, () => {
            let s = card2(20, 92, 110, 48, "500 requests", "same key", "b") + arr(132, 116, 188, 116, "b") + card2(192, 92, 120, 48, "cache", "about 1 ms", "p");
            s += arr(314, 104, 408, 44, "g") + mid(346, 62, "hit", "g") + card2(412, 20, 140, 44, "answer", "done", "g");
            s += arr(314, 118, 408, 118, "a") + mid(360, 110, "miss", "a") + card2(412, 94, 140, 48, "take a lock", "first one wins", "a");
            s += arr(554, 118, 594, 118, "a") + card2(598, 94, 104, 48, "database", "1 query", "a");
            s += curve("M 650 146 L 650 220 L 252 220 L 252 146", "a", "5 4") + mid(451, 212, "fill the cache: TTL + a random extra", "a");
            s += card(412, 160, 140, 28, "499 wait, then read", "s", 10.2) + arr(410, 174, 294, 144, "s", "4 4");
            return s;
        }, "Without the lock, all 500 misses hit the database in the same second", "a"),

        "lambda-cold-warm": diagram("Cold Start: You Wait for Everything Before the Handler", 262, () => {
            const X = 96, seg2 = (x, w, y, t, k) => card(x, y, w - 4, 36, t, k, 10.6);
            let s = note(20, 72, "1st request", "w") + seg2(X, 100, 50, "micro-VM", "s") + seg2(X + 100, 80, 50, "code", "s") + seg2(X + 180, 260, 50, "INIT: imports, clients", "a") + seg2(X + 440, 160, 50, "handler", "g");
            s += note(20, 144, "2nd request", "w") + seg2(X, 160, 122, "handler", "g") + note(X + 172, 144, "same environment: nothing else runs again", "g");
            s += mid(X + 90, 36, "AWS pays", "", 10) + mid(X + 388, 36, "you pay (INIT since August 2025)", "a", 10);
            s += seg(X, 100, X + 596, 100, "s") + mid(X + 298, 114, "what the first user waits for", "", 9.8);
            return s + mid(360, 190, "30 requests at the same moment = 30 environments = 30 cold starts", "r");
        }, "Shorten INIT first: smaller bundle, fewer imports, more memory. Then think about paying", "a"),

        "ecs-two-roles": diagram("Two Roles, Two Moments in the Life of a Task", 300, () => {
            let s = panel(14, 12, 336, 226, "EXECUTION ROLE: used by ECS", "a") + panel(370, 12, 336, 226, "TASK ROLE: used by your code", "g");
            s += mid(182, 60, "before your code runs", "", 10) + ["pull the image from ECR", "read secrets for the environment", "create the log stream"].map((t, i) => card(44, 74 + i * 38, 276, 30, t, "a", 11)).join("");
            s += mid(538, 60, "while your code runs", "", 10) + ["DynamoDB PutItem", "S3 GetObject", "SQS SendMessage"].map((t, i) => card(400, 74 + i * 38, 276, 30, t, "g", 11)).join("");
            s += mid(182, 212, "missing? the task never starts", "r", 11) + mid(538, 212, "missing? AccessDenied in the app log", "r", 11);
            return s;
        }, "Task stops before the first log line: execution role. Error inside your log: task role", "p"),

        "saga-compensation": diagram("A Saga Undoes in Reverse Order", 276, () => {
            const S = [["reserve stock", "g"], ["charge card", "g"], ["book shipping", "r"], ["send e-mail", "s"]];
            let s = S.map(([t, k], i) => card2(20 + i * 176, 40, 152, 48, t, k === "g" ? "done" : k === "r" ? "FAILED" : "never runs", k) + (i < 3 ? arr(174 + i * 176, 64, 192 + i * 176, 64, i < 2 ? "g" : "s", i < 2 ? "" : "4 4") : "")).join("");
            s += curve("M 448 92 L 448 164 L 352 164", "a") + card2(196, 140, 152, 48, "refund card", "undo step 2", "a") + arr(194, 164, 176, 164, "a") + card2(20, 140, 152, 48, "release stock", "undo step 1", "a");
            s += mid(556, 160, "the engine saved which", "w") + mid(556, 176, "steps were finished", "w");
            return s;
        }, "Put the step that cannot be undone last: money can go back, an e-mail cannot", "a"),

        "fanout-queues": diagram("One Broken Consumer Does Not Stop the Others", 306, () => {
            let s = card2(16, 106, 110, 48, "order service", "publishes once", "b") + arr(128, 130, 158, 130, "b") + card2(162, 106, 110, 48, "EventBridge", "3 rules match", "p");
            [[24, "warehouse", "1 waiting", "g", "works"], [110, "analytics", "3 waiting", "g", "works"], [196, "e-mail", "8,214 waiting", "r", "is down"]].forEach(([y, n, d, k, st]) => {
                s += arr(274, 130, 318, y + 22, "p") + card2(322, y, 130, 44, n + " queue", d, k === "g" ? "b" : "a") + arr(454, y + 22, 494, y + 22, k === "g" ? "g" : "r", k === "g" ? "" : "4 4") + card2(498, y, 120, 44, n, st, k);
            });
            s += arr(620, 218, 640, 218, "r") + card(644, 200, 60, 36, "DLQ", "r", 12);
            return s;
        }, "The queue turns an outage into a backlog. When e-mail is back, it works through the 8,214", "g"),

        "rag-flow": diagram("Grounded Answers: the Model May Only Use What Was Found", 300, () => {
            let s = card2(16, 26, 140, 48, "question", "refund after 90 days?", "b") + arr(158, 50, 196, 50, "b") + card2(200, 26, 140, 48, "knowledge base", "search by meaning", "p") + arr(342, 50, 380, 50, "a");
            s += box(384, 16, 320, 78, "a") + mid(544, 34, "the 3 best passages", "a") + mid(544, 56, "\"Refunds within 30 days ...\"   policy.pdf", "w", 10) + mid(544, 76, "\"Gift cards are never refunded\"   policy.pdf", "w", 10);
            s += arr(544, 96, 544, 134, "a") + card2(460, 138, 168, 48, "model", "question + passages", "p") + arr(458, 162, 398, 162, "b");
            s += card2(226, 138, 168, 48, "guardrail", "do passages support it?", "p") + arr(224, 162, 160, 162, "g") + card2(16, 138, 140, 48, "answer + source", "No, only 30 days.", "g");
            s += arr(310, 188, 310, 214, "r") + mid(310, 232, "not supported: blocked, safe message instead", "r");
            return s;
        }, "Bad retrieval gives bad answers with good grammar. Test the search before the model", "a"),

        "dns-failover-timeline": diagram("Why DNS Failover Takes Minutes, Not Seconds", 268, () => {
            const X = 110, sc = 3.5, at = (t) => X + t * sc;
            let s = seg(at(0), 150, at(165), 150, "s", "", 2);
            [[0, "0 s"], [30, "30 s"], [60, "60 s"], [90, "90 s"], [150, "150 s"]].forEach(([t, l]) => { s += seg(at(t), 145, at(t), 155, "s") + mid(at(t), 170, l); });
            s += card(at(0), 30, 90 * sc - 6, 32, "3 failed checks x 30 s", "r", 11) + card(at(90), 30, 60 * sc - 6, 32, "old answer cached, TTL 60 s", "a", 10.4) + note(18, 50, "waiting for", "w", "start", 10);
            s += note(18, 104, "users go to", "w", "start", 10) + card(at(0), 86, 90 * sc - 6, 30, "dead endpoint", "r", 11) + card(at(90), 86, 60 * sc - 6, 30, "some dead, some new", "a", 10.6) + arr(at(150), 101, at(165), 101, "g");
            s += mid(at(0), 192, "endpoint fails", "r", 10) + mid(at(90), 192, "marked unhealthy", "a", 10) + mid(at(150), 192, "everybody moved", "g", 10);
            return s;
        }, "Need less? 10 s checks, or an anycast address (Global Accelerator) that has no DNS cache", "p"),

        "dr-ladder": diagram("Every Step to the Right Buys Time With Money", 320, () => {
            const cols = [["Backup & restore", "hours", "hours", 26, "g"], ["Pilot light", "seconds-minutes", "10s of minutes", 56, "b"], ["Warm standby", "seconds", "minutes", 96, "a"], ["Active-active", "near zero", "seconds", 160, "r"]];
            return note(16, 210, "monthly cost", "", "start", 10) + seg(110, 200, 706, 200, "s") + cols.map(([n, rpo, rto, h, k], i) => {
                const x = 118 + i * 148;
                return box(x + 26, 200 - h, 84, h, k, 4) + mid(x + 68, 222, n, "w", 11) + mid(x + 68, 242, rpo, k, 10) + mid(x + 68, 260, rto, k, 10);
            }).join("") + note(16, 242, "data lost", "", "start", 10) + note(16, 260, "time down", "", "start", 10);
        }, "Ask for RPO and RTO first, then take the cheapest column that meets both", "g"),

        "kms-two-keys": diagram("Envelope Encryption: a Key That Locks the Key", 306, () => {
            let s = panel(14, 12, 190, 226, "KMS (hardware)", "p") + card(32, 58, 154, 32, "KMS key", "p", 12) + mid(109, 108, "never leaves", "", 10) + mid(109, 156, "every use is checked", "", 10) + mid(109, 172, "by policy and logged", "", 10);
            s += arr(206, 66, 262, 66, "a") + card2(266, 44, 170, 42, "data key, plain", "in memory only", "a") + arr(206, 126, 262, 126, "g") + card2(266, 104, 170, 42, "data key, encrypted", "useless without KMS", "g");
            s += arr(438, 66, 478, 66, "a") + card2(482, 44, 212, 42, "encrypt 5 GB locally", "then forget the plain key", "a");
            s += box(482, 104, 212, 94, "g") + mid(588, 122, "stored together in S3", "g") + card(494, 132, 188, 26, "encrypted file", "b", 11) + card(494, 164, 188, 26, "encrypted data key", "g", 11) + arr(438, 126, 478, 126, "g") + arr(588, 88, 588, 102, "a");
            s += curve("M 588 200 L 588 220 L 208 220", "s", "5 4") + mid(398, 212, "to read: send only the encrypted key to KMS", "", 10);
            return s;
        }, "Disable the KMS key and every file it protects becomes unreadable within minutes", "p"),

        "deploy-strategies": diagram("Three Ways From Version 1 to Version 2", 322, () => {
            const cell = (x, y, v) => card(x, y, 30, 24, v, v === "1" ? "b" : v === "2" ? "g" : "s", 11);
            const row = (x, y, str) => [...str].map((v, i) => cell(x + i * 35, y, v)).join("");
            const col = (x, title, k, rows, a, b) => panel(x, 12, 218, 246, title, k) + rows.map(([r, t], i) => row(x + 24, 52 + i * 48, r) + mid(x + 109, 90 + i * 48, t, "", 9.6)).join("") + mid(x + 109, 216, a, "w", 10) + mid(x + 109, 240, b, k, 10);
            return col(14, "ROLLING", "b", [["11111", "start"], ["11222", "both versions serve"], ["22222", "end"]], "little extra capacity", "way back: roll again, minutes") +
                col(251, "BLUE / GREEN", "a", [["11111", "blue has all traffic"], ["22222", "green: tested, no users"], ["22222", "switch everybody at once"]], "double capacity for a while", "way back: switch, seconds") +
                col(488, "CANARY", "g", [["11111", "start"], ["11112", "a few users, watch alarms"], ["22222", "alarms quiet: the rest"]], "needs traffic and good metrics", "way back: automatic, few hurt");
        }, "All three run two versions at once, so the database must fit both: expand, migrate, contract", "p"),

        /* ---- Basic topics 1-10 ---- */

        "region-az-nesting": diagram("One AZ Fails, the Region Keeps Serving", 292, () => {
            let s = panel(14, 12, 452, 224, "REGION us-east-1", "b") + card(34, 50, 412, 28, "load balancer: only healthy AZs get traffic", "p", 10.8);
            [["AZ a", "web-1", "power lost", "r"], ["AZ b", "web-2", "serving", "g"], ["AZ c", "web-3", "serving", "g"]].forEach(([az, name, st, k], i) => {
                const x = 34 + i * 142;
                s += arr(x + 64, 80, x + 64, 98, k, k === "r" ? "4 3" : "") + box(x, 102, 128, 96, k === "r" ? "r" : "s", 8) + note(x + 12, 121, az, k === "r" ? "r" : "") + card2(x + 12, 132, 104, 52, name, st, k);
            });
            s += mid(240, 220, "separate power and network, under 2 ms apart", "", 9.8);
            s += panel(500, 12, 206, 224, "REGION eu-west-1", "s") + [0, 1, 2].map((i) => card(520 + i * 58, 102, 50, 44, "AZ", "s", 10.4)).join("");
            s += mid(603, 70, "own endpoints, own prices", "", 9.6) + mid(603, 176, "nothing of yours is here", "w", 10) + mid(603, 194, "unless you put it here", "w", 10);
            return s + seg(470, 124, 496, 124, "s", "3 4") + mid(483, 114, "no", "r", 9.4) + mid(483, 142, "copy", "r", 9.4);
        }, "Three AZs is the normal way to run. A second Region is a decision, and costs far more", "g"),

        "iam-statement-match": diagram("A Statement Counts Only When Every Part Matches the Request", 304, () => {
            const rows = [["s3:GetObject", "Action: s3:GetObject"], ["acme-reports/2026/q1.csv", "Resource: acme-reports/2026/*"], ["sent over HTTPS", "SecureTransport: true"], ["caller tag team=analytics", "PrincipalTag/team: analytics"]];
            let s = mid(116, 24, "THE REQUEST", "", 10) + mid(390, 24, "ONE STATEMENT IN THE POLICY", "", 10);
            rows.forEach(([req, st], i) => {
                const y = 34 + i * 38;
                s += card(16, y, 200, 28, req, "b", 10.4) + arr(218, y + 14, 266, y + 14, "g") + mid(242, y + 8, "fits", "g", 9.4) + card(270, y, 240, 28, st, "p", 10.4) + seg(512, y + 14, 526, y + 14, "g");
            });
            s += seg(526, 48, 526, 162, "g") + arr(526, 105, 548, 105, "g") + card2(552, 80, 152, 50, "Effect: Allow", "all four fit", "g");
            s += note(16, 202, "same caller, last year's file:", "", "start", 9.8);
            s += card(16, 212, 200, 28, "acme-reports/2025/q4.csv", "r", 10.4) + arr(218, 226, 266, 226, "r", "4 3") + mid(242, 220, "no", "r", 9.4) + card(270, 212, 240, 28, "Resource: acme-reports/2026/*", "p", 10.4);
            return s + arr(512, 226, 548, 226, "r", "4 3") + card2(552, 202, 152, 46, "statement ignored", "no Allow left: denied", "r");
        }, "No statement fits = nobody said Allow = denied. Look for the one part that is slightly off", "p"),

        "key-vs-role-session": diagram("A Stolen Key Works for Months, a Stolen Session for an Hour", 250, () => {
            const X = [170, 300, 430, 560, 700], T = ["stolen", "1 hour", "1 day", "1 month", "months"];
            let s = note(16, 50, "IAM user key", "w", "start", 11) + note(16, 66, "never expires", "r", "start", 9.6) + card(170, 36, 530, 34, "still works: nobody has noticed the leak yet", "r", 11);
            s += note(16, 110, "role session", "w", "start", 11) + note(16, 126, "expires by itself", "g", "start", 9.6) + card(170, 96, 124, 34, "works", "a", 11) + card(306, 96, 394, 34, "expired: every call is refused", "s", 11);
            s += seg(170, 156, 700, 156, "s", "", 2) + X.map((x, i) => seg(x, 151, x, 161, "s") + txt(x, 176, T[i], i ? C.muted : P.r[0], 10, i === 4 ? "end" : i ? "middle" : "start")).join("");
            return s + seg(300, 88, 300, 150, "g", "3 4");
        }, "You cannot stop every leak. A role makes the leaked credential worthless after an hour", "g"),

        "credential-chain": diagram("The First Source With Credentials Wins, the Rest Are Never Read", 344, () => {
            const rows = [["1. values passed in code", "s", "nothing here: try the next one", ""], ["2. environment variables", "a", "found: an old key. The search stops here", "a"],
                ["3. ~/.aws config and credentials", "s", "never read", ""], ["4. SSO or aws login session", "s", "never read: your fresh SSO login is here", "r"],
                ["5. web identity token", "s", "never read", ""], ["6. container credentials", "s", "never read", ""], ["7. EC2 instance metadata", "s", "never read", ""]];
            return mid(160, 22, "THE SDK LOOKS IN THIS ORDER", "", 10) + mid(520, 22, "ON A LAPTOP WITH AN OLD EXPORTED KEY", "", 10) + rows.map(([t, k, st, sk], i) => {
                const y = 32 + i * 38;
                return card(20, y, 280, 26, t, k, 10.6) + (i === 0 ? arr(160, 60, 160, 66, "a") : "") + (i === 1 ? arr(302, y + 13, 334, y + 13, "a") : seg(302, y + 13, 334, y + 13, "s", "2 4")) + note(342, y + 17, st, sk, "start", 10.2);
            }).join("");
        }, "Wrong account? Run aws sts get-caller-identity first, then env | grep AWS_", "a"),

        "retry-layers": diagram("Three Tries at Each of Five Layers Is 243 Calls", 262, () => {
            const rows = [["only 1 layer retries", 3, "g"], ["2 layers retry", 9, "a"], ["3 layers retry", 27, "a"], ["4 layers retry", 81, "a"], ["all 5 layers retry", 243, "r"]];
            return mid(110, 22, "WHO TRIES 3 TIMES", "", 10) + mid(420, 22, "CALLS THAT REACH THE LAST SERVICE, FOR ONE USER REQUEST", "", 10) + rows.map(([t, n, k], i) => {
                const y = 32 + i * 34, w = Math.max(6, Math.round(n * 1.7));
                return note(20, y + 17, t, i === 0 ? "g" : "w", "start", 10.6) + box(200, y, w, 24, k, 4) +
                    (n === 243 ? mid(200 + w / 2, y + 16, "243 calls hit a service that is already struggling", "w", 10) : note(200 + w + 10, y + 16, n + " calls", k, "start", 10.6));
            }).join("") + note(450, 104, "every extra layer", "", "start", 10) + note(450, 120, "multiplies by 3", "p", "start", 10.6);
        }, "Retry at one layer, with a total time budget. Every other layer fails fast and passes the error up", "r"),

        "vpc-public-private": diagram("A Subnet Is Public Only Because Its Route Points at the Internet Gateway", 328, () => {
            let s = card2(16, 100, 92, 48, "internet", "anyone", "s") + arr(110, 116, 132, 116, "g") + arr(132, 132, 112, 132, "g") + card2(136, 100, 110, 48, "IGW", "internet gateway", "b");
            s += box(268, 12, 438, 258, "s", 10) + note(282, 32, "VPC  10.0.0.0/16", "w", "start", 10.6);
            s += box(282, 42, 410, 102, "g") + note(296, 62, "PUBLIC SUBNET  10.0.1.0/24", "g") + card2(296, 76, 118, 48, "load balancer", "has a public IP", "b") + card2(430, 76, 118, 48, "NAT Gateway", "has a public IP", "b");
            s += mid(623, 68, "its route table", "p", 9.4) + card2(566, 76, 114, 48, "0.0.0.0/0", "to the IGW", "p");
            s += box(282, 156, 410, 102, "b") + note(296, 176, "PRIVATE SUBNET  10.0.11.0/24", "b") + card2(296, 190, 118, 48, "database", "private IP only", "b") + card2(430, 190, 118, 48, "app server", "private IP only", "b");
            s += mid(623, 182, "its route table", "p", 9.4) + card2(566, 190, 114, 48, "0.0.0.0/0", "to the NAT", "p");
            s += arr(248, 116, 292, 104, "g") + mid(190, 90, "in and out", "g", 9.8) + arr(489, 186, 489, 128, "a") + note(497, 176, "out only", "a", "start", 9.6);
            return s + curve("M 62 152 L 62 214 L 276 214", "r", "5 4") + mid(170, 206, "no route in", "r", 10) + mid(170, 232, "cannot be reached", "r", 9.6) + mid(170, 246, "from the internet", "r", 9.6);
        }, "There is no checkbox called public. Change one route and a public subnet is private", "p"),

        "price-four-ways": diagram("The Same $100 Server at Four Prices, and What Each Discount Costs You", 262, () => {
            const rows = [["On-Demand", 100, "$100", "b", "nothing: stop it any second"], ["Compute Savings Plan", 34, "from $34", "g", "a 1 or 3 year promise to spend"],
                ["EC2 Instance Savings Plan", 28, "from $28", "g", "also: one family, one Region"], ["Spot", 10, "from $10", "a", "AWS can take it back in 2 min"]];
            return mid(322, 22, "PRICE PER MONTH", "", 10) + mid(586, 22, "WHAT YOU GIVE UP", "", 10) + rows.map(([t, pct, price, k, lose], i) => {
                const y = 34 + i * 42, w = pct * 2;
                return note(16, y + 19, t, "w", "start", 10.6) + box(206, y, w, 28, k, 4) + note(206 + w + 8, y + 19, price, k, "start", 10.6) + note(476, y + 19, lose, i === 3 ? "r" : "", "start", 10.2);
            }).join("") + seg(462, 32, 462, 192, "s", "2 4");
        }, "Commit for the steady baseline, use Spot for work that can be interrupted, switch the rest off", "g"),

        "data-transfer-prices": diagram("Bytes Come In Free, and Pay to Leave or to Cross an AZ", 300, () => {
            let s = card2(16, 60, 100, 52, "internet", "your users", "s") + box(230, 12, 476, 230, "s", 10) + note(244, 32, "ONE REGION", "w", "start", 10.6);
            s += box(244, 42, 448, 84, "b") + note(256, 60, "AZ a", "b") + card(310, 70, 130, 36, "web server", "b", 11) + card(520, 70, 130, 36, "app server", "b", 11);
            s += box(244, 150, 448, 84, "b") + note(256, 168, "AZ b", "b") + card(520, 178, 130, 36, "database", "b", 11);
            s += arr(118, 76, 306, 80, "g") + mid(174, 68, "in: free", "g", 10.4) + arr(306, 98, 120, 96, "r") + mid(174, 114, "out: $0.09/GB", "r", 10.4);
            s += arr(442, 88, 516, 88, "g") + mid(479, 80, "free", "g", 10) + mid(479, 104, "same AZ", "g", 9.4) + arr(575, 108, 575, 174, "a") + arr(595, 176, 595, 110, "a") + note(563, 143, "$0.01/GB each way", "a", "end", 10.2);
            s += note(16, 164, "also paid per GB:", "", "start", 10) + note(16, 182, "NAT Gateway  $0.045", "a", "start", 10.4) + note(16, 200, "Region to Region", "a", "start", 10.4);
            return s;
        }, "Before you tune instance sizes, group the bill by usage type and look for DataTransfer", "a"),

        "s3-flat-keys": diagram("Folders Are Drawn by the Console: S3 Stores One Flat List of Keys", 294, () => {
            let s = panel(14, 12, 290, 226, "WHAT THE CONSOLE SHOWS", "s") + panel(324, 12, 382, 226, "WHAT S3 STORES", "a");
            s += card(34, 52, 110, 26, "reports/", "s", 10.6) + seg(52, 80, 52, 103, "s") + seg(52, 103, 68, 103, "s") + card(72, 90, 110, 26, "2026/", "s", 10.6);
            s += seg(90, 118, 90, 175, "s") + seg(90, 141, 106, 141, "s") + seg(90, 175, 106, 175, "s") + card(110, 128, 110, 26, "q1.csv", "b", 10.6) + card(110, 162, 110, 26, "q2.csv", "b", 10.6);
            s += mid(159, 212, "a view made from the slashes", "", 9.8) + mid(159, 226, "no folder exists anywhere", "r", 9.8);
            s += mid(444, 56, "key: one string", "a", 9.8) + mid(636, 56, "object: one blob", "b", 9.8);
            [["reports/2026/q1.csv", "48,291 bytes"], ["reports/2026/q2.csv", "51,044 bytes"], ["logs/app.log", "2 MB"]].forEach(([k, v], i) => {
                const y = 66 + i * 38;
                s += card(340, y, 208, 28, k, "a", 10.6) + arr(550, y + 14, 576, y + 14, "s") + card(580, y, 112, 28, v, "b", 10.4);
            });
            return s + note(340, 196, "prefix reports/2026/ = every key that starts so", "p", "start", 9.8) + note(340, 216, "a write replaces the whole blob, or does nothing", "w", "start", 9.8);
        }, "No folders and no editing in place: list by prefix, and replace an object to change one byte", "a"),

        "s3-class-stairs": diagram("Each Step Down Is Cheaper to Keep and Dearer to Read", 292, () => {
            const steps = [["Standard", 0.023, "$0.023", "day 0", "no retrieval fee", "g", "b"], ["Standard-IA", 0.0125, "$0.0125", "day 30", "read: $0.01/GB", "a", "b"],
                ["Glacier Instant", 0.004, "$0.004", "day 90", "read: $0.03/GB", "a", "b"], ["Deep Archive", 0.00099, "$0.00099", "day 180", "read: wait 12 hours", "r", "g"]];
            let s = seg(40, 194, 700, 194, "s", "", 2);
            steps.forEach(([name, price, label, day, read, rk, k], i) => {
                const x = 56 + i * 160, h = Math.max(6, Math.round(price * 6000)), top = 194 - h;
                s += box(x, top, 146, h, k, 4) + mid(x + 73, top - 22, name, "w", 11) + mid(x + 73, top - 8, label + (i ? "" : " per GB-month"), k, 10.4);
                s += seg(x, 189, x, 199, "s") + note(x, 212, day, "", "start", 9.8) + mid(x + 73, 232, read, rk, 10);
            });
            s += seg(696, 189, 696, 199, "s") + note(700, 212, "day 365: deleted", "", "end", 9.8);
            return s + note(392, 56, "a lifecycle rule moves the object", "p", "start", 10.2) + note(392, 74, "one step down at each age", "p", "start", 10.2) + note(392, 92, "bars are drawn to scale", "", "start", 9.6);
        }, "Access pattern unknown? Intelligent-Tiering moves objects for you and never charges for reading", "p"),

        "asg-control-loop": diagram("Auto Scaling Is a Loop: Measure, Compare, Act, Wait", 284, () => {
            let s = card2(40, 22, 210, 52, "1. measure", "average CPU is 76%", "b") + card2(470, 22, 210, 52, "2. compare", "the target is 50%", "p");
            s += card2(470, 172, 210, 52, "3. act", "launch 1 more instance", "a") + card2(40, 172, 210, 52, "4. wait", "boot + health check: 3 min", "s");
            s += arr(252, 48, 466, 48, "a") + mid(359, 40, "76% is above 50%", "a", 10) + arr(640, 76, 640, 168, "a") + note(630, 126, "too hot: add one", "a", "end", 10);
            s += arr(466, 198, 254, 198, "a") + mid(360, 190, "2 instances become 3", "a", 10) + arr(80, 168, 80, 78, "g") + note(90, 126, "measure again: 54%", "g", "start", 10);
            return s + cells(["web-1", "web-2", "web-3"], 262, 96, 68, { hl: { 2: "a" }, h: 30 }) + mid(293, 144, "running", "", 9.6) + mid(429, 144, "new", "a", 9.6) + mid(360, 162, "min 2, max 8", "", 9.6);
        }, "The loop is always one boot time late. Slow start-up or state on local disk makes it useless", "a"),

        "db-choice-tree": diagram("Start With SQL; Take DynamoDB Only When You Can List Every Query", 338, () => {
            let s = card(20, 16, 290, 36, "know every query in advance?", "p", 11) + card(215, 90, 290, 36, "all of them simple key lookups?", "p", 11) + card(410, 164, 296, 36, "more load than one writer takes?", "p", 11);
            s += card2(470, 10, 236, 48, "RDS / Aurora PostgreSQL", "ask any question, later too", "g") + card2(410, 234, 296, 48, "DynamoDB", "fast at any size, fixed questions", "g");
            s += arr(312, 34, 466, 34, "s") + mid(389, 26, "no", "", 10) + arr(488, 86, 488, 62, "s") + note(496, 78, "no", "", "start", 10) + arr(660, 160, 660, 62, "s") + note(668, 114, "no", "", "start", 10);
            s += curve("M 165 54 L 165 108 L 211 108", "g") + note(173, 84, "yes", "g", "start", 10) + curve("M 360 128 L 360 182 L 406 182", "g") + note(368, 158, "yes", "g", "start", 10) + arr(558, 202, 558, 230, "g") + note(566, 220, "yes", "g", "start", 10);
            return s + note(20, 196, "A new question arrives next year?", "w", "start", 10.4) + note(20, 216, "SQL: CREATE INDEX, one afternoon", "g", "start", 10.2) + note(20, 236, "DynamoDB: new index, backfill,", "r", "start", 10.2) + note(20, 252, "and often a new key design", "r", "start", 10.2);
        }, "The default is a relational database. DynamoDB is for access patterns you can write down today", "g"),

        "partition-key-spread": diagram("A Good Key Spreads the Writes, a Bad Key Piles Them on One Partition", 296, () => {
            /* 1,000 writes a second = 200 px */
            const side = (x, title, k, sub, loads, verdict) => {
                let s = panel(x, 12, 336, 228, title, k) + mid(x + 168, 54, sub, "w", 9.8);
                loads.forEach((n, i) => {
                    const y = 66 + i * 38, w = n / 5;
                    s += note(x + 20, y + 18, "ABC"[i], "w", "start", 11) + box(x + 44, y, 200, 26, "s", 4) + (n ? box(x + 44, y, w, 26, n > 1000 ? "r" : "g", 4) : "") +
                        note(x + 44 + Math.max(w, 200) + 8, y + 18, n ? n.toLocaleString("en-US") : "0", n > 1000 ? "r" : n ? "g" : "", "start", 10.4);
                });
                return s + seg(x + 244, 60, x + 244, 184, "p", "4 3") + mid(x + 244, 198, "limit: 1,000 / s", "p", 9.4) + mid(x + 168, 224, verdict, k, 10.4);
            };
            return side(14, "PARTITION KEY = TODAY'S DATE", "r", "1,200 writes / s, all DATE#2026-02-11", [0, 1200, 0], "200 / s fail, two partitions idle") +
                side(370, "PARTITION KEY = USER ID", "g", "1,200 writes / s, USER#12, USER#42 ...", [400, 400, 400], "every partition at 40%, none fail");
        }, "The ceiling is per partition, so buying more capacity for the table does not cool a hot key", "p"),

        "request-three-stops": diagram("Three Decisions on the Way In: Where, Whether, Which", 304, () => {
            const X = [78, 222, 366, 510, 646], L = [["browser", "the user", "b"], ["Route 53", "where to go?", "p"], ["CloudFront", "already cached?", "p"], ["load balancer", "which target?", "p"], ["targets", "your code", "b"]];
            let s = L.map(([t, sub, k], i) => card2(X[i] - 62, 10, 124, 46, t, sub, k) + seg(X[i], 58, X[i], 236, "s", "3 5", 1.2)).join("");
            s += arr(82, 78, 214, 78, "a") + mid(150, 71, "shop.example.com?", "w", 9.6) + arr(218, 100, 86, 100, "g", "4 3") + mid(150, 114, "the nearest edge", "g", 9.6);
            s += arr(82, 142, 358, 142, "a") + mid(294, 135, "GET /logo.png", "w", 9.6) + arr(362, 164, 86, 164, "g", "4 3") + mid(294, 178, "HIT: sent from here", "g", 9.6) + mid(578, 152, "not needed", "", 9.6) + mid(578, 166, "for this request", "", 9.6);
            s += arr(82, 206, 358, 206, "a") + mid(294, 199, "GET /api/cart", "w", 9.6) + arr(370, 206, 502, 206, "a") + mid(438, 199, "MISS: forward", "a", 9.6) + arr(514, 206, 638, 206, "a") + mid(578, 199, "to target-2", "a", 9.6);
            return s + mid(578, 224, "target-1 is unhealthy", "r", 9.4) + mid(150, 224, "time goes down", "", 9.4);
        }, "DNS chooses where, the edge decides whether your servers are needed, the balancer picks which", "p"),

        "who-routes-the-message": diagram("Three Services, One Difference: Who Decides Where a Message Goes", 292, () => {
            const col = (x, title, top, midLabel, outs, who, how) => {
                let s = panel(x, 12, 218, 224, title, "b") + card(x + 49, 42, 120, 26, top, "b", 10.4) + arr(x + 109, 70, x + 109, 84, "s") + card(x + 34, 88, 150, 28, midLabel, "p", 10.4);
                const w = (186 - (outs.length - 1) * 6) / outs.length;
                outs.forEach(([t, ok], i) => {
                    const cx = x + 16 + i * (w + 6) + w / 2;
                    s += arr(x + 109, 118, cx, 146, ok ? "g" : "s", ok ? "" : "3 4") + card(cx - w / 2, 150, w, 28, t, ok ? "g" : "s", 9.8);
                });
                return s + mid(x + 109, 200, who, "w", 10.4) + mid(x + 109, 218, how, "", 9.6);
            };
            return col(14, "SQS: A QUEUE", "producer", "queue: 3 waiting", [["worker 1", 1], ["worker 2", 0]], "the consumer decides", "one worker takes each message") +
                col(251, "SNS: A TOPIC", "publisher", "topic", [["e-mail", 1], ["billing", 1], ["audit", 1]], "nobody decides", "every subscriber gets a copy") +
                col(488, "EVENTBRIDGE: A BUS", "order, total 250", "rules read the event", [["warehouse", 1], ["fraud >1000", 0]], "the content decides", "only matching rules deliver");
        }, "SQS: work waits for a worker. SNS: a copy for everyone. EventBridge: routed by what is inside", "b"),

        "at-least-once-idempotent": diagram("The Same Message Arrives Twice; the Message ID Makes It Harmless", 268, () => {
            let s = note(16, 58, "1st delivery", "w", "start", 10.6) + card2(118, 30, 130, 48, "message m-42", "from the queue", "a") + arr(250, 54, 270, 54, "a") + card2(274, 30, 190, 48, "charge the card", "and record: m-42 done", "g") + arr(466, 54, 486, 54, "r");
            s += card2(490, 30, 214, 48, "worker crashes", "before it deletes m-42", "r");
            s += curve("M 597 80 L 597 106 L 183 106 L 183 126", "p", "5 4") + mid(390, 99, "nobody deleted it, so the queue hands m-42 out again", "p", 9.8);
            s += note(16, 158, "2nd delivery", "w", "start", 10.6) + card2(118, 130, 130, 48, "message m-42", "same ID again", "a") + arr(250, 154, 270, 154, "a") + card2(274, 130, 190, 48, "is m-42 done?", "a conditional write asks", "p") + arr(466, 154, 486, 154, "g");
            s += mid(476, 146, "yes", "g", 9.4) + card2(490, 130, 214, 48, "skip the charge", "then delete the message", "g");
            return s + mid(360, 204, "without the check, the customer is charged twice", "r", 10.4);
        }, "Delivery is at least once. Key the work on the message ID and the second copy does nothing", "g"),

        "lambda-sandbox-concurrency": diagram("One Sandbox Handles One Request at a Time", 270, () => {
            const row = (y, name, x, req) => note(16, y + 19, name, "w", "start", 10.6) + card(x, y, 72, 30, "start", "a", 10.4) + card(x + 78, y, 150, 30, req, "g", 10.8);
            let s = row(34, "sandbox 1", 110, "request 1") + mid(398, 53, "kept warm", "", 9.8) + card(456, 34, 150, 30, "request 4", "g", 10.8) + note(614, 53, "reused: no start", "g", "start", 9.6);
            s += row(78, "sandbox 2", 214, "request 2") + row(122, "sandbox 3", 258, "request 3");
            s += seg(110, 166, 704, 166, "s", "", 1.4) + note(704, 160, "time", "", "end", 9.6) + seg(214, 112, 214, 166, "p", "3 4", 1.2) + seg(258, 156, 258, 166, "p", "3 4", 1.2) + mid(214, 180, "2", "p", 9.6) + mid(258, 180, "3", "p", 9.6);
            return s + note(290, 184, "requests 2 and 3 arrive while sandbox 1 is busy", "p", "start", 10) + note(290, 202, "each gets a new sandbox, and waits for its start", "a", "start", 10);
        }, "Concurrency = sandboxes. A burst of 30 requests means 30 sandboxes and 30 cold starts", "a"),
        "five-questions-five-tools": diagram("Each Question About Production Has Its Own Tool", 324, () => {
            const rows = [["How is it behaving over time?", "Metrics", "error rate, p99 latency", "a"], ["What happened inside this request?", "Logs", "request ID, stack trace", "b"],
                ["Where did the time go?", "Traces (X-Ray)", "one slow hop of five", "p"], ["Who called what, and when?", "CloudTrail", "caller, API, time", "g"], ["What changed?", "AWS Config", "settings before and after", "g"]];
            return mid(160, 22, "YOUR QUESTION", "", 10) + mid(432, 22, "ASK", "", 10) + mid(622, 22, "WHAT YOU GET BACK", "", 10) + rows.map(([q, tool, gets, k], i) => {
                const y = 32 + i * 46;
                return card(24, y, 272, 34, q, "s", 10.8).replace(C.muted, C.text) + arr(298, y + 17, 350, y + 17, k) + card(354, y, 156, 34, tool, k, 11.4) + seg(512, y + 17, 536, y + 17, k) + note(544, y + 21, gets, "w", "start", 10.2);
            }).join("");
        }, "Metrics say that something is wrong and roughly when. Logs and traces say why", "b"),

        "responsibility-line": diagram("The Line Between Your Job and AWS's Job Moves With the Service", 330, () => {
            const layers = ["data and who reads it", "application code", "IAM and network settings", "runtime patching", "guest operating system", "hypervisor", "hardware and buildings"];
            const col = (x, title, mine) => mid(x + 80, 20, title, "w", 11.4) + layers.map((_, j) => card(x, 30 + j * 32, 160, 27, j < mine ? "you" : "AWS", j < mine ? "a" : "g", 10.6)).join("") +
                seg(x - 4, 30 + mine * 32 - 2.5, x + 164, 30 + mine * 32 - 2.5, "r", "", 2.4);
            return layers.map((t, j) => note(196, 48 + j * 32, t, "w", "end", 10)).join("") + col(212, "EC2", 5) + col(378, "RDS", 3) + col(544, "Lambda", 3) +
                mid(450, 268, "red line: your side ends here, and it climbs as the service does more for you", "r", 10);
        }, "Your data and your IAM settings are always yours. Managed services only take the layers below", "a"),

        "stacks-by-change-rate": diagram("Split Stacks by How Often They Change", 312, () => {
            const row = (y, name, what, how, k) => card2(30, y, 200, 48, name, what, k) + note(466, y + 28, how, k, "start", 10.6);
            let s = row(16, "network stack", "VPC, subnets, DNS", "changes about once a year", "g");
            s += row(100, "database stack", "RDS, S3 buckets", "a few times a year", "p");
            s += row(184, "application stack", "services, functions", "changes every hour", "a");
            s += arr(130, 66, 130, 96, "g") + note(142, 85, "exports: VPC ID, subnet IDs", "", "start", 9.8);
            s += arr(130, 150, 130, 180, "p") + note(142, 169, "exports: database endpoint", "", "start", 9.8);
            s += box(318, 184, 128, 48, "a", 9) + mid(382, 204, "today's deploy", "w", 10.6) + mid(382, 220, "can break this", "a", 9.4) + arr(316, 208, 234, 208, "a");
            return s + mid(382, 36, "not touched", "g") + mid(382, 120, "not touched", "g") + mid(360, 254, "one big stack: every hourly deploy could also touch the VPC", "r");
        }, "A deploy can only damage what is in its own stack, so keep slow-changing things apart", "g"),

        "rpo-rto-timeline": diagram("RPO Looks Back to Lost Data, RTO Looks Forward to Downtime", 270, () => {
            let s = seg(30, 112, 690, 112, "s", "", 2) + note(690, 132, "time", "", "end", 9.8);
            const mark = (x, t, label, k) => `<circle cx="${x}" cy="112" r="7" fill="${P[k][0]}"/>` + mid(x, 90, t, k, 11.4) + mid(x, 74, label, "w", 10.6);
            s += mark(120, "02:00", "last backup", "g") + mark(330, "02:45", "failure", "r") + mark(570, "04:15", "serving again", "g");
            s += box(124, 148, 202, 40, "r") + mid(225, 165, "45 min of data lost", "w", 11) + mid(225, 180, "must fit inside the RPO", "r", 9.4);
            s += box(334, 148, 232, 40, "a") + mid(450, 165, "90 min of downtime", "w", 11) + mid(450, 180, "must fit inside the RTO", "a", 9.4);
            return s + mid(225, 30, "RPO 0 needs synchronous replication", "p", 10.2) + mid(510, 30, "RTO of minutes rules out restore from backup", "p", 10.2) + mid(360, 208, "times are one example incident", "", 9.6);
        }, "Ask for the RTO and RPO first: they decide between backups, Multi-AZ and multi-Region", "p"),

        "static-stability": diagram("A Recovery That Needs the Control Plane May Have to Wait", 306, () => {
            let s = panel(14, 12, 338, 234, "PLAN: LAUNCH NEW INSTANCES", "r") + panel(368, 12, 338, 234, "PLAN: CAPACITY ALREADY RUNNING", "g");
            s += card(34, 54, 298, 32, "one AZ fails", "r", 11) + arr(183, 88, 183, 104, "r") + card2(34, 108, 298, 46, "call RunInstances", "control plane: impaired", "r") + arr(183, 156, 183, 174, "r");
            s += card(34, 178, 298, 32, "waiting, users see errors", "r", 11) + mid(183, 232, "works only if the control plane does", "r");
            s += card(388, 54, 298, 32, "one AZ fails", "r", 11) + arr(537, 88, 537, 104, "g") + card2(388, 108, 298, 46, "health checks move traffic", "data plane: still working", "g") + arr(537, 156, 537, 174, "g");
            s += card(388, 178, 298, 32, "spare instances take the load", "g", 11) + mid(537, 232, "no new instances, DNS edits or roles", "g");
            return s;
        }, "Static stability: pay for spare capacity before the incident, do not create it during one", "g"),

        "github-oidc-exchange": diagram("GitHub Deploys With a Short-Lived Session and No Stored Key", 352, () => {
            const lane = (x, t, k) => card(x - 90, 12, 180, 32, t, k, 11.2) + seg(x, 46, x, 268, "s", "3 4", 1.2);
            let s = lane(120, "GitHub Actions job", "b") + lane(360, "AWS STS", "p") + lane(600, "your AWS account", "g");
            const msg = (y, from, to, t, k, sub) => arr(from, y, to + (to > from ? -4 : 4), y, k) + mid((from + to) / 2, y - 7, t, "w", 10.4) + (sub ? mid((from + to) / 2, y + 15, sub, "", 9.6) : "");
            s += msg(86, 120, 360, "signed token (JWT)", "a", "sub: repo:acme/api, ref main");
            s += `<rect x="266" y="116" width="188" height="52" rx="9" fill="${C.bg}"/>` + card2(266, 116, 188, 52, "trust policy check", "aud and sub must match", "p");
            s += msg(206, 360, 120, "temporary credentials", "g", "expire on their own");
            s += arr(120, 256, 596, 256, "g") + mid(480, 249, "deploy with those credentials", "w", 10.4);
            return s + mid(360, 290, "a workflow on another branch: sub does not match, so it gets nothing", "r");
        }, "The sub condition is the lock: name both the repository and the branch", "p"),

        "vpc-address-map": diagram("One /16 Cut Into Subnets, With Half Kept for Later", 318, () => {
            const cw = 42, x0 = 24;
            const slot = (i, label, k) => box(x0 + i * cw, 62, cw - 4, 40, k, 4) + mid(x0 + i * cw + 19, 86, label, "w", 9.6) + mid(x0 + i * cw + 19, 118, String(i * 16), "", 9.2);
            let s = note(x0, 24, "10.0.0.0/16: each square is 16 third-octet values (a /20)", "w", "start", 10.6);
            ["AZ a", "AZ b", "AZ c", "AZ a", "AZ b", "AZ c"].forEach((z, i) => { s += slot(i, z, i < 3 ? "a" : "b"); });
            s += slot(6, "db", "p") + slot(7, "free", "s");
            s += mid(x0 + 63, 50, "public /20", "a") + mid(x0 + 189, 50, "private-app /20", "b");
            s += box(x0 + 8 * cw, 62, 8 * cw - 4, 40, "g", 4) + mid(x0 + 12 * cw - 2, 86, "10.0.128.0/17 reserved", "w", 10.4) + mid(x0 + 8 * cw + 19, 118, "128", "", 9.2);
            s += seg(x0 + 6 * cw + 2, 124, 40, 150, "p", "3 4", 1.2) + seg(x0 + 7 * cw - 6, 124, 400, 150, "p", "3 4", 1.2);
            s += note(412, 172, "zoom on the db square", "p", "start", 10);
            [["10.0.96.0/24", "AZ a"], ["10.0.97.0/24", "AZ b"], ["10.0.98.0/24", "AZ c"]].forEach(([c, z], i) => { s += card2(40 + i * 122, 152, 116, 40, c, "private-db " + z, "p"); });
            s += note(24, 224, "public: ALB, NAT", "a") + note(190, 224, "private-app: ECS, EC2, Lambda", "b") + note(430, 224, "private-db: RDS, ElastiCache", "p");
            return s + note(24, 248, "/20 = 4,091 usable addresses, /24 = 251 (AWS keeps 5 in every subnet)", "w");
        }, "Plan room to grow now: you cannot resize or renumber a subnet later", "g"),

        "endpoint-vs-nat-path": diagram("Send AWS Traffic Through Endpoints, and Only the Rest Through NAT", 318, () => {
            let s = card2(14, 112, 130, 56, "private app", "private subnet", "b");
            s += curve("M 80 108 L 80 44 L 196 44", "g") + card2(200, 20, 210, 48, "gateway endpoint", "a route-table entry", "g") + arr(412, 44, 556, 44, "g") + card2(560, 20, 146, 48, "S3, DynamoDB", "free path", "g");
            s += arr(146, 140, 196, 140, "p") + card2(200, 116, 210, 48, "interface endpoint", "a private IP in your subnet", "p") + arr(412, 140, 556, 140, "p") + card2(560, 116, 146, 48, "SSM, ECR, logs", "hourly + per GB", "p");
            s += curve("M 80 172 L 80 236 L 196 236", "a") + card2(200, 212, 100, 48, "NAT", "per GB fee", "a") + arr(302, 236, 326, 236, "a") + card2(330, 212, 120, 48, "internet gw", "free", "a") + arr(452, 236, 556, 236, "a") + card2(560, 212, 146, 48, "internet", "other hosts", "a");
            return s + mid(360, 96, "20 TB a month from S3: about $900 in NAT processing, $0 here", "g") + mid(360, 190, "both endpoint paths never leave the AWS network", "p", 9.8);
        }, "The S3 and DynamoDB gateway endpoints cost nothing: add them to every VPC", "g"),

        "tiered-security-groups": diagram("Each Tier Lets In Only the Security Group Above It", 290, () => {
            let s = card2(14, 92, 104, 52, "internet", "any address", "s");
            s += arr(120, 118, 196, 118, "a") + mid(158, 108, "443", "a") + card2(200, 92, 130, 52, "AlbSg", "load balancer", "b");
            s += arr(332, 118, 392, 118, "a") + mid(362, 108, "8080", "a") + card2(396, 92, 120, 52, "AppSg", "application", "b");
            s += arr(518, 118, 578, 118, "a") + mid(548, 108, "5432", "a") + card2(582, 92, 124, 52, "DbSg", "database", "g");
            s += mid(265, 76, "from 0.0.0.0/0", "p", 9.8) + mid(456, 76, "from AlbSg", "p", 9.8) + mid(644, 76, "from AppSg", "p", 9.8);
            s += curve("M 66 148 L 66 196 L 644 196 L 644 150", "r", "5 4") + mid(355, 188, "internet straight to the database on 5432", "r") + mid(355, 216, "no rule allows it: dropped silently, the client just hangs", "r");
            return s + mid(360, 36, "a new app instance joins AppSg and the rules already fit, whatever its IP", "w");
        }, "Name a security group as the source, not an address range", "p"),

        "instance-name-decoded": diagram("The Name m7gd.xlarge Tells You What You Are Renting", 290, () => {
            const parts = [["m", "family", "general purpose", "t, c, r, i, p ...", "b"], ["7", "generation", "higher is newer", "often cheaper", "p"], ["g", "processor", "Graviton (ARM64)", "i Intel, a AMD", "a"],
                ["d", "extra", "local NVMe disk", "n network, b EBS", "p"], ["xlarge", "size", "nano up to", "48xlarge", "g"]];
            return mid(360, 30, "m7gd.xlarge", "w", 20) + parts.map(([ch, name, l1, l2, k], i) => {
                const cx = 80 + i * 140;
                return arr(360 + (i - 2) * 26, 42, cx, 78, k) + card(cx - 64, 82, 128, 38, ch, k, 16) + box(cx - 64, 132, 128, 78, "s") + mid(cx, 154, name, k, 11) + mid(cx, 178, l1, "w", 10) + mid(cx, 196, l2, "", 9.6);
            }).join("") + mid(360, 232, "families: t burstable, m general, c compute, r memory, i/d storage, p/g GPU", "", 10);
        }, "Read it left to right: what it is good at, how new, which chip, which extras, how big", "b"),

        "scale-out-delay": diagram("New Capacity Is Late by the Sum of Every Step", 278, () => {
            const X = 150, m = 80;
            const bar = (x, y, min, label, k) => box(x, y, min * m - 3, 34, k, 4) + mid(x + (min * m - 3) / 2, y + 21, label, "w", 10);
            let s = note(16, 68, "cold launch", "w", "start", 11) + bar(X, 46, 2, "metric: about 2 min", "p") + bar(X + 2 * m, 46, 1, "boot 1 min", "a") + bar(X + 3 * m, 46, 3, "install and start app: 3 min", "r") + note(X + 6 * m + 8, 68, "6 min", "r", "start", 12);
            s += note(16, 140, "warm pool", "w", "start", 11) + bar(X, 118, 2, "metric: about 2 min", "p") + bar(X + 2 * m, 118, 0.5, "start", "g") + note(X + 2.5 * m + 8, 140, "about 2.5 min", "g", "start", 12);
            s += seg(X, 172, X + 6 * m, 172, "s", "", 1.4);
            for (let i = 0; i <= 6; i += 1) s += seg(X + i * m, 169, X + i * m, 175, "s", "", 1.4) + mid(X + i * m, 189, i, "", 9.4);
            return s + note(X + 6 * m + 8, 189, "minutes", "", "start", 9.4) + mid(360, 24, "traffic jumps at minute 0 (example times)", "", 10) + mid(360, 216, "the warm pool instance was installed and initialised earlier, then stopped", "g", 10);
        }, "Shorten each step, or scale earlier: by schedule, or on requests and queue backlog", "a"),

        "keepalive-502-race": diagram("A 502 Race: the Target Hangs Up Just as the ALB Reuses the Line", 338, () => {
            let s = panel(14, 12, 338, 266, "TARGET CLOSES AT 5 s", "r") + panel(368, 12, 338, 266, "TARGET CLOSES AT 65 s", "g");
            const lanes = (x) => mid(x + 60, 62, "ALB (idle 60 s)", "w", 10.4) + mid(x + 278, 62, "target", "w", 10.4) + seg(x + 60, 70, x + 60, 254, "s", "3 4", 1.2) + seg(x + 278, 70, x + 278, 254, "s", "3 4", 1.2);
            const msg = (y, x1, x2, t, k, dash = "") => arr(x1, y, x2 + (x2 > x1 ? -4 : 4), y, k, dash) + mid((x1 + x2) / 2, y - 6, t, k, 9.8);
            s += lanes(14) + msg(96, 74, 292, "request 1", "b") + msg(122, 292, 74, "200", "g") + mid(183, 148, "5 s of silence", "", 9.8);
            s += arr(292, 176, 122, 212, "r") + arr(74, 176, 244, 212, "a", "5 4") + mid(108, 172, "request 2", "a", 9.8) + mid(264, 172, "close", "r", 9.8) + mid(183, 236, "the two cross: client gets 502", "r", 10.4);
            s += lanes(368) + msg(96, 428, 646, "request 1", "b") + msg(122, 646, 428, "200", "g") + mid(537, 148, "5 s of silence", "", 9.8);
            s += msg(186, 428, 646, "request 2 on the same line", "a") + msg(216, 646, 428, "200", "g") + mid(537, 244, "the ALB gives up first, at 60 s", "g", 10.4);
            return s;
        }, "Keep the target's keep-alive timeout longer than the ALB's idle timeout: 65 s against 60 s", "g"),

        "s3-multipart-retry": diagram("Multipart Upload: a Lost Part Costs One Part, Not the File", 262, () => {
            let s = card2(16, 88, 104, 48, "backup.zip", "500 MB", "b");
            [1, 2, 3, 4, 5].forEach((n, i) => {
                const y = 16 + i * 38, bad = n === 3;
                s += seg(122, 112, 176, y + 15, "s", "", 1.2);
                s += card(180, y, 170, 30, bad ? "part 3: 1st try lost" : `part ${n}: 100 MB`, bad ? "r" : "b", 10.6);
                s += arr(352, y + 15, 450, y + 15, bad ? "a" : "g") + (bad ? mid(400, y + 9, "send again", "a", 9.6) : "");
                s += card(454, y, 90, 30, "stored", "g", 10.6) + seg(546, y + 15, 564, y + 15, "g", "", 1.2);
            });
            s += seg(564, 31, 564, 183, "g", "", 1.2) + arr(564, 107, 586, 107, "g");
            return s + card2(590, 83, 116, 48, "complete", "one 500 MB object", "g");
        }, "Parts upload in parallel and retry alone. Abort unfinished uploads with a lifecycle rule", "g"),

        "s3-delete-marker": diagram("A Delete Only Adds a Marker: the Old Versions Stay", 254, () => {
            const col = (x, step, rows, result, k) => mid(x + 78, 26, step, "w", 11) +
                rows.map(([t, c], i) => card(x, 42 + i * 38, 156, 30, t, c, 10.8)).join("") + mid(x + 78, 178, result, k, 10.8);
            let s = col(15, "1. PUT report.csv", [["v1  (current)", "g"]], "GET returns v1", "g");
            s += col(193, "2. PUT again", [["v2  (current)", "g"], ["v1  kept", "s"]], "GET returns v2", "g");
            s += col(371, "3. DELETE", [["delete marker", "r"], ["v2  kept", "s"], ["v1  kept", "s"]], "GET returns 404", "r");
            s += col(549, "4. remove the marker", [["v2  (current)", "g"], ["v1  kept", "s"]], "GET returns v2", "g");
            [15, 193, 371].forEach((x) => { s += arr(x + 159, 57, x + 174, 57, "a"); });
            return s;
        }, "Only a delete that names a version ID removes data for good", "a"),

        "dynamodb-sparse-index": diagram("A Sparse Index Holds Only the Items That Have Its Key", 292, () => {
            let s = panel(14, 12, 402, 220, "TABLE: every item", "b") + panel(478, 12, 228, 220, "GSI1: only open orders", "g");
            s += mid(84, 56, "PK", "", 9.6) + mid(196, 56, "SK", "", 9.6) + mid(328, 56, "GSI1PK", "", 9.6);
            [["ORDER#A91", "META", "STATUS#OPEN"], ["ORDER#B07", "META", ""], ["ORDER#C13", "META", "STATUS#OPEN"], ["ORDER#D55", "META", ""], ["ORDER#A91", "ITEM#SKU-77", ""]].forEach(([pk, sk, g], i) => {
                const y = 64 + i * 32, k = g ? "a" : "s";
                s += card(28, y, 112, 27, pk, k, 10.4) + card(146, y, 100, 27, sk, k, 10.4) + card(252, y, 152, 27, g || "no attribute", k, 10.4);
                if (g) s += arr(406, y + 14, 488, y + 14, "a");
            });
            s += card2(492, 58, 200, 40, "STATUS#OPEN  02-11", "ORDER#A91", "g") + card2(492, 122, 200, 40, "STATUS#OPEN  02-12", "ORDER#C13", "g");
            return s + mid(592, 190, "2 items, not 5", "w", 11) + mid(592, 208, "order shipped: remove GSI1PK", "", 9.8) + mid(592, 222, "and it leaves the index", "", 9.8);
        }, "10 million orders, a few thousand open: the query reads only the open ones", "g"),

        "cors-vs-one-origin": diagram("One Origin in Front Means No Preflight at All", 306, () => {
            let s = panel(14, 12, 338, 236, "TWO ORIGINS", "r") + panel(368, 12, 338, 236, "ONE ORIGIN: CloudFront", "g");
            s += mid(82, 62, "app.example.com", "w", 10.4) + mid(284, 62, "api.example.com", "w", 10.4);
            s += seg(82, 70, 82, 236, "s", "3 4", 1.2) + seg(284, 70, 284, 236, "s", "3 4", 1.2);
            const msg = (y, x1, x2, t, k) => arr(x1, y, x2 + (x2 > x1 ? -4 : 4), y, k) + mid(183, y - 6, t, k, 9.8);
            s += msg(100, 82, 284, "1. OPTIONS preflight", "a") + msg(136, 284, 82, "2. 204 + CORS headers", "p");
            s += msg(182, 82, 284, "3. PUT /api/orders", "b") + msg(218, 284, 82, "4. reply + CORS headers", "p");
            s += card(466, 50, 142, 32, "browser", "b") + arr(537, 84, 537, 108, "g");
            s += card2(446, 112, 182, 44, "CloudFront", "app.example.com + WAF", "g");
            s += arr(500, 158, 456, 188, "a") + arr(574, 158, 618, 188, "b");
            s += card2(382, 192, 144, 44, "API", "path /api/*", "a") + card2(548, 192, 144, 44, "S3 origin", "everything else", "b");
            return s;
        }, "Same origin: no OPTIONS round trip, no CORS headers to configure, one set of logs", "g"),

        "stream-reader-positions": diagram("A Stream Keeps the Records: Each Reader Has Its Own Place", 296, () => {
            const cx = (i) => 100 + i * 56 + 25;
            let s = note(16, 106, "stream", "w", "start", 11) + cells([0, 1, 2, 3, 4, 5, 6, 7, 8, 9], 100, 86, 56, { hl: { 2: "a", 5: "p", 9: "g" } });
            s += pill(cx(5) - 68, 28, 136, 28, "reporting: at 5", "p") + arr(cx(5), 58, cx(5), 82, "p");
            s += pill(cx(9) - 80, 28, 142, 28, "fraud check: at 9", "g") + arr(cx(9), 58, cx(9), 82, "g");
            s += pill(cx(2) - 84, 146, 168, 28, "rebuild: rewound to 2", "a") + arr(cx(2), 144, cx(2), 122, "a");
            s += mid(520, 164, "new records are appended here →", "", 9.8);
            s += note(16, 220, "queue", "w", "start", 11) + cells(["gone", "gone", "gone", "gone", "gone", "gone", "gone", "7", "8", "9"], 100, 200, 56, { k: "s", hl: { 7: "b", 8: "b", 9: "b" } });
            return s;
        }, "A queue deletes what is done. A stream can be read again, by anyone, until retention ends", "a"),

        "lake-many-readers": diagram("S3 Holds the Data Once and Many Engines Read It", 262, () => {
            let s = card2(16, 80, 188, 54, "S3 data lake", "Parquet, partitioned by dt", "b") + arr(206, 107, 254, 107, "p");
            s += card2(258, 80, 176, 54, "Glue Data Catalog", "tables and partitions", "p");
            [["Athena", "ad hoc SQL, pay per TB", 16], ["Redshift", "constant dashboards", 80], ["EMR / Glue ETL", "Spark transforms", 144]].forEach(([n, t, y]) => {
                s += arr(436, 107, 500, y + 27, "g") + card2(504, y, 200, 54, n, t, "g");
            });
            return s + mid(110, 156, "the only copy of the data", "b") + mid(346, 156, "what the files mean", "p");
        }, "Storage and compute are separate: change or add an engine without loading the data again", "b"),

        "cache-key-copies": diagram("Each Value Added to the Cache Key Makes More Copies", 282, () => {
            let s = panel(14, 12, 338, 212, "KEY = path", "g") + panel(368, 12, 338, 212, "KEY = path + User-Agent", "r");
            ["Chrome", "Safari", "Firefox"].forEach((b, i) => {
                const y = 56 + i * 44;
                s += card(28, y, 90, 30, b, "b", 10.8) + arr(120, y + 15, 208, 115 + (i - 1) * 8, i ? "g" : "a") + mid(148, y + (i === 1 ? 10 : i ? 26 : 14), i ? "hit" : "miss", i ? "g" : "a", 9.8);
                s += card(382, y, 90, 30, b, "b", 10.8) + arr(474, y + 15, 560, y + 15, "r") + mid(516, y + 9, "miss", "r", 9.8) + card(564, y, 130, 30, `copy for ${b}`, "r", 10.4);
            });
            s += card2(212, 91, 126, 48, "one copy", "/logo.png", "g");
            return s + mid(183, 210, "origin asked once", "g", 10.6) + mid(537, 210, "origin asked three times", "r", 10.6);
        }, "Key only on what changes the response. Send other values with the origin request policy", "a"),

        "xray-trace-waterfall": diagram("One Slow Request: the Trace Names the Slow Hop", 270, () => {
            const X = 190, S = 156;
            let s = note(16, 24, "POST /orders, 3.0 s in total (example)", "w", "start", 11);
            [["API Gateway", 0, 3.0, "b", "3.0 s"], ["Lambda: order", 0.04, 2.92, "b", "2.92 s"], ["DynamoDB GetItem", 0.14, 0.05, "g", "50 ms"], ["payment API", 0.24, 2.6, "r", "2.6 s"], ["SQS send", 2.88, 0.04, "g", "40 ms"]].forEach(([n, from, len, k, t], i) => {
                const y = 40 + i * 30, x = X + from * S, w = Math.max(5, len * S);
                s += note(16, y + 15, n, k === "r" ? "r" : "w", "start", 10.8) + box(x, y, w, 21, k, 4);
                s += len > 1 ? mid(x + w / 2, y + 14, t, "w", 10.4) : (from > 2 ? note(x - 6, y + 14, t, k, "end", 10) : note(x + w + 6, y + 14, t, k, "start", 10));
            });
            s += seg(X, 196, X + 3 * S, 196, "s", "", 1.4);
            for (let i = 0; i <= 3; i += 1) s += seg(X + i * S, 192, X + i * S, 199, "s", "", 1.4) + mid(X + i * S, 212, `${i} s`, "", 9.6);
            return s;
        }, "2.6 of the 3.0 seconds are one dependency. Give it a timeout, or call it asynchronously", "r"),

        "changeset-three-effects": diagram("A Change Set Shows What Each Update Will Do", 260, () => {
            let s = mid(140, 24, "you change", "", 10) + mid(386, 24, "CloudFormation will", "", 10) + mid(602, 24, "what happens", "", 10);
            [["Lambda MemorySize 512 → 1024", "update in place", "same function, no gap", "g"], ["RDS instance class, one size up", "update, interrupt", "short outage", "a"], ["DynamoDB partition key id → pk", "replace", "new table, and it is empty", "r"]].forEach(([c, e, h, k], i) => {
                const y = 38 + i * 56;
                s += card(16, y, 248, 40, c, "b", 10.6) + arr(266, y + 20, 310, y + 20, k) + card(314, y, 144, 40, e, k, 10.8) + arr(460, y + 20, 496, y + 20, k) + card(500, y, 206, 40, h, k, 10.6);
            });
            return s;
        }, "Look for Replacement before you execute. UpdateReplacePolicy: Retain keeps the old data", "r"),

        "savings-commit-level": diagram("Commit Near the Quiet Hours, Not at the Peak", 300, () => {
            const hours = [6, 6, 6, 6, 6, 7, 8, 10, 14, 16, 18, 18, 17, 18, 18, 17, 16, 14, 12, 10, 9, 8, 7, 6];
            const BASE = 222, U = 8;
            let s = note(16, 22, "no plan: $273 a day", "", "start", 11) + note(250, 22, "cover $6/h: $233 (15% saved)", "g", "start", 11) + note(490, 22, "cover $14/h: $268 (2% saved)", "r", "start", 11);
            hours.forEach((h, i) => {
                const x = 64 + i * 26;
                s += box(x, BASE - h * U, 20, h * U, "b", 3, 1.2) + box(x, BASE - 6 * U, 20, 6 * U, "g", 3, 1.2);
            });
            s += seg(56, BASE - 6 * U, 690, BASE - 6 * U, "g", "", 2) + seg(56, BASE - 14 * U, 690, BASE - 14 * U, "r", "6 4", 2);
            s += note(50, BASE - 6 * U + 4, "$6", "g", "end", 10.4) + note(50, BASE - 14 * U + 4, "$14", "r", "end", 10.4) + note(50, BASE - 18 * U + 4, "$18", "", "end", 10.4);
            [0, 6, 12, 18, 23].forEach((i) => { s += mid(74 + i * 26, 238, `${i}h`, "", 9.6); });
            return s;
        }, "The commitment is paid every hour, used or not. Bars show On-Demand cost per hour", "g"),

        "ref-three-tier": diagram("A. Three-Tier Web App: Each Tier Spans Three AZs", 290, () => {
            let s = card2(14, 72, 102, 48, "Route 53", "alias record", "p") + arr(118, 96, 140, 96, "a");
            s += card2(144, 72, 132, 48, "CloudFront", "+ WAF", "a") + arr(278, 96, 300, 96, "a");
            s += card2(304, 72, 100, 48, "ALB", "3 AZs", "b") + arr(406, 96, 428, 96, "a");
            s += card2(432, 72, 128, 48, "ECS Fargate", "tasks in 3 AZs", "b");
            s += arr(562, 88, 586, 56, "g") + arr(562, 104, 586, 138, "g");
            s += card2(590, 30, 116, 48, "Aurora PG", "Multi-AZ", "g") + card2(590, 118, 116, 48, "ElastiCache", "Valkey", "g");
            s += arr(210, 122, 210, 162, "b") + note(218, 146, "static files", "b", "start", 10) + card2(144, 166, 132, 48, "S3 + OAC", "private bucket", "b");
            return s + mid(496, 196, "secrets: Secrets Manager", "p", 10.6) + mid(496, 214, "logs, metrics, traces: CloudWatch + X-Ray", "", 10.4);
        }, "One CloudFront distribution serves both the app and the static files", "b"),

        "ref-serverless-api": diagram("B. Serverless API: Answer Now, Do the Slow Work Later", 296, () => {
            let s = card(16, 28, 128, 44, "CloudFront", "a") + arr(146, 50, 182, 50, "a");
            s += card2(186, 28, 132, 44, "API Gateway", "HTTP API", "b") + arr(320, 50, 356, 50, "a");
            s += card(360, 28, 132, 44, "Lambda", "b") + arr(494, 50, 530, 50, "g") + card(534, 28, 150, 44, "DynamoDB", "g");
            s += curve("M 426 74 L 426 96 L 252 96 L 252 116", "p") + note(436, 92, "async work", "p", "start", 10);
            s += card(186, 120, 132, 44, "EventBridge", "p") + arr(320, 142, 356, 142, "p");
            s += card(360, 120, 132, 44, "SQS", "p") + arr(494, 142, 530, 142, "p") + card2(534, 120, 150, 44, "Lambda", "worker", "b");
            s += arr(426, 166, 426, 190, "r") + note(436, 182, "keeps failing", "r", "start", 10) + card(360, 194, 132, 40, "DLQ + alarm", "r");
            return s + note(16, 200, "no servers to run,", "", "start", 10.6) + note(16, 217, "almost nothing billed when idle", "", "start", 10.6);
        }, "The queue absorbs bursts, and failed messages are kept instead of lost", "p"),

        "ref-data-lake": diagram("C. Data Lake: Land Raw, Curate, Then Query", 286, () => {
            let s = card(14, 30, 100, 48, "sources", "b") + arr(116, 54, 142, 54, "a");
            s += card2(146, 30, 134, 48, "Kinesis", "Data Streams", "b") + arr(282, 54, 308, 54, "a");
            s += card2(312, 30, 122, 48, "Firehose", "writes Parquet", "b") + arr(436, 54, 470, 54, "a");
            s += card2(474, 30, 196, 48, "S3 raw", "Parquet, partitioned", "a");
            s += arr(572, 80, 572, 132, "p") + card2(474, 136, 196, 48, "Glue ETL", "uses the Glue catalog", "p") + arr(472, 160, 438, 160, "p");
            s += card2(268, 136, 166, 48, "S3 curated", "Iceberg tables", "g") + arr(266, 160, 214, 124, "g") + arr(266, 160, 214, 160, "g") + arr(266, 160, 214, 196, "g");
            s += card(14, 106, 196, 34, "Athena: ad hoc", "g") + card(14, 143, 196, 34, "Redshift: modelled", "g") + card(14, 180, 196, 34, "Quick Sight", "g");
            return s + mid(470, 214, "Lake Formation: permissions per column and row", "p", 10.6);
        }, "Keep the raw copy: a wrong transform can always be run again from it", "g"),

        "case-seat-path": diagram("One Seat: Each Step Checks Before It Writes", 322, () => {
            let s = card(14, 36, 96, 48, "buyer", "s") + arr(112, 60, 146, 60, "a");
            s += card2(150, 36, 118, 48, "API Gateway", "POST /holds", "b") + arr(270, 60, 312, 60, "a");
            s += card2(316, 36, 130, 48, "Lambda", "reserve", "b") + arr(448, 60, 500, 60, "a") + note(474, 52, "if free", "a", "middle", 9.8);
            s += card2(14, 126, 116, 48, "payment", "provider", "s") + arr(132, 150, 146, 150, "g");
            s += card2(150, 126, 118, 48, "API Gateway", "webhook", "b") + arr(270, 150, 312, 150, "g");
            s += card2(316, 126, 130, 48, "Lambda", "pay", "b") + arr(448, 150, 500, 150, "g") + note(474, 142, "if held", "g", "middle", 9.8);
            s += card2(504, 36, 202, 138, "DynamoDB", "seat A12: free → held → sold", "g");
            s += arr(634, 176, 634, 208, "p") + note(626, 196, "stream", "p", "end", 9.8);
            s += card2(560, 212, 146, 46, "Lambda", "publisher", "p") + arr(558, 235, 526, 235, "p");
            s += card2(400, 212, 122, 46, "EventBridge", "SeatSold", "p") + arr(398, 235, 366, 235, "p");
            s += card2(270, 212, 92, 46, "SQS", "mail jobs", "p") + arr(268, 235, 236, 235, "p");
            s += card2(116, 212, 116, 46, "Lambda", "send mail", "b") + card2(14, 212, 82, 46, "DLQ", "alarm", "r");
            return s + curve("M 316 212 L 316 196 L 55 196 L 55 208", "r", "5 4") + note(186, 191, "after 5 failed tries", "r", "middle", 9.8);
        }, "The write itself checks the state, so a repeated or late step cannot sell twice", "g"),

        "mm-arrow-fails": diagram("Every Arrow Between Two Services Can Fail in Four Ways", 300, () => {
            let s = "";
            [["request is lost", "retry with a timeout", "r"], ["answer is lost", "idempotency key", "a"], ["message arrives twice", "conditional write", "p"], ["message keeps failing", "DLQ and alarm", "r"]].forEach(([what, fix, k], i) => {
                const y = 22 + i * 54;
                s += card(14, y, 110, 40, "sender", "b") + arr(126, y + 20, 370, y + 20, k, i === 1 ? "5 4" : "") + mid(248, y + 13, what, k, 10.6);
                s += card(374, y, 120, 40, "receiver", "b") + arr(496, y + 20, 530, y + 20, "g") + pill(534, y + 4, 172, 32, fix, "g");
            });
            return s;
        }, "Draw the arrow, then ask all four. Each question has its own repair", "a"),

        "mm-narrow-bridge": diagram("The Smallest Number on the Path Sets the Limit", 262, () => {
            let s = note(16, 22, "requests per second the part can take (bars to scale)", "", "start", 10.6);
            [["API Gateway", 10000, "10,000 by default", "b"], ["Lambda, 200 ms", 5000, "1,000 at once = 5,000", "b"], ["one DynamoDB key", 1000, "1,000 writes of 1 KB", "r"]].forEach(([n, v, t, k], i) => {
                const y = 40 + i * 52, w = v / 25;
                s += note(16, y + 21, n, k === "r" ? "r" : "w", "start", 11) + box(150, y, w, 32, k, 5) + note(150 + w + 8, y + 21, t, k, "start", 10);
            });
            return s + note(214, 196, "← narrowest: spread the writes over many keys", "r", "start", 10.4);
        }, "Widening any other part changes nothing. Find the narrow one first", "g"),
    };

    /* Node: export for check-diagrams.js. Browser: fill the placeholders. */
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
