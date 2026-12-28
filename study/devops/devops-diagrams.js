/* ==========================================================================
   DevOps Course - whiteboard SVG diagrams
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

    /* ==== Diagrams, in course order. Every number here also appears in the text beside it. */
    const DIAGRAMS = {
        "vm-vs-container": diagram("A VM Brings Its Own Kernel, a Container Borrows the Host's", 300, () => {
            let s = panel(14, 12, 336, 232, "TWO VIRTUAL MACHINES", "a") + card(26, 208, 312, 26, "hardware", "s") + card(26, 174, 312, 26, "hypervisor", "p");
            [26, 188].forEach((x, i) => { s += card(x, 126, 150, 40, "guest kernel", "a") + card(x, 88, 150, 30, "libraries", "b") + card(x, 50, 150, 30, "app " + (i ? "B" : "A"), "g"); });
            s += panel(370, 12, 336, 232, "THREE CONTAINERS", "g") + card(382, 208, 312, 26, "hardware", "s") + card(382, 174, 312, 26, "one host kernel", "a") + card(382, 140, 312, 26, "namespaces + cgroups", "p");
            ["A", "B", "C"].forEach((n, i) => { s += card(382 + i * 107, 95, 98, 34, "libraries", "b") + card(382 + i * 107, 50, 98, 34, "app " + n, "g"); });
            return s;
        }, "VM: stronger wall, a kernel to boot  •  Container: starts in under a second, shares the kernel"),

        "layer-order": diagram("One Changed Source File: the Wrong Order Repeats the Install", 290, () => {
            const side = (x, title, k, rows) => panel(x, 12, 336, 222, title, k) + rows.map(([line, what, c], i) =>
                card(x + 14, 50 + i * 36, 186, 28, line, c, 10.6) + note(x + 210, 68 + i * 36, what, c === "s" ? "" : c)).join("");
            return side(14, "SOURCE COPIED FIRST", "r", [["FROM node:26-alpine", "cached", "s"], ["COPY . .", "changed", "a"], ["RUN npm ci", "runs again", "r"], ["RUN npm run build", "runs again", "r"]]) +
                side(370, "DEPENDENCIES COPIED FIRST", "g", [["FROM node:26-alpine", "cached", "s"], ["COPY package*.json ./", "cached", "s"], ["RUN npm ci", "cached", "g"], ["COPY src/ ./src/", "changed", "a"], ["RUN npm run build", "runs again", "a"]]);
        }, "The first changed line invalidates every line below it: what changes often goes last", "p"),

        "port-path": diagram("A Published Port Reaches eth0, Never the Container's Loopback", 270, () => {
            let s = card2(14, 92, 116, 46, "curl", "localhost:8080", "b") + arr(132, 115, 174, 115, "b");
            s += card2(178, 92, 124, 46, "Docker host", "port 8080", "p") + mid(342, 104, "forward", "p");
            s += panel(382, 12, 324, 200, "CONTAINER, OWN NETWORK", "s") + card2(394, 92, 104, 46, "eth0", "172.17.0.2", "a") + arr(304, 115, 390, 115, "p");
            s += arr(500, 104, 556, 78, "g") + card2(560, 50, 134, 46, "0.0.0.0:8000", "answers", "g");
            s += arr(500, 126, 556, 158, "r", "5 4") + card2(560, 142, 134, 46, "127.0.0.1:8000", "nobody on eth0", "r");
            return s + note(424, 172, "connection", "r") + note(424, 186, "reset", "r");
        }, "-p 8080:8000 delivers to eth0: a server bound to 127.0.0.1 never sees the request"),

        "stop-timeline": diagram("docker stop: 0.2 Seconds With a Handler, 10 Seconds Without", 262, () => {
            const X = (t) => 160 + t * 48;
            let s = seg(X(0), 30, X(0), 186, "a", "4 4") + mid(X(0), 22, "SIGTERM", "a") + seg(X(10), 30, X(10), 186, "r", "4 4") + mid(X(10), 22, "SIGKILL", "r");
            s += note(148, 60, "handler in code", "", "end") + box(X(0), 44, 12, 26, "g", 3) + note(X(0) + 22, 61, "0.2 s   drained, exit 0", "g");
            s += note(148, 106, "no handler", "", "end") + box(X(0), 90, 480, 26, "r", 3) + mid(X(5), 107, "PID 1 ignores the signal and keeps serving", "r") + note(X(10) + 6, 107, "137", "r");
            s += note(148, 152, "docker run --init", "", "end") + box(X(0), 136, 12, 26, "b", 3) + note(X(0) + 22, 153, "0.2 s   stopped at once, open requests lost, exit 143", "b");
            [0, 2, 4, 6, 8, 10].forEach((t) => { s += mid(X(t), 202, t + " s"); });
            return s;
        }, "For PID 1 the kernel drops signals without a handler: the handler makes the difference", "g"),

        "ownership-chain": diagram("One kubectl apply: Six Steps, and Each Has One Owner", 246, () => {
            const cols = [["Deployment", "3 replicas", "b", "you", "write it"], ["ReplicaSet", "wants 3 Pods", "b", "Deployment", "controller"], ["3 Pods", "no node yet", "a", "ReplicaSet", "controller"],
                ["3 Pods", "node chosen", "a", "Scheduler", "picks nodes"], ["Containers", "running", "a", "kubelet", "starts them"], ["Endpoints", "Ready Pods", "g", "EndpointSlice", "controller"]];
            return cols.map(([obj, sub, k, who, what], i) => {
                const x = 14 + i * 118;
                return card2(x, 44, 102, 50, obj, sub, k) + (i ? arr(x - 15, 69, x - 4, 69, "s") : "") + arr(x + 51, 132, x + 51, 98, "p") + box(x, 134, 102, 46, "p", 7, 1.4) + txt(x + 51, 153, who, C.text, 10.4) + txt(x + 51, 169, what, P.p[0], 9.4);
            }).join("") + note(14, 30, "WHAT EXISTS NOW") + note(706, 30, "WHO DOES IT: ROW BELOW", "p", "end");
        }, "The apply returns after step 1: everything else happens later and can fail later"),

        "requests-limits": diagram("The Scheduler Looks at Requests, the Kernel at Limits", 236, () => {
            const X = (m) => 40 + m * 1.05;
            let s = card(X(0), 78, 268.8, 44, "request: reserved on the node", "g", 11) + card(X(256), 78, 268.8, 44, "borrowed: evicted first", "a", 11) + box(X(512), 78, 128, 44, "r") + txt(X(512) + 64, 97, "OOM kill", C.text, 11) + txt(X(512) + 64, 112, "exit 137", P.r[0], 9.4);
            s += mid(X(0) + 10, 142, "0") + mid(X(256), 142, "request 256 MiB", "g") + mid(X(512), 142, "limit 512 MiB", "r");
            return s + arr(X(310), 42, X(310), 74, "b") + mid(X(310), 32, "usage now: 310 MiB", "b") + mid(360, 170, "memory of one container");
        }, "CPU is different: above the limit a container is slowed down, never killed", "p"),

        "gateway-roles": diagram("From the Internet to a Pod With the Gateway API", 262, () => {
            let s = card2(14, 96, 106, 46, "Client", "api.acme.com", "b") + arr(122, 119, 148, 119, "b");
            s += panel(138, 14, 150, 194, "PLATFORM TEAM", "a") + card2(152, 96, 122, 46, "Gateway", ":443 + TLS", "a") + arr(276, 119, 312, 119, "a");
            s += panel(302, 14, 404, 194, "APP TEAM, NAMESPACE PROD", "g") + card2(316, 96, 116, 46, "HTTPRoute", "path /orders", "p") + arr(434, 119, 456, 119, "p") + card2(460, 96, 108, 46, "orders-api", "Service :80", "b");
            s += arr(570, 108, 600, 74, "g") + arr(570, 119, 600, 119, "g");
            return s + card(604, 58, 90, 30, "Pod ready", "g", 10.6) + card(604, 104, 90, 30, "Pod ready", "g", 10.6) + card(604, 150, 90, 30, "not ready", "s", 10.6) + mid(649, 195, "gets no traffic", "", 9.4);
        }, "Each team changes only its own object: no shared Ingress file with fifty annotations", "g"),

        "overlay-layers": diagram("OverlayFS: Four Layers Look Like One Disk", 304, () => {
            const rows = [["what the app sees", 16, ["config.json v2", "server", ""], ["g", "g", "s"]], ["writable layer", 74, ["config.json v2", "", "whiteout"], ["a", "s", "r"]], ["image layer 3", 118, ["", "server  15 MB", ""], ["s", "b", "s"]],
                ["image layer 2", 162, ["", "", "archive.tar 200 MB"], ["s", "s", "b"]], ["image layer 1", 206, ["config.json v1", "", ""], ["b", "s", "s"]]];
            return rows.map(([name, y, files, ks]) => note(18, y + 21, name, y < 60 ? "g" : y < 100 ? "a" : "") + files.map((f, i) => f ? card(170 + i * 182, y, 168, 34, f, ks[i], 11) : i === 0 ? "" : seg(170 + i * 182 + 66, y + 17, 170 + i * 182 + 102, y + 17, "s", "3 4")).join("")).join("") +
                seg(18, 62, 702, 62, "s", "4 4") + arr(254, 204, 254, 112, "a", "5 4") + note(262, 182, "copied up on", "a", "start", 9.4) + note(262, 194, "first write", "a", "start", 9.4);
        }, "Deleting hides a file: the 200 MB stay in layer 2 and are pushed and pulled every time", "r"),

        "cfs-throttle": diagram("Four Threads Use Up the CPU Quota in 12.5 ms, Then Everybody Waits", 252, () => {
            const X = (ms) => 128 + ms * 2.8;
            let s = "";
            [0, 1, 2, 3].forEach((i) => {
                const y = 46 + i * 32;
                s += note(18, y + 17, "thread " + (i + 1));
                [0, 100].forEach((p) => { s += pill(X(p), y, 35, 24, "run", "g", 9.4) + box(X(p + 12.5), y, 245, 24, "r", 4) + (i === 1 ? mid(X(p + 56), y + 16, "frozen for 87.5 ms", "r") : ""); });
            });
            [[0, "0"], [12.5, "12.5"], [100, "100 ms"], [112.5, ""], [200, "200 ms"]].forEach(([t, l]) => { s += l ? mid(X(t) + (t === 0 ? 0 : t === 12.5 ? 8 : 0), 190, l) : ""; });
            return s + note(128, 32, "limit 500m = 50 ms of CPU time in each period of 100 ms", "p");
        }, "4 threads × 12.5 ms = 50 ms: the average looks low, but one request waits 87.5 ms", "r"),

        "termination-race": diagram("Deleting a Pod Starts Two Paths at the Same Time", 274, () => {
            const X = (t) => 142 + t * 46;
            let s = note(18, 57, "network") + pill(X(0), 40, 136, 28, "removing address", "a", 9.8) + pill(X(3), 40, 412, 28, "no new requests arrive", "g");
            s += note(18, 109, "with preStop") + pill(X(0), 92, 228, 28, "sleep 5 s, still serving", "p") + pill(X(5), 92, 274, 28, "drain open requests", "g") + note(X(11) + 6, 110, "exit 0", "g", "start", 9.4);
            s += note(18, 161, "without") + pill(X(0), 144, 136, 28, "new ones fail: 502", "r", 9.8) + pill(X(3), 144, 136, 28, "drain", "s");
            [[0, "0 s"], [3, "3 s"], [5, "5 s: SIGTERM"], [11, "11 s"]].forEach(([t, l]) => { s += mid(X(t), 200, l) + seg(X(t), 180, X(t), 188); });
            return s + mid(X(0) + 60, 28, "kubectl delete, rollout, drain", "b");
        }, "The pause must be longer than the time the network needs: then no request meets a closed door", "g"),

        "grpc-l4-l7": diagram("gRPC Uses One Connection: Balance the Calls, Not the Connections", 274, () => {
            const side = (x, title, k, mName, mSub, share, ks) => {
                let s = panel(x, 12, 336, 200, title, k) + card2(x + 12, 98, 88, 46, "client", "4,000 calls", "b") + arr(x + 102, 121, x + 124, 121, "b") + card2(x + 128, 98, 90, 46, mName, mSub, "p");
                share.forEach((p, i) => { const y = 50 + i * 40; s += (p ? arr(x + 220, 121, x + 248, y + 15, ks) : "") + card(x + 252, y, 74, 30, p || "idle", p ? ks : "s", 11); });
                return s;
            };
            return side(14, "SERVICE (CLUSTERIP), LAYER 4", "r", "ClusterIP", "connections", ["4,000", "", "", ""], "r") + side(370, "PROXY OR CLIENT, LAYER 7", "g", "L7 proxy", "single calls", ["1,000", "1,000", "1,000", "1,000"], "g");
        }, "Scaling from 1 to 4 Pods changes nothing on the left: the old connection stays where it is", "p"),

        "retry-amplification": diagram("Three Retries on Three Layers: 1 Request Becomes 64", 244, () => {
            const rows = [["web → orders", 4, "a"], ["orders → pricing", 16, "a"], ["pricing → database", 64, "r"]];
            return note(18, 32, "The database is down. Every layer tries once and then retries 3 times.") + rows.map(([l, n, k], i) => {
                const y = 52 + i * 44, w = n * 7.6;
                return note(18, y + 19, l) + box(168, y, w, 28, k, 5) + (n === 64 ? mid(168 + w / 2, y + 18, "4 × 4 × 4 = 64 calls", k) : note(168 + w + 10, y + 18, n + " calls", k));
            }).join("");
        }, "Retry on one layer only, with backoff and a limit on the total number of retries", "g"),

        "oidc-exchange": diagram("OIDC: Cloud Access Without a Stored Key", 304, () => {
            const J = 100, G = 350, A = 612;
            let s = [[J, "Workflow job", "b"], [G, "GitHub OIDC", "a"], [A, "Cloud IAM", "p"]].map(([x, l, k]) => card(x - 66, 12, 132, 30, l, k) + (x === A ? seg(x, 44, x, 156, "s", "4 5") + seg(x, 202, x, 246, "s", "4 5") : seg(x, 44, x, 246, "s", "4 5"))).join("");
            s += arr(J, 74, G - 4, 74, "b") + mid(225, 66, "1. who am I?", "b") + arr(G, 108, J + 4, 108, "a") + mid(225, 100, "2. signed token", "a") + note(G + 12, 104, "repo, branch, workflow", "a");
            s += arr(J, 146, A - 4, 146, "b") + mid(481, 138, "3. shows the token", "b");
            s += box(A - 86, 158, 172, 42, "p") + txt(A, 176, "4. check signature", C.text, 10.4) + txt(A, 191, "and trust policy", P.p[0], 10.4);
            return s + arr(A, 228, J + 4, 228, "g") + mid(225, 220, "5. credentials for 1 hour", "g");
        }, "GitHub stores no key, the cloud stores only a rule: this repository, this branch", "g"),

        "expand-contract": diagram("Renaming a Column: at Every Step, All Running Code Works", 292, () => {
            const rows = [["1 expand", ["read + write", "b"], ["empty", "s"], ["works", "g"], ["–", "s"]], ["2 write both", ["read + write", "b"], ["written", "a"], ["works", "g"], ["works", "g"]], ["3 backfill", ["read + write", "b"], ["filled", "a"], ["gone", "s"], ["works", "g"]],
                ["4 read new", ["written", "a"], ["read + write", "b"], ["gone", "s"], ["works", "g"]], ["5 contract", ["dropped", "r"], ["read + write", "b"], ["gone", "s"], ["works", "g"]]];
            const xs = [150, 292, 434, 576];
            return ["column name", "column full_name", "old Pods", "new Pods"].map((h, i) => mid(xs[i] + 65, 28, h, i < 2 ? "b" : "g")).join("") +
                rows.map(([l, ...cs], r) => note(18, 61 + r * 40, l, "w") + cs.map(([t, k], i) => card(xs[i], 42 + r * 40, 130, 30, t, k, 11)).join("")).join("");
        }, "Until step 5 the old column is always correct: rolling the code back is safe", "g"),

        "p99-average": diagram("The Average of Ten p99 Values Is a Number Nobody Experiences", 266, () => {
            const base = 192, H = (ms) => Math.max(2, ms * 0.16);
            let s = "";
            for (let i = 0; i < 10; i++) { const hot = i === 9, h = H(hot ? 900 : 10); s += box(30 + i * 40, base - h, 28, h, hot ? "r" : "b", 2, 1.4); }
            s += seg(24, base - H(99), 438, base - H(99), "a", "6 4") + note(24, base - H(99) - 8, "average of the ten values: 99 ms", "a");
            s += mid(204, 210, "Pods 1 to 9: 1 request/s, p99 = 10 ms", "b") + note(382, 68, "900 ms", "r", "end");
            return s + mid(404, 210, "Pod 10", "r", 9.8) + mid(404, 38, "1,000 req/s", "r", 9.8) + card2(480, 60, 222, 50, "average of p99: 99 ms", "wrong", "r") + card2(480, 130, 222, 50, "p99 of all requests: 900 ms", "99 of 100 requests hit Pod 10", "g");
        }, "Add up the histogram buckets of all Pods first, then calculate the quantile once", "g"),

        "burn-rate": diagram("How Long a 30-Day Error Budget Lasts", 262, () => {
            const rows = [["1×", 30, "30 days: exactly as planned", "g"], ["3×", 10, "10 days → ticket, look at it tomorrow", "b"], ["6×", 5, "5 days → page, if it lasts for 6 hours", "a"], ["14.4×", 30 / 14.4, "50 hours → page at once", "r"]];
            return note(18, 30, "burn rate") + note(110, 30, "time until the budget is empty") + rows.map(([l, d, t, k], i) => {
                const y = 44 + i * 40, w = d * 19;
                return note(18, y + 19, l, k, "start", 12) + box(110, y, w, 28, k, 5) + (d === 30 ? mid(110 + w / 2, y + 18, t, k) : note(110 + w + 10, y + 18, t, k));
            }).join("");
        }, "Burn rate = measured error ratio ÷ allowed error ratio. SLO 99.9%: 1.44% errors = 14.4×", "p"),

        "verify-before-run": diagram("Every Hand-Off Carries a Proof That the Next Step Checks", 280, () => {
            const cols = [["Source", "commit", "b", "reviewed PR"], ["CI build", "one digest", "a", "signature"], ["Registry", "sha256:7d3e…", "s", "proofs beside"], ["Admission", "the check", "p", "right repo?"], ["Pod", "runs", "g", "exactly the"]];
            const second = ["protected main", "SBOM, provenance", "the image", "right workflow?", "tested bytes"];
            let s = cols.map(([l, sub, k, n], i) => { const x = 14 + i * 144; return card2(x, 40, 116, 50, l, sub, k) + (i ? arr(x - 26, 65, x - 4, 65, i === 4 ? "g" : "s") : "") + mid(x + 58, 112, n, k === "s" ? "" : k, 9.8) + mid(x + 58, 127, second[i], k === "s" ? "" : k, 9.8); }).join("");
            return s + arr(504, 136, 504, 166, "r", "5 4") + box(312, 170, 384, 40, "r") + txt(504, 194, "refused: unsigned, other repository, changed image", C.text, 10.8);
        }, "Signing without checking has no effect: the gate is the admission policy in the cluster", "g"),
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
