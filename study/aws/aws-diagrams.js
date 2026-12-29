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
            return mid(110, 22, "WHO RETRIES 3 TIMES", "", 10) + mid(420, 22, "CALLS THAT REACH THE LAST SERVICE, FOR ONE USER REQUEST", "", 10) + rows.map(([t, n, k], i) => {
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
            const steps = [["Standard", 0.023, "$0.023", "day 0", "read: free", "g", "b"], ["Standard-IA", 0.0125, "$0.0125", "day 30", "read: $0.01/GB", "a", "b"],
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
