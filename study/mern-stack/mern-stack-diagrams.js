/* ==========================================================================
   MERN Stack Course - whiteboard SVG diagrams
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

    /* ==== Diagrams, in the order of the course */
    /* Vertical lanes for exchanges: names on top, dashed lifelines down to y2 */
    /* Opaque patch, so that a line behind a label does not cross its letters */
    const patch = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${C.bg}"/>`;
    const solid = (x, y, w, h, label, k, size = 9.8) => patch(x, y, w, h) + pill(x, y, w, h, label, k, size);
    const lanes = (list, y2) => list.map(([x, name, k = "b"]) => pill(x - 66, 12, 132, 28, name, k) + seg(x, 42, x, y2, "s", "3 5", 1)).join("");
    /* Message between two lanes with its label above the line */
    const msg = (x1, x2, y, label, k = "b", dash = "") =>
        arr(x1 + (x2 > x1 ? 3 : -3), y, x2 + (x2 > x1 ? -5 : 5), y, k, dash) + patch((x1 + x2) / 2 - label.length * 3.1 - 6, y - 16, label.length * 6.2 + 12, 13) + mid((x1 + x2) / 2, y - 6, label, k, 10.2);
    /* Numbered circle for steps */
    const dot = (x, y, n, k = "a") => `<circle cx="${x}" cy="${y}" r="9.5" fill="${P[k][1]}" stroke="${P[k][0]}" stroke-width="1.5"/>` + txt(x, y + 3.6, n, P[k][0], 10);

    const DIAGRAMS = {
        "three-programs": diagram("Three Programs: the Server Is the Only Door to the Data", 250, () => {
            let s = card2(24, 62, 150, 62, "Browser", "React draws the page", "b");
            s += box(272, 24, 176, 138, "p", 10) + txt(360, 46, "Server", C.text, 11.6) + mid(360, 61, "Express in Node.js", "p", 9.6);
            s += pill(288, 70, 144, 24, "1. who are you?", "a", 10) + pill(288, 99, 144, 24, "2. valid input?", "a", 10) + pill(288, 128, 144, 24, "3. allowed?", "a", 10);
            s += card2(546, 62, 150, 62, "MongoDB", "keeps the data", "g");
            s += arr(176, 84, 268, 84, "b") + mid(222, 76, "JSON request", "", 9.6) + arr(270, 108, 178, 108, "g") + mid(222, 122, "201 + JSON", "", 9.6);
            s += arr(450, 84, 542, 84, "a") + mid(496, 76, "query", "", 9.6) + arr(544, 108, 452, 108, "g") + mid(496, 122, "document", "", 9.6);
            s += `<path d="M 99 126 L 99 182 L 264 182 M 456 182 L 621 182 L 621 130" fill="none" stroke="${P.r[0]}" stroke-width="1.6" stroke-dasharray="5 4"/>`;
            return s + pill(268, 170, 184, 24, "no direct way: refused", "r", 10);
        }, "Whatever must not be broken is checked on the server, never only in the browser", "p"),

        "middleware-line": diagram("One Line of Functions, and Each One Answers or Calls next()", 262, () => {
            const names = [["json()", "reads the body"], ["findUser", "fills req.user"], ["requireAdmin", "the guard"], ["handler", "deletes book 7"]];
            const row = (y, who, stop) => {
                let s = card2(14, y, 104, 46, who, "DELETE /books/7", "b");
                names.forEach(([n, sub], i) => {
                    const x = 146 + i * 122, k = i > stop ? "s" : i === stop && stop < 3 ? "r" : i === 3 ? "g" : "a";
                    s += arr(x - 26, y + 23, x - 4, y + 23, i > stop ? "s" : "a", i > stop ? "4 4" : "") + card2(x, y, 96, 46, n, i > stop ? "never runs" : sub, k);
                });
                return s;
            };
            let s = row(26, "Ann, admin", 3) + arr(608, 49, 634, 49, "g") + pill(638, 34, 68, 30, "204", "g", 11.5);
            s += row(120, "Bob, customer", 2) + arr(438, 168, 438, 184, "r") + pill(396, 186, 84, 24, "403", "r", 11.5);
            return s + note(494, 202, "answered, so the line ends here", "r", "start", 9.8);
        }, "Order is security: a route above the guard is open to everybody", "a"),

        "embed-or-reference": diagram("One Order Page, Two Ways to Store What It Shows", 282, () => {
            let s = panel(14, 12, 336, 214, "EMBED: LIVES AND DIES WITH THE ORDER", "g");
            s += box(38, 56, 288, 112, "b", 8) + note(52, 76, 'order o1', "b");
            s += card(52, 88, 118, 30, "address", "g", 10.6) + card(182, 88, 130, 30, "2 x Dune, 9.50", "g", 10.6) + card(182, 126, 130, 30, "1 x Emma, 7.00", "g", 10.6);
            s += mid(182, 194, "1 read, 1 atomic write", "g") + mid(182, 212, "the list stays short", "", 9.8);
            s += panel(370, 12, 336, 214, "REFERENCE: HAS A LIFE OF ITS OWN", "a");
            s += card2(390, 58, 130, 42, "order o1", 'customerId: "ann"', "b") + card2(390, 122, 130, 42, "order o2", 'customerId: "ann"', "b");
            s += card2(572, 84, 116, 54, "customer ann", "ann@x.io", "a") + arr(522, 80, 568, 100, "a") + arr(522, 142, 568, 122, "a");
            return s + mid(538, 194, "2 reads, but a new email changes once", "a") + mid(538, 212, "shared by many orders", "", 9.8);
        }, "Read together and limited in size: embed.  Shared or growing without end: reference", "p"),

        "proxy-or-cors": diagram("From the Page to the API: One Origin, or a Permission", 286, () => {
            let s = panel(14, 12, 336, 218, "VITE PROXY: ONE ORIGIN", "g");
            s += card2(34, 66, 88, 48, "Page", ":5173", "b") + card2(146, 66, 88, 48, "Vite", ":5173", "p") + card2(258, 66, 76, 48, "Express", ":3000", "a");
            s += arr(124, 90, 142, 90, "b") + arr(236, 90, 254, 90, "a");
            s += mid(133, 138, "/api/books", "b", 9.8) + mid(245, 138, "passes /api on", "p", 9.8);
            s += pill(52, 164, 260, 28, "same origin: nothing to ask", "g") + mid(182, 214, "in production: one server for both", "", 9.8);
            s += panel(370, 12, 336, 218, "CORS: TWO ORIGINS", "a");
            s += card2(386, 52, 92, 148, "Page", ":5173", "b") + card2(598, 52, 92, 148, "Express", ":3000", "a");
            s += arr(480, 76, 594, 76, "a") + mid(537, 69, "1. OPTIONS ?", "a", 9.8) + arr(596, 108, 482, 108, "g") + mid(537, 101, "2. allowed", "g", 9.8);
            s += arr(480, 140, 594, 140, "b") + mid(537, 133, "3. POST", "b", 9.8) + arr(596, 172, 482, 172, "g") + mid(537, 165, "4. 201", "g", 9.8);
            return s + mid(538, 218, "without 2., the browser never sends 3.", "", 9.8);
        }, "CORS is enforced by the browser and protects your users. It does not protect the API", "p"),

        "session-cookie": diagram("Check the Password Once, Then a Random Number Is Enough", 356, () => {
            const [b, sv, d] = [90, 360, 630];
            let s = lanes([[b, "Browser"], [sv, "Server", "p"], [d, "Database", "a"]], 300);
            s += msg(b, sv, 66, "POST /login  ann + password", "b") + solid(272, 76, 176, 24, "slow hash: does it match?", "p");
            s += msg(sv, d, 124, 'save session 8f3a = "ann"', "a") + msg(sv, b, 150, "Set-Cookie: sid=8f3a; HttpOnly", "g");
            s += seg(24, 170, 696, 170, "s", "2 6", 1) + mid(225, 184, "from now on, with every request", "", 9.4);
            s += msg(b, sv, 204, "GET /orders  Cookie: 8f3a", "b") + msg(sv, d, 204, "who is 8f3a?", "a") + msg(d, sv, 230, "ann, still valid", "g") + msg(sv, b, 230, "200, Ann's orders", "g");
            s += seg(24, 246, 696, 246, "s", "2 6", 1) + mid(225, 260, "logout", "", 9.4);
            return s + msg(b, sv, 280, "POST /logout", "b") + msg(sv, d, 280, "delete 8f3a: worthless now", "r");
        }, "The server stays in control: delete the entry, and the session ends at once", "g"),

        "event-loop-round": diagram("One Round of the Event Loop", 300, () => {
            const ph = [["timers", "setTimeout"], ["poll", "network, files"], ["check", "setImmediate"], ["close", "closed sockets"]];
            let s = "";
            ph.forEach(([n, sub], i) => { const x = 24 + i * 172; s += card2(x, 26, 132, 50, n, sub, i === 1 ? "a" : "b"); if (i < 3) s += arr(x + 134, 51, x + 168, 51, "b"); });
            s += `<path d="M 606 78 L 606 98 L 90 98 L 90 82" fill="none" stroke="${P.b[0]}" stroke-width="1.8" marker-end="url(#arr-blue)"/>` + mid(470, 112, "next round", "b", 9.8);
            s += box(24, 128, 420, 104, "p", 10) + note(40, 149, "after EVERY single callback, before anything else:", "p", "start", 10.2);
            s += card2(40, 164, 176, 50, "1. process.nextTick", "all of them", "p") + arr(218, 189, 248, 189, "p") + card2(252, 164, 176, 50, "2. finished promises", "after await, .then", "p");
            s += box(468, 128, 228, 104, "s", 10) + note(484, 149, "thread pool, 4 threads", "", "start", 10.2);
            ["file", "DNS", "scrypt", "zlib"].forEach((t, i) => { s += card(484 + i * 50, 164, 44, 26, t, "s", 9.4); });
            s += mid(582, 210, "ready: a callback in poll", "a", 9.8);
            return s + `<path d="M 456 128 L 456 118 L 262 118 L 262 82" fill="none" stroke="${P.a[0]}" stroke-width="1.6" stroke-dasharray="4 4" marker-end="url(#arr-amber)"/>` + seg(456, 180, 456, 128, "a", "4 4") + seg(456, 180, 466, 180, "a", "4 4");
        }, "One callback at a time, never interrupted: a long one makes every phase and every visitor wait", "a"),

        "esr-order": diagram("status = paid, total > 100, Newest First, Limit 2", 318, () => {
            const table = (x, title, k, head, rows, foot) => {
                let s = panel(x, 12, 336, 250, title, k);
                head.forEach((h, j) => { s += mid(x + 62 + j * 78, 62, h, "", 9.8); });
                rows.forEach(([cs, tag, c], i) => {
                    const y = 70 + i * 28;
                    cs.forEach((v, j) => { s += card(x + 26 + j * 78, y, 72, 23, v, c, 10.4); });
                    s += note(x + 264, y + 16, tag, c === "s" ? "" : c, "start", 9.8);
                });
                return s + mid(x + 168, 232, foot[0], k, 10.4) + mid(x + 168, 249, foot[1], "", 9.8);
            };
            return table(14, "{ status, at, total }", "g", ["status", "day", "total"], [
                [["paid", 9, 250], "hit 1", "g"], [["paid", 8, 40], "skip", "s"], [["paid", 7, 180], "hit 2, stop", "g"], [["paid", 3, 101], "not read", "s"], [["paid", 1, 300], "not read", "s"]],
            ["3 entries read, already in order", "Equality, Sort, Range"]) +
                table(370, "{ status, total, at }", "r", ["status", "total", "day"], [
                    [["paid", 40, 8], "not read", "s"], [["paid", 101, 3], "read", "a"], [["paid", 180, 7], "read", "a"], [["paid", 250, 9], "read", "a"], [["paid", 300, 1], "read", "a"]],
                ["days 3, 7, 9, 1: collect all, then sort", "Equality, Range, Sort"]);
        }, "Put the sort field before the range: then the walk can stop at the last hit you need", "g"),

        "all-or-nothing": diagram("Bob Orders Dune and Emma: Everything or Nothing", 270, () => {
            let s = panel(14, 12, 420, 200, "INSIDE BOB'S TRANSACTION", "p");
            s += card2(32, 62, 108, 48, "Dune", "stock 3", "b") + arr(142, 86, 168, 86, "a") + card2(172, 62, 108, 48, "Dune", "stock 2", "a") + arr(282, 86, 308, 86, "a") + card2(312, 62, 106, 48, "Emma", "0 left: throw", "r");
            s += curve("M 365 112 L 365 150 L 226 150 L 226 116", "r", "5 4") + mid(296, 167, "undo everything", "r");
            s += mid(224, 196, "each write needs { session }", "", 9.8);
            s += panel(454, 12, 252, 200, "WHAT ALL OTHERS SEE", "g");
            s += card2(480, 56, 200, 36, "before", "Dune 3, Emma 0, 1 order", "b") + card2(480, 104, 200, 36, "during", "Dune 3, Emma 0, 1 order", "b") + card2(480, 152, 200, 36, "after", "Dune 3, Emma 0, 1 order", "g");
            return s;
        }, "The error is the undo button, but only for the database: a mail that is sent stays sent", "a"),

        "write-concern": diagram("The Primary Dies Right After the Write", 300, () => {
            const side = (x, title, k, b, end) => {
                let s = panel(x, 12, 336, 232, title, k);
                s += note(x + 16, 66, "write", "", "start", 9.8) + card2(x + 66, 48, 80, 38, "A", "order 7", "a") + card2(x + 156, 48, 80, 38, "B", b ? "order 7" : "not yet", b ? "a" : "s") + card2(x + 246, 48, 76, 38, "C", "not yet", "s");
                s += pill(x + 66, 96, 256, 22, b ? "2 of 3 have it: client hears ok" : "1 of 3 has it: client hears ok", b ? "g" : "a", 10);
                s += note(x + 16, 152, "A dies", "r", "start", 9.8) + card2(x + 66, 132, 80, 38, "A", "dead", "r") + card2(x + 156, 132, 80, 38, "B", "PRIMARY", "g") + card2(x + 246, 132, 76, 38, "C", "votes for B", "b");
                return s + arr(x + 196, 172, x + 196, 188, b ? "g" : "r") + pill(x + 66, 192, 256, 32, end, k, 10.8);
            };
            return side(14, 'w: 1', "r", false, "order 7 is LOST") + side(370, 'w: "majority"  (default)', "g", true, "order 7 is still there");
        }, "Majority waits for one more server, about 1 ms in one region: keep it for all that matters", "g"),

        "shard-key-routing": diagram('find({ customer: "ann" }) with Two Different Shard Keys', 292, () => {
            const side = (x, title, k, labels, all, foot) => {
                let s = panel(x, 12, 336, 224, title, k) + card2(x + 16, 100, 92, 46, "mongos", "the router", "p");
                labels.forEach(([n, sub, c], i) => {
                    const y = 50 + i * 52;
                    s += card2(x + 206, y, 114, 42, n, sub, c) + arr(x + 110, 123, x + 202, y + 21, c === "s" ? "s" : c === "r" ? "r" : "a", c === "s" ? "4 4" : "");
                });
                return s + mid(x + 168, 224, foot, k);
            };
            return side(14, "KEY: customer", "g", [["Shard 1", "ann .. fred", "g"], ["Shard 2", "free for others", "s"], ["Shard 3", "free for others", "s"]], false, "1 shard asked") +
                side(370, "KEY: _id, hashed", "r", [["Shard 1", "a few of ann's", "a"], ["Shard 2", "a few of ann's", "a"], ["Shard 3", "slow today", "r"]], true, "3 shards asked, the slowest decides");
        }, "The shard key must be in your most frequent queries, or more shards make them slower", "p"),

        "layers-inwards": diagram("The Rules Stand in the Middle, Technology at the Edge", 288, () => {
            let s = card2(20, 30, 150, 48, "Route", "HTTP in, HTTP out", "b") + card2(20, 98, 150, 48, "Nightly job", "no HTTP at all", "b") + card2(20, 166, 150, 48, "Test", "0.3 ms", "b");
            s += box(270, 60, 170, 124, "p", 10) + txt(355, 92, "Service", C.text, 12.5) + mid(355, 114, "place()  cancel()", "p") + mid(355, 136, "knows no req,", "", 9.8) + mid(355, 151, "no MongoDB", "", 9.8);
            s += arr(172, 54, 266, 92, "a") + arr(172, 122, 266, 122, "a") + arr(172, 190, 266, 152, "a") + mid(219, 112, "calls", "a", 9.8);
            s += card2(546, 48, 156, 50, "Repository", "queries, MongoDB", "g") + card2(546, 146, 156, 50, "Fake", "a Map, for the test", "s");
            s += arr(442, 100, 542, 76, "g") + arr(442, 144, 542, 168, "s", "5 4") + mid(490, 60, "passed in", "g", 9.8);
            return s + mid(355, 212, "one rule, three doors", "p");
        }, "The edge may know the middle, never the other way round. So every edge can be replaced", "p"),

        "cursor-or-offset": diagram("Book H Arrives Between Page 1 and Page 2", 300, () => {
            const cw = 38, list = ["H", "G", "F", "E", "D", "C", "B", "A"];
            const strip = (x, y, ks) => list.map((v, i) => card(x + i * cw, y, cw - 5, 30, v, ks[i], 11.8)).join("");
            const side = (x, title, k, ks, cap, res, rk, foot) => panel(x, 12, 336, 232, title, k) +
                note(x + 16, 62, "page 1 was  G F E", "b") + strip(x + 18, 74, ks) + mid(x + 34, 118, "new", "p", 9.8) + mid(x + 200, 118, cap, "a", 9.8) +
                note(x + 16, 158, "page 2", "w") + res.map((v, i) => card(x + 76 + i * 50, 140, 42, 30, v, rk[i], 12)).join("") + mid(x + 168, 200, foot[0], k) + mid(x + 168, 220, foot[1], "", 9.8);
            return side(14, "OFFSET: skip 3, limit 3", "r", ["p", "s", "s", "a", "a", "a", "s", "s"], "counts positions: 3 are skipped", ["E", "D", "C"], ["r", "g", "g"], ["E appears twice", "page 5,000 reads 100,000 entries first"]) +
                side(370, 'CURSOR: "3 after E"', "g", ["p", "s", "s", "b", "a", "a", "a", "s"], "jumps to E in the index", ["D", "C", "B"], ["g", "g", "g"], ["nothing twice, nothing missing", "equally fast on every page"]);
        }, "Positions move, values do not. Sort by something unique: { createdAt: -1, _id: -1 }", "p"),

        "refresh-family": diagram("A Stolen Refresh Token Betrays Itself", 300, () => {
            const step = (x, n, who, what, sub, k) => dot(x + 12, 30, n, k) + note(x + 28, 34, who, k) + card2(x, 48, 150, 50, what, sub, k);
            let s = step(20, 1, "Ann logs in", "R1", "family 77, unused", "b") + step(196, 2, "Ann refreshes", "R1 used, R2 new", "family 77", "g");
            s += step(372, 3, "the thief comes", "R1 again!", "used twice", "r") + step(548, 4, "the server", "family 77 ends", "R1 and R2 deleted", "a");
            s += arr(172, 73, 192, 73, "b") + arr(348, 73, 368, 73, "s") + arr(524, 73, 544, 73, "r");
            s += box(20, 122, 502, 104, "s", 10) + note(36, 144, "What the server cannot know:", "w", "start", 10.4) + note(36, 166, "who of the two is the real Ann.", "", "start", 10.4) + note(36, 188, "So both lose, and Ann logs in once more.", "", "start", 10.4) + note(36, 210, "The other order works too: the thief first, then Ann.", "", "start", 10.4);
            s += pill(548, 126, 152, 40, "Thief: 401", "r", 11) + pill(548, 182, 152, 40, "Ann: 401, log in", "g", 11);
            return s + arr(623, 100, 623, 122, "a");
        }, "Each refresh token works once. A second use means that two people have it", "a"),

        "oauth-code-flow": diagram("Sign In with Google: the Browser Carries Only a Code", 366, () => {
            const [b, sv, g] = [90, 360, 630];
            let s = lanes([[b, "Browser"], [sv, "Your server", "p"], [g, "Google", "a"]], 314);
            s += msg(b, sv, 66, "GET /auth/google", "b") + solid(254, 76, 212, 24, "state, nonce, verifier: remember", "p");
            s += msg(sv, b, 122, "go to Google + state + challenge", "p");
            s += msg(b, g, 150, "password and second factor: only here", "b") + msg(g, b, 180, "back to /callback with code + state", "a");
            s += msg(b, sv, 210, "code + state", "a") + solid(276, 220, 168, 24, "state is mine? go on", "p");
            s += msg(sv, g, 264, "code + verifier + secret", "p") + msg(g, sv, 292, "ID token: sub 1098", "g");
            return s + msg(sv, b, 292, "Set-Cookie: sid (your session)", "g");
        }, "A stolen code is useless without the verifier, and tokens never pass through the browser", "g"),

        "two-upload-ways": diagram("200 Uploads of 100 MB: Who Carries the Bytes?", 286, () => {
            let s = panel(14, 12, 336, 218, "THROUGH YOUR SERVER", "r");
            s += card2(30, 84, 84, 50, "Browser", "100 MB", "b") + card2(144, 76, 84, 66, "Node", "all in RAM", "r") + card2(258, 84, 80, 50, "Storage", "S3, R2", "g");
            s += arr(116, 109, 140, 109, "r") + arr(230, 109, 254, 109, "r") + mid(182, 172, "200 x 100 MB = 20 GB", "r") + mid(182, 192, "simple, good for small images", "", 9.8);
            s += panel(370, 12, 336, 218, "PRESIGNED URL", "g");
            s += card2(386, 132, 92, 50, "Browser", "100 MB", "b") + card2(492, 52, 92, 46, "Node", "0 MB", "p") + card2(598, 132, 92, 50, "Storage", "S3, R2", "g");
            s += arr(420, 130, 488, 82, "b") + note(386, 92, "1. may I?", "b", "start", 9.8) + arr(506, 100, 462, 128, "p") + note(506, 124, "2. signed URL", "p", "start", 9.8);
            s += arr(480, 157, 594, 157, "g") + mid(537, 174, "3. PUT the file", "g", 9.8);
            return s + mid(538, 214, "4. server asks the storage: is it there?", "", 9.8);
        }, "The signature fixes the place, the size, the type and five minutes. Then check before you show it", "p"),

        "pubsub-two-servers": diagram("Ann Is on Server 1, Bob Is on Server 2", 270, () => {
            let s = card2(20, 34, 96, 46, "Ann", 'sends "hello"', "b") + card2(20, 146, 96, 46, "Bob", 'reads "hello"', "g");
            s += card2(214, 34, 140, 46, "Server 1", "knows only Ann", "p") + card2(214, 146, 140, 46, "Server 2", "knows only Bob", "p");
            s += box(476, 26, 214, 176, "a", 10) + txt(583, 52, "Redis channel", C.text, 12) + mid(583, 70, "chat:dune", "a") + mid(583, 170, "gives it to ALL", "") + mid(583, 186, "that listen", "");
            s += card(524, 96, 118, 34, '"hello"', "a", 12);
            s += arr(118, 50, 210, 50, "b") + arr(356, 48, 472, 48, "a") + mid(414, 40, "1. publish", "a", 9.8);
            s += arr(474, 72, 358, 72, "g") + mid(414, 87, "2. deliver", "g", 9.8) + arr(212, 70, 120, 70, "g");
            s += arr(474, 169, 358, 169, "g") + mid(414, 161, "2. deliver", "g", 9.8) + arr(212, 169, 120, 169, "g");
            return s + seg(284, 84, 284, 142, "r", "5 4") + note(294, 117, "no way without Redis", "r", "start", 9.8);
        }, "A connection belongs to one process, so an event must reach every process", "a"),

        "cache-write-order": diagram("Price from 9 to 12, and a Reader Comes in Between", 296, () => {
            const side = (x, title, k, rows, end) => panel(x, 12, 336, 228, title, k) + mid(x + 206, 60, "database", "", 9.8) + mid(x + 286, 60, "cache", "", 9.8) +
                rows.map(([what, wk, db, dk, ca, ck], i) => note(x + 16, 88 + i * 32, what, wk, "start", 10.2) + card(x + 174, 70 + i * 32, 64, 26, db, dk, 11) + card(x + 254, 70 + i * 32, 64, 26, ca, ck, 11)).join("") + mid(x + 168, 224, end, k);
            return side(14, "DELETE, THEN WRITE", "r", [["at the start", "", "9", "b", "9", "b"], ["delete the key", "a", "9", "b", "empty", "s"], ["a reader fills it", "r", "9", "b", "9", "r"], ["write the price", "a", "12", "g", "9", "r"]], "old price until the TTL ends") +
                side(370, "WRITE, THEN DELETE", "g", [["at the start", "", "9", "b", "9", "b"], ["write the price", "a", "12", "g", "9", "a"], ["delete the key", "a", "12", "g", "empty", "s"], ["a reader fills it", "g", "12", "g", "12", "g"]], "old only for a moment");
        }, "First the truth, then throw the copy away. The TTL heals what still goes wrong", "p"),

        "outbox": diagram("The Order and the Note Are Saved Together", 282, () => {
            let s = card2(18, 78, 92, 50, "API", "POST /orders", "b") + arr(112, 103, 142, 103, "a");
            s += box(146, 28, 176, 150, "a", 10) + mid(234, 48, "ONE TRANSACTION", "a", 9.8) + card2(162, 60, 144, 46, "orders", "o1 reserved", "g") + card2(162, 118, 144, 46, "outbox", "mail-o1  new", "p");
            s += arr(324, 141, 356, 141, "p") + card2(360, 116, 92, 50, "Relay", "every second", "p") + arr(454, 141, 482, 141, "p") + card2(486, 116, 92, 50, "Queue", "jobId mail-o1", "a") + arr(580, 141, 606, 141, "a") + card2(610, 116, 92, 50, "Worker", "sends the mail", "g");
            s += card2(610, 28, 92, 46, "Customer", "1 mail", "g") + arr(656, 114, 656, 78, "g");
            s += note(360, 48, "dies here? the note is still there", "r", "start", 9.8) + arr(438, 56, 408, 112, "r", "4 4");
            return s + mid(234, 202, "both or none", "a") + mid(530, 202, "may run twice: the ID stops a second mail", "", 9.8);
        }, "Never write into two systems at once: write into one, and let a relay carry it over", "a"),

        "graceful-stop": diagram("A Container Stops Without Losing a Request", 290, () => {
            const X = (t) => 150 + t * 53;
            let s = "";
            [0, 2, 4, 6, 8, 10].forEach((t) => { s += seg(X(t), 40, X(t), 226, "s", "2 5", 1) + mid(X(t), 30, `${t} s`, "", 9.8); });
            const bar = (y, a, b, label, k) => patch(X(a), y, X(b) - X(a), 28) + box(X(a), y, X(b) - X(a), 28, k, 6) + txt((X(a) + X(b)) / 2, y + 18, label, P[k][0], 10);
            s += note(18, 66, "/ready", "w") + bar(48, 0, 10, "503: please send nobody else", "a");
            s += note(18, 104, "balancer", "w") + bar(86, 0, 5, "still sends requests", "b") + bar(86, 5.2, 10, "sends them elsewhere", "g");
            s += note(18, 142, "the door", "w") + bar(124, 0, 8, "open: late requests are still answered", "g") + bar(124, 8.2, 10, "closed", "s");
            s += note(18, 180, "request A", "w") + bar(162, 0, 3, "finished in peace", "g") + patch(X(3) + 6, 166, 222, 20) + note(X(3) + 12, 180, "it was running when the signal came", "", "start", 9.8);
            s += note(18, 216, "database", "w") + bar(200, 0, 8.8, "connected", "b") + bar(200, 9, 10, "closed", "s");
            return s;
        }, "SIGTERM at 0 s: report, wait, finish, close. Stopping at once would cut A and refuse the late ones", "g"),

        "narrow-bridge": diagram("The Smallest Number Decides", 288, () => {
            const row = (y, title, tk, vals) => {
                let s = note(18, y - 10, title, tk, "start", 10.8);
                vals.forEach(([n, v, h, k], i) => {
                    const x = 18 + i * 236, cy = y + 34;
                    s += box(x, cy - h / 2, 212, h, k, 6) + txt(x + 106, cy + 4, `${n}  ${v}/s`, h > 20 ? C.text : P[k][0], 10.6);
                    if (i < 2) s += arr(x + 214, cy, x + 232, cy, "s");
                });
                return s;
            };
            return row(32, "5 connections, 50 ms per query:  5 / 0.05 s = 100 queries per second", "r", [["Server", "2,000", 52, "b"], ["Pool", "100", 18, "r"], ["Database", "5,000", 64, "b"]]) +
                row(140, "the same pool with an index, 5 ms per query:  5 / 0.005 s = 1,000", "g", [["Server", "2,000", 52, "b"], ["Pool", "1,000", 40, "g"], ["Database", "5,000", 64, "b"]]);
        }, "More servers would not have helped. Find the narrow place, widen it, measure again", "a"),

        "checkout-crash-points": diagram("Four Small Steps, and Each One May Be Repeated", 300, () => {
            const st = [["1. Reserve", "key k1, stock - 1", "a"], ["2. Pay", "at the provider", "b"], ["3. Webhook", "paid + note", "p"], ["4. Mail", "from the outbox", "g"]];
            const die = [["dies before the answer?", "same key: same order"], ["dies before the webhook?", "it is sent again"], ["dies before the mail?", "the note is still there"]];
            let s = "";
            st.forEach(([n, sub, k], i) => { const x = 18 + i * 182; s += card2(x, 24, 138, 52, n, sub, k); if (i < 3) s += arr(x + 140, 50, x + 178, 50, "s"); });
            die.forEach(([q, a], i) => { const x = 18 + i * 182 + 160; s += seg(x, 58, x, 104, "r", "4 4") + mid(x, 118, q, "r", 9.8) + mid(x, 134, a, "g", 9.8); });
            s += mid(66, 100, "never paid?", "r", 9.8);
            s += `<path d="M 66 106 L 66 170" fill="none" stroke="${P.r[0]}" stroke-width="1.6" stroke-dasharray="4 4" marker-end="url(#arr-red)"/>`;
            s += card2(18, 176, 190, 46, "cancelled after 15 min", "the books go back", "r");
            s += arr(210, 199, 282, 199, "s") + mid(246, 190, "pays late", "", 9.4) + card2(286, 176, 184, 46, "refund-k1 in the outbox", "money goes back, once", "g");
            return s + note(490, 196, "every step checks the state", "w", "start", 10.4) + note(490, 212, "in its filter: state = reserved", "w", "start", 10.4);
        }, "Ask at every arrow: what if the process dies exactly here?", "a"),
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
