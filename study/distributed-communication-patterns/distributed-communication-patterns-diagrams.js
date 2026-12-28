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
