/* ==========================================================================
   Distributed Communication Patterns Course - whiteboard SVG diagrams
   Fills every <div class="cs-diagram" data-cs-diagram="key"></div>.
   No dependencies.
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

    /* Vertical life line of one actor, time goes down */
    const lane = (x, label, bottom, k = "b", w = 118) => card(x - w / 2, 14, w, 28, label, k, 11) + seg(x, 46, x, bottom, "s", "3 5", 1.2);
    /* Message between two life lines, label above the arrow */
    const msg = (x1, x2, y, label, k = "b", dash = "") => arr(x1 + (x2 > x1 ? 5 : -5), y, x2 + (x2 > x1 ? -7 : 7), y, k, dash) + mid((x1 + x2) / 2, y - 7, label, k);
    /* A small cross: this message or process ends here */
    const cross = (x, y, k = "r") => seg(x - 6, y - 6, x + 6, y + 6, k, "", 2.4) + seg(x - 6, y + 6, x + 6, y - 6, k, "", 2.4);

    const DIAGRAMS = {
        /* 1. partial failure */
        "third-outcome": diagram("Same Timeout, Two Different Truths", 316, () => {
            const side = (x, title, k) => panel(x, 12, 336, 246, title, k) + card(x + 24, 52, 84, 28, "client", "b", 11) + card(x + 226, 52, 86, 28, "payments", "b", 11) +
                seg(x + 66, 84, x + 66, 212, "s", "3 5", 1.2) + seg(x + 269, 84, x + 269, 212, "s", "3 5", 1.2) + pill(x + 16, 216, 116, 28, "timeout: ???", "a");
            let s = side(14, "THE REQUEST GETS LOST", "s") + side(370, "THE REPLY GETS LOST", "r");
            s += seg(85, 116, 176, 116, "a", "", 1.8) + cross(184, 116) + mid(130, 108, "POST /charge", "a") + pill(222, 216, 116, 28, "0 charges", "g");
            s += msg(436, 639, 112, "POST /charge", "a") + `<rect x="582" y="128" width="114" height="26" rx="7" fill="${C.bg}"/>` + pill(582, 128, 114, 26, "COMMIT £82.10", "p", 10) + seg(633, 182, 542, 182, "a", "", 1.8) + cross(534, 182) + mid(588, 174, "200 OK", "a");
            return s + pill(578, 216, 116, 28, "1 charge", "r");
        }, "The client sees the same thing twice, so it must ask again or repeat with the same key", "a"),

        /* 2. who waits: bars drawn to scale, 1 ms = 0.62 px */
        "sync-vs-async-wait": diagram("A Queue Cuts the User's Wait from 770 ms to 125 ms", 262, () => {
            const X = 150, u = 0.62;
            const bar = (t0, ms, y, label, k) => box(X + t0 * u, y, ms * u, 32, k) + mid(X + (t0 + ms / 2) * u, y + 20, label, k === "s" ? "" : "w");
            let s = note(X, 24, "the user waits for all three", "a") + note(20, 58, "synchronous", "w") + bar(0, 120, 38, "charge 120", "a") + bar(120, 400, 38, "email 400", "a") + bar(520, 250, 38, "analytics 250", "a") + note(X + 770 * u + 8, 58, "770 ms", "r");
            s += note(20, 122, "with a queue", "w") + bar(0, 120, 102, "charge 120", "a") + box(X + 120 * u, 102, 4, 32, "p", 2) + note(X + 125 * u + 12, 116, "+ enqueue 5 ms", "p") + note(X + 125 * u + 12, 131, "202 Accepted: the user is free at 125 ms", "g");
            s += seg(X + 125 * u + 1, 92, X + 125 * u + 1, 198, "g", "4 3");
            s += note(20, 176, "workers, later", "w") + note(20, 190, "nobody waits") + bar(127, 400, 160, "email 400", "s") + bar(527, 250, 160, "analytics 250", "s") + note(X + 777 * u + 8, 180, "650 ms");
            return s;
        }, "The work is still 770 ms. The queue only changes who has to wait for it", "a"),

        /* 2.1 non-blocking code is not asynchronous communication */
        "await-vs-queue-outage": diagram("Payments Is Down: await fetch Fails, queue.send Still Works", 278, () => {
            let s = panel(14, 12, 336, 208, 'await fetch("/charge")', "r") + panel(370, 12, 336, 208, 'queue.send("charge", order)', "g");
            s += card(34, 66, 104, 40, "order API", "b", 11) + seg(140, 86, 192, 86, "a", "", 1.8) + cross(202, 86) + card2(222, 60, 108, 52, "payments", "down", "r");
            s += mid(182, 140, "the thread is free, the caller still waits") + pill(62, 164, 240, 34, "the request fails", "r", 11);
            s += card(386, 66, 96, 40, "order API", "b", 11) + arr(484, 86, 506, 86, "a") + card2(510, 60, 88, 52, "queue", "keeps it", "p") + arr(600, 86, 616, 86, "s", "4 3") + card2(620, 60, 74, 52, "payments", "down", "s");
            s += mid(538, 140, "payments reads it when it is back") + pill(418, 164, 240, 34, "the request succeeds", "g", 11);
            return s;
        }, "await frees a thread. Only a queue removes the other service from your availability", "g"),

        /* 3. three styles, one order */
        "api-style-shapes": diagram("The Server, the .proto File or the Client Decides the Shape", 254, () => {
            const rows = [["REST", "GET /orders/A-4471", "whole order as JSON", "5 fixed keys", "the server"], ["gRPC", "GetOrder(\"A-4471\")", "Order message", "4 typed fields, binary", "the .proto file"], ["GraphQL", "{ order { status totalMinor } }", "status, totalMinor", "only what was asked", "the client"]];
            let s = mid(236, 26, "the client asks") + mid(478, 26, "the reply holds") + mid(639, 26, "shape decided by", "a");
            rows.forEach(([n, q, a, sub, who], i) => {
                const y = 38 + i * 54;
                s += note(20, y + 25, n, "w", "start", 11.4) + card(110, y, 252, 42, q, "b", 10.6) + arr(364, y + 21, 392, y + 21, "s") + card2(396, y, 164, 42, a, sub, "b") + pill(576, y + 4, 126, 34, who, "a", 10.4);
            });
            return s;
        }, "REST at the public edge, gRPC between your own services, GraphQL for many different screens", "b"),

        /* 3. one field on the wire, 1 byte = 28 px. Tag byte: (3 << 3) | 0 = 0x18. 8210 = 64 * 128 + 18 -> 92 40 */
        "json-name-vs-proto-tag": diagram("JSON Sends the Name total_minor, Protobuf Sends the Number 3", 262, () => {
            const X = 96, u = 28;
            let s = note(20, 54, "JSON", "w", "start", 11.4) + box(X, 34, 13 * u, 32, "r") + mid(X + 6.5 * u, 54, "\"total_minor\"", "w", 11.4) + box(X + 13 * u, 34, u, 32, "s") + mid(X + 13.5 * u, 54, ":", "w") + box(X + 14 * u, 34, 4 * u, 32, "b") + mid(X + 16 * u, 54, "8210", "w", 11.4) + note(X + 18 * u + 10, 54, "18 bytes", "r");
            s += mid(X + 6.5 * u, 84, "13 bytes of name, sent again in every message", "r") + mid(X + 16 * u, 84, "4 digits", "b");
            s += note(20, 152, "Protobuf", "w", "start", 11.4) + box(X, 132, u, 32, "p", 5) + mid(X + u / 2, 152, "18", "w") + box(X + u, 132, 2 * u, 32, "b") + mid(X + 2 * u, 152, "92 40", "w") + note(X + 3 * u + 10, 152, "3 bytes", "g");
            s += note(X, 184, "18    = field number 3", "p") + note(X, 199, "92 40 = the value 8210", "b");
            s += card(436, 128, 250, 40, "int64 total_minor = 3;", "p", 11) + mid(561, 184, "the name stays in the .proto file,", "p") + mid(561, 199, "on both sides", "p");
            return s + curve(`M 561 126 C 561 100, ${X + u / 2} 100, ${X + u / 2} 127`, "p", "4 3");
        }, "18 bytes become 3. The price: without the .proto, a reader cannot tell what field 3 is", "g"),

        /* 4. freshness window: 1 s = 22 px */
        "discovery-stale-window": diagram("A Dead Instance Still Gets Traffic for 20 Seconds", 270, () => {
            const X = 150, at = (t) => X + t * 22;
            let s = note(20, 44, "10.0.2.9", "w") + cross(at(0), 40) + box(at(0) + 14, 24, 24 * 22 - 14, 32, "r") + mid(at(12) + 7, 44, "crashed at 0 s, cannot sign off by itself", "w");
            s += note(20, 100, "registry", "w") + [5, 10, 15].map((t, i) => card(at(t) - 32, 82, 64, 28, `fail ${i + 1}`, i === 2 ? "r" : "s", 10.4)).join("") + note(at(15) + 40, 100, "3 fails: removed", "r");
            s += note(20, 152, "callers", "w") + box(at(0), 132, 15 * 22, 32, "r") + mid(at(7.5), 152, "requests are lost", "w") + box(at(15), 132, 5 * 22, 32, "a") + mid(at(17.5), 152, "cached list", "w") + box(at(20), 132, 4 * 22, 32, "g") + mid(at(22), 152, "healthy only", "w");
            s += mid(at(7.5), 180, "3 probes × 5 s = 15 s", "r") + mid(at(17.5), 180, "cache TTL 5 s", "a");
            s += seg(X, 192, at(24), 192, "s") + [0, 5, 10, 15, 20].map((t) => seg(at(t), 188, at(t), 196, "s") + mid(at(t), 210, `${t} s`)).join("");
            return s + seg(at(15), 114, at(15), 188, "r", "4 3", 1.2) + seg(at(20), 122, at(20), 188, "a", "4 3", 1.2);
        }, "Window = probe interval × failure threshold + cache TTL. Here: 5 s × 3 + 5 s = 20 s", "r"),

        /* 4. same 30 requests, two pickers: 1 request = 11 px */
        "rr-vs-least-conn": diagram("Round Robin Counts Turns, Least Connections Counts Work", 300, () => {
            const side = (x, title, k, rows, verdict) => {
                let s = panel(x, 38, 336, 202, title, k);
                rows.forEach(([n, v, c, l], i) => {
                    const y = 82 + i * 38;
                    s += note(x + 16, y + 19, n, i === 1 ? "r" : "w") + box(x + 104, y, v * 11, 28, c, v < 2 ? 3 : 7) + note(x + 112 + v * 11, y + 19, l, c);
                });
                return s + mid(x + 168, 222, verdict, k);
            };
            return mid(360, 24, "30 requests in 3 seconds. Server 2 is sick: 3 s per request, the others need 40 ms.", "w") +
                side(14, "ROUND ROBIN", "r", [["server 1", 10, "b", "10"], ["server 2", 10, "r", "10, all stuck"], ["server 3", 10, "b", "10"]], "1 of 3 users waits 3 seconds") +
                side(370, "LEAST CONNECTIONS", "g", [["server 1", 15, "g", "15"], ["server 2", 1, "r", "1 stuck"], ["server 3", 14, "g", "14"]], "1 of 30 users waits 3 seconds");
        }, "A slow server keeps its requests longer, so its count stays high and it gets fewer new ones", "g"),

        /* 4.1 where the choice is made */
        "who-picks-the-instance": diagram("A Balancer in the Middle Adds a Hop, a Client That Picks Needs a Library", 282, () => {
            const inst = (x) => [58, 97, 136].map((y, i) => card(x + 254, y, 68, 26, `orders ${i + 1}`, "b", 10.4)).join("");
            let s = panel(14, 12, 336, 212, "A BALANCER IN THE MIDDLE", "b") + panel(370, 12, 336, 212, "THE CLIENT PICKS", "p");
            s += card(28, 92, 86, 36, "checkout", "s", 11) + arr(116, 110, 138, 110, "a") + card2(142, 84, 96, 52, "balancer", "knows all 3", "a") + arr(240, 100, 264, 76, "a") + arr(240, 110, 264, 110, "s") + arr(240, 120, 264, 144, "s") + inst(14);
            s += mid(182, 188, "any client works", "g") + mid(182, 206, "one more hop to keep alive", "r");
            s += card(384, 50, 100, 28, "registry", "s", 10.6) + arr(434, 80, 434, 98, "s", "4 3") + note(442, 93, "list of 3") + card2(384, 102, 100, 52, "checkout", "picks itself", "a") + arr(486, 118, 620, 76, "a") + arr(486, 128, 620, 112, "s") + arr(486, 138, 620, 146, "s") + inst(370);
            s += mid(538, 188, "no extra hop", "g") + mid(538, 206, "every language needs a good library", "r");
            return s;
        }, "A Kubernetes Service picks per TCP connection: a long gRPC connection stays on one pod", "b"),

        /* 5. deadlines: bars drawn to scale, 500 ms = 460 px */
        "deadline-budget": diagram("One 500 ms Budget Shrinks at Every Hop", 262, () => {
            const X = 176, u = 0.92;
            let s = note(20, 36, "budget 500 ms") + box(X, 20, 500 * u, 24, "s") + mid(X + 230, 36, "0 ms to 500 ms");
            [["pricing", 0, 180, "a", "uses 180", "320 ms left"], ["inventory", 180, 290, "a", "uses 290", "30 ms left"]].forEach(([n, st, w, k, l, r], i) => {
                const y = 62 + i * 46;
                s += note(20, y + 20, n, "w") + box(X + st * u, y, w * u, 32, k) + mid(X + (st + w / 2) * u, y + 20, l, "w");
                s += i ? note(X + 500 * u + 8, y + 20, r, "a") : box(X + 180 * u, y, 320 * u, 32, "s") + mid(X + 340 * u, y + 20, r, "a");
            });
            s += note(20, 174, "shipping", "w") + seg(X + 470 * u, 148, X + 470 * u, 190, "r", "4 3") + note(X + 470 * u - 10, 174, "needs 100 ms: does not start", "r", "end") + note(X + 500 * u + 8, 174, "30 < 100", "r");
            return s + seg(X + 500 * u, 14, X + 500 * u, 196, "s", "3 5", 1.2);
        }, "Pass on what is left, not the original timeout, and stop work that cannot finish", "a"),

        /* 6. decision */
        "retry-decision": diagram("Three Questions Before Every Retry", 238, () => {
            const q = [["Safe to repeat?", "read, or has a key"], ["Temporary error?", "timeout, 429, 503"], ["Time and budget?", "deadline, 10% rule"]];
            let s = "";
            q.forEach(([a, b], i) => {
                const x = 18 + i * 186;
                s += card2(x, 24, 148, 52, a, b, "p") + arr(x + 74, 78, x + 74, 122, "r") + note(x + 82, 104, "no", "r") + pill(x + 14, 126, 120, 34, ["stop: report it", "stop: fix input", "stop: fallback"][i], "r", 10.2);
                s += arr(x + 150, 50, x + 182, 50, "g") + mid(x + 165, 42, "yes", "g", 9.8);
            });
            return s + card2(576, 24, 126, 52, "Wait, retry", "random(0, window)", "g");
        }, "Any \"no\" ends it. Most retry storms skip the first or the last question", "p"),

        /* 6. full jitter, values from the code beside it: 1 s = 250 px */
        "full-jitter-windows": diagram("The Window Doubles, the Wait Is a Random Point Inside It", 248, () => {
            const X = 112, u = 250;
            return [[0.2, 0.128, "0.13"], [0.4, 0.012, "0.01"], [0.8, 0.216, "0.22"], [1.6, 0.352, "0.35"]].map(([w, d, l], i) => {
                const y = 24 + i * 42, xe = X + w * u;
                return note(20, y + 18, `attempt ${i}`, "w") + box(X, y, w * u, 28, "p", 6, 1.4) + box(X, y, Math.max(d * u, 3), 28, "a", d * u < 14 ? 2 : 6, 1.4) + seg(X + d * u, y - 5, X + d * u, y + 33, "a", "", 2.2) +
                    note(xe + 12, y + 12, `window 0 to ${w} s`, "p", "start", 9.8) + note(xe + 12, y + 25, `sleep about ${l} s`, "a", "start", 9.8);
            }).join("");
        }, "Random waits spread the clients out, so their retries do not arrive together as one wave", "a"),

        /* 6. retries multiply: 3 x 3 x 3 */
        "retry-amplification-tree": diagram("3 Attempts at 3 Layers Become 27 Calls", 258, () => {
            const lx = (i) => 169 + i * 19.6;
            let s = note(20, 32, "the user", "w") + card(lx(13) - 52, 14, 104, 28, "1 request", "b", 11);
            for (let a = 0; a < 3; a += 1) {
                const ax = lx(a * 9 + 4);
                s += seg(lx(13), 44, ax, 68, "s", "", 1.2) + card(ax - 32, 70, 64, 26, `try ${a + 1}`, "a", 10.6);
                for (let b = 0; b < 3; b += 1) {
                    const bx = lx(a * 9 + b * 3 + 1);
                    s += seg(ax, 98, bx, 124, "s", "", 1.2) + box(bx - 17, 126, 34, 20, "a", 5, 1.4);
                    for (let c = 0; c < 3; c += 1) s += seg(bx, 148, lx(a * 9 + b * 3 + c), 174, "s", "", 1) + box(lx(a * 9 + b * 3 + c) - 7, 176, 14, 18, "r", 3, 1.4);
                }
            }
            s += note(20, 80, "gateway", "w") + note(20, 94, "3 calls reach A", "a", "start", 9.8) + note(20, 134, "Service A", "w") + note(20, 148, "9 calls reach B", "a", "start", 9.8);
            return s + note(20, 184, "Service B", "w") + note(20, 198, "27 reach the leaf", "r", "start", 9.8);
        }, "Retry in one layer only. \"3 retries\" means 4 attempts, and then it is 4 × 4 × 4 = 64", "r"),

        /* 7. idempotency */
        "idempotency-retry": diagram("The Second Request Finds the First One's Answer", 330, () => {
            let s = lane(90, "client", 268) + lane(350, "server", 268) + lane(610, "database", 268, "p");
            s += msg(90, 350, 72, "POST /charge  key k-101", "b") + msg(350, 610, 96, "INSERT k-101 + charge", "b") + msg(610, 350, 120, "committed: ch_1", "g");
            s += seg(345, 146, 222, 146, "r", "", 1.8) + cross(214, 146) + mid(284, 139, "201 ch_1 is lost", "r");
            s += note(20, 176, "timeout", "a") + msg(90, 350, 200, "POST /charge  key k-101", "a") + msg(350, 610, 224, "INSERT k-101: UNIQUE says no", "a") + msg(610, 350, 248, "stored answer: ch_1", "g") + msg(350, 90, 262, "ch_1", "g");
            return s;
        }, "Two requests, one charge: the UNIQUE constraint decides, not an if-statement", "g"),

        /* 8. breaker life cycle */
        "breaker-states": diagram("A Breaker Has Three States and Four Moves", 276, () => {
            let s = card2(24, 84, 150, 56, "CLOSED", "calls go through", "g") + card2(286, 84, 150, 56, "OPEN", "calls fail at once", "r") + card2(546, 84, 150, 56, "HALF-OPEN", "a few trial calls", "a");
            s += arr(176, 112, 280, 112, "r") + mid(229, 88, "too many", "r") + mid(229, 101, "failures", "r");
            s += arr(438, 102, 540, 102, "a") + mid(489, 78, "cool-down", "a") + mid(489, 91, "is over", "a");
            s += arr(542, 126, 442, 126, "r") + mid(491, 146, "trial fails", "r");
            return s + curve("M 621 142 C 621 214, 99 214, 99 146", "g") + mid(360, 214, "trial calls work", "g");
        }, "While OPEN, the sick service gets no traffic and your threads stay free", "r"),

        /* 8. bulkhead: the same 10 workers, shared or split 3 + 4 + 3 */
        "bulkhead-pools": diagram("A Stuck Dependency Fills the Shared Pool, but Only Its Own Compartment", 284, () => {
            let s = panel(14, 12, 336, 214, "ONE SHARED POOL OF 10", "r") + panel(370, 12, 336, 214, "ONE POOL PER DEPENDENCY", "g");
            s += cells(Array(5).fill("rec"), 37, 56, 58, { k: "r", h: 30 }) + cells(Array(5).fill("rec"), 37, 94, 58, { k: "r", h: 30 });
            s += mid(182, 150, "all 10 workers wait for recommendations", "r") + pill(52, 172, 260, 34, "checkout: no worker left", "r", 11);
            [["recs", 3, "r", "rec"], ["reviews", 4, "b", "rev"], ["checkout", 3, "g", "chk"]].forEach(([n, c, k, l], i) => {
                const y = 54 + i * 38;
                s += note(386, y + 19, n, "w") + cells(Array(c).fill(l), 462, y, 58, { k, h: 28 });
            });
            return s + note(640, 73, "full", "r") + note(640, 149, "free", "g") + pill(408, 172, 260, 34, "checkout: 3 free workers", "g", 11);
        }, "The limit is set per dependency, in advance: recommendations can never take more than 3", "g"),

        /* 8.1 token bucket, the run of the code beside it: TokenBucket(3, 1) */
        "token-bucket-steps": diagram("A Bucket of 3 Allows a Burst of 3, Then 1 Request per Second", 268, () => {
            const tok = (x, y, on) => `<circle cx="${x}" cy="${y}" r="11" fill="${on ? P.g[1] : C.bg}" stroke="${on ? P.g[0] : P.s[0]}" stroke-width="1.8"${on ? "" : " stroke-dasharray=\"3 3\""}/>` + (on ? `<circle cx="${x}" cy="${y}" r="4" fill="${P.g[0]}"/>` : "");
            let s = mid(268, 16, "bucket") + mid(420, 16, "answer");
            [["0 s", "start", 3], ["0 s", "requests 1, 2, 3", 0], ["0 s", "request 4", 0], ["2 s", "refill", 2], ["2 s", "request 5", 1]].forEach(([t, e, n], i) => {
                const y = 38 + i * 40;
                s += note(20, y + 4, t) + note(64, y + 4, e, "w") + [0, 1, 2].map((j) => tok(236 + j * 32, y, j < n)).join("") + ([1, 2, 4].includes(i) ? arr(320, y, 342, y, "s") : "");
            });
            s += note(348, 42, "full: 3 tokens", "g") + [0, 1, 2].map((j) => pill(348 + j * 58, 64, 50, 28, "200", "g")).join("") + pill(348, 104, 176, 28, "429 Retry-After: 1", "r");
            return s + note(348, 162, "+2 tokens = 2 s × 1 per second", "p") + pill(348, 184, 50, 28, "200", "g") + note(408, 202, "1 token left", "g");
        }, "Capacity sets the burst, the refill rate sets the long-run speed. No timer is needed", "p"),

        /* 9. three shapes */
        "queue-topic-log": diagram("One Event, Three Delivery Shapes", 296, () => {
            let s = "";
            [["QUEUE", "b"], ["TOPIC", "p"], ["LOG", "g"]].forEach(([t, k], i) => { s += panel(14 + i * 236, 12, 220, 226, t, k); });
            /* queue */
            s += card(28, 62, 60, 28, "ord-1", "a", 10.6) + card(28, 98, 60, 28, "ord-2", "b", 10.6) + arr(90, 76, 128, 76, "a") + arr(90, 112, 128, 112, "b");
            s += card(132, 62, 90, 28, "worker 1", "a", 10.6) + card(132, 98, 90, 28, "worker 2", "b", 10.6) + mid(124, 160, "each message goes") + mid(124, 176, "to ONE worker", "w") + mid(124, 212, "gone after the ack", "b");
            /* topic */
            s += card(264, 80, 60, 28, "ord-1", "a", 10.6) + arr(326, 88, 362, 76, "a") + arr(326, 100, 362, 112, "a");
            s += card(366, 62, 92, 28, "billing", "a", 10.6) + card(366, 98, 92, 28, "analytics", "a", 10.6) + mid(360, 160, "each service gets") + mid(360, 176, "its OWN copy", "w") + mid(360, 212, "new ones start now", "p");
            /* log */
            s += cells([1, 2, 3, 4], 500, 78, 50, { k: "b", hl: { 1: "a", 3: "g" }, h: 28 });
            s += arr(672, 58, 672, 74, "g") + note(664, 60, "billing", "g", "end") + arr(572, 126, 572, 110, "a") + note(582, 126, "analytics", "a");
            return s + mid(596, 160, "records stay, each group") + mid(596, 176, "keeps its OWN place", "w") + mid(596, 212, "read again any time", "g");
        }, "Work to share: queue  •  News to announce: topic  •  History to keep: log", "p"),

        /* 10. ack position */
        "ack-order": diagram("The Position of the Ack Decides What a Crash Costs", 246, () => {
            const row = (y, title, steps, res, k) => {
                let s = note(20, y + 22, title, "w");
                [128, 246, 364, 446].forEach((x, i) => {
                    const [l, c] = steps[i];
                    s += l === "X" ? cross(x + 26, y + 18) + mid(x + 26, y + 44, "crash", "r") : card(x, y, 92, 36, l, c, 11);
                });
                s += arr(222, y + 18, 242, y + 18, "s") + arr(340, y + 18, 376, y + 18, "s") + arr(404, y + 18, 442, y + 18, "s", "4 3") + arr(540, y + 18, 586, y + 18, k);
                return s + pill(590, y, 112, 36, res, k, 10.4);
            };
            return row(28, "ack first", [["receive", "b"], ["ack", "p"], ["X"], ["work", "s"]], "LOST", "r") + mid(492, 78, "never runs") + row(112, "work first", [["receive", "b"], ["work", "a"], ["X"], ["ack", "s"]], "REPEATED", "a") + mid(492, 162, "never sent");
        }, "Losing is silent, repeating can be repaired: work first, then ack, with an idempotent handler", "a"),

        /* 11. dual write vs outbox */
        "dual-write-outbox": diagram("Two Commits Leave a Gap, One Commit Does Not", 306, () => {
            let s = panel(14, 12, 336, 236, "DUAL WRITE", "r") + panel(370, 12, 336, 236, "OUTBOX", "g");
            s += card(34, 58, 180, 32, "COMMIT order ord-7", "b", 11) + arr(124, 92, 124, 116, "s") + cross(124, 128) + note(142, 132, "the process dies here", "r") + arr(124, 140, 124, 164, "s", "4 3") + card(34, 168, 180, 32, "publish OrderPlaced", "s", 11) + note(226, 188, "never runs", "r") + mid(182, 230, "order exists, nobody was told", "r");
            s += box(390, 54, 212, 104, "g", 9) + mid(496, 72, "one transaction", "g") + card(402, 80, 188, 30, "INSERT order", "b", 11) + card(402, 118, 188, 30, "INSERT event", "b", 11);
            s += arr(496, 160, 496, 182, "g") + card(402, 186, 80, 32, "relay", "p", 11) + arr(484, 202, 582, 202, "p") + card(586, 186, 104, 32, "broker", "p", 11) + mid(538, 236, "retries until it works", "p");
            return s;
        }, "Both rows or none: the relay may crash and repeat, the event cannot disappear", "g"),

        /* 12. saga */
        "saga-pivot": diagram("Before the Pivot Go Back, After It Go Forward", 264, () => {
            const steps = [["Reserve stock", "can be undone", "b"], ["Charge card", "the pivot", "a"], ["Book courier", "retry until done", "g"], ["Send email", "cannot be undone", "g"]];
            let s = "";
            steps.forEach(([a, b, k], i) => { const x = 20 + i * 178; s += card2(x, 60, 146, 54, a, b, k); if (i < 3) s += arr(x + 148, 87, x + 174, 87, "s"); });
            s += curve("M 271 118 C 271 172, 93 172, 93 120", "r") + mid(182, 178, "declined: release the stock", "r");
            s += seg(361, 24, 361, 190, "a", "5 4", 1.6) + note(349, 36, "may go back", "r", "end") + note(373, 36, "only forward", "g");
            return s + mid(538, 160, "failure here: wait and retry,", "g") + mid(538, 176, "never refund because of an email", "g");
        }, "Put everything that can be undone first and everything that cannot be undone last", "a"),

        /* 13. channel choice */
        "push-decision": diagram("Two Questions Pick the Channel", 262, () => {
            let s = card2(24, 72, 176, 54, "Client sends often?", "keys, cursor, game", "p") + card2(274, 72, 176, 54, "Needed within 1-2 s?", "or a delay is fine", "p");
            s += arr(112, 128, 112, 154, "g") + note(120, 145, "yes", "g") + pill(36, 158, 152, 34, "WebSocket", "g", 11.4);
            s += arr(202, 99, 270, 99, "s") + mid(235, 91, "no") + arr(362, 128, 362, 154, "s") + note(370, 145, "no") + pill(286, 158, 152, 34, "polling + ETag", "g", 11.4);
            s += arr(452, 99, 528, 99, "g") + mid(489, 91, "yes", "g") + pill(532, 82, 152, 34, "SSE", "g", 11.4);
            return s + mid(112, 50, "chat, shared editor") + mid(608, 70, "feeds, status, model tokens") + mid(608, 134, "resumes with Last-Event-ID");
        }, "SSE is the default for server to client; choose WebSocket for two-way traffic", "g"),

        /* 17. head-of-line blocking */
        "hol-blocking": diagram("One Lost Packet: HTTP/2 Stops Everything, HTTP/3 Stops One Stream", 306, () => {
            const side = (x, title, k, one) => {
                let s = panel(x, 12, 336, 236, title, k);
                ["A1", "B1", "C1", "A2"].forEach((v, i) => { const y = 58; s += v === "B1" ? box(x + 58 + i * 64, y, 52, 28, "r", 6, 1.6) + mid(x + 84 + i * 64, y + 18, "B1", "r") : card(x + 58 + i * 64, y, 52, 28, v, "b", 11); });
                s += note(x + 14, 76, "wire") + cross(x + 148, 98) + mid(x + 178, 102, "lost", "r");
                [["stream A", one ? "waits" : "delivered", one], ["stream B", "waits for B1", true], ["stream C", one ? "waits" : "delivered", one]].forEach(([n, st, w], i) => { const y = 122 + i * 40; s += note(x + 22, y + 20, n, "w") + pill(x + 110, y, 200, 30, st, w ? "r" : "g", 10.8); });
                return s;
            };
            return side(14, "HTTP/2: ONE TCP CONNECTION", "r", true) + side(370, "HTTP/3: QUIC STREAMS", "g", false);
        }, "TCP must deliver bytes in order. QUIC only keeps the order inside each stream", "b"),

        /* 18. varint */
        "varint-300": diagram("The Number 300 Becomes Two Bytes: ac 02", 296, () => {
            let s = card(24, 22, 92, 36, "300", "a", 13) + arr(118, 40, 160, 40, "a") + note(174, 45, "in binary: 1 0010 1100", "w", "start", 12);
            s += note(24, 92, "cut into groups of 7 bits, low group first", "p");
            s += card(180, 106, 130, 34, "010 1100", "b", 12) + card(440, 106, 130, 34, "000 0010", "b", 12) + mid(245, 158, "low 7 bits = 44") + mid(505, 158, "high 7 bits = 2");
            s += note(24, 196, "add the top bit", "p") + card(156, 176, 34, 32, "1", "a", 12) + card(194, 176, 116, 32, "010 1100", "b", 12) + card(416, 176, 34, 32, "0", "s", 12) + card(454, 176, 116, 32, "000 0010", "b", 12);
            s += note(318, 190, "more bytes", "a", "start", 9.8) + note(318, 203, "follow", "a", "start", 9.8) + note(578, 196, "last byte", "", "start", 9.8);
            return s + mid(233, 232, "= ac", "g", 13) + mid(493, 232, "= 02", "g", 13);
        }, "2 × 128 + 44 = 300, in 2 bytes instead of 8. Values below 128 need 1 byte", "g"),

        /* 19. compatibility */
        "compat-direction": diagram("Who Upgrades First Decides Which Guarantee You Need", 268, () => {
            const side = (x, title, k, w, r, first, text) => panel(x, 12, 336, 198, title, k) + card2(x + 18, 62, 118, 50, `producer ${w}`, w === "v2" ? "adds currency" : "id, total", w === "v2" ? "a" : "b") + arr(x + 138, 87, x + 196, 87, "s") + card2(x + 200, 62, 118, 50, `consumer ${r}`, r === "v2" ? "wants currency" : "id, total", r === "v2" ? "a" : "b") + mid(x + 168, 138, text, k) + pill(x + 60, 156, 216, 34, first, k, 11.2);
            return side(14, "BACKWARD: NEW READS OLD", "g", "v1", "v2", "consumers go first", "currency missing: use the default") + side(370, "FORWARD: OLD READS NEW", "b", "v2", "v1", "producers go first", "unknown field: skip it");
        }, "A new field with a default passes both checks: that is why it is the safe change", "g"),

        /* 22. ring */
        "hash-ring": diagram("A New Node Takes Over One Arc, Not the Whole Ring", 330, () => {
            const cx = 190, cy = 142, R = 104, at = (deg, r = R) => [cx + r * Math.sin(deg * Math.PI / 180), cy - r * Math.cos(deg * Math.PI / 180)];
            const node = (deg, l, k) => { const [x, y] = at(deg); return `<circle cx="${x}" cy="${y}" r="17" fill="#0d1116"/><circle cx="${x}" cy="${y}" r="17" fill="${P[k][1]}" stroke="${P[k][0]}" stroke-width="1.8"/>` + txt(x, y + 4, l, C.text, 12); };
            const key = (deg, l, k) => { const [x, y] = at(deg), [tx, ty] = at(deg, R - 22); return `<circle cx="${x}" cy="${y}" r="5" fill="${P[k][0]}"/>` + mid(tx, ty + 4, l, k, 10.4); };
            const [ax, ay] = at(10), [dx, dy] = at(58);
            let s = `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${P.s[0]}" stroke-width="1.6"/>` + `<path d="M ${ax} ${ay} A ${R} ${R} 0 0 1 ${dx} ${dy}" fill="none" stroke="${P.a[0]}" stroke-width="5"/>`;
            s += node(0, "A", "b") + node(120, "B", "b") + node(240, "C", "b") + node(66, "D", "a") + key(34, "k1", "a") + key(94, "k2", "g") + key(160, "k3", "g") + key(200, "k4", "g") + key(282, "k5", "g") + key(318, "k6", "g") + mid(cx, cy + 4, "clockwise →");
            [["k1", "between A and D", "was on B, now on D", "a"], ["k2", "between D and B", "stays on B", "g"], ["k3 k4", "between B and C", "stay on C", "g"], ["k5 k6", "between C and A", "stay on A", "g"]].forEach(([a, b, c, k], i) => { const y = 34 + i * 52; s += card(360, y, 64, 34, a, k, 11) + note(438, y + 14, b) + note(438, y + 29, c, k); });
            return s + note(360, 262, "1 of 6 keys moved", "a", "start", 11.4);
        }, "hash % N would move about 3 of 4 keys here; the ring moves about 1 of N", "g"),

        /* 23. layers */
        "edge-layers": diagram("Three Proxies, Three Different Owners", 322, () => {
            let s = card(24, 24, 104, 34, "web shop", "s", 11) + card(24, 78, 104, 34, "mobile app", "s", 11) + arr(130, 42, 176, 58, "s") + arr(130, 94, 176, 78, "s");
            s += card2(180, 40, 142, 56, "API gateway", "TLS, token, limits", "a") + arr(324, 58, 372, 42, "b") + arr(324, 78, 372, 96, "b");
            s += card2(376, 18, 132, 46, "web BFF", "large page", "p") + card2(376, 76, 132, 46, "mobile BFF", "3 fields", "p");
            s += box(150, 164, 546, 88, "g", 10) + note(166, 184, "service mesh: mTLS, retries, metrics on every inner call", "g");
            ["orders", "catalog", "payments", "shipping"].forEach((n, i) => { s += card(166 + i * 132, 198, 112, 36, n, "b", 11.2); });
            s += arr(442, 124, 442, 160, "b") + note(524, 45, "frontend teams", "p") + note(524, 103, "own their BFF", "p") + note(180, 118, "platform team", "a") + note(20, 204, "platform", "g") + note(20, 218, "team", "g");
            return s;
        }, "Business rules such as \"only your own orders\" belong in the service, not in a proxy", "a"),

        /* 25. hedging, 1 ms = 2.6 px */
        "hedged-request": diagram("The Hedge Starts at p95 and Usually Wins", 252, () => {
            const X = 150, u = 2.9, y1 = 44, y2 = 104;
            let s = note(20, y1 + 20, "replica A", "w") + box(X, y1, 55 * u, 32, "a") + box(X + 55 * u, y1, 125 * u, 32, "s", 7, 1.2) + mid(X + 20 * u, y1 + 20, "slow today", "w") + mid(X + 117 * u, y1 + 20, "cancelled at 55 ms, would need 180 ms");
            s += note(20, y2 + 20, "replica B", "w") + box(X + 40 * u, y2, 15 * u, 32, "g") + note(X + 55 * u + 12, y2 + 20, "answers after 15 ms", "g");
            s += seg(X + 40 * u, 28, X + 40 * u, 160, "p", "4 3") + mid(X + 40 * u, 22, "p95 = 40 ms", "p") + seg(X + 55 * u, 88, X + 55 * u, 160, "g", "4 3");
            s += seg(X, 160, X + 180 * u, 160, "s") + [[0, "0"], [40, "40"], [55, "55 ms"], [180, "180 ms"]].map(([t, l]) => seg(X + t * u, 156, X + t * u, 164, "s") + mid(X + t * u + (t === 55 ? 14 : 0), 180, l)).join("");
            return s;
        }, "Answer after 55 ms instead of 180 ms, for about 5% more requests. Reads only", "g"),

        /* 27. lease */
        "idempotency-lease": diagram("A Lease Lets Somebody Finish a Crashed Request", 288, () => {
            let s = card(24, 78, 96, 44, "no row", "s", 11.4) + arr(122, 100, 216, 100, "b") + mid(168, 90, "claim", "b");
            s += card2(220, 74, 170, 52, "IN_PROGRESS", "lease: 30 seconds", "a") + arr(392, 100, 518, 100, "g") + mid(454, 90, "finalize", "g") + card2(522, 74, 170, 52, "COMPLETED", "stored response", "g");
            s += curve("M 262 72 C 262 22, 348 22, 348 68", "p") + mid(305, 26, "lease over: take over, same key", "p");
            s += arr(305, 176, 305, 132, "s") + pill(214, 180, 182, 32, "repeat during the lease", "s", 10.2) + mid(305, 230, "409, come back later", "r") + arr(607, 176, 607, 132, "s") + pill(536, 180, 142, 32, "repeat later", "s", 10.2);
            return s + mid(607, 230, "same answer again", "g");
        }, "Without the lease, a crash between execute and finalize blocks the key forever", "a"),

        /* 28. probes */
        "three-probes": diagram("Three Probes, Three Different Actions", 262, () => {
            const rows = [["startupProbe", "finished starting?", "keep waiting", "the others are off", "p"], ["livenessProbe", "is my process alive?", "restart the container", "never ask the database", "r"], ["readinessProbe", "can I take traffic now?", "no traffic, no restart", "comes back by itself", "a"]];
            return rows.map(([a, b, c, d, k], i) => { const y = 34 + i * 56; return card(20, y, 138, 40, a, k, 11) + note(174, y + 24, b, "w") + arr(340, y + 20, 392, y + 20, k) + mid(364, y + 12, "no", k) + pill(396, y, 158, 40, c, k, 10.2) + note(566, y + 24, d, "", "start", 10); }).join("");
        }, "A shared database problem must never make a liveness probe fail", "r"),

        /* 29. partitions and consumers */
        "consumer-group": diagram("A Fifth Consumer Has Nothing to Read", 316, () => {
            let s = note(20, 26, "topic: orders") + note(520, 26, "consumer group: billing");
            [0, 1, 2, 3].forEach((p) => { const y = 38 + p * 44; s += note(20, y + 20, `P${p}`, "w") + cells([0, 1, 2, 3, 4], 52, y, 44, { k: "b", h: 30, hl: { 4: "a" } }) + arr(276, y + 15, 516, y + 15, "g") + card(520, y, 110, 30, `consumer ${p + 1}`, "g", 11); });
            s += box(520, 214, 110, 30, "s") + mid(575, 233, "consumer 5") + note(640, 233, "idle", "r") + mid(396, 233, "no partition is left", "r");
            return s;
        }, "Order is kept because one partition has one reader. That is also the speed limit", "g"),

        /* 32. relay styles */
        "polling-vs-cdc": diagram("Two Ways Out of the Outbox", 300, () => {
            let s = panel(14, 12, 336, 230, "POLLING RELAY", "a") + panel(370, 12, 336, 230, "CDC FROM THE LOG", "g");
            s += card2(34, 60, 118, 46, "outbox table", "100 new rows", "b") + arr(214, 74, 156, 74, "a") + arr(156, 94, 210, 94, "b") + card2(218, 60, 112, 46, "relay", "asks every 1 s", "a") + arr(274, 108, 274, 144, "p") + card(218, 148, 112, 32, "broker", "p", 11);
            s += mid(182, 206, "simple, no extra system", "g") + mid(182, 224, "delay up to 1 s, extra queries", "r") + note(40, 154, "1. publish") + note(40, 172, "2. then mark as sent");
            s += card2(390, 60, 118, 46, "database", "COMMIT", "b") + arr(510, 83, 562, 83, "b") + card2(566, 60, 120, 46, "write-ahead log", "in commit order", "g") + arr(626, 108, 626, 144, "g") + card(566, 148, 120, 32, "Debezium", "g", 11) + arr(562, 164, 512, 164, "p") + card(390, 148, 118, 32, "broker", "p", 11);
            return s + mid(538, 206, "milliseconds, no polling load", "g") + mid(538, 224, "a dead reader fills the disk", "r");
        }, "Start with polling. Move to CDC when the delay or the query load hurts", "g"),

        /* 36. id order vs commit order */
        "sequence-gap": diagram("The Cursor Jumps Over Row 7", 300, () => {
            const X = 130, t = (n) => X + n * 88;
            let s = note(20, 52, "transaction A", "w") + box(t(0), 34, 440, 30, "a") + mid(t(0) + 220, 54, "open, holds id 7", "w") + note(t(5) + 10, 54, "COMMIT", "a");
            s += note(20, 104, "transaction B", "w") + box(t(1), 86, 110, 30, "b") + mid(t(1) + 55, 106, "id 8", "w") + note(t(1) + 120, 106, "COMMIT", "b");
            s += note(20, 164, "poller", "w") + [[0.3, "sees 6", "cursor 6", "s"], [3, "id > 6: gets 8", "cursor 8", "a"], [5.22, "id > 8: nothing", "7 is lost", "r"]].map(([n, a, b, k]) => card2(t(n) - 10, 140, 124, 44, a, b, k)).join("");
            s += seg(X, 210, 700, 210, "s") + note(X, 228, "time →") + seg(t(3) + 50, 120, t(3) + 50, 136, "a", "3 3") + seg(t(5), 68, t(5), 206, "a", "3 5", 1.2);
            return s;
        }, "Ids are given at INSERT, rows appear at COMMIT. A cursor needs the order of commits", "r"),

        /* 37. replay and live */
        "replay-live-race": diagram("Subscribe First, Then Replay", 296, () => {
            const row = (y, title, k, steps, res) => {
                let s = note(20, y + 14, title, k);
                steps.forEach(([l, sub, c], i) => { const x = 20 + i * 142; s += card2(x, y + 26, 124, 46, l, sub, c); if (i < 3) s += arr(x + 126, y + 49, x + 138, y + 49, "s"); });
                return s + pill(596, y + 30, 106, 38, res, k, 11);
            };
            return row(12, "wrong order", "r", [["read backlog", "41, 42", "b"], ["43 published", "nobody listens", "r"], ["subscribe", "from now on", "p"], ["send", "41 42 44", "s"]], "43 lost") +
                row(128, "right order", "g", [["subscribe", "into a buffer", "p"], ["read backlog", "41, 42", "b"], ["43 published", "in the buffer", "g"], ["send", "41 42 43 44", "g"]], "complete");
        }, "Overlap instead of a gap: duplicates are easy to skip by id, holes are invisible", "g"),

        /* 40. fencing */
        "fencing-token": diagram("The Storage Refuses the Zombie", 326, () => {
            let s = lane(80, "worker A", 262) + lane(270, "lock service", 262, "p") + lane(456, "worker B", 262) + lane(640, "storage", 262, "g");
            s += msg(270, 80, 74, "lease, token 33", "a") + box(52, 90, 56, 96, "s", 6) + mid(80, 134, "15 s", "w") + mid(80, 148, "pause", "w");
            s += msg(270, 456, 122, "lease, token 34", "b") + msg(456, 640, 154, "write, 34", "g") + note(630, 174, "remembers 34", "g", "end");
            s += msg(80, 640, 218, "write, 33", "a") + note(630, 242, "33 < 34: refused", "r", "end");
            return s;
        }, "The lock only gives out numbers. The check that protects the data is in the storage", "g"),

        /* 41. Lamport */
        "lamport-lanes": diagram("A Message Pulls the Slower Clock Forward", 258, () => {
            const rows = [["node A", 46], ["node B", 112], ["node C", 178]];
            let s = rows.map(([n, y]) => note(20, y + 4, n, "w") + arr(90, y, 690, y, "s")).join("");
            const ev = (x, y, v, k) => `<circle cx="${x}" cy="${y}" r="15" fill="#0d1116"/><circle cx="${x}" cy="${y}" r="15" fill="${P[k][1]}" stroke="${P[k][0]}" stroke-width="1.8"/>` + txt(x, y + 4, v, C.text, 12);
            s += arr(170, 62, 276, 99, "a") + arr(420, 98, 536, 58, "a") + ev(160, 46, 1, "b") + ev(290, 112, 2, "a") + ev(408, 112, 3, "b") + ev(552, 46, 4, "a") + ev(340, 178, 1, "b");
            return s + mid(290, 144, "max(0, 1) + 1", "a") + note(576, 34, "max(1, 3) + 1", "a") + note(364, 168, "no message: nothing is known about C");
        }, "If X caused Y, X has the smaller number. A smaller number alone proves nothing", "a"),

        /* 42. async job lifecycle */
        "job-status-lifecycle": diagram("The Job's State Is in the Body, Not the Error Code", 300, () => {
            let s = card2(20, 80, 120, 52, "queued", "200 on GET", "b") + card2(250, 80, 130, 52, "running", "200 · 40%", "a") +
                card2(520, 22, 180, 52, "done", "303 → 2026.pdf", "g") + card2(520, 140, 180, 52, "failed", "200 + reason", "r");
            s += mid(80, 36, "POST /statements", "w") + mid(80, 52, "202 + Location", "p") + arr(80, 58, 80, 76, "p");
            s += arr(144, 106, 246, 106, "a") + mid(195, 97, "worker picks", "a");
            s += arr(384, 94, 516, 52, "g") + note(440, 60, "succeeds", "g", "end");
            s += arr(384, 118, 516, 164, "r") + note(440, 158, "gives up", "r", "end");
            return s + pill(150, 208, 420, 28, "after it expires, GET /jobs/job_1 → 410 Gone", "s");
        }, "A 500 on the status URL means the status page broke, not the job", "a"),

        /* 43. four axes of coupling */
        "coupling-axes": diagram("A Broker Loosens Three Couplings, but Schema Stays", 300, () => {
            const axes = (x, list) => list.map(([label, k], i) => pill(x + 24 + (i % 2) * 150, 142 + Math.floor(i / 2) * 40, 138, 30, label, k)).join("");
            let s = panel(14, 12, 336, 224, "DIRECT HTTP CALL", "r") + panel(370, 12, 336, 224, "BROKER EVENT", "g");
            s += card(38, 66, 96, 36, "checkout") + card(230, 66, 96, 36, "orders") + arr(138, 84, 226, 84, "a") + mid(182, 75, "POST", "a") + mid(182, 124, "caller waits for the reply");
            s += card(388, 66, 92, 36, "checkout") + card(502, 66, 72, 36, "topic", "p") + card(596, 66, 92, 36, "orders") + arr(484, 84, 498, 84, "a") + arr(578, 84, 592, 84, "a") + mid(538, 124, "publish and move on");
            s += axes(14, [["temporal: yes", "r"], ["spatial: yes", "r"], ["failure: yes", "r"], ["schema: yes", "a"]]);
            return s + axes(370, [["temporal: no", "g"], ["spatial: topic", "g"], ["failure: later", "g"], ["schema: yes", "a"]]);
        }, "Both sides must still agree on what the payload fields mean", "a"),

        /* 44. date-pinned versions */
        "date-pinned-gates": diagram("One Internal Model, Small Gates Translate for Old Clients", 278, () => {
            let s = card2(20, 92, 150, 56, "latest model", "total: {amount, ccy}", "b") + card2(270, 92, 170, 56, "gate 2026-03-01", "object → number", "p") +
                card2(540, 92, 160, 56, "old client", "total: 1250", "a") + card2(540, 22, 160, 48, "new client", "total: {…}", "g");
            s += arr(174, 120, 266, 120, "a") + arr(444, 120, 536, 120, "a") + mid(220, 111, "respond", "a");
            s += curve("M 95 88 C 95 40, 300 46, 536 46", "g") + mid(300, 36, "no gate needed", "g");
            s += note(540, 170, "API-Version: 2025-01-10", "a") + note(540, 24 - 8, "API-Version: 2026-05-01", "g");
            return s + mid(355, 190, "a gate runs only for clients pinned before its date") + mid(355, 208, "handlers know only the latest model");
        }, "Each breaking change adds one gate at the edge, not a copy of the codebase", "p"),

        /* 45. gRPC trailers */
        "grpc-trailers": diagram("gRPC Sends the Real Status After the Body", 270, () => {
            let s = note(20, 30, "server → client, one HTTP/2 stream, in time order", "w");
            s += card2(20, 52, 150, 58, "HEADERS", ":status 200", "b") + card2(200, 52, 130, 58, "DATA 1", "message", "b") +
                card2(360, 52, 130, 58, "DATA 2", "message", "b") + card2(530, 52, 170, 58, "TRAILERS", "grpc-status: 4", "r");
            s += arr(174, 81, 196, 81, "a") + arr(334, 81, 356, 81, "a") + arr(494, 81, 526, 81, "a");
            s += mid(95, 130, "sent before the work ends") + mid(345, 130, "the stream is running") + mid(615, 130, "DEADLINE_EXCEEDED", "r");
            s += pill(130, 152, 460, 30, "each DATA message: 1 byte flag + 4 bytes length + Protobuf", "p");
            return s + mid(360, 206, "a proxy that drops trailers turns every error into UNKNOWN", "r");
        }, "200 only means the stream opened. Read grpc-status to know if the call worked", "a"),

        /* 46. N+1 vs DataLoader */
        "graphql-dataloader": diagram("DataLoader Turns 6 Queries into 2", 306, () => {
            const q = (x, y, label, k) => pill(x, y, 280, 26, label, k);
            let s = panel(14, 12, 336, 238, "ONE QUERY PER ORDER", "r") + panel(370, 12, 336, 238, "BATCH ONE TICK", "g");
            s += q(42, 52, "orders", "b") + [1, 2, 1, 3, 2].map((id, i) => q(42, 84 + i * 30, `customer WHERE id = ${id}`, "r")).join("");
            s += q(398, 52, "orders", "b") + mid(538, 100, "load(1) load(2) load(1) load(3) load(2)", "a") + arr(538, 110, 538, 134, "a") +
                pill(428, 138, 220, 28, "unique ids: 1, 2, 3", "p") + arr(538, 170, 538, 194, "a") + q(398, 198, "customers WHERE id IN (1,2,3)", "g");
            return s;
        }, "For 50 orders the naive way runs 51 queries. The batched way still runs 2", "g"),

        /* 47. token exchange */
        "token-exchange": diagram("Give Each Hop a Token That Works Only There", 322, () => {
            const row = (y, k) => card(40, y, 90, 34, "gateway") + card(290, y, 110, 34, "orders") + card(580, y, 100, 34, "payments") + arr(134, y + 17, 286, y + 17, k) + arr(404, y + 17, 576, y + 17, k);
            let s = note(20, 24, "FORWARD THE USER'S TOKEN", "r") + row(46, "r") + mid(210, 56, "user JWT", "r") + mid(490, 56, "same user JWT", "r") +
                mid(360, 104, "a hacked service can replay it anywhere, as the user", "r");
            s += seg(20, 122, 700, 122, "s", "3 5", 1.2) + note(20, 146, "TOKEN EXCHANGE (RFC 8693)", "g") + row(182, "g") + mid(210, 192, "user JWT", "b") + mid(490, 192, "aud: payments-svc", "g");
            return s + arr(345, 220, 345, 236, "p") + pill(270, 240, 150, 26, "auth server", "p") + mid(555, 244, "short life, few rights", "g");
        }, "A stolen exchanged token is useless at any other service", "g"),

        /* 48. webhook receiver and sender checks */
        "webhook-security-checks": diagram("Two Attacks, Two Checks: Spoofing and SSRF", 310, () => {
            let s = panel(14, 12, 336, 242, "YOU RECEIVE: CHECK THE SENDER", "b") + panel(370, 12, 336, 242, "YOU SEND: CHECK THE TARGET", "p");
            s += pill(62, 52, 240, 28, "POST payment.succeeded", "a") + arr(182, 84, 182, 100, "a") +
                card(62, 104, 240, 32, "timestamp within 300 s?", "p") + arr(182, 140, 182, 156, "a") +
                card(62, 160, 240, 32, "HMAC of time.body matches?", "p") + arr(182, 196, 182, 212, "g") + pill(122, 216, 120, 28, "accept: ok", "g");
            s += pill(418, 52, 240, 28, "user's webhook URL", "a") + arr(538, 84, 538, 100, "a") + card(438, 104, 200, 32, "resolve DNS to an IP", "p") +
                arr(490, 140, 456, 176, "r") + arr(586, 140, 620, 176, "g") +
                card2(386, 180, 140, 54, "169.254.169.254", "blocked", "r") + card2(550, 180, 140, 54, "93.184.216.34", "connect to it", "g");
            return s;
        }, "A failed check rejects the call. Connect to the same IP that you checked", "a"),

        /* 49. retry budget */
        "retry-budget-load": diagram("A Retry Budget Caps Outage Load at 1.1×, Not 4×", 270, () => {
            const bar = (y, label, w, k, value) => note(20, y + 21, label, "w") + box(200, y, w, 32, k, 5) + note(208 + w, y + 21, value, k);
            let s = note(20, 30, "calls sent per second when every call fails (normal = 100)", "");
            s += bar(48, "normal traffic", 100, "b", "100") + bar(100, "3 retries each", 400, "r", "400 = 4×") + bar(152, "10% retry budget", 110, "g", "110 = 1.1×");
            return s + seg(300, 42, 300, 194, "s", "4 4", 1.2) + mid(300, 210, "normal load");
        }, "The budget belongs to the whole client, not to each request", "g"),

        /* 50. AIMD */
        "aimd-limit": diagram("AIMD: Climb by One, Drop by Half", 290, () => {
            const v = [20, 21, 22, 23, 24, 12, 13, 14, 15, 16];
            const X = (i) => 80 + i * 66, Y = (n) => 212 - (n - 8) * 9;
            let s = note(20, 24, "concurrency limit, one step per check", "w") + seg(56, 218, 700, 218, "s") + seg(56, 34, 56, 218, "s");
            s += v.slice(1).map((n, i) => seg(X(i), Y(v[i]), X(i + 1), Y(n), n < v[i] ? "r" : "g", "", 2.2)).join("");
            s += v.map((n, i) => `<circle cx="${X(i)}" cy="${Y(n)}" r="4" fill="${P[i === 5 ? "r" : "g"][0]}"/>` + mid(X(i), Y(n) + (i === 5 ? 18 : -10), n, i === 5 ? "r" : "w")).join("");
            return s + note(X(4) + 20, 74, "latency rises: halve, send 503", "r") + mid(X(2), 190, "latency near baseline: +1", "g") + mid(X(8), 190, "+1 again", "g");
        }, "The limit finds the capacity by itself and follows it when it changes", "p"),

        /* 51. idempotent producer */
        "producer-sequence-dedupe": diagram("A Resent Batch Is Dropped by Its Sequence Number", 300, () => {
            let s = lane(130, "producer P7", 240) + lane(520, "partition leader", 240, "p", 140);
            s += msg(130, 520, 76, "send PID 7, seq 0", "a") + pill(540, 64, 160, 26, "append seq 0", "g");
            s += seg(515, 118, 340, 118, "r", "5 4", 1.8) + cross(332, 118) + mid(428, 110, "ack lost", "r");
            s += note(20, 150, "timeout", "a") + msg(130, 520, 172, "retry PID 7, seq 0", "a") + pill(540, 160, 160, 26, "seen: not added", "s");
            s += msg(520, 130, 220, "ack", "g") + pill(540, 208, 160, 26, "log holds 1 copy", "g");
            return s;
        }, "This protects the write into Kafka only, not your database or your email", "a"),

        /* 52. retry tiers */
        "retry-topic-tiers": diagram("A Failing Event Steps Aside So the Partition Keeps Moving", 270, () => {
            let s = card2(20, 36, 130, 54, "orders", "main topic", "b") + card2(208, 36, 140, 54, "orders.retry.1m", "wait 1 min", "a") +
                card2(406, 36, 146, 54, "orders.retry.10m", "wait 10 min", "a") + card2(596, 36, 104, 54, "orders.dlq", "a person", "r");
            s += arr(154, 63, 204, 63, "a") + arr(352, 63, 402, 63, "a") + arr(556, 63, 592, 63, "r") + mid(180, 54, "fail", "r") + mid(378, 54, "fail", "r") + mid(574, 54, "fail", "r");
            s += note(20, 128, "main partition", "w") + cells(["#2", "#3", "#4", "#5"], 140, 112, 70, { k: "g" }) + note(430, 132, "← keeps flowing", "g") + arr(85, 94, 85, 112, "a");
            return s + mid(360, 180, "#1 waits in a retry topic, so #2 for the same key can finish first", "r") + mid(360, 200, "guard the write: WHERE version < $new_version", "p");
        }, "Retry topics trade strict per-key order for a partition that never stalls", "a"),

        /* 53. backpressure */
        "backpressure-signals": diagram("A Slow Receiver Tells the Sender to Stop", 300, () => {
            let s = panel(14, 12, 336, 232, "TCP: THE KERNEL DOES IT", "b") + panel(370, 12, 336, 232, "CREDITS: THE APP ASKS", "g");
            s += card(92, 50, 180, 32, "server stops read()", "r") + arr(182, 84, 182, 98, "a") + card(92, 102, 180, 32, "receive buffer full", "a") +
                arr(182, 136, 182, 150, "a") + card(92, 154, 180, 32, "advertises rwnd = 0", "p") + arr(182, 188, 182, 204, "a") + pill(92, 208, 180, 28, "sender's write() blocks", "r");
            s += card(390, 52, 100, 30, "consumer") + card(586, 52, 100, 30, "producer") + seg(440, 86, 440, 228, "s", "3 5", 1.2) + seg(636, 86, 636, 228, "s", "3 5", 1.2);
            s += msg(440, 636, 112, "request(3)", "p") + msg(636, 440, 142, "item 1, 2, 3", "g") + mid(538, 168, "producer must wait", "r") + msg(440, 636, 200, "request(2)", "p") + msg(636, 440, 228, "item 4, 5", "g");
            return s;
        }, "Without a stop signal the buffer grows until the process runs out of memory", "r"),

        /* 33. CQRS projection lag */
        "cqrs-read-lag": diagram("CQRS: The Read Model Can Lag Behind the Write", 320, () => {
            let s = lane(80, "client", 262) + lane(260, "write DB", 262, "p") + lane(450, "projector", 262, "p") + lane(630, "read model", 262);
            s += msg(80, 260, 76, "name = Anne", "a") + msg(260, 80, 108, "200 OK", "g");
            s += msg(80, 630, 146, "GET profile, 100 ms later", "a") + msg(630, 80, 178, "name = Ann (old)", "r");
            s += msg(260, 450, 216, "NameChanged event", "p", "5 4") + msg(450, 630, 248, "set name = Anne", "g", "5 4");
            return s;
        }, "Return the new version with the write, or let the read wait for that min_version", "a"),

        /* 33. expected version */
        "expected-version-append": diagram("Expected Version: Only One Writer Can Add Event 3", 320, () => {
            let s = card2(20, 30, 190, 48, "writer A", "add 5, expects v2", "a") + card2(510, 30, 190, 48, "writer B", "add 9, expects v2", "a");
            s += note(20, 134, "stream o1", "w") + card2(130, 108, 140, 48, "v1 Placed", "amount 40") + card2(290, 108, 140, 48, "v2 ItemAdded", "amount 15") +
                card2(450, 108, 140, 48, "v3 ItemAdded", "amount 5", "g");
            s += curve("M 214 54 C 370 54 520 60 520 103", "g") + mid(330, 45, "1st: found v2, appended", "g");
            s += arr(652, 82, 652, 184, "r") + card2(510, 188, 190, 48, "conflict", "expected v2, found v3", "r");
            return s + mid(360, 190, "state = fold of the events", "p") + mid(360, 212, "40 + 15 + 5 = 60", "w", 12);
        }, "The loser reads the stream again, checks its rule and retries with the new version", "p"),

        /* 34. 2PC blocking */
        "two-phase-commit-blocked": diagram("2PC: A Dead Coordinator Leaves Rows Locked", 310, () => {
            let s = lane(130, "orders DB", 134) + lane(360, "coordinator", 134, "p") + lane(590, "payments DB", 134);
            s += msg(360, 130, 72, "1. prepare", "p") + msg(360, 590, 72, "1. prepare", "p");
            s += msg(130, 360, 108, "vote YES", "g") + msg(590, 360, 108, "vote YES", "g");
            s += cross(360, 140) + mid(360, 164, "crash before phase 2", "r");
            s += pill(52, 148, 156, 28, "row locks held", "r") + pill(512, 148, 156, 28, "row locks held", "r");
            s += mid(360, 196, "commit? abort? nobody says", "a") + pill(52, 212, 156, 28, "still waiting", "a") + pill(512, 212, 156, 28, "still waiting", "a");
            return s;
        }, "After voting YES a participant may not decide alone, so 2PC is a blocking protocol", "r"),

        /* 34. durable replay */
        "durable-replay-history": diagram("Replay Skips the Steps Already in the History", 310, () => {
            const col = [150, 334, 518], row = (y, list) => list.map(([label, sub, k], i) => card2(col[i], y, 166, 46, label, sub, k)).join("");
            let s = note(20, 45, "worker 1", "w") + row(18, [["reserve", "runs", "b"], ["charge", "runs", "b"], ["ship", "worker crashes", "r"]]);
            s += note(20, 129, "history log", "w") + row(102, [["reserve: res-9", "saved", "p"], ["charge: chg-4", "saved", "p"], ["ship: —", "no result", "s"]]);
            s += note(20, 213, "worker 2", "w") + row(186, [["reserve", "reads res-9", "s"], ["charge", "reads chg-4", "s"], ["ship", "runs live", "g"]]);
            s += arr(233, 68, 233, 98, "p") + arr(417, 68, 417, 98, "p") + arr(233, 152, 233, 182, "p") + arr(417, 152, 417, 182, "p");
            return s + mid(360, 252, "worker 2 starts the function again from line 1", "a");
        }, "A finished step is not run twice; an unfinished one may be, so it needs an idempotency key", "g"),

        /* 35. claim check */
        "claim-check-pointer": diagram("Claim Check: Store the File, Send a Pointer", 300, () => {
            let s = card2(20, 112, 130, 54, "producer", "inv-42.pdf, 30 MB", "b") + card2(280, 24, 160, 54, "object storage", "S3 / GCS", "p") +
                card2(280, 190, 160, 54, "queue", "small message", "a") + card2(570, 112, 130, 54, "consumer", "needs the PDF", "g");
            s += arr(108, 108, 274, 52, "p") + note(36, 62, "1. upload file", "p");
            s += arr(108, 170, 274, 216, "a") + note(30, 214, "2. send claim", "a");
            s += arr(444, 216, 610, 170, "a") + note(558, 214, "3. read claim", "a");
            s += arr(444, 52, 610, 108, "g") + note(548, 62, "4. download", "g");
            return s + mid(360, 124, "claim = { s3_uri, sha256 }", "w", 11.4) + mid(360, 146, "30 MB is far over Kafka's 1 MB default", "r") + mid(360, 164, "a few hundred bytes are not", "g");
        }, "The broker stays fast; delete old files with a storage lifecycle rule", "b"),

        /* 38. backplane */
        "websocket-room-fanout": diagram("A Backplane Takes One Room Message to the Right Nodes", 320, () => {
            let s = card2(230, 16, 260, 50, "backplane", "Redis / NATS pub/sub", "p");
            s += card2(40, 132, 180, 50, "node-1", "sockets u1, u2", "b") + card2(270, 132, 180, 50, "node-2", "socket u3", "b") + card2(500, 132, 180, 50, "node-3", "socket u4", "s");
            s += arr(96, 128, 236, 70, "a") + note(40, 90, "1. publish", "a");
            s += arr(286, 70, 170, 128, "g") + note(232, 112, "2. copy", "g") + arr(360, 70, 360, 128, "g") + note(370, 104, "2. copy", "g");
            s += seg(470, 70, 590, 128, "s", "5 4") + note(548, 92, "no room member");
            s += arr(130, 186, 130, 216, "g") + arr(360, 186, 360, 216, "g") + pill(62, 220, 136, 28, "u1: hello", "g") + pill(292, 220, 136, 28, "u3: hello", "g") + pill(522, 220, 136, 28, "nothing sent", "s");
            return s + mid(245, 262, "room members: u1 and u3", "w");
        }, "A socket lives on one node only; the backplane connects the nodes but keeps no history", "p"),

        /* 39. webhook isolation */
        "webhook-endpoint-isolation": diagram("One Slow Customer Must Not Delay the Others", 310, () => {
            let s = panel(14, 12, 336, 242, "ONE SHARED WORKER POOL", "r") + panel(370, 12, 336, 242, "A QUEUE PER ENDPOINT", "g");
            s += [0, 1, 2].map((i) => card2(34, 54 + i * 52, 172, 42, `worker ${i + 1}`, "waits 30 s on A", "r")).join("");
            s += card2(228, 106, 108, 42, "B's event", "waiting", "a") + mid(282, 170, "about 20 min", "r") + mid(282, 188, "late", "r") + mid(182, 232, "all workers are stuck on A");
            s += card2(390, 60, 120, 46, "queue A", "A hangs", "r") + card2(566, 60, 120, 46, "paused", "retry later", "a") + arr(514, 83, 562, 83, "a") + mid(538, 124, "circuit breaker opens", "a");
            s += card2(390, 146, 120, 46, "queue B", "healthy", "b") + card2(566, 146, 120, 46, "B gets 200", "on time", "g") + arr(514, 169, 562, 169, "g") + mid(538, 232, "B never waits for A", "g");
            return s;
        }, "Give each endpoint a 5–10 s timeout, its own queue and its own health state", "g"),

        /* 42. trace through a queue */
        "trace-through-queue": diagram("One Trace Crosses the Queue Inside a Message Header", 312, () => {
            const X = (ms) => 170 + ms * 2.5;
            const bar = (y, label, from, to, k, inside) => note(20, y + 19, label, "w") + box(X(from), y, X(to) - X(from), 28, k, 5) + mid(X((from + to) / 2), y + 18, inside, k);
            let s = note(20, 26, "trace-id 4bf92f35… is the same on every span", "p") + note(700, 26, "example times", "", "end");
            s += bar(44, "gateway", 0, 60, "b", "POST /orders") + bar(92, "orders: publish", 20, 48, "b", "publish") + bar(178, "email consumer", 150, 200, "g", "process");
            s += seg(X(48), 122, X(48), 148, "a", "4 4") + arr(X(48), 148, X(150), 176, "a", "5 4") + note(X(48) + 8, 142, "header: traceparent", "a");
            s += seg(X(48), 214, X(150), 214, "r", "", 2.4) + mid(X(99), 232, "time in queue: about 100 ms", "r");
            s += seg(170, 244, 670, 244, "s") + [0, 100, 200].map((ms) => mid(X(ms), 259, `${ms} ms`)).join("");
            return s;
        }, "Drop the header at the broker and the trace breaks into two unrelated halves", "r"),

        /* 43. contract test */
        "contract-test-gate": diagram("A Contract Test Stops a Breaking Change in CI", 300, () => {
            let s = card2(20, 100, 140, 54, "checkout", "consumer", "b") + card2(216, 100, 196, 54, "contract", "total_minor: number", "p") + arr(164, 127, 212, 127, "p") + mid(188, 118, "writes", "p");
            s += mid(314, 180, "checked in the provider's CI,") + mid(314, 196, "no checkout service is started");
            s += card2(478, 28, 222, 50, "orders returns 4900", "number: PASS, deploy", "g") + card2(478, 176, 222, 50, "orders returns \"49.00\"", "string: FAIL, build stops", "r");
            s += arr(416, 114, 474, 58, "g") + arr(416, 140, 474, 196, "r");
            return s + mid(589, 100, "change A: a new field", "g") + mid(589, 156, "change B: new type", "r");
        }, "The contract lists only what the consumer really uses, so other fields may change", "g"),

        /* case study: ticket order states */
        "case-seat-saga": diagram("A Timeout Leaves the Order PENDING, Never CANCELLED", 310, () => {
            let s = card2(40, 104, 170, 54, "PENDING", "seat A12 held", "a");
            s += card2(480, 20, 200, 54, "CONFIRMED", "send the ticket", "g") + card2(480, 190, 200, 54, "CANCELLED", "seat A12 freed", "r");
            s += arr(214, 116, 476, 50, "g") + note(266, 70, "charge succeeds", "g");
            s += arr(214, 146, 476, 214, "r") + note(330, 166, "card declined", "r");
            s += seg(80, 162, 80, 216, "p") + seg(80, 216, 170, 216, "p") + arr(170, 216, 170, 162, "p");
            return s + mid(125, 236, "timeout: ask again, same key", "p");
        }, "Only a known answer moves the order; silence is not an answer", "a"),

        /* mental model: gap between commit and acknowledgement */
        "mm-commit-gap": diagram("Each Pair of Commits Has a Gap to Repair", 300, () => {
            let s = panel(14, 12, 336, 224, "FIRST DELIVERY OF evt-7", "a") + panel(370, 12, 336, 224, "SECOND DELIVERY OF evt-7", "g");
            s += card2(84, 58, 196, 46, "commit: points + id", "database", "g") + arr(182, 108, 182, 128, "r") + pill(112, 132, 140, 28, "process stops", "r") + arr(182, 164, 182, 182, "s", "4 4") + card2(84, 186, 196, 40, "no acknowledgement", "broker keeps it", "r");
            s += card2(440, 58, 196, 46, "insert id evt-7", "already there", "a") + arr(538, 108, 538, 128, "g") + pill(468, 132, 140, 28, "skip the work", "g") + arr(538, 164, 538, 182, "g") + card2(440, 186, 196, 40, "acknowledge", "message is gone", "g");
            return s;
        }, "The saved id turns a repeated delivery into one effect", "g"),

        /* mental model: queue rates */
        "mm-backlog-rates": diagram("A Queue Grows by the Difference Between Two Rates", 310, () => {
            const row = (y, workers, rate, result, k) => card2(20, y, 150, 50, "arrivals", "100 per second", "b") + card2(285, y, 150, 50, "queue", result, k) +
                card2(550, y, 150, 50, workers, rate, k) + arr(174, y + 25, 281, y + 25, "b") + arr(439, y + 25, 546, y + 25, k);
            return row(30, "4 workers", "80 per second", "+20 per second", "r") + mid(360, 104, "after 60 s: 1,200 messages wait", "r") +
                row(150, "6 workers", "120 per second", "-20 per second", "g") + mid(360, 224, "another 60 s: the 1,200 are gone", "g");
        }, "Example rates, 20 per second per worker: spare capacity is what drains a backlog", "b"),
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
