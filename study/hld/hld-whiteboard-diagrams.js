/* ==========================================================================
   High Level Design Course - whiteboard SVG diagrams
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

    /* ==== Diagrams: "key": diagram(title, height, draw, takeaway, colour) */
    const DIAGRAMS = {
        /* ---- Topic 1: what HLD is */
        "arrows-are-promises": diagram("Read Every Arrow as a Promise: How Often, How Slow, What If It Fails", 300, () =>
            card2(24, 36, 118, 46, "Browser", "the user", "b") +
            arr(142, 59, 258, 59, "a") + mid(200, 50, "HTTPS 200 rps", "a") +
            card2(262, 36, 118, 46, "API", "app server", "b") +
            arr(380, 59, 532, 59, "a") + mid(456, 50, "SQL 600 qps", "a") +
            card2(536, 36, 160, 46, "Primary DB", "owns the orders", "b") +
            arr(321, 82, 321, 140, "s", "5 4") + note(331, 116, "enqueue 5/s") +
            card2(262, 144, 118, 46, "Queue", "work for later", "b") +
            arr(380, 167, 532, 167, "s", "5 4") + mid(456, 158, "when free") +
            card2(536, 144, 160, 46, "Email worker", "sends receipts", "b") +
            note(24, 120, "solid: the user waits", "a", "start", 9.8) + note(24, 136, "dashed: finishes later", "", "start", 9.8) +
            note(24, 235, "Ask of each arrow:", "w") +
            pill(148, 216, 104, 28, "how often?", "p") + pill(262, 216, 100, 28, "how slow?", "p") +
            pill(372, 216, 160, 28, "what if it fails?", "p") + pill(542, 216, 154, 28, "who retries?", "p"),
        "Most outages live on arrows, not in boxes: give each a rate, a latency and a failure plan", "a"),

        "hld-vs-lld-same-feature": diagram("One Feature, Two Questions: HLD Decides Between Boxes, LLD Inside One", 304, () =>
            panel(14, 12, 338, 236, "HLD: BETWEEN COMPONENTS", "b") +
            mid(183, 66, "Should the receipt email", "w") + mid(183, 82, "block checkout?", "w") +
            card(28, 112, 92, 40, "Checkout", "b", 10.6) + arr(120, 132, 142, 132, "a") +
            card(146, 112, 72, 40, "Queue", "a", 10.6) + arr(218, 132, 240, 132, "a") +
            card(244, 112, 96, 40, "Email worker", "b", 10.6) +
            mid(183, 176, "the email is sent after the reply") +
            mid(183, 216, "answer: a queue and a worker", "g", 11) +
            panel(368, 12, 338, 236, "LLD: INSIDE ONE COMPONENT", "p") +
            mid(537, 66, "What interface does the sender", "w") + mid(537, 82, "expose, and how do we test it?", "w") +
            box(382, 98, 310, 90, "s", 9, 1.2) + note(394, 116, "inside Email worker", "", "start", 9.6) +
            card2(394, 126, 124, 46, "EmailSender", "send(receipt)", "p") +
            arr(518, 142, 540, 126, "p") + arr(518, 156, 540, 166, "p") +
            card(544, 108, 136, 30, "SmtpSender", "b", 10.6) + card(544, 150, 136, 30, "FakeSender: tests", "b", 10.6) +
            mid(537, 216, "answer: a class design", "g", 11),
        "Test: if the decision still matters after a rewrite in another language, it is HLD", "a"),

        /* ---- Topic 2: requirements */
        "functional-vs-nonfunctional": diagram("Two Lists, Two Jobs: What It Does Shapes the API, How Well Shapes the Rest", 300, () =>
            panel(14, 12, 270, 232, "FUNCTIONAL: WHAT USERS CAN DO", "b") +
            card(34, 58, 230, 38, "Users can upload a photo", "b", 10.8) +
            arr(88, 96, 88, 146, "b") + arr(210, 96, 210, 146, "b") + mid(149, 126, "decides") +
            card(30, 150, 116, 38, "POST /photos", "g", 10.6) + card(152, 150, 116, 38, "photos table", "g", 10.6) +
            mid(149, 220, "the API and the data") +
            panel(300, 12, 406, 232, "NON-FUNCTIONAL: HOW WELL, IN NUMBERS", "p") +
            [["100 reads per write", "cache + replicas"], ["visible within 5 s", "queue fan-out"], ["never lose a photo", "ack after replication"]].map(([need, forces], i) =>
                card(316, 56 + i * 48, 170, 36, need, "p", 10.6) + arr(486, 74 + i * 48, 516, 74 + i * 48, "p") + card(520, 56 + i * 48, 172, 36, forces, "g", 10.6)).join("") +
            mid(503, 220, "each number forces a component"),
        "A quality without a number forces nothing: 'fast' must become 'p99 < 300 ms at 50k rps'", "p"),

        /* ---- Topic 3: estimation */
        "estimation-chain-chat": diagram("The Estimation Chain: 50M Users Become 60,000 msg/s and 150 TB a Year", 304, () => {
            const X = [18, 200, 382, 564], w = 118;
            const step = (i, label) => arr(X[i] + w, 53, X[i + 1] - 4, 53, "p") + mid((X[i] + w + X[i + 1]) / 2 - 2, 44, label, "p", 9.8);
            return card2(X[0], 30, w, 46, "50M users", "active each day", "b") + step(0, "x 40") +
                card2(X[1], 30, w, 46, "2B messages", "per day", "b") + step(1, "/ 100k s") +
                card2(X[2], 30, w, 46, "20,000 msg/s", "average", "b") + step(2, "x 3") +
                card2(X[3], 30, w, 46, "60,000 msg/s", "peak", "a") +
                arr(259, 76, 259, 120, "p") + note(267, 102, "x 200 bytes", "p", "start", 9.8) +
                card2(X[1], 124, w, 46, "400 GB", "per day", "b") +
                arr(X[1] + w, 147, X[2] - 4, 147, "p") + mid(348, 138, "x 365", "p", 9.8) +
                card2(X[2], 124, w, 46, "~150 TB", "per year", "a") +
                arr(X[2] + w, 147, X[3] - 4, 147, "r") + mid(530, 138, "15x over", "r", 9.4) +
                arr(623, 76, 623, 120, "r") + note(631, 102, "6x over", "r", "start", 9.8) +
                card2(X[3], 124, w, 46, "one node", "~10k w/s, ~10 TB", "s") +
                arr(623, 170, 623, 202, "g") +
                card(X[2], 206, 300, 36, "Verdict: partition from day one", "g") +
                note(18, 222, "Round hard: a day is treated") + note(18, 238, "as 100,000 seconds");
        }, "One multiplication per step, then compare with one machine and end with a decision", "g"),

        "latency-numbers-log-scale": diagram("Numbers Worth Remembering: Memory to an Ocean Crossing Is a Million Times", 290, () => {
            const list = [["Memory read", "100 ns", 1e2, "g"], ["SSD random read", "100 µs", 1e5, "b"], ["Same-zone round trip", "0.5 ms", 5e5, "b"],
                ["Zone to zone", "1-2 ms", 1.5e6, "b"], ["Across a continent", "40-70 ms", 5.5e7, "a"], ["Across an ocean", "70-150 ms", 1e8, "r"]];
            const x0 = 190, u = 56;
            let s = seg(x0, 34, x0 + 7 * u, 34, "s", "", 1);
            ["100 ns", "1 µs", "10 µs", "100 µs", "1 ms", "10 ms", "100 ms"].forEach((t, i) => {
                s += seg(x0 + (i + 1) * u, 30, x0 + (i + 1) * u, 38, "s", "", 1) + mid(x0 + (i + 1) * u, 24, t, "", 9.2);
            });
            s += note(x0 + 7 * u + 30, 38, "x10 per tick", "", "start", 9.4);
            list.forEach(([label, value, ns, k], i) => {
                const y = 48 + i * 31, len = (Math.log10(ns) - 1) * u;
                s += note(x0 - 10, y + 15, label, "w", "end") + box(x0, y, len, 22, k, 5) + note(x0 + len + 8, y + 15, value, k);
            });
            return s;
        }, "Distance is physics: one ocean round trip costs as much as a million memory reads", "a"),

        /* ---- Topic 4: latency, throughput, availability */
        "utilisation-wait-curve": diagram("Near Full Utilisation the Queue Explodes: 50% Busy Takes 2x, 95% Takes 20x", 320, () => {
            const X = (u) => 80 + u * 4.6, Y = (ms) => 236 - ms * 0.96, t = (u) => 10 / (1 - u / 100);
            const us = [...Array(19).keys()].map((i) => i * 5).concat([91, 92, 93, 94, 95]);
            const dot = (u, k) => box(X(u) - 4, Y(t(u)) - 4, 8, 8, k, 4);
            return box(X(80), 36, X(100) - X(80), 200, "r", 0, 0) + mid(X(90), 28, "waiting dominates", "r", 9.6) +
                seg(80, 236, 540, 236, "s") + seg(80, 236, 80, 36, "s") +
                [[0, "0%"], [50, "50%"], [80, "80%"], [90, "90%"], [100, "100%"]].map(([u, l]) => seg(X(u), 236, X(u), 241, "s") + mid(X(u), 254, l, "", 9.6)).join("") +
                [[10, "10 ms"], [50, "50 ms"], [100, "100 ms"], [200, "200 ms"]].map(([ms, l]) => seg(75, Y(ms), 80, Y(ms), "s") + note(70, Y(ms) + 3, l, "", "end", 9.6)).join("") +
                note(92, 48, "response time", "", "start", 9.6) + note(560, 254, "of capacity used", "", "start", 9.6) +
                curve(us.map((u, i) => `${i ? "L" : "M"} ${X(u).toFixed(1)} ${Y(t(u)).toFixed(1)}`).join(" "), "a") +
                dot(50, "g") + mid(X(50), 204, "20 ms", "g") + dot(80, "a") + note(X(80) - 9, 182, "50 ms", "a", "end") +
                dot(90, "r") + note(X(90) - 7, 136, "100 ms", "r", "end", 9.6) + note(X(95) - 10, 52, "200 ms", "r", "end") +
                note(566, 92, "Each request needs", "w") + note(566, 108, "10 ms of work", "w") +
                note(566, 140, "time in system =", "p") + note(566, 156, "10 ms / (1 - busy)", "p") +
                note(566, 188, "a simple queue", "", "start", 9.6) + note(566, 202, "model: about", "", "start", 9.6);
        }, "Above roughly 70 to 80% busy, waiting dominates: a second till beats a faster cashier", "a"),

        "average-hides-tail": diagram("The Average Says 60 ms, yet 2 Requests in 100 Wait 900 ms or More", 300, () => {
            let s = note(24, 30, "100 requests, fastest first", "w");
            for (let i = 0; i < 100; i++) s += box(24 + (i % 10) * 22, 42 + Math.floor(i / 10) * 17, 19, 13, i < 94 ? "b" : i < 98 ? "a" : "r", 3, 1.2);
            s += note(254, 106, "94 requests", "b") + note(254, 122, "take 20 ms", "b") +
                note(254, 190, "4 take 300 ms", "a") + note(254, 206, "2 take 900 and 2,020 ms", "r");
            s += note(434, 30, "The same requests as numbers", "w");
            [["p50", 20, "b", "the typical request"], ["average", 60, "s", "no request took this"], ["p95", 300, "a", "1 in 20 is slower"], ["p99", 900, "r", "1 in 100 is slower"]].forEach(([label, ms, k, what], i) => {
                const y = 50 + i * 42, len = Math.max(4, ms / 6);
                s += note(486, y + 15, label, "w", "end") + box(494, y, len, 22, k, 2) + note(502 + len, y + 15, `${ms} ms`, k === "s" ? "" : k) + note(494, y + 35, what, "", "start", 9.4);
            });
            return s;
        }, "Report p50, p95 and p99: the slow few are what users remember, and the average hides them", "a"),

        "serial-vs-parallel-availability": diagram("Chains Multiply Availability Down, Independent Copies Multiply It Up", 310, () =>
            panel(14, 12, 338, 242, "IN A CHAIN: ALL THREE MUST WORK", "a") +
            [0, 1, 2].map((i) => card2(32 + i * 110, 52, 82, 46, `Service ${"ABC"[i]}`, "99.9%", "b") + (i < 2 ? arr(114 + i * 110, 75, 138 + i * 110, 75, "a") : "")).join("") +
            arr(183, 98, 183, 124, "p") + pill(60, 128, 246, 28, "0.999 x 0.999 x 0.999", "p") + arr(183, 156, 183, 182, "r") +
            card2(98, 186, 170, 46, "99.7%", "about 130 min / 30 days", "r") +
            panel(368, 12, 338, 242, "TWO COPIES: ONE IS ENOUGH", "g") +
            card2(384, 52, 136, 46, "Copy 1", "99% (fails 1%)", "b") + mid(537, 79, "or", "g", 11) + card2(554, 52, 136, 46, "Copy 2", "99% (fails 1%)", "b") +
            arr(537, 98, 537, 124, "p") + pill(414, 128, 246, 28, "1 - 0.01 x 0.01", "p") + arr(537, 156, 537, 182, "g") +
            card2(452, 186, 170, 46, "99.99%", "about 4 min / 30 days", "g"),
        "The word independent carries the weight: copies that fail together add nothing", "g"),

        /* ---- Topic 5: the request path */
        "request-stops-at-earliest": diagram("Two Requests, Same Path: the Logo Stops at the Edge, the Cart Goes All the Way", 274, () => {
            const cx = [80, 220, 360, 500, 640], w = 112, at = (i) => cx[i] - w / 2;
            const go = (i, y, k) => arr(cx[i] + w / 2, y, at(i + 1) - 4, y, k);
            return ["Browser", "CDN edge", "L7 balancer", "Cart service", "Database"].map((t, i) => mid(cx[i], 28, t, "", 10)).join("") +
                card(at(0), 44, w, 42, "GET /logo.png", "b", 10.4) + go(0, 65, "g") + card2(at(1), 42, w, 46, "HIT", "done in ~10 ms", "g") +
                box(at(2), 44, cx[4] + w / 2 - at(2), 42, "s", 7, 1.2) + mid(cx[3], 69, "never reached: no load, no distance") +
                card(at(0), 118, w, 42, "GET /api/cart", "b", 10.4) + go(0, 139, "a") + card2(at(1), 116, w, 46, "MISS", "personal: forward", "a") + go(1, 139, "a") +
                card2(at(2), 116, w, 46, "route /api/*", "~1 ms", "a") + go(2, 139, "a") + card2(at(3), 116, w, 46, "auth + logic", "~40 ms with DB", "a") + go(3, 139, "a") +
                card(at(4), 118, w, 42, "read cart", "b", 10.8) +
                pill(60, 184, 600, 28, "Before both: DNS turns shop.example into the nearest edge (~20 ms, then cached)", "p", 10);
        }, "Order the path so the cheapest stop that can answer does: a CDN hit costs nothing further down", "g"),

        "l4-vs-l7-balancer": diagram("L4 Forwards Connections Blind, L7 Reads the Request and Routes by Path", 290, () =>
            panel(14, 12, 338, 222, "LAYER 4: FORWARDS CONNECTIONS", "b") +
            card2(28, 72, 116, 46, "TCP to :443", "content not read", "s") + arr(144, 95, 162, 95, "b") + card(166, 74, 62, 42, "L4", "b", 12) +
            arr(228, 88, 246, 72, "b") + arr(228, 102, 246, 118, "b") +
            card2(250, 46, 90, 42, "Server 1", "either one", "b") + card2(250, 102, 90, 42, "Server 2", "either one", "b") +
            mid(183, 178, "any protocol, very fast", "g") + mid(183, 196, "cannot route by path or retry") +
            panel(368, 12, 338, 222, "LAYER 7: READS THE HTTP REQUEST", "p") +
            card2(382, 72, 116, 46, "GET /api/cart", "path is read", "a") + arr(498, 95, 516, 95, "a") + card(520, 74, 62, 42, "L7", "p", 12) +
            arr(582, 88, 600, 72, "a") + arr(582, 102, 600, 118, "s", "4 4") +
            card2(604, 46, 90, 42, "Cart", "/api/*", "g") + card2(604, 102, 90, 42, "Images", "/img/*", "s") +
            mid(537, 178, "route by path, retry, end TLS", "g") + mid(537, 196, "more work per request"),
        "L4 is fast and works with any protocol. L7 costs more per request but understands it", "p"),

        "service-discovery-registry": diagram("Client-Side Discovery: Ask the Registry, Then Call a Live Instance Directly", 274, () =>
            card2(24, 34, 170, 50, "Registry", "who is alive now?", "p") + card2(24, 164, 170, 50, "Orders", "needs Payments", "b") +
            arr(60, 160, 60, 88, "a") + note(68, 128, "1 where?", "a") +
            arr(150, 84, 150, 160, "p") + note(158, 128, "2 [10.0.1.4, 10.0.2.9]", "p") +
            card2(540, 34, 156, 50, "10.0.1.4", "Payments: alive", "b") + card2(540, 99, 156, 50, "10.0.3.7", "no heartbeat: removed", "r") +
            card2(540, 164, 156, 50, "10.0.2.9", "Payments: alive", "g") +
            arr(536, 59, 198, 59, "s", "5 4") + mid(367, 50, "each instance registers + sends heartbeats") +
            arr(194, 189, 536, 189, "g") + mid(365, 180, "3 call 10.0.2.9 directly", "g"),
        "No extra hop, but every client carries this logic. Server side: one internal balancer does it", "b"),

        /* ---- Topic 6: stateless services */
        "more-servers-more-connections": diagram("More App Servers Move the Pressure: 16 x 50 Connections Hit a 500 Limit", 266, () => {
            const x0 = 190, u = 0.4;
            /* The limit line is drawn only beside the bars, so it never runs through the notes under them */
            let s = note(x0, 30, "connections asked of the database", "w") + note(x0 + 500 * u + 8, 50, "limit: 500", "r") +
                [0, 1, 2].map((i) => seg(x0 + 500 * u, (i ? 58 : 40) + i * 50, x0 + 500 * u, 92 + i * 50, "r", "5 4")).join("");
            [["8 servers x 50", 400, "a", "400: accepted", "pool of 50 on every server"], ["16 servers x 50", 800, "r", "800: 300 refused", "twice the servers, twice the connections"],
                ["16 servers x 6", 96, "g", "96: healthy", "small pools, or one shared proxy such as PgBouncer"]].forEach(([label, n, k, verdict, why], i) => {
                const y = 62 + i * 50;
                s += note(x0 - 10, y + 17, label, "w", "end") + box(x0, y, n * u, 26, k, 5) + note(540, y + 17, verdict, k) + note(x0, y + 40, why, "", "start", 9.6);
            });
            return s;
        }, "Before adding servers, ask where the pressure goes next: here, the shared database", "a"),

        "three-homes-for-session": diagram("Three Homes for a Session: Only Server Memory Ties a User to One Machine", 286, () =>
            panel(14, 12, 220, 216, "IN SERVER MEMORY (STICKY)", "r") +
            card(26, 58, 92, 42, "Server A", "s", 10.6) + card2(126, 56, 96, 46, "Server B", "session here", "a") +
            mid(124, 132, "user 7 must return to B") +
            mid(124, 190, "B restarts: session lost", "r") + mid(124, 208, "and load gets uneven") +
            panel(250, 12, 220, 216, "IN A SHARED STORE", "g") +
            card(262, 58, 92, 36, "Server A", "b", 10.6) + card(366, 58, 92, 36, "Server B", "b", 10.6) +
            arr(308, 94, 338, 122, "b") + arr(412, 94, 382, 122, "b") +
            card2(294, 126, 132, 44, "Redis", "session of user 7", "a") +
            mid(360, 190, "any server serves anyone", "g") + mid(360, 208, "one fast lookup per request") +
            panel(486, 12, 220, 216, "IN A SIGNED TOKEN", "b") +
            card2(530, 52, 132, 44, "Client", "carries the token", "a") +
            arr(578, 96, 548, 124, "b") + arr(614, 96, 644, 124, "b") +
            card(498, 128, 92, 36, "Server A", "b", 10.6) + card(602, 128, 92, 36, "Server B", "b", 10.6) +
            mid(596, 190, "no lookup: check signature", "g") + mid(596, 208, "hard to revoke before expiry"),
        "Kill test: if stopping any one server loses a cart, that server holds hidden state", "a"),

        /* ---- Topic 7: API and data model */
        "requirement-endpoint-table": diagram("Each Feature Gets One Endpoint, Each Noun Gets One Table", 262, () =>
            mid(112, 28, "requirement", "", 10) + mid(351, 28, "endpoint", "", 10) + mid(599, 28, "data", "", 10) +
            [["Users can post", "POST /v1/posts", "Idempotency-Key header", "posts table", "id, author_id, body"],
                ["Users can see a feed", "GET /v1/feed", "cursor + limit=20", "posts index", "(author_id, created_at desc)"],
                ["Users can follow", "PUT /v1/following/{id}", "safe to repeat", "follows table", "PK (follower_id, followee_id)"]].map(([need, api, how, table, cols], i) => {
                const y = 40 + i * 56;
                return card(24, y, 176, 46, need, "b", 10.8) + arr(200, y + 23, 240, y + 23, "p") + card2(244, y, 214, 46, api, how, "p") +
                    arr(458, y + 23, 498, y + 23, "g") + card2(502, y, 194, 46, table, cols, "g");
            }).join(""),
        "A requirement with no endpoint is a gap. An endpoint with no requirement gets deleted", "b"),

        "call-twice-safe-or-not": diagram("The Response Was Lost: Which Calls Are Safe to Send Twice?", 274, () =>
            mid(135, 30, "the call", "", 10) + mid(324, 30, "sent once", "", 10) + mid(487, 30, "sent twice (a retry)", "", 10) + mid(640, 30, "verdict", "", 10) +
            [["GET /v1/feed", "feed returned", "feed returned", 1], ["PUT /v1/following/42", "following 42", "following 42", 1], ["DELETE /v1/posts/9", "post 9 gone", "post 9 gone", 1],
                ["POST /v1/posts", "1 post", "2 posts", 0], ["POST + Idempotency-Key k1", "1 post", "1 post, saved reply", 1]].map(([call, once, twice, ok], i) => {
                const y = 42 + i * 36, k = ok ? "g" : "r";
                return card(24, y, 222, 30, call, "b", 10.6) + card(258, y, 132, 30, once, "s", 10.6) + card(402, y, 170, 30, twice, k, 10.6) + pill(584, y, 112, 30, ok ? "safe" : "unsafe", k);
            }).join(""),
        "GET, PUT and DELETE repeat safely by definition. POST needs a key the server can recognise", "g"),

        "push-pattern-decision": diagram("The Server Has News: Take the First Pattern That Is Good Enough", 286, () =>
            [["Is the receiver another server?", "Webhook", "sign the body, retry,", "expect duplicates"], ["Is a few seconds late fine?", "Polling", "works everywhere,", "news waits ~2.5 s"],
                ["Does only the server send?", "SSE", "reconnects by itself;", "old proxies: long polling"], ["Both sides must send", "WebSocket", "chat, games, editing;", "you build reconnect"]].map(([q, answer, n1, n2], i) => {
                const y = 22 + i * 56, last = i === 3;
                return card(24, y, 290, 38, q, last ? "s" : "p", 11) + arr(314, y + 19, 396, y + 19, "g") + (last ? "" : mid(355, y + 12, "yes", "g", 9.8)) +
                    card(400, y, 128, 38, answer, "g") + note(540, y + 16, n1, "", "start", 9.6) + note(540, y + 30, n2, "", "start", 9.6) +
                    (last ? "" : arr(169, y + 38, 169, y + 52, "s") + note(177, y + 50, "no", "", "start", 9.8));
            }).join(""),
        "Each step down adds power and work: with WebSocket you build reconnect and routing yourself", "p"),

        /* ---- Topic 8: choosing a datastore */
        "source-of-truth-and-derived": diagram("One Source of Truth: Every Other Copy Can Be Rebuilt From It", 286, () =>
            card2(24, 96, 116, 46, "App", "writes an order", "b") + arr(140, 119, 196, 119, "a") + mid(167, 110, "write", "a", 9.8) +
            card2(200, 96, 164, 46, "PostgreSQL", "source of truth", "g") + mid(270, 162, "all writes land here first", "g", 9.8) +
            arr(364, 110, 496, 56, "s", "5 4") + arr(364, 119, 496, 119, "s", "5 4") + arr(364, 128, 496, 182, "s", "5 4") + mid(442, 111, "change events", "", 9.8) +
            card2(500, 30, 196, 46, "Search index", "find products by words", "b") + card2(500, 96, 196, 46, "Cache", "repeated reads", "b") +
            card2(500, 162, 196, 46, "Columnar copy", "yearly sales reports", "b") +
            mid(598, 226, "derived: lose one, rebuild it"),
        "Search, cache and analytics are copies: if one is lost or wrong, rebuild it from the source", "g"),

        "sentence-to-primary-key": diagram("Read the Query as a Schema: 'of' Names the Partition Key, 'last' the Sort Key", 296, () =>
            note(24, 58, "Get the") + card(84, 34, 80, 38, "last", "p") + card(176, 34, 56, 38, "50", "s") + card(244, 34, 110, 38, "messages", "s") +
            card(366, 34, 180, 38, "of a conversation", "a") + card(558, 34, 110, 38, "30,000 / s", "s") +
            mid(204, 90, "LIMIT 50", "", 9.6) + mid(299, 90, "the table", "", 9.6) + mid(613, 90, "must be cheap", "", 9.6) +
            arr(124, 72, 124, 112, "p") + card2(40, 116, 168, 46, "sort key", "message_time DESC", "p") +
            arr(456, 72, 456, 112, "a") + card2(366, 116, 180, 46, "partition key", "conversation_id", "a") +
            arr(124, 162, 124, 196, "p") + arr(456, 162, 456, 196, "a") +
            card(60, 200, 600, 38, "PRIMARY KEY ((conversation_id), message_time DESC)", "g"),
        "One conversation sits in one partition, in time order: the read is one seek on one node", "g"),

        "btree-vs-lsm-write": diagram("Same Write k = 5: a B-Tree Finds the Page First, an LSM-Tree Just Appends", 320, () =>
            panel(14, 12, 338, 252, "B-TREE: FIND THE PAGE, CHANGE IT", "b") +
            pill(130, 46, 106, 26, "write k = 5", "a") + arr(183, 72, 183, 88, "a") + card(128, 92, 110, 30, "a-m | n-z", "a", 10.6) +
            seg(150, 122, 66, 150, "s") + arr(172, 122, 144, 148, "a") + seg(196, 122, 216, 150, "s") + seg(218, 122, 292, 150, "s") +
            card(30, 152, 68, 38, "a-f", "s", 10.6) + card2(108, 150, 68, 42, "g-m", "k = 5", "a") + card(186, 152, 68, 38, "n-s", "s", 10.6) + card(264, 152, 68, 38, "t-z", "s", 10.6) +
            mid(183, 216, "1 find the page  2 load it  3 change it", "a", 9.8) + mid(183, 234, "reads follow one path: fast", "g", 9.8) + mid(183, 252, "random writes on a huge table: slow", "r", 9.8) +
            panel(368, 12, 338, 252, "LSM-TREE: APPEND NOW, SORT LATER", "p") +
            pill(484, 46, 106, 26, "write k = 5", "a") + arr(512, 72, 474, 94, "a") + arr(562, 72, 600, 94, "a") +
            card2(384, 98, 140, 44, "Log", "append k = 5", "a") + card2(550, 98, 140, 44, "Memory table", "b, k, m sorted", "a") +
            arr(620, 142, 620, 166, "p") + note(612, 158, "when full", "p", "end", 9.8) +
            card(550, 170, 140, 28, "file 2: b, k, m", "g", 10.4) + card(550, 204, 140, 28, "file 1: a .. z", "s", 10.4) +
            note(384, 190, "one sorted file,") + note(384, 206, "never changed again") +
            mid(537, 252, "nothing is searched before a write", "g", 9.8),
        "Mostly reads and transactions: B-tree. A constant stream of inserts: LSM-tree", "a"),

        /* ---- Topic 9: caching essentials */
        "cache-misses-set-db-load": diagram("Judge a Cache by Its Misses: 90% to 99% Hits Cuts Database Load Ten Times", 262, () =>
            note(24, 30, "hit rate", "w") + note(140, 30, "reads that still reach the database, of 10,000 / s", "w") + note(604, 30, "average read", "w") +
            [["0% hits", 10000, "r", "10,000 / s", "21 ms", "every read pays 1 + 20 ms"], ["90% hits", 1000, "a", "1,000 / s", "3 ms", "1 + 0.10 x 20 = 3 ms"],
                ["99% hits", 100, "g", "100 / s", "1.2 ms", "1 + 0.01 x 20 = 1.2 ms"]].map(([label, n, k, load, avg, why], i) => {
                const y = 44 + i * 54, len = Math.max(4, n * 0.036);
                return card(24, y, 100, 30, label, k, 10.8) + box(140, y + 2, len, 26, k, 3) + note(148 + len, y + 19, load, k) + note(140, y + 44, why, "", "start", 9.6) + pill(604, y, 92, 30, avg, k);
            }).join(""),
        "Misses fall from 10% to 1%, so the database does a tenth of the work: count misses, not hits", "g"),

        "cache-layers-path": diagram("Five Places to Cache, From the User Down to the Data", 262, () =>
            mid(64, 24, "user", "w") + arr(64, 32, 64, 184, "a") + mid(64, 202, "data", "w") +
            [["Browser", "one user", "cannot be cleared: version file names", "b"], ["CDN edge", "everyone in a region", "static and shared answers", "b"],
                ["In-process memory", "one server", "copies on servers can disagree", "p"], ["Shared cache (Redis)", "all servers", "one network hop away", "a"],
                ["Database memory", "inside the database", "already working for you", "s"]].map(([name, scope, what, k], i) =>
                box(120, 22 + i * 36, 576, 30, k) + note(134, 41 + i * 36, name, "w", "start", 11) + note(300, 41 + i * 36, scope, k) + note(450, 41 + i * 36, what, "", "start", 9.8)).join(""),
        "A hit early in the path saves every stop behind it. Each layer trades reach for control", "a"),

        "cache-write-strategies": diagram("Three Write Strategies: What Is Updated Before the App Hears OK", 286, () =>
            [[14, "CACHE-ASIDE + DELETE", "g", "2 delete", "1 write", "", "simple and robust", "next read pays one miss", ""],
                [250, "WRITE-THROUGH", "b", "1 write", "2 write", "", "reads are always warm", "every write is slower", ""],
                [486, "WRITE-BACK", "r", "1 write", "", "2 later", "fastest writes", "", "a crash can lose them"]].map(([px, title, k, left, right, across, good, price, bad]) =>
                panel(px, 12, 220, 216, title, k) + card(px + 65, 50, 90, 32, "App", "b", 10.6) +
                card(px + 8, 130, 76, 34, "Cache", "b", 10.6) + card(px + 136, 130, 76, 34, "Database", "b", 10.6) +
                arr(px + 90, 82, px + 52, 126, "a") + note(px + 62, 104, left, "a", "end", 9.8) +
                (right ? arr(px + 130, 82, px + 168, 126, "a") + note(px + 158, 104, right, "a", "start", 9.8) : "") +
                (across ? arr(px + 84, 147, px + 132, 147, "r", "4 3") + mid(px + 108, 139, across, "r", 9.4) : "") +
                mid(px + 110, 190, good, "g", 9.8) + mid(px + 110, 208, price || bad, bad ? "r" : "", 9.8)).join(""),
        "Default to cache-aside with delete and a TTL: the next read pays, and mistakes expire", "g"),

        /* ---- Topic 10: blob storage and CDN */
        "blob-key-and-bytes": diagram("The Database Keeps the Key, Blob Storage Keeps the Bytes", 320, () =>
            card2(24, 130, 128, 46, "Client", "has photo 42", "a") +
            card2(290, 24, 150, 46, "API", "checks, then signs", "b") +
            card2(540, 24, 156, 46, "Database row", "key photos/42/v1.jpg", "b") +
            arr(440, 47, 536, 47, "b") + mid(488, 38, "metadata", "b", 9.8) +
            arr(76, 130, 286, 36, "a") + note(150, 66, "1 may I upload?", "a", "end", 9.8) +
            arr(286, 64, 138, 128, "p", "5 4") + note(226, 110, "2 presigned URL", "p", "start", 9.8) +
            card2(540, 130, 156, 46, "Blob storage", "the 2 MB file", "g") +
            arr(152, 153, 536, 153, "a") + mid(380, 144, "3 upload 2 MB straight to storage", "a", 9.8) +
            card2(290, 210, 150, 46, "CDN edge", "keeps a copy", "p") +
            arr(560, 176, 444, 228, "g") + note(516, 218, "first miss only", "g", "start", 9.8) +
            card2(24, 210, 128, 46, "Viewers", "see photo 42", "g") +
            arr(290, 233, 156, 233, "g") + mid(221, 224, "4 download", "g", 9.8),
        "No file byte passes through the API: it only handles small requests and the row", "g"),

        /* ---- Topic 11: queues */
        "queue-vs-log": diagram("A Queue Deletes What Was Done, a Log Keeps It for Every Reader", 300, () =>
            panel(14, 12, 338, 232, "QUEUE: EACH MESSAGE, ONE WORKER", "b") +
            cells(["m1", "m2", "m3", "m4", "m5"], 36, 70, 60, { hl: { 0: "s", 1: "s" } }) +
            mid(93, 120, "done, deleted", "", 9.8) + mid(243, 120, "waiting", "b", 9.8) +
            card2(56, 158, 110, 44, "Worker 1", "took m1", "a") + card2(200, 158, 110, 44, "Worker 2", "took m2", "a") +
            arr(63, 130, 90, 154, "a") + arr(125, 130, 232, 154, "a") +
            mid(183, 228, "more workers, faster draining") +
            panel(368, 12, 338, 232, "LOG: MESSAGES STAY IN ORDER", "p") +
            cells(["m1", "m2", "m3", "m4", "m5"], 390, 70, 60, { k: "p" }) +
            mid(537, 120, "kept for days", "p", 9.8) +
            arr(597, 154, 597, 132, "a") + card2(542, 158, 148, 44, "Email group", "next: m4", "a") +
            arr(477, 154, 477, 132, "g") + card2(392, 158, 138, 44, "Search group", "next: m2", "g") +
            mid(537, 228, "each group moves its own bookmark"),
        "One job for one worker: queue. Events that several teams read or replay: log", "a"),

        /* ---- Topic 12: replication */
        "async-vs-sync-replication": diagram("Leader Dies After Saying OK: Async Loses the Write, Sync Keeps It", 344, () => {
            const lanes = (x0) => ["client", "leader", "follower"].map((n, i) => {
                const x = x0 + i * 122;
                return mid(x, 50, n, "w") + seg(x, 58, x, 252, "s", "3 4", 1);
            }).join("");
            const msg = (x1, x2, y, label, k) => arr(x1, y, x2 + (x2 > x1 ? -4 : 4), y, k) + mid((x1 + x2) / 2, y - 6, label, k, 9.8);
            return box(14, 12, 338, 276, "r", 10) + mid(183, 30, "ASYNCHRONOUS", "r", 10.6) + lanes(61) +
                msg(61, 183, 90, "1 name = Asha", "a") + msg(183, 61, 130, "2 OK", "g") +
                pill(128, 150, 110, 26, "leader dies", "r") + mid(305, 196, "never got it", "r", 9.8) +
                card(118, 244, 210, 30, "new leader: Aisha (old)", "r", 10.6) +
                box(368, 12, 338, 276, "g", 10) + mid(537, 30, "SYNCHRONOUS", "g", 10.6) + lanes(415) +
                msg(415, 537, 90, "1 name = Asha", "a") + msg(537, 659, 122, "2 copy", "p") + msg(659, 537, 154, "3 saved", "p") + msg(537, 415, 186, "4 OK", "g") +
                pill(482, 204, 110, 26, "leader dies", "r") +
                card(472, 244, 210, 30, "new leader: Asha (kept)", "g", 10.6);
        }, "Sync costs one extra round trip per write. Async is faster but may lose the newest writes", "a"),

        /* ---- Topic 13: partitioning */
        "local-vs-global-index": diagram("Find Late Orders: a Local Index Asks Every Shard, a Global One Asks One", 326, () => {
            const shard = (x, y, w, n, sub, k) => card2(x, y, w, 44, n, sub, k);
            return panel(14, 12, 338, 258, "LOCAL: EACH SHARD INDEXES ITSELF", "b") +
                pill(108, 52, 150, 28, "status = 'late'", "a") +
                [0, 1, 2, 3].map((i) => arr(183, 80, 62 + i * 81, 150, "a") + shard(26 + i * 81, 154, 72, `shard ${i + 1}`, "+ index", "a")).join("") +
                mid(183, 226, "read: ask 4 shards, merge", "r") + mid(183, 248, "new order: write 1 shard", "g") +
                panel(368, 12, 338, 258, "GLOBAL: INDEX SHARDED BY STATUS", "p") +
                pill(382, 52, 150, 28, "status = 'late'", "a") + arr(457, 80, 457, 100, "a") +
                card(394, 104, 126, 34, "index: late", "a", 10.6) + card(556, 104, 126, 34, "index: paid", "s", 10.6) +
                [0, 1, 2, 3].map((i) => shard(380 + i * 81, 164, 72, `shard ${i + 1}`, i === 1 ? "order 7" : "orders", i === 1 ? "p" : "s")).join("") +
                arr(478, 164, 462, 142, "p", "5 4") + note(486, 156, "new late order: 2 writes", "p", "start", 9.8) +
                mid(537, 226, "read: ask 1 index shard", "g") + mid(537, 248, "write: data shard + index shard", "r");
        }, "Local keeps writes cheap. Global keeps a frequent read that lacks the shard key cheap", "a"),

        /* ---- Topic 14: surviving failure */
        "bulkhead-thread-pools": diagram("Recommendations Hang: a Bulkhead Stops Them Taking All 200 Threads", 300, () =>
            panel(14, 12, 338, 232, "ONE SHARED POOL OF 200", "r") +
            box(33, 62, 300, 36, "r", 4) + mid(183, 85, "200 stuck on recommendations", "w") +
            arr(183, 144, 183, 104, "r", "5 4") + note(193, 128, "no free thread", "r") +
            card2(103, 148, 160, 46, "Checkout request", "waits, then fails", "r") +
            mid(183, 224, "an optional feature stops the shop", "r") +
            panel(368, 12, 338, 232, "ONE POOL PER DEPENDENCY", "g") +
            box(387, 62, 30, 36, "r", 4) + box(421, 62, 266, 36, "g", 4) + mid(554, 85, "180 for everything else", "w") +
            mid(402, 116, "20 stuck", "r", 9.8) +
            arr(554, 98, 554, 144, "g") + note(564, 128, "threads free", "g") +
            card2(474, 148, 160, 46, "Checkout request", "served", "g") +
            mid(537, 224, "only recommendations are lost", "g"),
        "A timeout limits how long one call hurts. A bulkhead limits how many can hurt at once", "a"),

        /* ---- Topic 17: consistency and CAP */
        "cap-partition-choice": diagram("The Link Breaks After Node 1 Takes x = 2: Node 2 Must Pick an Answer", 326, () =>
            card2(20, 46, 120, 46, "Client A", "write x = 2", "a") + arr(140, 69, 196, 69, "a") +
            card2(200, 46, 120, 46, "Node 1", "x = 2", "b") +
            seg(320, 69, 346, 69, "r", "5 4") + seg(374, 69, 400, 69, "r", "5 4") + mid(360, 74, "X", "r", 16) + mid(360, 44, "network cut", "r", 9.8) +
            card2(404, 46, 120, 46, "Node 2", "still x = 1", "s") +
            arr(580, 69, 528, 69, "a") + card2(584, 46, 116, 46, "Client B", "read x ?", "a") +
            arr(440, 92, 264, 142, "p") + arr(488, 92, 552, 142, "p") +
            card2(120, 146, 260, 48, "Choose C: consistency", "answer \"unavailable\"", "p") +
            card2(428, 146, 260, 48, "Choose A: availability", "answer 1 (stale), merge later", "g") +
            note(24, 232, "No partition?", "w") + note(130, 232, "Else (PACELC) you still trade latency against consistency:") +
            note(130, 250, "ask node 2 before saying OK (slower) or answer at once (maybe old)"),
        "You do not choose the partition. You choose what each operation does when one happens", "a"),

        /* ---- Topic 18: quorums */
        "quorum-overlap": diagram("N = 3, W = 2, R = 2: the Read Meets the Write at Node B", 300, () =>
            card2(24, 72, 138, 46, "Writer", "write v2, wait 2", "a") +
            card2(290, 28, 140, 46, "Node A", "has v2", "b") +
            card2(290, 108, 140, 46, "Node B", "has v2", "g") +
            card2(290, 188, 140, 46, "Node C", "still v1", "s") +
            arr(162, 84, 286, 51, "a") + arr(162, 106, 286, 131, "a") +
            arr(162, 118, 286, 208, "r", "5 4") + note(178, 186, "not reached yet", "r", "start", 9.8) +
            card2(558, 148, 138, 46, "Reader", "keeps newest: v2", "g") +
            arr(430, 131, 554, 160, "g") + note(482, 135, "v2", "g") +
            arr(430, 211, 554, 182, "s") + note(486, 216, "v1") +
            note(24, 244, "write set {A, B}", "a") + note(696, 244, "read set {B, C}", "g", "end"),
        "R + W = 4 is more than N = 3, so every read set shares a node with the last write set", "g"),

        /* ---- Topic 19: consistent hashing */
        "hash-ring-add-node": diagram("Ring 0..99: Adding D at 60 Moves Only the Keys 41..60", 340, () => {
            const cx = 190, cy = 150, r = 92;
            const at = (h, rr = r) => {
                const a = h / 100 * 2 * Math.PI - Math.PI / 2;
                return [+(cx + rr * Math.cos(a)).toFixed(1), +(cy + rr * Math.sin(a)).toFixed(1)];
            };
            const [sx, sy] = at(40), [ex, ey] = at(60);
            const node = (h, label, k) => {
                const [x, y] = at(h);
                return `<circle cx="${x}" cy="${y}" r="16" fill="${C.bg}"/><circle cx="${x}" cy="${y}" r="16" fill="${P[k][1]}" stroke="${P[k][0]}" stroke-width="1.8"/>` + txt(x, y + 4, label, C.text, 11.4);
            };
            const key = (h) => {
                const [x, y] = at(h), [lx, ly] = at(h, r + 28);
                return `<circle cx="${x}" cy="${y}" r="5" fill="${P.a[0]}"/>` + mid(lx, ly + 4, `key ${h}`, "a", 9.8);
            };
            const label = (h, s, k) => {
                const [x, y] = at(h, r + 34);
                return mid(x, y + 4, s, k, 9.8);
            };
            return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${P.s[0]}" stroke-width="1.6"/>` +
                `<path d="M ${sx} ${sy} A ${r} ${r} 0 0 1 ${ex} ${ey}" fill="none" stroke="${P.g[0]}" stroke-width="6"/>` +
                mid(cx, cy - 4, "clockwise", "", 10) + mid(cx, cy + 12, "0 at the top", "", 10) +
                node(10, "A", "b") + node(40, "B", "b") + node(75, "C", "b") + node(60, "D", "g") +
                label(10, "at 10", "b") + label(40, "at 40", "b") + label(75, "at 75", "b") + label(60, "new, 60", "g") +
                key(25) + key(50) + key(80) +
                card2(410, 36, 280, 46, "key 25", "next clockwise: B (unchanged)", "b") +
                card2(410, 100, 280, 46, "key 80", "passes 0, lands on A (unchanged)", "b") +
                card2(410, 164, 280, 46, "key 50", "was on C, now on D: it moves", "g") +
                mid(550, 240, "A and B keep every key", "s") + mid(550, 258, "C gives 41..60 to D", "g");
        }, "A key belongs to the first node clockwise, so a new node takes keys from one neighbour", "g"),

        /* ---- Topic 20: caching at scale */
        "soft-and-hard-expiry": diagram("Two Expiry Times: Serve the Old Value While One Request Refreshes It", 290, () => {
            const X = (t) => 30 + t * 1.8;
            const band = (a, b, k, title, sub) => box(X(a), 82, X(b) - X(a) - 3, 52, k, 5) + mid((X(a) + X(b)) / 2, 104, title, "w") + mid((X(a) + X(b)) / 2, 122, sub, k, 9.6);
            const req = (t, label, k) => pill(X(t) - 46, 26, 92, 26, label, k, 10) + arr(X(t), 52, X(t), 78, k);
            return band(0, 60, "g", "fresh", "serve it") + band(60, 300, "a", "stale but usable", "serve old value at once") + band(300, 370, "r", "expired", "wait") +
                req(30, "read at 30 s", "g") + req(120, "read at 120 s", "a") + req(335, "read at 335 s", "r") +
                seg(X(0), 144, X(370), 144, "s") +
                [[0, "0 s: stored"], [60, "60 s: soft"], [300, "300 s: hard"]].map(([t, s]) => seg(X(t), 139, X(t), 149, "s") + note(X(t), 164, s, "", t ? "middle" : "start", 9.8)).join("") +
                arr(X(120), 134, X(120), 186, "p") + card(X(120) - 110, 190, 220, 34, "one background refresh", "p", 10.6) +
                note(X(120) + 120, 204, "the reader does not wait;", "", "start", 9.8) + note(X(120) + 120, 220, "new value, clock restarts", "", "start", 9.8);
        }, "Soft expiry starts a refresh. Hard expiry is the limit after which old data is not used", "a"),

        /* ---- Topic 21: sagas and outbox */
        "outbox-one-commit": diagram("The Outbox: Save the Order and Its Event in One Commit", 300, () => {
            const half = (x, title, k) => panel(x, 16, 336, 222, title, k);
            return half(18, "DUAL WRITE: TWO SEPARATE STEPS", "r") + half(366, "OUTBOX: ONE TRANSACTION", "g") +
                card(96, 58, 180, 32, "1. save order 9", "b") +
                arr(186, 90, 186, 114, "r") + card(96, 118, 180, 32, "crash", "r") +
                arr(186, 150, 186, 174, "s", "5 4") + card(96, 178, 180, 32, "2. publish: never runs", "s", 10.6) +
                mid(186, 229, "order saved, nobody is told", "r") +
                box(382, 52, 304, 72, "g") + mid(534, 68, "BEGIN ... COMMIT", "g", 10) +
                card(392, 80, 138, 34, "orders: id 9", "b", 10.6) + card(538, 80, 138, 34, "outbox: id 77", "a", 10.6) +
                arr(607, 124, 607, 160, "a") + mid(560, 146, "reads unsent", "a", 9.8) +
                card2(538, 164, 138, 46, "relay", "publish, mark sent", "a") +
                arr(538, 187, 496, 187, "a") + card2(382, 164, 110, 46, "broker", "order.placed", "g") +
                mid(534, 229, "crash anywhere: the row is still there", "g");
        }, "The relay may publish twice, so each consumer records processed event IDs in an inbox table", "g"),

        "saga-compensation": diagram("A Failed Saga Step Is Undone by New Actions, Newest First", 270, () => {
            const step = (x, y, label, sub, k) => card2(x, y, 176, 48, label, sub, k);
            return step(24, 30, "1. reserve stock", "committed", "g") + arr(200, 54, 268, 54, "a") +
                step(272, 30, "2. authorise card", "committed", "g") + arr(448, 54, 516, 54, "a") +
                step(520, 30, "3. book courier", "FAILED", "r") +
                arr(608, 78, 608, 94, "r") + seg(608, 96, 360, 96, "r", "5 4") + arr(360, 96, 360, 142, "r", "5 4") +
                mid(496, 116, "run compensations", "r") +
                step(272, 146, "void card", "undoes step 2", "a") + arr(272, 170, 204, 170, "a") +
                step(24, 146, "release stock", "undoes step 1", "a") +
                note(520, 166, "not a rollback: the", "") + note(520, 182, "customer may have", "") + note(520, 198, "seen step 2", "");
        }, "Every step commits on its own, so no locks are held, but users can see the in-between state", "a"),

        /* ---- Topic 22: streams and derived data */
        "one-log-many-views": diagram("One Write, Many Views: Each Consumer Reads the Log at Its Own Pace", 300, () => {
            const view = (y, name, sub, k) => card2(520, y, 176, 42, name, sub, k) + arr(454, 126, 516, y + 21, k);
            return card2(24, 103, 120, 46, "Orders DB", "the truth", "b") +
                arr(144, 126, 192, 126, "a") + mid(167, 116, "change", "a", 9.6) +
                panel(196, 62, 258, 130, "LOG, partitioned by order_id", "a") +
                note(208, 122, "P0", "a") + cells(["#8", "#10", "#12"], 236, 102, 52, { k: "b" }) +
                note(208, 166, "P1", "a") + cells(["#9 placed", "#9 paid"], 236, 146, 106, { k: "a" }) +
                view(20, "search index", "find my order: 0 s behind", "g") +
                view(72, "cache", "order page: 0 s behind", "g") +
                view(124, "warehouse", "monthly sales: 90 s behind", "p") +
                view(176, "email service", "receipt: 2 s behind", "g") +
                mid(325, 214, "both events of order 9 are in P1, so they stay in order", "") +
                mid(325, 236, "a new view next year: replay the log, Orders is unchanged", "g");
        }, "The log is kept and replayable; every view is computed from it and can be rebuilt", "g"),

        /* ---- Topic 23: IDs, clocks, ordering */
        "snowflake-bit-layout": diagram("A Snowflake ID Puts Time First, So IDs Sort by Creation Time", 260, () => {
            const part = (x, w, bits, name, val, k) => box(x, 56, w, 58, k, 5) + mid(x + w / 2, 80, bits, "w", 11) + mid(x + w / 2, 100, name, k, 9.6) +
                arr(x + w / 2, 118, x + w / 2, 140, k) + card(x + w / 2 - Math.max(w, 76) / 2, 144, Math.max(w, 76), 30, val, k, 10.8);
            return mid(360, 30, "id = 4194304028675   (64 bits)", "w", 12.4) +
                box(14, 56, 46, 58, "s", 5) + mid(37, 80, "1", "w", 11) + mid(37, 100, "unused", "", 9) +
                part(64, 328, "41 bits", "milliseconds since a custom epoch", "1000000 ms", "g") +
                part(398, 132, "10 bits", "machine", "7", "p") +
                part(536, 160, "12 bits", "sequence in that ms", "3", "a") +
                mid(228, 195, "ms = id >> 22", "g") + mid(464, 195, "(id >> 12) & 1023", "p") + mid(616, 195, "id & 4095", "a");
        }, "4096 IDs per ms per machine for about 69 years; time order across machines is only approximate", "g"),

        "lamport-clock-lanes": diagram("Lamport Clock: a Receiver Jumps Past the Stamp It Gets", 300, () => {
            const ev = (x, y, label, k) => pill(x - 26, y - 13, 52, 26, label, k, 11.4);
            return note(24, 66, "process A", "b", "start", 11) + seg(112, 62, 696, 62, "s") +
                note(24, 186, "process B", "p", "start", 11) + seg(112, 182, 696, 182, "s") +
                ev(160, 62, "A1", "b") + ev(286, 62, "A2", "b") + ev(212, 182, "B1", "p") + ev(430, 182, "B3", "p") + ev(540, 182, "B4", "p") + ev(640, 62, "A5", "b") +
                arr(298, 76, 412, 168, "a") + note(366, 116, "message, stamp 2", "a") +
                arr(550, 168, 632, 79, "g") + note(600, 138, "reply, stamp 4", "g") +
                mid(430, 212, "max(1, 2) + 1 = 3", "a") + mid(620, 42, "max(2, 4) + 1 = 5", "g") + mid(554, 212, "send: +1 = 4", "p") +
                mid(186, 42, "local events: +1", "") + mid(212, 212, "local: 1", "") +
                mid(360, 236, "A1 and B1 both have stamp 1: the numbers alone cannot say which was first", "r");
        }, "If A caused B, then A has the smaller number. A smaller number does not prove cause", "p"),

        /* ---- Topic 24: probabilistic structures */
        "bloom-two-answers": diagram("Bloom Filter: a 0 Bit Proves No, All 1 Bits Only Mean Probably", 320, () => {
            const row = (y, hl) => cells([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15].map((i) => ([2, 4, 7, 11, 13].includes(i) ? 1 : 0)), 160, y, 33, { k: "s", hl, h: 28 });
            const nums = Array.from({ length: 16 }, (_, i) => mid(160 + i * 33 + 13, 34, i, "", 9.2)).join("");
            return nums + row(42, { 2: "b", 4: "b", 7: "b", 11: "b", 13: "b" }) +
                note(24, 54, "stored:", "b") + note(24, 70, "ana 2, 7, 11", "") + note(24, 86, "bob 4, 7, 13", "") +
                note(24, 126, "ask eve", "r", "start", 11.4) + note(24, 144, "bits 2, 9, 11", "") + row(118, { 2: "g", 9: "r", 11: "g" }) +
                mid(424, 166, "bit 9 is 0: definitely not stored", "r", 11) +
                note(24, 200, "ask dan", "a", "start", 11.4) + note(24, 218, "bits 4, 11, 13", "") + row(192, { 4: "a", 11: "a", 13: "a" }) +
                mid(424, 240, "all three are 1: \"probably yes\", but dan was never added", "a", 11) +
                mid(424, 258, "(a false positive: the bits were set by ana and bob)", "");
        }, "No false negatives. About 1% false positives at 10 bits per item and 7 hash functions", "b"),

        /* ---- Topic 25: overload control */
        "bounded-queue-goodput": diagram("Twice the Load: a Short Queue Keeps Goodput, a Long One Loses It", 320, () => {
            const half = (x, title, k) => panel(x, 16, 336, 222, title, k);
            return half(18, "UNBOUNDED QUEUE, after 10 s", "r") + half(366, "QUEUE LIMIT 20", "g") +
                mid(360, 262, "200 requests/s arrive, the server finishes 100/s, callers give up after 2 s", "w") +
                card(34, 62, 80, 32, "200/s in", "a", 10.6) + arr(114, 78, 130, 78, "a") + card(134, 62, 130, 32, "1000 waiting", "r") + arr(264, 78, 280, 78, "r") + card(284, 62, 56, 32, "100/s", "b", 10.6) +
                mid(186, 124, "a new request waits 1000 / 100 = 10 s", "r") +
                card(84, 144, 204, 34, "goodput 0/s", "r") +
                mid(186, 202, "the server is busy the whole time,", "") + mid(186, 218, "but every answer is too late", "") +
                card(382, 62, 80, 32, "200/s in", "a", 10.6) + arr(462, 78, 478, 78, "a") + card(482, 62, 130, 32, "20 waiting", "g") + arr(612, 78, 628, 78, "g") + card(632, 62, 56, 32, "100/s", "b", 10.6) +
                mid(534, 124, "a new request waits 20 / 100 = 0.2 s", "g") +
                card(432, 144, 204, 34, "goodput 100/s", "g") +
                arr(398, 94, 398, 198, "r", "5 4") + note(410, 202, "the other 100/s get a fast 429", "r") + note(410, 218, "with Retry-After", "");
        }, "Bound every queue and reject early: some callers get an error, the rest get a fast answer", "g"),

        /* ---- Topic 26: metastable failures */
        "metastable-retry-loop": diagram("The Loop Keeps the System Down After the Trigger Is Gone", 310, () => {
            return card2(24, 96, 150, 50, "trigger", "10 s network blip", "s") + arr(174, 121, 236, 121, "s", "5 4") +
                mid(99, 170, "starts it once,", "") + mid(99, 186, "then goes away", "") +
                card2(240, 96, 160, 50, "responses slow", "work piles up", "r") +
                card2(496, 26, 160, 50, "timeouts", "finished work lost", "a") +
                card2(496, 166, 160, 50, "retries", "each call tried 3x", "a") +
                card2(240, 206, 160, 50, "more load", "up to 3 x normal", "r") +
                curve("M 340 92 C 360 50 430 40 492 48", "r") +
                curve("M 576 80 L 576 162", "a") +
                curve("M 560 220 C 530 250 470 250 404 234", "a") +
                curve("M 300 202 L 300 150", "r") +
                mid(438, 136, "sustaining", "p", 11.4) + mid(438, 154, "loop", "p", 11.4);
        }, "To recover, cut the loop: drop load far below normal, then bring traffic back in steps", "g"),

        /* ---- Topic 27: cells */
        "cells-blast-radius": diagram("Cells: a Bad Deploy to One Full Copy Hurts Only Its Customers", 320, () => {
            const cell = (x, title, who, ver, k) => panel(x, 98, 212, 150, title, k) +
                card(x + 16, 136, 180, 26, `servers ${ver}`, k, 10.4) + card(x + 16, 168, 85, 26, "database", k, 10.4) + card(x + 111, 168, 85, 26, "queues", k, 10.4) +
                mid(x + 106, 216, who, "w") + mid(x + 106, 236, k === "r" ? "broken by v2" : "not touched", k);
            return card2(270, 18, 180, 44, "thin router", "customer -> cell", "p") +
                arr(300, 62, 130, 94, "r") + arr(360, 62, 360, 94, "g") + arr(420, 62, 590, 94, "g") +
                cell(24, "CELL 1", "customers 1-1000", "v2 (new)", "r") +
                cell(254, "CELL 2", "customers 1001-2000", "v1", "g") +
                cell(484, "CELL 3", "customers 2001-3000", "v1", "g") +
                mid(360, 266, "stop the rollout here: 1 of 3 cells, one third of customers", "a");
        }, "Cells share only the router, have a maximum size, and you grow by adding more of them", "b"),

        /* ---- Topic 28: multi-region */
        "dr-four-strategies": diagram("Four DR Strategies: the More Runs in Region B, the Faster You Return", 330, () => {
            const col = (x, title, items, rpo, rto, k) => panel(x, 34, 162, 216, title, k) +
                items.map(([label, on], i) => card(x + 10, 74 + i * 38, 142, 30, label, on ? "g" : "s", 10.2)).join("") +
                mid(x + 81, 206, rpo, "w") + mid(x + 81, 228, rto, "a");
            return mid(360, 20, "what exists in region B before the disaster", "") +
                col(18, "BACKUP, RESTORE", [["backups stored", true], ["no database", false], ["no servers", false]], "RPO hours", "RTO about a day", "b") +
                col(192, "PILOT LIGHT", [["data replicated", true], ["live database", true], ["servers off", false]], "RPO seconds", "RTO about 1 h", "b") +
                col(366, "WARM STANDBY", [["data replicated", true], ["live database", true], ["few servers on", true]], "RPO seconds", "RTO minutes", "b") +
                col(540, "ACTIVE-ACTIVE", [["data replicated", true], ["live database", true], ["serving users", true]], "RPO about 0", "RTO about 0", "p") +
                arr(60, 266, 660, 266, "a") + note(668, 270, "cost", "a");
        }, "Pick from the RPO and RTO the business needs; replication is not a backup, keep both", "a"),

        /* ---- Topic 29: SLOs */
        "error-budget-burn-rate": diagram("A 99.9% SLO Gives 43 Minutes a Month: Burn Rate Says How Fast It Goes", 300, () => {
            const bar = (y, rate, errors, w, label, k, action) => note(24, y + 12, `burn rate ${rate}`, "w", "start", 11) + note(24, y + 27, `${errors} errors`, "", "start", 9.6) +
                box(150, y, w, 32, k, 4) + note(150 + w + 8, y + 14, label, k) + note(150 + w + 8, y + 28, action, "", "start", 9.6);
            return mid(360, 26, "time until the whole 30-day budget is used (bars to scale)", "") +
                bar(44, "1", "0.1%", 432, "30 days", "g", "exactly on target") +
                bar(98, "6", "0.6%", 72, "5 days", "a", "page: 5% gone in 6 hours") +
                bar(152, "14.4", "1.44%", 30, "about 50 hours", "r", "page: 2% gone in 1 hour") +
                bar(206, "1000", "100%", 3, "43 minutes", "r", "everything is failing");
        }, "Alert on how fast the budget burns, not on CPU: burn rate = error ratio / (1 - SLO)", "a"),

        /* ---- Topic 30: architecture styles */
        "services-vs-distributed-monolith": diagram("Services Are Independent Only If Their Data Is Separate Too", 300, () => {
            const names = ["Orders", "Billing", "Shipping"];
            return panel(16, 14, 220, 226, "Modular monolith", "b") + mid(126, 62, "one deploy, strict borders", "") +
                names.map((n, i) => card(40, 76 + i * 46, 108, 32, n, "b") + arr(148, 92 + i * 46, 166, 92 + i * 46, "b") + card(170, 76 + i * 46, 54, 32, "table", "b", 9.6)).join("") +
                mid(126, 228, "each module: own tables", "b") +
                panel(250, 14, 220, 226, "Microservices", "g") + mid(360, 62, "one deploy per service", "") +
                names.map((n, i) => card(270, 76 + i * 46, 100, 32, n, "g") + arr(370, 92 + i * 46, 396, 92 + i * 46, "g") + card(400, 76 + i * 46, 54, 32, "DB", "g", 10)).join("") +
                mid(360, 228, "release one alone: yes", "g") +
                panel(484, 14, 220, 226, "Distributed monolith", "r") + mid(594, 62, "many services, one database", "") +
                names.map((n, i) => card(500, 76 + i * 46, 96, 32, n, "r") + arr(596, 92 + i * 46, 630, 134 + i * 4, "r")).join("") +
                card2(634, 114, 60, 48, "1 DB", "shared", "r") +
                mid(594, 228, "released together", "r");
        }, "Network cost without independence is the worst of both: split data when you split services", "a"),

        /* ---- Topic 31: trust borders */
        "trust-borders-one-request": diagram("Every Trust Border Asks Again: Who Is Calling, and May They Do This?", 290, () => {
            const step = (x, title, sub, l1, l2, k) => card2(x, 56, 138, 50, title, sub, k) + mid(x + 69, 132, l1, "w") + mid(x + 69, 148, l2, "");
            const border = (x) => seg(x, 30, x, 172, "r", "5 4");
            return mid(360, 22, "one request: GET /invoices/124 from a user of tenant acme", "a") +
                step(16, "Internet", "trusted: nothing", "anyone can send", "anything", "s") +
                step(202, "Edge", "TLS, WAF, limits", "token valid?", "tenant = acme", "a") +
                step(388, "Service", "checks the object", "is invoice 124", "yours to read?", "p") +
                step(574, "Data", "row-level security", "returns acme rows", "only", "g") +
                [154, 340, 526].map((x) => arr(x, 81, x + 44, 81, "a") + border(x + 24)).join("") +
                mid(360, 194, "authentication at the edge", "a") + mid(360, 212, "authorisation on every access to data, with least-privilege accounts and encryption", "") +
                mid(360, 230, "invoice 124 belongs to globex? the answer is: refused", "r");
        }, "Being inside the private network proves nothing: check identity and permission at each border", "a"),

        /* ---- Topic 32: compatibility during a deploy */
        "rolling-deploy-compatibility": diagram("During a Deploy, Old and New Code Must Read Each Other's Data", 290, () =>
            panel(16, 14, 336, 222, "Backward: new reads old", "b") +
            card2(36, 62, 118, 46, "v1 server", "old code writes", "s") + arr(154, 85, 210, 85, "b") + card2(214, 62, 118, 46, "v2 server", "new code reads", "b") +
            card(36, 126, 296, 30, '{ "name": "Asha" }', "b") + arr(184, 156, 184, 174, "p") +
            card(36, 178, 296, 30, 'name "Asha", tier "free" (default)', "g") + mid(184, 226, "a missing field gets a default", "g") +
            panel(368, 14, 336, 222, "Forward: old reads new", "a") +
            card2(388, 62, 118, 46, "v2 server", "new code writes", "a") + arr(506, 85, 562, 85, "a") + card2(566, 62, 118, 46, "v1 server", "old code reads", "s") +
            card(388, 126, 296, 30, '{ "name": "Asha", "tier": "pro" }', "a") + arr(536, 156, 536, 174, "p") +
            card(388, 178, 296, 30, 'name "Asha" (tier ignored)', "g") + mid(536, 226, "an unknown field is ignored", "g"),
        "Rolling deploys and rollbacks need both directions, so each step only adds, never renames", "a"),

        /* ---- Topic 33: match the purchase to the load shape */
        "commit-base-on-demand-peak": diagram("Commit to the Load That Never Stops, Rent the Peak by the Hour", 320, () => {
            const X = (h) => 70 + h * 18, Y = (n) => 232 - n * 1.8;
            return note(20, 32, "servers", "", "start", 10) +
                [[0, "0"], [40, "40"], [100, "100"]].map(([n, s]) => note(56, Y(n) + 4, s, "", "end")).join("") +
                box(X(0), Y(40), 432, 72, "b", 3) + box(X(12), Y(100), 216, 108, "a", 3) +
                mid(X(12), Y(20) - 2, "committed base: 40 servers, all 24 h", "w", 11) + mid(X(12), Y(20) + 16, "40 x 24 x $0.60 = $576", "b") +
                mid(X(18), Y(70) - 2, "on demand: +60", "w", 11) + mid(X(18), Y(70) + 16, "60 x 12 x $1 = $720", "a") +
                mid(X(6), 250, "night, 12 h", "") + mid(X(18), 250, "day, 12 h", "") +
                card2(530, 80, 170, 50, "$1,296 per day", "base + peak", "g") + card2(530, 148, 170, 50, "$1,680 per day", "all on demand", "r");
        }, "A commitment pays off only above 60% busy (0.60 / 1.00); stoppable work: interruptible", "a"),

        /* ---- Topic 55: recognise the kind of difficulty */
        "difficulty-from-signal": diagram("Name the Difficulty First: Each Signal Points to a First Move", 350, () => {
            const row = (x, i, signal, name, move, k) => {
                const y = 40 + i * 64;
                return box(x, y, 336, 54, k, 8) + note(x + 12, y + 17, signal, "", "start", 10) + note(x + 12, y + 33, name, k, "start", 11.4) + note(x + 12, y + 47, move, "w", "start", 9.6);
            };
            return mid(360, 24, "what does the question sound like?", "w", 11) +
                row(16, 0, "“millions of readers”", "1. Read-heavy", "cache, CDN, read replicas", "b") +
                row(16, 1, "events, clicks, sensors", "2. Write-heavy", "log in front, batch, partition", "b") +
                row(16, 2, "one action, many receivers", "3. Fan-out", "do the work on the smaller side", "p") +
                row(16, 3, "“the last seat”", "4. Contention", "one atomic conditional write", "a") +
                row(368, 0, "money, “exactly once”", "5. Must not be wrong", "idempotency key, ledger, outbox", "r") +
                row(368, 1, "“instantly”, presence", "6. Real time", "WebSocket or SSE, sequence numbers", "a") +
                row(368, 2, "video, files, long jobs", "7. Large objects, long work", "object storage, queue, workers", "p") +
                row(368, 3, "“find”, “near me”", "8. Search and proximity", "a dedicated index", "g");
        }, "Most real problems mix two of these: name both and treat them in separate parts", "a"),

        /* ---- Topic 56: pictures */
        "truth-and-derived-copies": diagram("One Place Holds the Truth, Everything Else Is a Copy", 360, () =>
            [0, 1, 2].map((i) => card(180 + i * 128, 20, 104, 30, "app", "s")).join("") + note(560, 40, "no state: replace freely") +
            arr(232, 50, 330, 82, "s") + arr(360, 50, 360, 82, "s") + arr(488, 50, 390, 82, "s") +
            card2(294, 86, 132, 46, "cache", "derived", "b") + note(442, 106, "may be lost,") + note(442, 122, "costs time") +
            arr(360, 164, 360, 136, "g") + note(370, 154, "fill: late by the TTL", "a") +
            card2(280, 168, 160, 48, "primary", "THE TRUTH", "g") + note(456, 190, "must never") + note(456, 206, "be lost", "") +
            arr(316, 216, 216, 254, "a") + arr(404, 216, 504, 254, "a") + note(196, 232, "delay: ms", "a") + note(470, 232, "delay: seconds", "a") +
            card2(130, 258, 150, 46, "replica", "derived", "b") + card2(440, 258, 150, 46, "search index", "derived", "b") +
            mid(360, 286, "can be rebuilt", "b"),
        "Invariant: exactly one place is the truth for each fact; write the delay on every copy", "g"),

        "crash-gap-timeline": diagram("Put a Crash Mark in Every Gap of the Timeline", 330, () => {
            const lanes = [[90, "client"], [270, "service"], [450, "database"], [630, "broker"]];
            return lanes.map(([x, n]) => card(x - 55, 16, 110, 30, n, "b") + seg(x, 46, x, 250, "s", "4 4")).join("") +
                arr(90, 82, 266, 82, "b") + mid(180, 74, "1. order", "w") +
                arr(270, 122, 446, 122, "b") + mid(360, 114, "2. save", "w") +
                `<rect x="246" y="144" width="48" height="28" rx="7" fill="${C.bg}"/>` + card(246, 144, 48, 28, "X", "r", 13) + note(234, 156, "crash here: order saved,", "r", "end") + note(234, 172, "never announced", "r", "end") +
                arr(270, 210, 626, 210, "s", "5 4") + mid(360, 202, "3. publish (never happens)", "") +
                mid(360, 268, "for each X ask: what is stored, who notices, who continues?", "w", 11);
        }, "After a crash at ANY gap someone can finish the work: an outbox, a lease or a sweeper", "a"),

        "ring-and-grid-placement": diagram("Placement Pictures: a Ring for Keys, a Grid for Places", 330, () => {
            const cx = 184, cy = 138, R = 68;
            const at = (deg, r) => [cx + r * Math.sin(deg * Math.PI / 180), cy - r * Math.cos(deg * Math.PI / 180)];
            const dot = (deg, label, k) => {
                const [x, y] = at(deg, R);
                return `<circle cx="${x}" cy="${y}" r="15" fill="${C.bg}" stroke="none"/><circle cx="${x}" cy="${y}" r="15" fill="${P[k][1]}" stroke="${P[k][0]}" stroke-width="1.8"/>` + txt(x, y + 4, label, C.text, 10.4);
            };
            const cell = (c, r) => [456 + c * 58, 56 + r * 56];
            return panel(16, 12, 336, 262, "Ring: keys to nodes", "b") +
                `<circle cx="${cx}" cy="${cy + 6}" r="${R}" fill="none" stroke="${P.s[0]}" stroke-width="1.6"/>` +
                `<g transform="translate(0 6)">` + ["n1", "k1", "n2", "k2", "n3", "k3", "n4", "k4"].map((l, i) => dot(i * 45, l, l[0] === "n" ? "b" : i === 1 ? "a" : "s")).join("") + `</g>` +
                mid(cx, 150, "clockwise", "a") + mid(cx, 246, "k1 belongs to n2: the next", "w") + mid(cx, 262, "node clockwise", "w") +
                panel(368, 12, 336, 262, "Grid: places to cells", "p") +
                [0, 1, 2].map((r) => [0, 1, 2].map((c) => {
                    const [x, y] = cell(c, r), here = r === 1 && c === 1, driver = (r === 0 && c === 1) || (r === 1 && c === 2);
                    return card(x, y, 52, 50, here ? "P" : driver ? "D" : "", here ? "a" : driver ? "g" : "p", 13);
                }).join("")).join("") +
                mid(536, 246, "P searches 9 cells for drivers D,", "w") + mid(536, 262, "then compares distances", "w");
        }, "Invariant: the next node clockwise owns a key; nothing outside the cells read is closer", "a"),

        "queue-and-latency-knee": diagram("Under Load: a Queue Only Buys Time, and Latency Has a Knee", 340, () => {
            const X = (u) => 420 + u * 250, Y = (t) => 232 - t * 1.6;
            const pts = [];
            for (let u = 0; u <= 0.9901; u += 0.01) pts.push(`${X(u).toFixed(1)},${Y(1 / (1 - u)).toFixed(1)}`);
            const mark = (u, t, label, k, dx, dy) => `<circle cx="${X(u)}" cy="${Y(t)}" r="4" fill="${P[k][0]}"/>` + note(X(u) + dx, Y(t) + dy, label, k, "end");
            return panel(16, 12, 336, 272, "The bathtub (a queue)", "b") +
                mid(184, 60, "tap: 100 jobs/s arrive", "w") + arr(184, 68, 184, 94, "b") +
                box(100, 98, 168, 90, "b", 10) + box(108, 134, 152, 46, "a", 4) + mid(184, 154, "backlog", "w", 11) + mid(184, 171, "6,000 jobs", "a") +
                arr(184, 188, 184, 214, "g") + mid(184, 232, "drain: 120 jobs/s finish", "w") +
                mid(184, 256, "empty in 6,000 / (120 - 100) = 300 s", "g") + mid(184, 273, "drain below tap: it never empties", "r") +
                panel(368, 12, 336, 272, "Latency against load", "p") +
                seg(420, 232, 684, 232) + seg(420, 62, 420, 232) +
                `<polyline points="${pts.join(" ")}" fill="none" stroke="${P.a[0]}" stroke-width="2.4"/>` +
                mark(0.5, 2, "50% busy: 2x", "g", 14, -10) + mark(0.9, 10, "90%: 10x", "a", -8, -6) + mark(0.99, 100, "99% busy: 100x", "r", -10, 4) +
                mid(545, 250, "utilisation →", "") + mid(536, 273, "time = service time / (1 - utilisation)", "p");
        }, "Keep drain above tap, and stay left of the knee: a bigger queue never fixes a tap too strong", "a"),

        /* ---- Topic 57: debugging a design */
        "symptom-to-first-suspect": diagram("Start From the Symptom: Each One Has Usual Suspects", 340, () => {
            const rows = [
                ["only p99 is slow", "queues, locks, hot keys, garbage collection", "a"],
                ["sometimes wrong data", "stale cache, replica read after write, two writers", "p"],
                ["sometimes duplicates", "retry without idempotency key, late confirm", "p"],
                ["sometimes missing", "dual write, early confirm, last write wins", "r"],
                ["falls over at peaks", "unbounded queue, stacked retries, connection limits", "r"],
                ["does not recover", "a loop that feeds itself: reduce the load", "r"],
            ];
            return mid(128, 24, "what you see", "w", 11) + mid(506, 24, "where to look first", "w", 11) +
                rows.map(([symptom, suspect, k], i) => {
                    const y = 36 + i * 41;
                    return card(24, y, 208, 32, symptom, k, 11) + arr(232, y + 16, 298, y + 16, k) + card(302, y, 394, 32, suspect, "b", 10.6);
                }).join("");
        }, "p50 and p99 both slow is different: then look at the basic path, not at rare events", "a"),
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
