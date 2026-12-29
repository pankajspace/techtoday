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

        "average-hides-tail": diagram("The Average Says 60 ms, yet One Request in 100 Waits 900 ms or More", 300, () => {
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
