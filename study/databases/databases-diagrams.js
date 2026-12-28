/* ==========================================================================
   Database Systems Course - whiteboard SVG diagrams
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
        "engine-write-path": diagram("A COMMIT Waits for the Log, Not for the Data Page", 262, () => {
            let s = card2(20, 82, 128, 46, "UPDATE", "balance = 8200", "a") + arr(150, 105, 190, 105, "a");
            s += card2(194, 82, 150, 46, "Page 19 in RAM", "changed = dirty", "p") + mid(269, 72, "1. change in memory", "p");
            s += arr(346, 96, 396, 62, "a") + card2(400, 30, 140, 46, "WAL on disk", "append + fsync", "a") + mid(470, 20, "2. short, sequential", "a");
            s += arr(542, 53, 580, 53, "g") + card2(584, 30, 116, 46, "COMMIT OK", "about 1 ms", "g");
            s += arr(346, 114, 396, 150, "s", "5 4") + card2(400, 128, 140, 46, "Data file", "page 19", "s") + note(556, 148, "3. later, by the", "") + note(556, 162, "checkpointer", "");
            return s + note(20, 190, "Crash before step 3? The page is rebuilt from the WAL.", "w");
        }, "One small sequential write makes the change safe; the big random write can wait", "g"),

        "join-fan-out": diagram("Two Child Tables Multiply: 2 Orders × 3 Tickets = 6 Rows", 300, () => {
            let s = panel(14, 12, 208, 226, "TABLES", "b") + panel(236, 12, 230, 226, "JOIN BOTH, THEN SUM", "r") + panel(480, 12, 226, 226, "SUM EACH, THEN JOIN", "g");
            s += mid(118, 62, "Ada's orders", "") + pill(34, 70, 78, 28, "100", "b") + pill(124, 70, 78, 28, "50", "b");
            s += mid(118, 128, "Ada's tickets", "") + pill(28, 136, 56, 28, "T1", "p") + pill(90, 136, 56, 28, "T2", "p") + pill(152, 136, 56, 28, "T3", "p");
            s += mid(118, 194, "true revenue: 150", "w") + mid(118, 212, "true tickets: 3", "w");
            [["100", "T1"], ["100", "T2"], ["100", "T3"], ["50", "T1"], ["50", "T2"], ["50", "T3"]].forEach(([o, t], i) => {
                const y = 50 + i * 24;
                s += pill(256, y, 90, 20, o, i % 3 ? "r" : "b", 10) + pill(356, y, 90, 20, t, "p", 10);
            });
            s += mid(351, 214, "SUM = 450", "r", 12) + mid(351, 230, "each order counted 3 times", "r", 9.6);
            s += card2(500, 58, 186, 44, "orders per user", "Ada: 150", "b") + card2(500, 116, 186, 44, "tickets per user", "Ada: 3", "p") + arr(593, 162, 593, 180, "g") + card(500, 184, 186, 34, "Ada | 150 | 3", "g");
            return s;
        }, "Before joining a second child table: GROUP BY its parent id, so each side has one row", "g"),

        "composite-index-order": diagram("(tenant, status, day): Matching Entries Are Neighbours", 262, () => {
            const rows = [["7", "open", "02"], ["42", "closed", "01"], ["42", "open", "01"], ["42", "open", "03"], ["42", "open", "05"], ["99", "open", "02"]];
            let s = note(20, 26, "tenant", "") + note(20, 60, "status", "") + note(20, 94, "day", "");
            rows.forEach(([t, st, d], i) => {
                const x = 92 + i * 102, hit = i >= 2 && i <= 4, k = hit ? "g" : "s";
                s += box(x, 8, 92, 106, k, 7) + mid(x + 46, 28, t, hit ? "w" : "", 12) + mid(x + 46, 62, st, hit ? "w" : "", 12) + mid(x + 46, 96, d, hit ? "w" : "", 12);
            });
            s += seg(296, 126, 592, 126, "g") + mid(444, 144, "tenant = 42 AND status = 'open': one block, already sorted by day", "g", 10.6);
            s += arr(342, 170, 342, 150, "a") + note(354, 168, "one seek, then walk right", "a");
            return s + note(92, 196, "day = 02 alone:", "r") + note(200, 196, "matches at both ends (tenant 7 and 99), so every tenant must be checked", "");
        }, "Equality columns first, then the sort or range column", "g"),

        "skip-locked-queue": diagram("SKIP LOCKED: Every Worker Takes a Different Job", 262, () => {
            const cols = [["job 1", "a"], ["job 2", "p"], ["job 3", "b"], ["job 4", "s"], ["job 5", "s"]];
            let s = note(20, 38, "jobs, ORDER BY id", "");
            cols.forEach(([l, k], i) => { s += card2(166 + i * 108, 14, 96, 42, l, ["locked by w1", "locked by w2", "locked by w3", "free", "free"][i], k); });
            [["worker 1", "a", 0], ["worker 2", "p", 1], ["worker 3", "b", 2]].forEach(([w, k, n], r) => {
                const y = 96 + r * 36;
                s += pill(20, y - 14, 100, 28, w, k);
                s += arr(124, y, 206 + n * 108, y, k);
                for (let i = 0; i < n; i++) s += box(214 + i * 108 - 24, y - 9, 48, 18, "s", 5, 1.2) + mid(214 + i * 108, y + 4, "skip", "", 9.6);
                s += note(214 + n * 108, y + 4, `takes job ${n + 1}`, k);
            });
            return s + note(480, 100, "no worker waits", "g", "start", 11);
        }, "FOR UPDATE alone is also correct, but then the workers wait for each other", "g"),

        "cache-delete-race": diagram("The Small Race Left in Cache-Aside: A Slow Reader", 312, () => {
            const X = { r: 130, c: 360, d: 590 };
            let s = pill(X.r - 80, 10, 160, 28, "slow reader", "a") + pill(X.c - 80, 10, 160, 28, "cache", "b") + pill(X.d - 80, 10, 160, 28, "writer + database", "p");
            s += seg(X.r, 40, X.r, 204, "s", "3 5", 1.2) + seg(X.c, 40, X.c, 210, "s", "3 5", 1.2) + seg(X.d, 40, X.d, 110, "s", "3 5", 1.2) + seg(X.d, 142, X.d, 168, "s", "3 5", 1.2);
            s += arr(X.r, 64, X.c - 4, 64, "a") + mid(245, 57, "1. GET: miss", "a");
            s += arr(X.r, 96, X.d - 4, 96, "a") + mid(470, 89, "2. reads 100", "a");
            s += card(X.d - 80, 112, 160, 28, "3. COMMIT 200", "p", 11);
            s += arr(X.d, 164, X.c + 4, 164, "p") + mid(475, 157, "4. DEL key", "p");
            s += arr(X.r, 200, X.c - 4, 200, "r") + mid(245, 193, "5. SET 100 (too late)", "r");
            return s + card2(X.c - 80, 212, 160, 42, "cache = 100", "database = 200", "r") + note(456, 230, "wrong until the TTL ends", "r");
        }, "Always set a TTL. For data that must be exact, read from the database", "a"),

        "slotted-page": diagram("Indexes Point to Slot 2, Not to Byte 102", 300, () => {
            const page = (y, title, k, cellsArr) => {
                let s = note(20, y - 8, title, k);
                cellsArr.forEach(([x, w, l, c]) => { s += card(x, y, w, 34, l, c, 10.6); });
                return s;
            };
            let s = page(34, "BEFORE: ada, a deleted row, grace", "a", [[20, 60, "header", "s"], [84, 70, "slot 0", "b"], [158, 70, "slot 1", "s"], [232, 70, "slot 2", "a"], [306, 116, "free", "s"], [426, 84, "grace", "a"], [514, 118, "dead row", "r"], [636, 64, "ada", "b"]]);
            s += curve("M 267 70 C 290 100, 440 100, 466 72", "a") + mid(368, 108, "byte 102", "a");
            s += page(150, "AFTER COMPACTION: grace moved next to ada", "g", [[20, 60, "header", "s"], [84, 70, "slot 0", "b"], [158, 70, "slot 1", "s"], [232, 70, "slot 2", "g"], [306, 238, "more free space in one piece", "s"], [548, 84, "grace", "g"], [636, 64, "ada", "b"]]);
            s += curve("M 267 186 C 300 222, 560 222, 588 188", "g") + mid(430, 226, "byte 120", "g");
            return s + card(84, 204, 218, 36, "index: (page 7, slot 2)", "p") + arr(250, 202, 250, 188, "p");
        }, "Only slot 2 inside the page changes; no index entry is touched", "g"),

        "leaf-split": diagram("A Full Leaf Splits and Copies Key 30 Up", 270, () => {
            let s = mid(170, 22, "BEFORE", "a", 11) + mid(520, 22, "AFTER INSERT 30", "g", 11) + seg(330, 14, 330, 214, "s", "3 5", 1.2);
            s += card(130, 34, 80, 32, "60", "b") + arr(158, 68, 110, 112, "s") + arr(184, 68, 262, 112, "s");
            s += cells([10, 20, 40, 50], 24, 116, 44, { k: "a" }) + cells([60, 70], 226, 116, 44) + mid(108, 166, "full (max 4 keys)", "a");
            s += pill(64, 184, 90, 28, "insert 30", "p") + arr(109, 182, 109, 172, "p");
            s += cells([30, 60], 474, 34, 48, { hl: { 0: "g" } }) + arr(484, 68, 402, 112, "s") + arr(520, 68, 520, 112, "s") + arr(556, 68, 654, 112, "s");
            s += cells([10, 20], 356, 116, 44) + cells([30, 40, 50], 454, 116, 44, { hl: { 0: "g" } }) + cells([60, 70], 606, 116, 44);
            s += arr(441, 132, 451, 132, "s") + arr(581, 132, 603, 132, "s");
            return s + note(356, 172, "30 is in the parent AND in the leaf: the leaves", "") + note(356, 188, "always hold every key.", "");
        }, "The tree grows from the top: only a split of the root adds a level", "p"),

        "lsm-read-path": diagram("GET u1 Stops at the Tombstone, GET u3 Skips a File", 300, () => {
            const row = (y, l, sub, k) => card2(20, y, 170, 44, l, sub, k);
            let s = row(38, "MemTable (RAM)", "newest", "b") + row(104, "L0 file 9", "u1 = deleted", "b") + row(170, "L1 file", "u1 = old, u3 = v1", "s");
            s += note(204, 24, "GET u1", "a", "start", 11.5) + note(468, 24, "GET u3", "g", "start", 11.5);
            s += pill(204, 44, 236, 32, "not here, go on", "s") + arr(322, 78, 322, 106, "a") + pill(204, 110, 236, 32, "tombstone: answer = not found", "a") + pill(204, 176, 236, 32, "never read", "s");
            s += pill(468, 44, 232, 32, "not here, go on", "s") + arr(584, 78, 584, 106, "g") + pill(468, 110, 232, 32, "Bloom filter says no: skip file", "p", 10.2) + arr(584, 144, 584, 172, "g") + pill(468, 176, 232, 32, "found: v1", "g");
            return s + note(20, 236, "Reading on past the tombstone would bring the deleted value back.", "r");
        }, "New to old, and the first answer wins, even when the answer is 'deleted'", "a"),

        "row-vs-column": diagram("SUM(cents): Row Store Reads 16 Cells, Column Store Reads 4", 286, () => {
            const cols = ["id", "user", "region", "cents"], data = [["1", "ada", "DE", "49"], ["2", "bob", "US", "19"], ["3", "cat", "DE", "82"], ["4", "dan", "US", "19"]];
            let s = panel(14, 12, 336, 212, "ROW STORE", "a") + panel(370, 12, 336, 212, "COLUMN STORE", "g");
            cols.forEach((c, i) => { s += mid(66 + i * 77, 60, c, "") + mid(422 + i * 77, 60, c, ""); });
            data.forEach((r, y) => r.forEach((v, x) => {
                s += card(32 + x * 77, 70 + y * 32, 71, 26, v, "a", 10.6);
                s += card(388 + x * 77, 70 + y * 32, 71, 26, v, x === 3 ? "g" : "s", 10.6);
            }));
            return s + mid(182, 214, "a page holds whole rows: read all", "a") + mid(538, 214, "one file part per column: read one", "g");
        }, "Row store: best for one whole row  •  Column store: best for few columns of many rows"),

        "visibility-map": diagram("Index-Only Scan: One Bit Decides Whether the Heap Is Read", 276, () => {
            let s = mid(110, 22, "INDEX ENTRIES", "b", 11) + mid(340, 22, "VISIBILITY MAP", "p", 11) + mid(584, 22, "RESULT", "", 11);
            s += card(24, 34, 172, 32, "42 | 500 → page 10", "b", 11) + card(24, 74, 172, 32, "42 | 300 → page 10", "b", 11) + card(24, 150, 172, 32, "42 | 900 → page 12", "a", 11);
            s += card2(260, 46, 160, 46, "page 10 = 1", "all rows visible to all", "g") + card2(260, 143, 160, 46, "page 12 = 0", "changed recently", "a");
            s += arr(198, 50, 256, 62, "b") + arr(198, 90, 256, 78, "b") + arr(198, 166, 256, 166, "a");
            s += arr(422, 69, 486, 69, "g") + card2(490, 46, 206, 46, "500 and 300", "from the index: 0 heap reads", "g");
            s += arr(422, 166, 446, 166, "a") + card(450, 150, 100, 32, "heap page 12", "a", 10.6) + arr(552, 166, 580, 166, "a") + card2(584, 143, 112, 46, "900", "1 heap read", "a");
            return s;
        }, "VACUUM sets the bit, any write to the page clears it: watch 'Heap Fetches' in EXPLAIN", "p"),

        "wal-two-rules": diagram("Two Rules: Log Before Page, Log Before COMMIT", 282, () => {
            let s = panel(14, 12, 336, 206, "RULE 1: EVICTING A DIRTY PAGE", "a") + panel(370, 12, 336, 206, "RULE 2: COMMIT", "g");
            s += card2(34, 60, 130, 44, "page 7 in RAM", "changed at LSN 950", "p") + arr(166, 82, 206, 82, "a") + card2(210, 60, 122, 44, "WAL on disk", "until LSN 950", "a") + mid(270, 54, "1. first", "a");
            s += arr(99, 106, 99, 148, "s") + card2(34, 152, 130, 44, "data file", "page 7", "s") + note(176, 170, "2. only then write", "") + note(176, 184, "the page itself", "");
            s += card2(390, 60, 130, 44, "COMMIT", "at LSN 960", "p") + arr(522, 82, 562, 82, "a") + card2(566, 60, 122, 44, "WAL on disk", "until LSN 960", "a") + mid(627, 54, "1. first", "a");
            s += arr(627, 106, 627, 148, "g") + card2(566, 152, 122, 44, "'COMMIT OK'", "to the client", "g") + mid(470, 178, "2. only then confirm", "");
            return s;
        }, "Rule 1 makes undo possible (atomicity), rule 2 makes redo possible (durability)", "p"),

        "aries-phases": diagram("ARIES: Read Forward, Repeat Everything, Undo the Losers", 322, () => {
            const X = [110, 260, 410, 560], L = [["LSN 10", "T1: P1 100→150"], ["LSN 20", "T2: P2 200→999"], ["LSN 30", "T1 COMMIT"]];
            let s = note(16, 38, "log", "");
            L.forEach(([a, b], i) => { s += card2(X[i] - 68, 14, 138, 42, a, b, i === 1 ? "r" : "b"); });
            s += card(X[3] - 30, 14, 100, 42, "CRASH", "r", 12);
            const phase = (y, name, k) => pill(16, y - 14, 96, 28, name, k);
            s += phase(96, "1. Analysis", "p") + arr(124, 96, 520, 96, "p") + mid(330, 88, "who did not commit? → T2", "p") + note(534, 100, "loser: T2", "p");
            s += phase(150, "2. Redo", "b") + arr(124, 150, 520, 150, "b") + mid(330, 142, "repeat every change that is missing on disk", "b") + note(534, 154, "P1 = 150", "b");
            s += phase(204, "3. Undo", "r") + arr(520, 204, 262, 204, "r") + mid(390, 196, "take back the changes of T2", "r") + note(534, 208, "P2 = 200", "r");
            return s + card(220, 226, 280, 36, "P1 = 150 (kept), P2 = 200 (undone)", "g");
        }, "Redo repeats winners AND losers first, so undo starts from the exact state of the crash"),

        "write-skew": diagram("Write Skew: Both Checks Are True, the Result Is Wrong", 306, () => {
            let s = pill(20, 12, 330, 28, "Ada's transaction", "b") + pill(370, 12, 330, 28, "Bob's transaction", "p");
            [["count(on call) = 2", "count(on call) = 2", "s"], ["2 is enough, so I can go", "2 is enough, so I can go", "s"], ["UPDATE row ada = off", "UPDATE row bob = off", "a"], ["COMMIT: ok", "COMMIT: ok", "g"]].forEach(([l, r, k], i) => {
                const y = 52 + i * 38;
                s += card(20, y, 330, 30, l, k, 11) + card(370, y, 330, 30, r, k, 11);
            });
            return s + mid(360, 222, "different rows, so snapshot isolation sees no conflict", "") + pill(210, 230, 300, 24, "0 doctors on call: rule broken", "r", 11);
        }, "Fix: SERIALIZABLE with a retry, a constraint, or lock one shared parent row", "g"),

        "mvcc-versions": diagram("An UPDATE Adds a Version, and Each Reader Picks One", 290, () => {
            let s = card2(150, 80, 190, 50, "balance = 100", "xmin 90, xmax 105", "b") + arr(342, 105, 396, 105, "a") + mid(369, 96, "next", "a") + card2(400, 80, 190, 50, "balance = 150", "xmin 105, xmax -", "g");
            s += mid(245, 72, "version 1", "b") + mid(495, 72, "version 2", "g") + pill(400, 14, 190, 28, "transaction 105: UPDATE", "a") + arr(495, 44, 495, 60, "a");
            s += card2(130, 180, 230, 42, "old snapshot (before 105)", "105 not visible → reads 100", "b") + arr(245, 178, 245, 134, "b");
            s += card2(380, 180, 230, 42, "new snapshot (105 committed)", "xmin visible → reads 150", "g") + arr(495, 178, 495, 134, "g");
            return s + mid(370, 158, "readers and the writer do not wait", "");
        }, "VACUUM can remove version 1 only when no old snapshot can still see it", "a"),

        "replica-lsn-routing": diagram("After a Write, Read Only From a Replica That Has It", 286, () => {
            let s = card2(20, 84, 120, 48, "User", "saves the bio", "b") + arr(142, 96, 236, 52, "b") + note(116, 62, "1. write", "b") + card2(240, 24, 150, 48, "Primary", "commit at LSN 920", "p");
            s += arr(142, 120, 236, 158, "a") + note(84, 162, "2. read, needs", "a") + note(84, 176, "LSN ≥ 920", "a") + card2(240, 134, 150, 48, "Router", "remembers 920", "a");
            s += arr(392, 146, 476, 118, "r", "5 4") + card2(480, 88, 220, 46, "Replica 1: LSN 890", "too old, skip it", "r");
            s += arr(392, 166, 476, 178, "g") + card2(480, 156, 220, 46, "Replica 2: LSN 925", "has the write, use it", "g");
            s += arr(392, 48, 476, 48, "s", "5 4") + mid(590, 44, "WAL stream arrives at", "") + mid(590, 58, "different speeds", "");
            return s + note(240, 220, "No replica is ready? Then read from the primary.", "w");
        }, "PostgreSQL 19 can also wait on the replica: WAIT FOR LSN '...' WITH (TIMEOUT '500ms')", "g"),

        "quorum-overlap": diagram("W + R > N: The Two Groups Must Share a Node", 290, () => {
            const n = (x, l, v, k) => card2(x, 82, 100, 56, l, v, k);
            let s = `<rect x="40" y="46" width="410" height="128" rx="30" fill="none" stroke="#8cc8ff" stroke-width="1.8" stroke-dasharray="6 5"/>` + `<rect x="276" y="60" width="404" height="100" rx="26" fill="none" stroke="#e0af68" stroke-width="1.8" stroke-dasharray="6 5"/>`;
            s += n(80, "node 3", "v4 paid", "g") + n(310, "node 1", "v4 paid", "g") + n(560, "node 2", "v3 pending", "r");
            s += note(56, 36, "the write reached W = 2 nodes", "b") + note(664, 180, "the read asks R = 2 nodes", "a", "end");
            s += arr(360, 200, 360, 142, "g") + mid(360, 216, "node 1 is in both groups, so the read sees v4", "g", 11);
            return s + note(466, 104, "repair", "a") + arr(414, 114, 556, 114, "a");
        }, "N = 3, W = 2, R = 2: 2 + 2 > 3. With W = 1 and R = 1 the groups can miss each other", "p"),

        "hash-ring": diagram("A New Node Takes Over Only Its Own Piece of the Ring", 330, () => {
            const ring = (cx, title, pts, hot) => {
                let s = mid(cx, 20, title, hot ? "g" : "b", 11) + `<circle cx="${cx}" cy="146" r="84" fill="none" stroke="#8ea0b5" stroke-width="2"/>`;
                const p = (deg, r = 84) => [cx + r * Math.sin(deg * Math.PI / 180), 146 - r * Math.cos(deg * Math.PI / 180)];
                if (hot) { const [x1, y1] = p(102), [x2, y2] = p(123); s += `<path d="M ${x1.toFixed(1)} ${y1.toFixed(1)} A 84 84 0 0 1 ${x2.toFixed(1)} ${y2.toFixed(1)}" fill="none" stroke="#73c991" stroke-width="7"/>`; }
                pts.forEach(([deg, l, k]) => { const [x, y] = p(deg); s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="16" fill="#0d1116" stroke="${P[k][0]}" stroke-width="2"/>` + txt(+x.toFixed(1), +(y + 4).toFixed(1), l, C.text, 11); });
                return s;
            };
            let s = ring(150, "4 NODES", [[0, "n0", "b"], [90, "n1", "b"], [180, "n2", "p"], [270, "n3", "b"]]) + arr(262, 146, 306, 146, "s") + mid(284, 134, "add n4", "g");
            s += ring(420, "5 NODES", [[0, "n0", "b"], [90, "n1", "b"], [135, "n4", "g"], [180, "n2", "p"], [270, "n3", "b"]], true);
            s += note(536, 120, "keys between n1 and", "g") + note(536, 136, "n4 move: n2 → n4", "g") + note(536, 168, "all other keys", "") + note(536, 184, "stay where they are", "");
            return s + mid(360, 262, "a key belongs to the next node clockwise", "");
        }, "hash % N moves 80% of the keys for 4 → 5 nodes; the ring moves about 20%", "g"),

        "outbox-flow": diagram("Outbox: The Order and Its Event Share One Commit", 290, () => {
            let s = panel(14, 30, 196, 146, "ONE TRANSACTION", "g") + card(32, 76, 160, 34, "INSERT orders 501", "b", 11) + card(32, 122, 160, 34, "INSERT outbox evt_501", "a", 10.6);
            s += arr(212, 139, 250, 139, "a") + card2(254, 116, 100, 46, "Relay", "reads outbox", "p") + arr(356, 139, 394, 139, "a") + card2(398, 116, 96, 46, "Broker", "at least once", "p") + arr(496, 139, 514, 139, "a");
            s += panel(518, 30, 188, 146, "CONSUMER TRANSACTION", "g") + card(534, 76, 156, 34, "INSERT seen evt_501", "a", 10.6) + card(534, 122, 156, 34, "create shipment", "b", 11);
            s += note(254, 72, "sent, but the answer was", "") + note(254, 86, "lost? It is sent again.", "") + curve("M 304 112 C 330 92, 420 92, 444 112", "a", "5 4");
            return s + mid(612, 200, "second delivery: evt_501 is", "") + mid(612, 214, "already in seen → ignored", "g");
        }, "Never write to the database and then to the broker: a crash in between loses the event", "g"),

        "raft-commit": diagram("Committed Means: 3 of 5 Nodes Have It on Disk", 300, () => {
            let s = card2(20, 100, 140, 52, "Leader n4", "entry 7 on disk", "g");
            const f = [["n2", "entry 7 on disk", "g", "✓ answer"], ["n3", "entry 7 on disk", "g", "✓ answer"], ["n5", "slow disk", "a", "answers later"], ["n1", "not reachable", "s", "no answer"]];
            f.forEach(([l, sub, k, n], i) => {
                const y = 14 + i * 56;
                s += arr(162, 126, 316, y + 22, k, i > 1 ? "5 4" : "") + card2(320, y, 150, 44, `Follower ${l}`, sub, k) + note(484, y + 26, n, k === "s" ? "" : k);
            });
            s += seg(590, 20, 590, 112, "g") + note(602, 52, "leader + 2", "g") + note(602, 68, "= 3 of 5", "g") + note(602, 92, "committed", "g", "start", 12);
            return s + note(20, 184, "send entry 7", "") + note(20, 200, "to all four", "");
        }, "5 nodes survive 2 failures; the two late nodes copy entry 7 when they can", "g"),

        "lock-queue": diagram("One Waiting ALTER TABLE Blocks Everybody Behind It", 292, () => {
            const line = (y, items) => items.map(([x, w, l, sub, k]) => card2(x, y, w, 44, l, sub, k)).join("");
            let s = note(20, 24, "NO lock_timeout", "r", "start", 11);
            s += line(34, [[20, 170, "Report (12 s)", "holds a light lock", "b"], [222, 170, "ALTER TABLE", "wants the strongest lock", "r"], [424, 276, "every new SELECT and INSERT", "about 6,000 requests, up to 12 s", "r"]]);
            s += arr(220, 56, 194, 56, "r") + arr(422, 56, 396, 56, "r");
            s += note(20, 126, "SET lock_timeout = '2s'", "g", "start", 11);
            s += line(136, [[20, 170, "Report (12 s)", "still running", "b"], [222, 170, "ALTER gives up", "after 2 s, tries again later", "a"], [424, 276, "requests continue", "about 1,000 waited, at most 2 s", "g"]]);
            s += arr(422, 158, 396, 158, "a", "5 4");
            return s + mid(360, 216, "the report alone would block nobody: SELECT and SELECT can share the table", "");
        }, "The change itself takes 1 ms; the waiting in front of it causes the outage", "a"),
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
